import React from 'react';

export function Chip({ children, active = false, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-pill border-2 border-moss px-4 py-1.5 text-sm font-semibold transition-colors ${
        active
          ? 'bg-jonquil text-ink shadow-hard-sm'
          : 'bg-paper text-moss hover:bg-arylide'
      } ${className}`}
    >
      {children}
    </button>
  );
}

