"use client"

import { cn } from "../utils"

interface DigitCardProps {
  digit: number;
  percentage: number;
  isHigh: boolean;
  isSecondHigh: boolean;
  isLow: boolean;
  isSecondLow: boolean;
  isLatest: boolean;
}

export function DigitCard({
  digit,
  percentage,
  isHigh,
  isSecondHigh,
  isLow,
  isSecondLow,
  isLatest,
}: DigitCardProps) {
  const formattedPercentage = percentage % 1 === 0 ? percentage : percentage.toFixed(1);
  const rankingClass = isHigh
    ? "market-analyzer-digit-orb--high"
    : isSecondHigh
      ? "market-analyzer-digit-orb--second-high"
      : isLow
        ? "market-analyzer-digit-orb--low"
        : isSecondLow
          ? "market-analyzer-digit-orb--second-low"
          : "";

  return (
    <div className="market-analyzer-digit-card group" data-digit={digit}>
      <div
        className={cn("market-analyzer-digit-orb", rankingClass, isLatest && "market-analyzer-digit-orb--latest")}
      >
        <span className="market-analyzer-digit-value">
          {digit}
        </span>
        <span className="market-analyzer-digit-percentage">
          {formattedPercentage}%
        </span>
      </div>
    </div>
  );
}
