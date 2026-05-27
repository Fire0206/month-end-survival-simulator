import React from 'react';

export function SectionHeader({ title, description, action }) {
  return (
    <div className="flex justify-between items-end mb-6">
      <div>
        <h3 className="text-lg font-bold text-[var(--color-text)] tracking-tight">{title}</h3>
        {description && <p className="text-sm text-[var(--color-text-secondary)] mt-1">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
