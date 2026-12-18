// Energy tab: Active session with 2h check trigger, unified 3-floor cards, desk grid, quick reserve
import React, { useState } from 'react';
import { calcFloorOccupancy, floorLock, calcKwh } from './logic.js';
import { Card, Button, SimBadge, Icon } from './ui.jsx';

export default function Energy({ state, dispatch }) {
  const [showSimControls, setShowSimControls] = useState(false);

  const f1Pct = calcFloorOccupancy(state.desks, 1, state.simulateFloor1High);
  const f2Pct = calcFloorOccupancy(state.desks, 2, false);
  const f3Pct = calcFloorOccupancy(state.desks, 3, false);
  const floor2Unlocked = f1Pct >= 85;

  const { energyForm, activeSession, energyStats } = state;
  const desksOnFloor = state.desks.filter((d) => d.floor === state.selectedFloor);
  const showShortPcAlert = energyForm.type === 'PC' && energyForm.durationHours <= 0.25;

  const previewWatts =
    energyForm.mode === 'Group'
      ? energyForm.type === 'PC'
        ? 260
        : 180
      : energyForm.type === 'PC'
      ? 140
      : 35;
  const previewKwh = calcKwh(previewWatts, energyForm.durationHours);

  const floors = [
    { fl: 1, pct: f1Pct, locked: false, sub: 'Open' },
    { fl: 2, pct: f2Pct, locked: !floor2Unlocked, sub: floor2Unlocked ? 'Zone 2A' : 'Locked' },
    { fl: 3, pct: f3Pct, locked: true, sub: 'Locked' },
  ];

  const deskClasses = (desk, unlocked) => {
    if (!unlocked) return 'bg-slate-50/80 text-slate-300 border-slate-100 cursor-not-allowed';
    if (desk.status === 'occupied') return 'bg-[#22C55E] text-white border-[#22C55E] shadow-xs';
    if (desk.status === 'reserved') return 'bg-[#F59E0B] text-white border-[#F59E0B] shadow-xs';
    if (desk.status === 'break') return 'bg-amber-50 text-amber-900 border-[#F59E0B]/50';
    return 'bg-white text-slate-800 border-slate-200 hover:border-[#166534] hover:shadow-xs hover:-translate-y-0.5 cursor-pointer';
  };

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Reroute notice (Scenario B or short PC slot) */}
      {energyStats.rerouteNote && (
        <div className="bg-amber-50/90 border border-[#F59E0B]/40 rounded-2xl p-3.5 text-xs text-amber-950 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold">Smart Energy Reroute</span>
            <SimBadge />
          </div>
          <p className="text-amber-900 leading-relaxed">{energyStats.rerouteNote}</p>
        </div>
      )}

      {/* Active Session Card */}
      {activeSession && (
        <Card className="border-[#166534]/40 ring-1 ring-[#166534]/10 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-tight text-slate-900">
                  {activeSession.deskId}
                </h2>
                <span
                  className={
                    'inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full tabular-nums ' +
                    (activeSession.powerOn
                      ? 'bg-[#22C55E]/15 text-[#166534]'
                      : 'bg-slate-100 text-slate-500')
                  }
                >
                  <span
                    className={
                      'w-1.5 h-1.5 rounded-full ' +
                      (activeSession.powerOn ? 'bg-[#22C55E] animate-pulse' : 'bg-slate-400')
                    }
                  />
                  {activeSession.powerOn ? 'Power On · ' + activeSession.watts + 'W' : 'Power Off · 0W'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeSession.type} · {activeSession.mode} · {activeSession.noise} · {activeSession.startTime}
              </p>
            </div>
            <SimBadge />
          </div>

          <div className="flex items-center justify-between bg-[#F7FAF7] border border-slate-200/60 rounded-xl px-3 py-2.5 text-xs tabular-nums">
            <div>
              <span className="text-slate-500">Usage: </span>
              <strong className="text-slate-900">{activeSession.estimatedUsedKwh} kWh</strong>
              <span className="text-[10px] text-slate-400 ml-1">
                ({activeSession.watts}W×{activeSession.durationHours}h/1000)
              </span>
            </div>
            <div className="font-bold text-[#166534]">~{activeSession.estimatedSavedKwh} kWh saved</div>
          </div>

          {/* 2-Hour Presence Auto-Check Pill */}
          <div className="flex items-center justify-between gap-2 bg-amber-50/70 border border-amber-200/70 rounded-xl px-3 py-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-amber-950 font-medium">
              <Icon name="bell" className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
              <span>Auto-check every 2h (02:00 window)</span>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'TRIGGER_2H_CHECK', openCheckPage: true })}
              className="px-2.5 py-1 rounded-lg bg-[#166534] text-white font-semibold text-[10px] cursor-pointer hover:bg-[#14532d] shrink-0"
            >
              Simulate 2h Check
            </button>
          </div>

          {/* Group individual QR check-in */}
          {activeSession.mode === 'Group' && (
            <div className="space-y-1.5 pt-0.5">
              <div className="flex justify-between text-[11px] text-slate-500">
                <span className="font-semibold text-slate-700">
                  Group Check-In ({activeSession.members.filter((m) => m.checkedIn).length}/{activeSession.members.length})
                </span>
                <span>Power off at 0</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {activeSession.members.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => dispatch({ type: 'GROUP_MEMBER_TOGGLE', memberId: m.id })}
                    className={
                      'px-2 py-2 rounded-xl text-[11px] font-semibold border transition cursor-pointer truncate ' +
                      (m.checkedIn
                        ? 'bg-[#22C55E] text-white border-[#22C55E]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300')
                    }
                  >
                    {m.name.split(' ')[0]} · {m.checkedIn ? 'In' : 'QR'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Primary Actions */}
          <div className="space-y-2">
            {activeSession.status === 'reserved' && (
              <Button
                variant="primary"
                className="w-full flex items-center justify-center gap-1.5"
                onClick={() => dispatch({ type: 'QR_CHECK_IN' })}
              >
                <Icon name="qr" className="w-4 h-4" />
                Simulate QR Check-In
              </Button>
            )}

            {activeSession.status === 'active' && (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="amber" onClick={() => dispatch({ type: 'START_BREAK', kind: 'quick' })}>
                  Quick Break (+5 GP)
                </Button>
                <Button variant="primary" onClick={() => dispatch({ type: 'START_BREAK', kind: 'eco' })}>
                  Eco Break (+15 GP)
                </Button>
              </div>
            )}

            {(activeSession.status === 'quick_break' || activeSession.status === 'eco_break') && (
              <Button variant="secondary" className="w-full" onClick={() => dispatch({ type: 'END_BREAK' })}>
                End Break (Power On)
              </Button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button variant="dark" onClick={() => dispatch({ type: 'CHECK_OUT' })}>
                Check Out (+10 GP)
              </Button>
              <Button variant="ghost" onClick={() => setShowSimControls(!showSimControls)}>
                {showSimControls ? 'Hide Sim Tools ▴' : 'Sim Tools ▾'}
              </Button>
            </div>

            {showSimControls && (
              <div className="grid grid-cols-3 gap-1.5 pt-1 animate-fade-up">
                <Button variant="danger" className="px-2 py-2 text-[11px]" onClick={() => dispatch({ type: 'SIMULATE_OVERTIME' })}>
                  Overtime -10
                </Button>
                <Button
                  variant="danger"
                  className="px-2 py-2 text-[11px]"
                  disabled={activeSession.status !== 'reserved'}
                  onClick={() => dispatch({ type: 'SIMULATE_NOSHOW' })}
                >
                  No-Show -5
                </Button>
                <Button variant="ghost" className="px-2 py-2 text-[11px]" onClick={() => dispatch({ type: 'CLEAR_DESK_FAILSAFE' })}>
                  Clear Desk
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Unified 3-Floor Selector + Desk Grid */}
      <Card className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Library Floors</h2>
            <p className="text-[11px] text-slate-500">Floors 2–3 stay off until Floor 1 ≥ 85%</p>
          </div>
          <SimBadge />
        </div>

        {/* Clickable Floor Cards with Built-in Progress Bar */}
        <div className="grid grid-cols-3 gap-2">
          {floors.map((f) => {
            const active = state.selectedFloor === f.fl;
            return (
              <button
                key={f.fl}
                onClick={() => dispatch({ type: 'SET_FLOOR', floor: f.fl })}
                className={
                  'p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ' +
                  (active
                    ? 'border-[#166534] bg-[#F7FAF7] ring-1 ring-[#166534]/15'
                    : 'border-slate-200 bg-white hover:border-slate-300')
                }
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Floor {f.fl}</span>
                  {f.locked ? (
                    <Icon name="lock" className="w-3 h-3 text-slate-400" />
                  ) : (
                    <span className="text-[10px] font-bold text-[#166534] tabular-nums">{f.pct}%</span>
                  )}
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={
                      'h-full rounded-full transition-all duration-300 ' +
                      (f.pct >= 85 ? 'bg-[#F59E0B]' : 'bg-[#22C55E]')
                    }
                    style={{ width: f.pct + '%' }}
                  />
                </div>
                <div className="text-[10px] text-slate-500 truncate">{f.sub}</div>
              </button>
            );
          })}
        </div>

        {/* Clean 86% Toggle Switch */}
        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_FLOOR1_86' })}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/60 text-xs transition cursor-pointer"
        >
          <span className="font-medium text-slate-700">Simulate Floor 1 at 86% (Unlock 2A)</span>
          <span
            className={
              'w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ' +
              (state.simulateFloor1High ? 'bg-[#166534] justify-end' : 'bg-slate-300 justify-start')
            }
          >
            <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
          </span>
        </button>

        {/* Clean Desk Grid */}
        <div className="grid grid-cols-3 gap-2">
          {desksOnFloor.map((desk) => {
            const lockInfo = floorLock(desk, f1Pct);
            const canClick = lockInfo.unlocked && desk.status === 'available';
            return (
              <button
                key={desk.id}
                type="button"
                disabled={!canClick}
                onClick={() => canClick && dispatch({ type: 'BOOK_DESK', preferredDeskId: desk.id })}
                title={lockInfo.reason}
                className={'p-2.5 rounded-xl border text-left transition-all ' + deskClasses(desk, lockInfo.unlocked)}
              >
                <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                  <span>{desk.id.replace('F1-', '').replace('F2A-', '2A-').replace('F2B-', '2B-').replace('F3-', '3-')}</span>
                  {!lockInfo.unlocked && <Icon name="lock" className="w-3 h-3" />}
                </div>
                <div className="text-[10px] opacity-80 mt-0.5 tabular-nums">
                  {!lockInfo.unlocked ? '0W · Off' : desk.type + ' · ' + desk.watts + 'W'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400 px-0.5">
          <span>Tap any white desk to quick-book</span>
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#22C55E]" />In</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#F59E0B]" />Res</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-200" />Off</span>
          </div>
        </div>
      </Card>

      {/* Minimal Booking Form */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Quick Reserve</h2>
          <span className="text-[11px] font-medium text-slate-500 tabular-nums">
            Est. {previewKwh} kWh ({previewWatts}W)
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="bg-slate-100/80 p-1 rounded-xl grid grid-cols-2 gap-1">
            {['PC', 'Standard'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => dispatch({ type: 'UPDATE_ENERGY_FORM', patch: { type: t } })}
                className={
                  'py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ' +
                  (energyForm.type === t ? 'bg-white text-[#166534] shadow-xs' : 'text-slate-500')
                }
              >
                {t === 'Standard' ? 'Std' : 'PC'}
              </button>
            ))}
          </div>

          <div className="bg-slate-100/80 p-1 rounded-xl grid grid-cols-2 gap-1">
            {['Individual', 'Group'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => dispatch({ type: 'UPDATE_ENERGY_FORM', patch: { mode: m } })}
                className={
                  'py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ' +
                  (energyForm.mode === m ? 'bg-white text-[#166534] shadow-xs' : 'text-slate-500')
                }
              >
                {m === 'Individual' ? 'Solo' : 'Grp'}
              </button>
            ))}
          </div>

          <div className="bg-slate-100/80 p-1 rounded-xl grid grid-cols-2 gap-1">
            {['Quiet', 'Normal'].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => dispatch({ type: 'UPDATE_ENERGY_FORM', patch: { noise: n } })}
                className={
                  'py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ' +
                  (energyForm.noise === n ? 'bg-white text-[#166534] shadow-xs' : 'text-slate-500')
                }
              >
                {n === 'Quiet' ? 'Quiet' : 'Norm'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <select
            value={energyForm.durationHours}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_ENERGY_FORM', patch: { durationHours: Number(e.target.value) } })
            }
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#166534]"
          >
            <option value={0.25}>15 min break</option>
            <option value={1}>1 hour</option>
            <option value={2}>2 hours</option>
            <option value={3}>3 hours</option>
          </select>
          <select
            value={energyForm.startTime}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_ENERGY_FORM', patch: { startTime: e.target.value } })
            }
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#166534]"
          >
            <option value="12:00">Start 12:00</option>
            <option value="13:00">Start 13:00</option>
            <option value="14:00">Start 14:00</option>
            <option value="15:00">Start 15:00</option>
          </select>
        </div>

        {showShortPcAlert && (
          <div className="bg-amber-50 rounded-xl p-3 text-xs space-y-2 border border-[#F59E0B]/40 animate-fade-up">
            <p className="text-amber-950">
              <strong>140W PC</strong> is inefficient for 15 min (0.035 vs 0.009 kWh).
            </p>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => dispatch({ type: 'BOOK_DESK', rerouteToStandard: true })}
            >
              Reroute to Standard Desk (-105W)
            </Button>
          </div>
        )}

        <Button
          variant="primary"
          className="w-full py-3"
          onClick={() => dispatch({ type: 'BOOK_DESK', rerouteToStandard: false })}
        >
          Confirm Reservation
        </Button>
      </Card>
    </div>
  );
}
