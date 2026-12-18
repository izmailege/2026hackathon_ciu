// Quick Guide page: 4-step student walkthrough, GP rules cheat sheet, interactive demo shortcuts
import React from 'react';
import { Card, Button, SimBadge, Icon } from './ui.jsx';

export default function QuickGuide({ dispatch }) {
  const steps = [
    {
      num: '01',
      title: 'Student Portal Sign-In',
      desc: 'Log in with your Student ID or .edu email. Your department is fetched automatically to support smart floor allocation.',
      actionLabel: null,
    },
    {
      num: '02',
      title: 'Smart Library & 2-Hour Check',
      desc: 'Floors 2–3 stay locked (0W) until Floor 1 reaches 85%. Scan QR to power on your desk; every 2 hours you get a 02:00 presence check so forgotten desks never waste power.',
      actionLabel: 'Open Check Page',
      onAction: () => dispatch({ type: 'SET_TAB', tab: 'check' }),
    },
    {
      num: '03',
      title: 'Meal Finder & Smart Scale',
      desc: 'Enter your break minutes and budget. Venues are filtered by total = 2×walk + queue + eat. Take 80% Smart Portions (+15 GP) and keep tray leftovers <=15% (+10 GP).',
      actionLabel: 'Open Food Tab',
      onAction: () => dispatch({ type: 'SET_TAB', tab: 'food' }),
    },
    {
      num: '04',
      title: 'Circular Campus Exchange',
      desc: 'Borrow or lend textbooks, calculators, chargers, and dorm lamps via QR Pick Up & Return to save money, cut CO2, and earn Green Points.',
      actionLabel: 'Open Circular Tab',
      onAction: () => dispatch({ type: 'SET_TAB', tab: 'circular' }),
    },
  ];

  const gpRules = [
    { action: 'Dorm Gear Share (QR)', delta: '+30 GP', positive: true },
    { action: 'Book Exchange (QR)', delta: '+20 GP', positive: true },
    { action: 'Full Eco Break / 80% Portion / Lender', delta: '+15 GP', positive: true },
    { action: 'QR Check-Out / Rescued Meal / Scale <=15%', delta: '+10 GP', positive: true },
    { action: 'Quick Break / 2h Check Confirm / Borrower', delta: '+5 GP', positive: true },
    { action: 'No-Show (Desk released at 0W)', delta: '-5 GP', positive: false },
    { action: 'Overtime / 2h Timeout / Scale >15%', delta: '-10 GP', positive: false },
  ];

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Intro Hero */}
      <div className="bg-[#166534] text-white rounded-2xl border border-[#14532d] shadow-xs p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white px-2.5 py-1 rounded-full">
            Quick Guide
          </span>
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_TAB', tab: 'energy' })}
            className="text-xs font-semibold text-emerald-50 hover:text-white cursor-pointer"
          >
            Back to App →
          </button>
        </div>
        <h2 className="text-lg font-bold tracking-tight text-white">Welcome to InCampus</h2>
        <p className="text-xs text-emerald-50/95 leading-relaxed">
          One campus ecosystem connecting smart library electricity, zero-waste dining, and peer reuse through verified Green Points.
        </p>
      </div>

      {/* Interactive 90-Second Demo Shortcuts */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">90-Second Demo Launcher</h3>
            <p className="text-[11px] text-slate-500">Jump straight to any key jury moment</p>
          </div>
          <SimBadge />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="primary"
            onClick={() => dispatch({ type: 'APPLY_SCENARIO_A', targetTab: 'energy' })}
          >
            1. Scenario A (120m)
          </Button>
          <Button
            variant="amber"
            onClick={() => dispatch({ type: 'TRIGGER_2H_CHECK', openCheckPage: true })}
          >
            2. 2h Check (02:00)
          </Button>
          <Button
            variant="dark"
            onClick={() => dispatch({ type: 'APPLY_SCENARIO_B', targetTab: 'food' })}
          >
            3. Scenario B (15m)
          </Button>
          <Button
            variant="ghost"
            onClick={() => dispatch({ type: 'SET_TAB', tab: 'impact' })}
          >
            4. Impact Summary
          </Button>
        </div>
      </Card>

      {/* 4-Step Guide */}
      <Card className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          How It Works in 4 Steps
        </h3>
        <div className="divide-y divide-slate-100">
          {steps.map((s) => (
            <div key={s.num} className="py-3 first:pt-0 last:pb-0 flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#F7FAF7] border border-[#22C55E]/30 text-[#166534] text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                {s.num}
              </div>
              <div className="space-y-1 flex-1">
                <div className="text-xs font-bold text-slate-900">{s.title}</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{s.desc}</p>
                {s.actionLabel && (
                  <button
                    type="button"
                    onClick={s.onAction}
                    className="text-[11px] font-semibold text-[#166534] hover:underline pt-0.5 cursor-pointer"
                  >
                    {s.actionLabel} →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Green Points Cheat Sheet */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Green Points (GP) Rules
          </h3>
          <span className="text-[10px] font-semibold text-[#166534]">Max 60 GP / day</span>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {gpRules.map((r, idx) => (
            <div key={idx} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
              <span className="text-slate-700">{r.action}</span>
              <span
                className={
                  'font-bold tabular-nums shrink-0 ' +
                  (r.positive ? 'text-[#166534]' : 'text-[#EF4444]')
                }
              >
                {r.delta}
              </span>
            </div>
          ))}
        </div>

        <div className="bg-[#F7FAF7] border border-slate-200/60 rounded-xl p-2.5 flex items-center justify-between text-[11px] text-slate-600">
          <span><strong>Starter</strong> &lt;100</span>
          <span><strong>Builder</strong> 100–299</span>
          <span><strong>Guardian</strong> 300+</span>
        </div>
      </Card>

      {/* Fairness & Transparency Note */}
      <Card className="bg-slate-50/80 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <Icon name="info" className="w-3.5 h-3.5 text-[#166534]" />
          <span>Fairness & Privacy Promise</span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          Basic library and cafeteria access is never blocked by a low GP balance. No continuous GPS tracking is required—QR check-in/out and 2-hour notifications are sufficient.
        </p>
      </Card>
    </div>
  );
}
