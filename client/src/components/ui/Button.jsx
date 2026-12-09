import React from 'react';

const VARIANTS = {
  primary: 'bg-jonquil text-ink border-2 border-moss shadow-hard-sm hover:bg-arylide active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  secondary: 'bg-olive text-vanilla border-2 border-moss shadow-hard-sm hover:bg-moss active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  outline: 'bg-vanilla text-moss border-2 border-moss hover:bg-arylide',
  ghost: 'bg-transparent text-moss border-2 border-transparent hover:border-moss hover:bg-vanilla',
  danger: 'bg-clay text-vanilla border-2 border-moss shadow-hard-sm hover:opacity-90',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-6 py-3.5 text-lg',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-sm font-sans font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

