import React from 'react';

export function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`rounded-sm border-2 border-moss bg-vanilla p-5 shadow-hard-sm ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-moss/20 pb-3">
        <div>
          <h3 className="font-display text-xl font-bold text-moss">{title}</h3>
          {subtitle && (
            <p className="mt-1 font-mono text-xs uppercase tracking-wider text-moss/75">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

