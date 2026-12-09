import React from 'react';

export function StatTile({ label, value, sub, accent = 'vanilla', className = '' }) {
  const bgMap = {
    vanilla: 'bg-vanilla text-moss',
    jonquil: 'bg-jonquil text-ink',
    arylide: 'bg-arylide text-ink',
    olive: 'bg-olive text-vanilla',
    moss: 'bg-moss text-vanilla',
  };

  return (
    <div
      className={`rounded-none border-2 border-moss p-5 shadow-hard-sm ${bgMap[accent] || bgMap.vanilla} ${className}`}
    >
      <p className="font-mono text-xs uppercase tracking-widest opacity-85">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold leading-none">{value}</p>
      {sub && <p className="mt-2 text-xs font-medium opacity-85">{sub}</p>}
    </div>
  );
}

