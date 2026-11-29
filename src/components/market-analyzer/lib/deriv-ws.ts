
export const APP_ID = '84799';
export const DERIV_WS_URL = `wss://api.derivws.com/trading/v1/options/ws/public?app_id=${APP_ID}`;
export const MAX_TICK_COUNT = 1000;

export type Tick = {
  quote: number;
  epoch: number;
  id: string;
  symbol: string;
};

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

const DEFAULT_QUOTE_DECIMAL_PLACES = 2;
const THREE_DECIMAL_MARKETS = new Set(['1HZ15V', '1HZ30V', '1HZ90V']);

function getQuoteDecimalPlaces(symbol?: string): number {
  return symbol && THREE_DECIMAL_MARKETS.has(symbol) ? 3 : DEFAULT_QUOTE_DECIMAL_PLACES;
}

export function getQuoteDigit(quote: number, symbol?: string): number | null {
  if (!Number.isFinite(quote)) return null;

  const scale = 10 ** getQuoteDecimalPlaces(symbol);
  // Deriv digit contracts use the final displayed decimal without rounding it.
  const truncatedQuote = Math.floor((Math.abs(quote) + 1e-10) * scale);
  return truncatedQuote % 10;
}

export function formatQuote(quote: number, symbol?: string): string {
  if (!Number.isFinite(quote)) return '---';

  const decimalPlaces = getQuoteDecimalPlaces(symbol);
  const scale = 10 ** decimalPlaces;
  const truncatedQuote = Math.floor((Math.abs(quote) + 1e-10) * scale) / scale;
  return `${quote < 0 ? '-' : ''}${truncatedQuote.toFixed(decimalPlaces)}`;
}

export interface TickResponse {
  tick?: Tick;
  history?: {
    prices: number[];
    times: number[];
  };
  active_symbols?: {
    underlying_symbol?: string;
  }[];
  echo_req: {
    ticks_history?: string;
  };
  msg_type: string;
  error?: {
    code: string;
    message: string;
  };
}

export class DerivWS {
  private ws: WebSocket | null = null;
  private onTickCallback: (tick: Tick) => void;
  private onHistoryCallback: (symbol: string, prices: number[]) => void;
  private onActiveSymbolsCallback?: (symbols: string[]) => void;
  private onStatusCallback: (status: ConnectionStatus) => void;
  private symbols: string[];
  private historyCount: number;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private pingInterval: NodeJS.Timeout | null = null;

  constructor(
    symbols: string | string[], 
    onTick: (tick: Tick) => void, 
    onStatus: (status: ConnectionStatus) => void,
    onHistory: (symbol: string, prices: number[]) => void,
    onActiveSymbols?: (symbols: string[]) => void,
    historyCount = 1000
  ) {
    this.symbols = Array.isArray(symbols) ? symbols : [symbols];
    this.onTickCallback = onTick;
    this.onStatusCallback = onStatus;
    this.onHistoryCallback = onHistory;
    this.onActiveSymbolsCallback = onActiveSymbols;
    this.historyCount = Math.min(MAX_TICK_COUNT, Math.max(1, Math.floor(historyCount)));
  }

  connect() {
    this.disconnect();
    this.onStatusCallback('connecting');
    
    try {
      this.ws = new WebSocket(DERIV_WS_URL);

      this.ws.onopen = () => {
        this.onStatusCallback('connected');
        this.ws?.send(JSON.stringify({ active_symbols: 'brief' }));
        this.startPing();
      };

      this.ws.onmessage = (event) => {
        const response: TickResponse = JSON.parse(event.data);
        
        if (response.error && Object.keys(response.error).length > 0) {
          // Silent failure handling for production-like dashboard feel
          this.onStatusCallback('error');
          return;
        }

        if (response.msg_type === 'active_symbols' && response.active_symbols) {
          const availableSymbols = new Set(
            response.active_symbols
              .map(({ underlying_symbol }) => underlying_symbol)
              .filter((symbol): symbol is string => Boolean(symbol))
          );
          const symbols = this.symbols.filter(symbol => availableSymbols.has(symbol));
          this.onActiveSymbolsCallback?.(symbols);
          this.subscribeAll(symbols);
          return;
        }

        if (response.msg_type === 'history' && response.history && response.echo_req.ticks_history) {
          this.onHistoryCallback(response.echo_req.ticks_history, response.history.prices);
        }
        
        if (response.msg_type === 'tick' && response.tick) {
          this.onTickCallback(response.tick);
        }
      };

      this.ws.onclose = () => {
        this.onStatusCallback('disconnected');
        this.stopPing();
        this.attemptReconnect();
      };

      this.ws.onerror = () => {
        this.onStatusCallback('error');
      };
    } catch (e) {
      this.onStatusCallback('error');
      this.attemptReconnect();
    }
  }

  private startPing() {
    this.stopPing();
    this.pingInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ ping: 1 }));
      }
    }, 30000);
  }

  private stopPing() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private subscribeAll(symbols: string[]) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      symbols.forEach(symbol => {
        this.ws?.send(JSON.stringify({
          ticks_history: symbol,
          style: 'ticks',
          count: this.historyCount,
          end: 'latest',
          subscribe: 1
        }));
      });
    }
  }

  private attemptReconnect() {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, 5000);
  }

  disconnect() {
    this.stopPing();
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
  }
}
