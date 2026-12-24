import React from 'react';
import { IDEA_STATUS_META } from '../lib/loadSiteData';
import type { IdeaStatus } from '../types/portfolio';

interface IdeaStatusBadgeProps {
  status: IdeaStatus;
  size?: 'sm' | 'md';
}

export const IdeaStatusBadge: React.FC<IdeaStatusBadgeProps> = ({
  status,
  size = 'sm',
}) => {
  const meta = IDEA_STATUS_META[status];
  const sizeClass =
    size === 'md'
      ? 'px-3 py-1 text-xs gap-2'
      : 'px-2.5 py-0.5 text-[11px] gap-1.5';

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border font-medium tracking-tight ${sizeClass} ${meta.badgeClass}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${meta.dotClass} ${
          status === 'exploring' || status === 'ready' ? 'animate-pulse' : ''
        }`}
      />
      {meta.label}
    </span>
  );
};

interface IdeaMaturityRingProps {
  maturity: number;
  status: IdeaStatus;
  size?: number;
  strokeWidth?: number;
}

export const IdeaMaturityRing: React.FC<IdeaMaturityRingProps> = ({
  maturity,
  status,
  size = 46,
  strokeWidth = 3.25,
}) => {
  const safe = Math.max(0, Math.min(100, Math.round(maturity)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - safe / 100);
  const strokeColor = IDEA_STATUS_META[status].ringStroke;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`方案成熟度 ${safe}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-black/[0.07] dark:text-white/[0.11]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <span className="absolute text-[10px] font-semibold tabular-nums tracking-tight text-apple-ink dark:text-apple-darkInk">
        {safe}%
      </span>
    </div>
  );
};

interface IdeaMaturityBarProps {
  maturity: number;
  status: IdeaStatus;
  showLabel?: boolean;
  labelText?: string;
  height?: 'sm' | 'md';
}

export const IdeaMaturityBar: React.FC<IdeaMaturityBarProps> = ({
  maturity,
  status,
  showLabel = true,
  labelText = '方案成熟度',
  height = 'sm',
}) => {
  const meta = IDEA_STATUS_META[status];
  const safe = Math.max(0, Math.min(100, Math.round(maturity)));
  const trackHeight = height === 'md' ? 'h-2' : 'h-1.5';

  return (
    <div className="w-full">
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-apple-inkTertiary dark:text-apple-darkInkSecondary">
            {labelText}
          </span>
          <span className="font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
            {safe}%
          </span>
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.1] ${trackHeight}`}
        role="progressbar"
        aria-valuenow={safe}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${meta.barClass}`}
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
};
