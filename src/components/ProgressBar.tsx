import React from 'react';
import { STATUS_META } from '../lib/loadSiteData';
import type { ProjectStatus } from '../types/portfolio';

interface ProgressBarProps {
  progress: number;
  status: ProjectStatus;
  showLabel?: boolean;
  labelText?: string;
  height?: 'sm' | 'md';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  status,
  showLabel = true,
  labelText = '完成度',
  height = 'sm',
}) => {
  const meta = STATUS_META[status];
  const safe = Math.max(0, Math.min(100, progress));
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
