// Food tab: Meal router, clear time pills, portion nudge, visual smart scale gauge
import React, { useMemo } from 'react';
import { mealRouter, calcLast3AvgLeftover } from './logic.js';
import { Card, Button, SimBadge } from './ui.jsx';

export default function Food({ state, dispatch }) {
  const { foodInputs, venues, mealHistory, nudgeAccepted, smartScalePct, lastScaleFeedback } = state;

  const { eligible, eliminated } = useMemo(
    () => mealRouter(venues, foodInputs.breakMinutes, foodInputs.budgetTL),
    [venues, foodInputs.breakMinutes, foodInputs.budgetTL]
  );

  const avgLeftover = useMemo(() => calcLast3AvgLeftover(mealHistory), [mealHistory]);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Break & Budget Controls */}
      <Card className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Meal Finder</h2>
            <p className="text-[11px] text-slate-500">total = 2×walk + queue + eat</p>
          </div>
          <SimBadge />
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Break</span>
              <span className="font-bold text-[#166534] tabular-nums">{foodInputs.breakMinutes} min</span>
            </div>
            <input
              type="range"
              min={5}
              max={120}
              step={5}
              value={foodInputs.breakMinutes}
              onChange={(e) =>
                dispatch({ type: 'UPDATE_FOOD_INPUTS', patch: { breakMinutes: Number(e.target.value) } })
              }
              className="w-full eco-slider"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Budget</span>
              <span className="font-bold text-[#166534] tabular-nums">{foodInputs.budgetTL} TL</span>
            </div>
            <input
              type="range"
              min={40}
              max={150}
              step={5}
              value={foodInputs.budgetTL}
              onChange={(e) =>
                dispatch({ type: 'UPDATE_FOOD_INPUTS', patch: { budgetTL: Number(e.target.value) } })
              }
              className="w-full eco-slider"
            />
          </div>
        </div>
      </Card>

      {/* Eligible Venues */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#166534]">
            Best Matches ({eligible.length})
          </h3>
        </div>

        {eligible.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            No venues fit {foodInputs.breakMinutes} min and {foodInputs.budgetTL} TL.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {eligible.map((v) => (
              <div key={v.id} className="py-3 first:pt-0 last:pb-0 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{v.item}</div>
                    <div className="text-xs text-slate-500">{v.name}</div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10px] font-medium tabular-nums">
                      <span className="px-2 py-0.5 rounded-md bg-[#F7FAF7] text-[#166534] font-bold border border-[#22C55E]/30">
                        {v.totalTime} min total
                      </span>
                      <span className="text-slate-400">
                        2×{v.walk}m walk + {v.queue}m queue + {v.eat}m eat
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-sm font-bold text-[#166534]">{v.price} TL</div>
                    {v.isRescued && (
                      <div className="text-[10px] font-semibold text-[#166534] mt-0.5">
                        {v.rescuedStock} rescued left
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => dispatch({ type: 'ORDER_VENUE', venueId: v.id })}
                >
                  {v.isRescued ? 'Claim Rescued Meal (+10 GP)' : 'Select Meal'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Eliminated Venues */}
      {eliminated.length > 0 && (
        <Card className="bg-slate-50/80 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Filtered Out ({eliminated.length})
          </h3>
          <div className="divide-y divide-slate-200/70">
            {eliminated.map((v) => (
              <div key={v.id} className="py-2 first:pt-0 last:pb-0 space-y-0.5">
                <div className="flex justify-between text-xs font-semibold text-slate-700 tabular-nums">
                  <span>{v.name} · {v.item}</span>
                  <span className="text-slate-500">{v.price} TL · {v.totalTime}m</span>
                </div>
                {v.reasons.map((r, idx) => (
                  <div key={idx} className="text-[11px] text-[#EF4444]">
                    {r}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Smart Portion Nudge */}
      {avgLeftover > 20 && (
        <Card className="bg-amber-50/70 border-[#F59E0B]/40 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-950">Smart Portion Nudge</span>
            <SimBadge />
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            Last 3 meals averaged <strong>{avgLeftover}% leftover</strong>. Pick an <strong>80% portion</strong> today for <strong>+15 GP</strong>.
          </p>
          <Button
            variant={nudgeAccepted ? 'secondary' : 'primary'}
            className="w-full"
            disabled={nudgeAccepted}
            onClick={() => dispatch({ type: 'ACCEPT_PORTION_NUDGE' })}
          >
            {nudgeAccepted ? '80% Portion Active (+15 GP)' : 'Switch to 80% Portion (+15 GP)'}
          </Button>
        </Card>
      )}

      {/* Smart Scale with 15% Cutoff Gauge */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">Smart Tray Scale</h3>
          <SimBadge />
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between tabular-nums">
            <span className="text-slate-500">Leftover Weight</span>
            <span className={'font-bold ' + (smartScalePct <= 15 ? 'text-[#166534]' : 'text-[#EF4444]')}>
              {smartScalePct}% ({smartScalePct <= 15 ? '+10 GP' : '-10 GP'})
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={50}
            value={smartScalePct}
            onChange={(e) => dispatch({ type: 'SET_SMART_SCALE', pct: Number(e.target.value) })}
            className="w-full eco-slider"
          />

          <div className="relative h-1.5 rounded-full overflow-hidden flex bg-slate-100">
            <div className="w-[30%] bg-[#22C55E]" />
            <div className="w-[70%] bg-[#EF4444]/75" />
          </div>

          <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
            <span className="text-[#166534] font-medium">0–15% (+10 GP)</span>
            <span>15% cutoff</span>
            <span className="text-[#EF4444] font-medium">&gt;15% (-10 GP)</span>
          </div>
        </div>

        <Button
          variant="dark"
          className="w-full"
          onClick={() => dispatch({ type: 'LOG_SMART_SCALE' })}
        >
          Log Scale Reading
        </Button>

        {lastScaleFeedback && (
          <div
            className={
              'p-3 rounded-xl text-xs leading-relaxed animate-fade-up ' +
              (lastScaleFeedback.isGood
                ? 'bg-[#F7FAF7] text-[#166534] border border-[#22C55E]/30'
                : 'bg-red-50 text-[#EF4444] border border-red-200/70')
            }
          >
            {lastScaleFeedback.message}
          </div>
        )}
      </Card>
    </div>
  );
}
