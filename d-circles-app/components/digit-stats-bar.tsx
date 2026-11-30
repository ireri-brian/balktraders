'use client';

import { Localize } from '@deriv-com/translations';
import { DigitProbabilityGrid } from './digit-probability-grid';
import type { DigitOutcomeFlash, DigitStats, DigitTradeHighlight } from '../lib/types';

interface DigitStatsBarProps {
  digitStats: DigitStats;
  selectedDigit: number;
  activeDigit: number | null;
  onDigitSelect: (digit: number) => void;
  tradeHighlights?: DigitTradeHighlight[];
  outcomeFlash?: DigitOutcomeFlash | null;
}

export function DigitStatsBar({
  digitStats,
  selectedDigit,
  activeDigit,
  onDigitSelect,
  tradeHighlights,
  outcomeFlash,
}: DigitStatsBarProps) {
  return (
    <div className="h-full flex flex-col min-h-0">
      <span className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">
        <Localize i18n_default_text="Last digit prediction" />
      </span>
      <div className="flex-1 flex items-center min-h-0">
        <DigitProbabilityGrid
          digitStats={digitStats}
          selectedDigit={selectedDigit}
          activeDigit={activeDigit}
          onDigitSelect={onDigitSelect}
          tradeHighlights={tradeHighlights}
          outcomeFlash={outcomeFlash}
        />
      </div>
    </div>
  );
}
