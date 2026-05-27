import React from 'react';

export function Card({ children, className = '', noPadding = false }) {
  return (
    <div className={`bg-white rounded-[24px] border border-[var(--color-border)] shadow-sm ${noPadding ? '' : 'p-6 sm:p-8'} ${className}`}>
      {children}
    </div>
  );
}
