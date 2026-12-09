import React from 'react';

function cellTone(val) {
  if (val >= 0.85) return 'bg-moss text-vanilla';
  if (val >= 0.65) return 'bg-olive text-vanilla';
  if (val >= 0.45) return 'bg-jonquil text-ink';
  if (val >= 0.25) return 'bg-arylide text-ink';
  return 'bg-paper text-moss';
}

export function Heatmap({ rows = [] }) {
  const hours = Array.from({ length: 24 }, (_, h) => h);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[740px]">
        <div className="mb-2 grid grid-cols-[180px_repeat(24,minmax(0,1fr))] gap-1 font-mono text-[10px] text-moss/80">
          <span className="uppercase tracking-wider">Facility</span>
          {hours.map((h) => (
            <span key={h} className="text-center">
              {String(h).padStart(2, '0')}
            </span>
          ))}
        </div>

        <div className="space-y-1.5">
          {rows.map((row) => (
            <div
              key={row.slug}
              className="grid grid-cols-[180px_repeat(24,minmax(0,1fr))] items-center gap-1"
            >
              <span className="truncate pr-2 text-xs font-semibold text-moss" title={row.lotName}>
                {row.lotName}
              </span>
              {row.hours.map((val, h) => (
                <div
                  key={h}
                  title={`${row.lotName} at ${String(h).padStart(2, '0')}:00 — ${Math.round(val * 100)}% full`}
                  className={`flex h-6 items-center justify-center rounded-[2px] border border-moss/30 font-mono text-[9px] ${cellTone(val)}`}
                >
                  {Math.round(val * 100)}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-end gap-3 font-mono text-[11px] text-moss">
          <span>Calm</span>
          <span className="h-3.5 w-5 border border-moss bg-paper" />
          <span className="h-3.5 w-5 border border-moss bg-arylide" />
          <span className="h-3.5 w-5 border border-moss bg-jonquil" />
          <span className="h-3.5 w-5 border border-moss bg-olive" />
          <span className="h-3.5 w-5 border border-moss bg-moss" />
          <span>Peak</span>
        </div>
      </div>
    </div>
  );
}

