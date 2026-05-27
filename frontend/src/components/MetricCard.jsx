import React from 'react';
import { Card } from './Card';

export function MetricCard({ title, value, subtitle, icon: Icon, valueColor = 'text-[var(--color-text)]' }) {
  return (
    <Card className="flex flex-col justify-between h-full">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-medium text-[var(--color-text-muted)]">{title}</h3>
        {Icon && <div className="text-[var(--color-text-faint)]"><Icon size={20} /></div>}
      </div>
      <div>
        <div className={`text-3xl font-bold mb-2 tracking-tight ${valueColor}`}>{value}</div>
        {subtitle && <p className="text-xs text-[var(--color-text-secondary)]">{subtitle}</p>}
      </div>
    </Card>
  );
}
