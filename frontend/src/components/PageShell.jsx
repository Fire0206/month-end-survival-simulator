import React from 'react';

export function PageShell({ children, title, action }) {
  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <main className="pl-64 flex justify-center">
        <div className="w-full max-w-[1180px] px-12 py-12">
          {title && (
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">{title}</h2>
              {action && <div>{action}</div>}
            </div>
          )}
          <div className="space-y-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
