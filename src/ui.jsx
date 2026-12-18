// Minimal reusable UI primitives: Icon, SimBadge, Card, Button, BottomNav
import React from 'react';

export function Icon({ name, className = 'w-4 h-4' }) {
  const p = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
  };

  if (name === 'leaf') {
    return (
      <svg {...p}>
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    );
  }
  if (name === 'zap') {
    return (
      <svg {...p}>
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    );
  }
  if (name === 'bell') {
    return (
      <svg {...p}>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
    );
  }
  if (name === 'clock') {
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    );
  }
  if (name === 'guide') {
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <path d="M12 17h.01" />
      </svg>
    );
  }
  if (name === 'food') {
    return (
      <svg {...p}>
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
      </svg>
    );
  }
  if (name === 'circular') {
    return (
      <svg {...p}>
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </svg>
    );
  }
  if (name === 'impact') {
    return (
      <svg {...p}>
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    );
  }
  if (name === 'gift') {
    return (
      <svg {...p}>
        <rect x="3" y="8" width="18" height="4" rx="1" />
        <path d="M12 8v13" />
        <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
        <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
      </svg>
    );
  }
  if (name === 'sparkles') {
    return (
      <svg {...p}>
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
      </svg>
    );
  }
  if (name === 'send') {
    return (
      <svg {...p}>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </svg>
    );
  }
  if (name === 'graduation') {
    return (
      <svg {...p}>
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    );
  }
  if (name === 'ticket') {
    return (
      <svg {...p}>
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
        <path d="M13 5v2" />
        <path d="M13 17v2" />
        <path d="M13 11v2" />
      </svg>
    );
  }
  if (name === 'lock') {
    return (
      <svg {...p}>
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    );
  }
  if (name === 'qr') {
    return (
      <svg {...p}>
        <rect width="5" height="5" x="3" y="3" rx="1" />
        <rect width="5" height="5" x="16" y="3" rx="1" />
        <rect width="5" height="5" x="3" y="16" rx="1" />
        <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
        <path d="M12 7v3a2 2 0 0 1-2 2H7" />
        <path d="M12 16v5" />
      </svg>
    );
  }
  if (name === 'book') {
    return (
      <svg {...p}>
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      </svg>
    );
  }
  if (name === 'calculator') {
    return (
      <svg {...p}>
        <rect width="16" height="20" x="4" y="2" rx="2" />
        <line x1="8" x2="16" y1="6" y2="6" />
        <line x1="8" x2="8" y1="11" y2="11.01" />
        <line x1="12" x2="12" y1="11" y2="11.01" />
        <line x1="16" x2="16" y1="11" y2="11.01" />
        <line x1="8" x2="8" y1="15" y2="15.01" />
        <line x1="12" x2="12" y1="15" y2="15.01" />
        <line x1="16" x2="16" y1="15" y2="15.01" />
      </svg>
    );
  }
  if (name === 'charger') {
    return (
      <svg {...p}>
        <path d="M12 22v-5" />
        <path d="M9 8V2" />
        <path d="M15 8V2" />
        <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
      </svg>
    );
  }
  if (name === 'lamp') {
    return (
      <svg {...p}>
        <path d="M8 2h8l4 10H4L8 2Z" />
        <path d="M12 12v6" />
        <path d="M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z" />
      </svg>
    );
  }
  if (name === 'check') {
    return (
      <svg {...p}>
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function SimBadge({ label = 'Simulated Estimate' }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50/90 text-amber-800 border border-amber-200/70 whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
      {label}
    </span>
  );
}

export function Card({ children, className = '' }) {
  return (
    <div
      className={
        'bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 ' +
        className
      }
    >
      {children}
    </div>
  );
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-[#166534] hover:bg-[#14532d] text-white shadow-xs',
    secondary: 'bg-[#22C55E] hover:bg-[#16a34a] text-white shadow-xs',
    amber: 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-[#F59E0B]/40',
    danger: 'bg-red-50 hover:bg-red-100 text-[#EF4444] border border-red-200/60',
    dark: 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs',
    ghost: 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/70',
  };
  return (
    <button
      {...props}
      className={
        'px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 active:scale-[0.98] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ' +
        (styles[variant] || styles.primary) +
        ' ' +
        className
      }
    >
      {children}
    </button>
  );
}

export function BottomNav({ activeTab, onSelect, hasActiveCheck }) {
  const tabs = [
    { id: 'energy', label: 'Energy', icon: 'zap' },
    { id: 'check', label: 'Check', icon: 'clock', alert: hasActiveCheck },
    { id: 'food', label: 'Food', icon: 'food' },
    { id: 'circular', label: 'Circular', icon: 'circular' },
    { id: 'rewards', label: 'Spend GP', icon: 'gift' },
    { id: 'impact', label: 'Impact', icon: 'impact' },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 pointer-events-none">
      <div className="max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-slate-200/80 pointer-events-auto shadow-[0_-4px_16px_rgba(15,23,42,0.04)]">
        <div className="grid grid-cols-6 px-1 py-1.5">
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onSelect(t.id)}
                className={
                  'relative py-2 rounded-xl flex flex-col items-center justify-center gap-1 text-[9.5px] font-semibold transition-colors cursor-pointer ' +
                  (active ? 'text-[#166534] bg-[#F7FAF7]' : 'text-slate-400 hover:text-slate-700')
                }
              >
                {active && (
                  <span className="absolute top-0.5 w-4 h-0.5 rounded-full bg-[#166534]" />
                )}
                <div className="relative">
                  <Icon name={t.icon} className="w-4 h-4" />
                  {t.alert && (
                    <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#EF4444] animate-ping" />
                  )}
                  {t.alert && (
                    <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#EF4444]" />
                  )}
                </div>
                <span className="truncate max-w-full px-0.5">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
