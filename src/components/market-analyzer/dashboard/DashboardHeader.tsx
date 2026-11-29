"use client"

import { type ConnectionStatus } from "../lib/deriv-ws";
interface DashboardHeaderProps { status: ConnectionStatus; }

export function DashboardHeader({ status }: DashboardHeaderProps) {
  return (
    <header className="market-analyzer__header flex items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="market-analyzer__eyebrow">BALKTRADERS</p>
        <h2 className="market-analyzer__title">Market Analyzer</h2>
        <p className="market-analyzer__subtitle">Live synthetic market insights</p>
      </div>

      <div className={`market-analyzer__connection market-analyzer__connection--${status}`} role="status" aria-live="polite">
        <span className="market-analyzer__connection-dot" aria-hidden="true" />
        <span>{status === 'connected' ? 'Live data connected' : status === 'connecting' ? 'Connecting to Deriv' : status === 'error' ? 'Connection error' : 'Reconnecting to Deriv'}</span>
      </div>
    </header>
  );
}
