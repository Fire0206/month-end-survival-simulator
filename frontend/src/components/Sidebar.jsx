import React from 'react';
import { Moon } from 'lucide-react';

export function Sidebar({ navItems, currentPath, onSeed, seeding }) {
  return (
    <aside className="w-64 border-r border-[var(--color-border)] bg-[var(--color-bg-sidebar)] h-screen flex flex-col fixed left-0 top-0">
      <div className="p-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[var(--color-brand)] flex items-center justify-center text-white">
          <Moon size={18} strokeWidth={2.5} />
        </div>
        <h1 className="font-bold text-lg text-[var(--color-text)] tracking-wide">月末生存</h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map(item => {
          const isActive = currentPath === item.path;
          return (
            <a
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-[12px] transition-colors text-sm font-medium ${
                isActive 
                  ? 'bg-white text-[var(--color-brand)] shadow-sm' 
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]'
              }`}
            >
              {item.icon}
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--color-border-light)]">
        <button 
          onClick={onSeed}
          disabled={seeding}
          className="w-full py-2.5 px-4 text-xs font-medium bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)] rounded-xl hover:bg-[var(--color-bg-hover)] transition-colors disabled:opacity-50"
        >
          {seeding ? '加载中...' : '加载示例数据'}
        </button>
      </div>
    </aside>
  );
}
