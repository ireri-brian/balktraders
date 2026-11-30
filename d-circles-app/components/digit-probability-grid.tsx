'use client';

import { useEffect, useRef } from 'react';
import { useAppTranslations } from '@/components/custom/i18n-provider';
import { formatPercent } from '@/lib/locale-format';
import type { ContractMode, DigitOutcomeFlash, DigitStats, DigitTradeHighlight } from '../lib/types';

interface DigitProbabilityGridProps {
  digitStats: DigitStats;
  selectedDigit: number;
  activeDigit: number | null;
  onDigitSelect: (digit: number) => void;
  tradeHighlights?: DigitTradeHighlight[];
  outcomeFlash?: DigitOutcomeFlash | null;
}

export function isDigitWinningForContract(
  digit: number,
  contractMode: ContractMode,
  selectedDigit: number
): boolean {
  switch (contractMode) {
    case 'DIGITMATCH':
      return digit === selectedDigit;
    case 'DIGITDIFF':
      return digit !== selectedDigit;
    case 'DIGITOVER':
      return digit > selectedDigit;
    case 'DIGITUNDER':
      return digit < selectedDigit;
    case 'DIGITEVEN':
      return digit % 2 === 0;
    case 'DIGITODD':
      return digit % 2 !== 0;
  }
}

export function DigitProbabilityGrid({
  digitStats,
  selectedDigit,
  activeDigit,
  onDigitSelect,
  tradeHighlights = [],
  outcomeFlash = null,
}: DigitProbabilityGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const { locale } = useAppTranslations();
  const maxPct = Math.max(...digitStats.percentages);
  const minPct = Math.min(...digitStats.percentages);
  const circumference = 2 * Math.PI * 25;
  const hasDistinctExtremes = maxPct !== minPct;
  const cursorRow = activeDigit !== null && activeDigit >= 5;

  useEffect(() => {
    if (!outcomeFlash) return;
    const circle = gridRef.current?.querySelector<HTMLButtonElement>(
      `[data-outcome-token="${outcomeFlash.token}"]`
    );
    if (!circle || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const color = outcomeFlash.won ? '37, 99, 235' : '220, 38, 38';
    const keyframes: Keyframe[] = outcomeFlash.won
      ? [
          { transform: 'scale(1)', boxShadow: `0 0 0 0 rgba(${color}, 0)` },
          {
            transform: 'scale(1.9)',
            boxShadow: `0 0 0 14px rgba(${color}, 0.62), 0 0 54px 26px rgba(${color}, 1)`,
            offset: 0.55,
          },
          { transform: 'scale(1)', boxShadow: `0 0 0 0 rgba(${color}, 0)` },
        ]
      : [
        { transform: 'scale(1) rotate(0deg)', boxShadow: `0 0 0 0 rgba(${color}, 0)` },
        {
          transform: 'scale(1.75) rotate(-12deg)',
          boxShadow: `0 0 0 12px rgba(${color}, 0.62), 0 0 48px 24px rgba(${color}, 1)`,
          offset: 0.18,
        },
        {
          transform: 'scale(1.45) rotate(12deg)',
          boxShadow: `0 0 0 16px rgba(${color}, 0.32), 0 0 36px 16px rgba(${color}, 0.82)`,
          offset: 0.34,
        },
        {
          transform: 'scale(1.8) rotate(-10deg)',
          boxShadow: `0 0 0 10px rgba(${color}, 0.68), 0 0 54px 26px rgba(${color}, 1)`,
          offset: 0.52,
        },
        {
          transform: 'scale(1.5) rotate(10deg)',
          boxShadow: `0 0 0 15px rgba(${color}, 0.36), 0 0 38px 18px rgba(${color}, 0.86)`,
          offset: 0.7,
        },
        {
          transform: 'scale(1.7) rotate(-7deg)',
          boxShadow: `0 0 0 9px rgba(${color}, 0.56), 0 0 46px 22px rgba(${color}, 0.96)`,
          offset: 0.86,
        },
        { transform: 'scale(1) rotate(0deg)', boxShadow: `0 0 0 0 rgba(${color}, 0)` },
      ];
    const animation = circle.animate(keyframes, {
      duration: outcomeFlash.won ? 1000 : 300,
      easing: 'cubic-bezier(0.2, 1.4, 0.4, 1)',
    });

    return () => animation.cancel();
  }, [outcomeFlash]);

  return (
    <div ref={gridRef} className="relative grid w-full grid-cols-5 place-items-center gap-y-2 pb-2">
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
        const isTradeHighlight = tradeHighlights.some(({ contractMode, selectedDigit: target }) =>
          isDigitWinningForContract(digit, contractMode, target)
        );
        const isOutcomeDigit = outcomeFlash?.digit === digit;
        const isHighest = digitStats.totalTicks > 0 && hasDistinctExtremes && pct === maxPct;
        const isLowest = digitStats.totalTicks > 0 && hasDistinctExtremes && pct === minPct;
        const arcColor = isHighest
          ? '#22c55e'
          : isLowest
            ? '#ef4444'
            : null;

        return (
          <div
            key={digit}
            className={`flex justify-center ${isOutcomeDigit ? 'relative z-40' : ''}`}
          >
            <button
              type="button"
              data-outcome-token={isOutcomeDigit ? outcomeFlash.token : undefined}
              aria-label={`${digit}, ${formatPercent(pct, 1, locale)}${activeDigit === digit ? ', current last digit' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onDigitSelect(digit)}
              style={
                isOutcomeDigit
                  ? {
                      backgroundColor: outcomeFlash.won ? '#2563eb' : '#dc2626',
                      borderColor: outcomeFlash.won ? '#2563eb' : '#dc2626',
                      color: '#fff',
                    }
                  : undefined
              }
              className={`relative flex h-12 w-12 items-center justify-center rounded-full border-4 p-0 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:h-14 sm:w-14 ${
                !isOutcomeDigit && isTradeHighlight
                    ? 'border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-950/40'
                    : !isOutcomeDigit
                      ? 'border-[#e5e5e5] bg-background'
                      : ''
              }`}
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
                  isOutcomeDigit
                    ? 'bg-transparent text-white'
                    : isSelected
                    ? 'bg-black text-white'
                    : isTradeHighlight
                      ? 'bg-green-50 text-green-950 dark:bg-green-950/40 dark:text-green-100'
                      : 'bg-background text-foreground'
                }`}
              >
                <span className="text-sm font-bold leading-none sm:text-base">{digit}</span>
                <span
                  className={`mt-0.5 font-mono text-[9px] leading-none sm:text-[10px] ${
                    isOutcomeDigit ? 'text-white/90' : isSelected ? 'text-white/80' : 'text-muted-foreground'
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
