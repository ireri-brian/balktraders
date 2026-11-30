'use client';

import { useAppTranslations } from '@/components/custom/i18n-provider';
import { formatPercent } from '@/lib/locale-format';
import type { DigitStats } from '../lib/types';

interface DigitProbabilityGridProps {
  digitStats: DigitStats;
  selectedDigit: number;
  activeDigit: number | null;
  onDigitSelect: (digit: number) => void;
}

export function DigitProbabilityGrid({
  digitStats,
  selectedDigit,
  activeDigit,
  onDigitSelect,
}: DigitProbabilityGridProps) {
  const { locale } = useAppTranslations();
  const maxPct = Math.max(...digitStats.percentages);
  const minPct = Math.min(...digitStats.percentages);
  const circumference = 2 * Math.PI * 25;
  const hasDistinctExtremes = maxPct !== minPct;
  const cursorRow = activeDigit !== null && activeDigit >= 5;

  return (
    <div className="relative grid w-full grid-cols-5 place-items-center gap-y-2 pb-2">
      {activeDigit !== null && activeDigit >= 0 && activeDigit <= 9 && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute z-20 h-0 w-0 border-x-[6px] border-x-transparent border-b-[8px] border-b-neutral-500 transition-[left,top] duration-300 ease-in-out ${
            cursorRow
              ? 'top-[6.375rem] sm:top-[7.375rem]'
              : 'top-[2.875rem] sm:top-[3.375rem]'
          }`}
          style={{
            left: `${((activeDigit % 5) + 0.5) * 20}%`,
            transform: 'translateX(-50%)',
          }}
        />
      )}
      {digitStats.percentages.map((pct, digit) => {
        const isSelected = digit === selectedDigit;
        const isHighest = digitStats.totalTicks > 0 && hasDistinctExtremes && pct === maxPct;
        const isLowest = digitStats.totalTicks > 0 && hasDistinctExtremes && pct === minPct;
        const arcColor = isHighest
          ? '#22c55e'
          : isLowest
            ? '#ef4444'
            : null;

        return (
          <div key={digit} className="flex justify-center">
            <button
              type="button"
              aria-label={`${digit}, ${formatPercent(pct, 1, locale)}${activeDigit === digit ? ', current last digit' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onDigitSelect(digit)}
              className="relative flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#e5e5e5] bg-background p-0 text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:h-14 sm:w-14"
            >
              <svg
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  zIndex: 20,
                  pointerEvents: 'none',
                }}
                viewBox="0 0 56 56"
                fill="none"
              >
                {arcColor && digitStats.totalTicks > 0 && (
                  <circle
                    cx="28"
                    cy="28"
                    r="25"
                    stroke={arcColor}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${circumference / 2} ${circumference}`}
                    transform="rotate(180 28 28)"
                  />
                )}
              </svg>
              <span
                className={`relative z-10 flex h-full w-full flex-col items-center justify-center rounded-full ${
                  isSelected ? 'bg-black text-white' : 'bg-background text-foreground'
                }`}
              >
                <span className="text-sm font-bold leading-none sm:text-base">{digit}</span>
                <span
                  className={`mt-0.5 font-mono text-[9px] leading-none sm:text-[10px] ${
                    isSelected ? 'text-white/80' : 'text-muted-foreground'
                  }`}
                >
                  {formatPercent(pct, 1, locale)}
                </span>
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
