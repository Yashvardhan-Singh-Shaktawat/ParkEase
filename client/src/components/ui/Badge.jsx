import React from 'react';

const TONES = {
  upcoming: 'bg-jonquil text-ink border-moss',
  active: 'bg-olive text-vanilla border-moss',
  completed: 'bg-vanilla text-moss border-moss',
  cancelled: 'bg-clay text-vanilla border-moss',
  neutral: 'bg-paper text-moss border-moss',
  arylide: 'bg-arylide text-ink border-moss',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill border-2 px-2.5 py-0.5 font-mono text-xs font-medium uppercase tracking-wide ${
        TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

