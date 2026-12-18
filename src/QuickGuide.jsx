// Quick Guide page: 5-step student walkthrough, GP earn/spend rules, interactive demo shortcuts
import React from 'react';
import { Card, Button, SimBadge, Icon } from './ui.jsx';

export default function QuickGuide({ dispatch, onOpenAI }) {
  const steps = [
    {
      num: '01',
      title: 'Student Portal Sign-In & Class Detection',
      desc: 'Log in with your Student ID (e.g. 2026xxxx = 1st Year, 2023xxxx = 4th Year). Your department and class year are parsed automatically.',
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
      title: 'Circular Sharing + AI Course Compatibility',
      desc: 'Every book and study item is scored (0–100%) against your class year and department curriculum. Borrow via QR Pick Up & Return to save TL and CO2.',
      actionLabel: 'Open Circular Tab',
      onAction: () => dispatch({ type: 'SET_TAB', tab: 'circular' }),
    },
    {
      num: '05',
      title: 'Spend GP Rewards & AI Campus Assistant',
      desc: 'Redeem earned Green Points for free coffee, 50% off cafeteria trays, library printing, or campus trees. Ask the floating AI Assistant about occupancy, books, or campus hours anytime.',
      actionLabel: 'Open GP Store',
      onAction: () => dispatch({ type: 'SET_TAB', tab: 'rewards' }),
    },
  ];

  const gpRules = [
    { action: 'Dorm Gear Share (QR)', delta: '+30 GP', positive: true },
    { action: 'Book Exchange (QR)', delta: '+20 GP', positive: true },
    { action: 'Full Eco Break / 80% Portion / Lender', delta: '+15 GP', positive: true },
    { action: 'QR Check-Out / Rescued Meal / Scale <=15%', delta: '+10 GP', positive: true },
    { action: 'Quick Break / 2h Check Confirm / Borrower', delta: '+5 GP', positive: true },
    { action: 'Redeem Campus Perks (Coffee, Meals, Print)', delta: '-25 to -100 GP', positive: false },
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
          One campus ecosystem connecting smart library electricity, zero-waste dining, AI-matched peer reuse, and spendable Green Point rewards.
        </p>
      </div>

      {/* Interactive Demo Shortcuts */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Quick Feature Launcher</h3>
            <p className="text-[11px] text-slate-500">Jump straight to any key flow</p>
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
            onClick={() => dispatch({ type: 'SET_TAB', tab: 'rewards' })}
          >
            3. Spend GP Store
          </Button>
          <Button
            variant="secondary"
            onClick={onOpenAI}
          >
            4. Open AI Chatbot
          </Button>
        </div>
      </Card>

      {/* 5-Step Guide */}
      <Card className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          How It Works in 5 Steps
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
