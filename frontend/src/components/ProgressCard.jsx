import React from 'react';
import { Card } from './Card';

export function ProgressCard({ title, current, total, unit = '元', subtitle, colorClass = 'bg-[var(--color-brand)]' }) {
  const percentage = Math.min(100, Math.max(0, total > 0 ? (current / total) * 100 : 0));
  
  return (
    <Card className="h-full flex flex-col justify-center">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h3 className="text-sm font-medium text-[var(--color-text-muted)] mb-1">{title}</h3>
          <div className="text-2xl font-bold text-[var(--color-text)] tracking-tight">
            {current.toFixed(2)}<span className="text-sm text-[var(--color-text-muted)] ml-1">{unit}</span>
          </div>
        </div>
        <div className="text-sm text-[var(--color-text-secondary)] font-medium">
          / {total.toFixed(2)}
        </div>
      </div>
      
      <div className="w-full h-2.5 bg-[var(--color-bg-muted)] rounded-full overflow-hidden mb-3">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      {subtitle && (
        <p className="text-xs text-[var(--color-text-secondary)]">{subtitle}</p>
      )}
    </Card>
  );
}
