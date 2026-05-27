import React from 'react';

export function StatusPill({ status, label }) {
  const styles = {
    success: 'bg-green-50 text-green-700 border-green-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    neutral: 'bg-gray-50 text-gray-700 border-gray-200',
    brand: 'bg-[#E3EBE6] text-[var(--color-brand)] border-[#C6D8CD]',
  };
  
  const style = styles[status] || styles.neutral;
  
  return (
    <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${style}`}>
      {label}
    </span>
  );
}
