import React from 'react';
import { STATUS_META } from '../lib/loadSiteData';
import type { ProjectStatus } from '../types/portfolio';

interface StatusBadgeProps {
  status: ProjectStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'sm',
}) => {
  const meta = STATUS_META[status];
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
          status === 'active' ? 'animate-pulse' : ''
        }`}
      />
      {meta.label}
    </span>
  );
};
