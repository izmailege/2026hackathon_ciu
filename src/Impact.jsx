// Impact tab: Before vs After metrics with Simulated Estimate badges, expandable Assumptions, GP Ledger & Spend CTA
import React, { useMemo, useState } from 'react';
import { calculateImpact, calculateTodayEarnedGP, calculateGPBalance } from './logic.js';
import { DAILY_GP_CAP } from './data.js';
import { Card, Button, SimBadge } from './ui.jsx';

function MetricRow({ label, before, after, savedLabel, assumption }) {
  const [open, setOpen] = useState(false);
  const ratio = Math.min(100, Math.max(8, Math.round((after / Math.max(1, before)) * 100)));

  return (
    <div className="py-3 first:pt-0 last:pb-0 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-800">{label}</span>
        <SimBadge />
      </div>

      <div className="flex items-baseline justify-between text-xs tabular-nums">
        <span className="text-slate-400 line-through">{before}</span>
        <span className="text-sm font-extrabold text-[#166534]">{after}</span>
        <span className="text-[11px] font-bold text-[#166534] bg-[#F7FAF7] px-2 py-0.5 rounded-full border border-[#22C55E]/30">
          {savedLabel}
        </span>
      </div>

      {/* Visual Before (full gray track) vs After (green bar) */}
      <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
          style={{ width: ratio + '%' }}
        />
      </div>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-[10px] font-semibold text-slate-400 hover:text-[#166534] cursor-pointer"
      >
        {open ? 'Hide Assumptions ▴' : 'Show Assumptions ▾'}
      </button>

      {open && (
        <p className="text-[11px] text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 leading-relaxed animate-fade-up">
          {assumption}
        </p>
      )}
    </div>
  );
}

export default function Impact({ state, dispatch }) {
  const impact = useMemo(() => calculateImpact(state), [state]);
  const todayEarned = useMemo(() => calculateTodayEarnedGP(state.ledger), [state.ledger]);
  const gpBalance = useMemo(() => calculateGPBalance(state.ledger), [state.ledger]);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Quick Spend GP Banner */}
      <Card className="bg-[#F7FAF7] border-[#22C55E]/40 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-slate-900">Your Green Points: {gpBalance} GP</div>
          <p className="text-[11px] text-slate-600">
            Redeem for free coffee, cafeteria discounts, library prints & tree planting.
          </p>
        </div>
        <Button
          variant="primary"
          className="shrink-0"
          onClick={() => dispatch({ type: 'SET_TAB', tab: 'rewards' })}
        >
          Spend GP →
        </Button>
      </Card>

      {/* Student Impact */}
      <Card className="space-y-1">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold text-slate-900">Student Impact (Before vs After)</h2>
          <span className="text-[10px] text-slate-400">Updates live</span>
        </div>

        <div className="divide-y divide-slate-100">
          <MetricRow
            label="Monthly Campus Spend (TL/month)"
            before={impact.student.beforeTL + ' TL'}
            after={impact.student.afterTL + ' TL'}
            savedLabel={'-' + impact.student.savedTL + ' TL/mo'}
            assumption="Baseline assumes 3,200 TL/month across full-price meals and new study gear. Rescued meals, 80% portions, and circular sharing reduce monthly spend directly."
          />
          <MetricRow
            label="Daily Friction Time (minutes/day)"
            before={impact.student.beforeMins + ' min'}
            after={impact.student.afterMins + ' min'}
            savedLabel={'-' + impact.student.savedMins + ' min/day'}
            assumption="Baseline assumes 26 min/day lost hunting for desks and waiting in long cafeteria queues. Smart routing and pre-reserved desks cut daily wait time."
          />
        </div>
      </Card>

      {/* Campus 1,000-Student Impact */}
      <Card className="space-y-1">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold text-slate-900">Campus Impact (1,000 Students / Week)</h2>
          <SimBadge />
        </div>

        <div className="divide-y divide-slate-100">
          <MetricRow
            label="Library Electricity (kWh/week)"
            before={impact.campus.beforeKwh + ' kWh'}
            after={impact.campus.afterKwh + ' kWh'}
            savedLabel={'-' + impact.campus.savedKwh + ' kWh'}
            assumption="kWh = W × hours / 1000. Locking Floors 2–3 below 85% occupancy, 2-hour presence auto-cutoffs, and Eco Breaks cut idle desk & HVAC waste."
          />
          <MetricRow
            label="Cafeteria Food Waste (kg/week)"
            before={impact.campus.beforeFoodKg + ' kg'}
            after={impact.campus.afterFoodKg + ' kg'}
            savedLabel={'-' + impact.campus.savedFoodKg + ' kg'}
            assumption="Extrapolates 80% Smart Portion adoption, rescued meal orders, and <=15% Smart Scale compliance across 1,000 active students."
          />
          <MetricRow
            label="Carbon Emissions (kg CO2/week)"
            before={impact.campus.beforeCO2 + ' kg'}
            after={impact.campus.afterCO2 + ' kg'}
            savedLabel={'-' + impact.campus.savedCO2 + ' kg CO2'}
            assumption="Calculated using grid factor 0.42 kg CO2/kWh + 2.5 kg CO2/kg avoided food waste + circular item manufacturing CO2 savings."
          />
        </div>
      </Card>

      {/* Green Points Ledger */}
      <Card className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">GP Transaction Ledger</h3>
          <span className="text-[11px] font-semibold text-[#166534] tabular-nums">
            Today: {todayEarned}/{DAILY_GP_CAP} GP
          </span>
        </div>

        <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto pr-1">
          {state.ledger.map((tx) => (
            <div key={tx.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-medium text-slate-800 truncate">{tx.label}</div>
                <div className="text-[10px] text-slate-400">{tx.ts}</div>
              </div>
              <span
                className={
                  'font-bold tabular-nums shrink-0 ' +
                  (tx.delta >= 0 ? 'text-[#166534]' : 'text-[#EF4444]')
                }
              >
                {tx.delta >= 0 ? '+' + tx.delta : tx.delta} GP
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Limitations Card */}
      <Card className="bg-slate-50/90 border-slate-200 space-y-1.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Limitations & Disclosure
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          This prototype runs entirely in-browser without physical smart-desk power relays, BMS/HVAC controls, cafeteria tray scales, or live university push/SSO servers. All electrical switching, 2-hour notifications, QR verifications, AI recommendations, and 1,000-student projections are <strong>Simulated Estimates</strong> designed to validate UX and constraint rules prior to a hardware pilot.
        </p>
      </Card>
    </div>
  );
}
