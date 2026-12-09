import React from 'react';
import { Button } from './Button';

export function EmptyState({
  title = 'No matching parking lots',
  description = 'Try clearing one or two filters or switching to another zone.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border-2 border-moss bg-vanilla px-6 py-12 text-center shadow-hard-sm">
      <svg
        width="120"
        height="84"
        viewBox="0 0 120 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mb-5"
      >
        <rect x="6" y="14" width="108" height="58" rx="4" fill="#FBF6DF" stroke="#254E06" strokeWidth="2" />
        <line x1="34" y1="14" x2="34" y2="72" stroke="#254E06" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="62" y1="14" x2="62" y2="72" stroke="#254E06" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="90" y1="14" x2="90" y2="72" stroke="#254E06" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="39" y="28" width="18" height="30" rx="2" fill="#EAC800" stroke="#254E06" strokeWidth="2" />
        <circle cx="98" cy="20" r="10" fill="#EAD465" stroke="#254E06" strokeWidth="2" />
        <path d="M94 20H102M98 16V24" stroke="#254E06" strokeWidth="2" strokeLinecap="square" />
      </svg>
      <h3 className="font-display text-2xl font-bold text-moss">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-moss/85">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

