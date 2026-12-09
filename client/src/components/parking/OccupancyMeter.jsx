import React from 'react';

export function OccupancyMeter({ ratio = 0.5, showLabel = true, className = '' }) {
  const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  const filledCount = Math.round(pct / 10);

  let fillClass = 'bg-olive';
  if (pct >= 85) {
    fillClass = 'bg-moss hatch';
  } else if (pct >= 60) {
    fillClass = 'bg-jonquil';
  }

  return (
    <div className={className}>
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
          <span className="uppercase tracking-wider text-moss/80">Occupancy</span>
          <span className="font-medium text-moss">{pct}% full</span>
        </div>
      )}
      <div
        className="grid grid-cols-10 gap-1"
        role="img"
        aria-label={`Occupancy ${pct} percent`}
      >
        {Array.from({ length: 10 }, (_, idx) => (
          <span
            key={idx}
            className={`h-2.5 rounded-[2px] border border-moss ${
              idx < filledCount ? fillClass : 'bg-paper'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

