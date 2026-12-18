// Check page: Every-2-hour presence notification with live 02:00 countdown & auto power-cut failsafe
import React from 'react';
import { CHECK_COUNTDOWN_SECONDS, CHECK_INTERVAL_HOURS } from './data.js';
import { formatCountdown } from './logic.js';
import { Card, Button, SimBadge, Icon } from './ui.jsx';

export default function Check({ state, dispatch }) {
  const { activeSession, presenceCheck } = state;
  const pctLeft = Math.round((presenceCheck.secondsLeft / CHECK_COUNTDOWN_SECONDS) * 100);
  const isUrgent = presenceCheck.active && presenceCheck.secondsLeft <= 20;
  const isWarning = presenceCheck.active && presenceCheck.secondsLeft <= 60 && !isUrgent;

  const timerColor = isUrgent
    ? 'text-[#EF4444]'
    : isWarning
    ? 'text-[#F59E0B]'
    : 'text-[#166534]';

  const barColor = isUrgent
    ? 'bg-[#EF4444]'
    : isWarning
    ? 'bg-[#F59E0B]'
    : 'bg-[#22C55E]';

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header Explanation Card */}
      <Card className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#F7FAF7] border border-[#22C55E]/30 flex items-center justify-center text-[#166534]">
              <Icon name="bell" className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">2-Hour Presence Check</h2>
              <p className="text-[11px] text-slate-500">
                Push + Student Mail every {CHECK_INTERVAL_HOURS}h · 02:00 reply window
              </p>
            </div>
          </div>
          <SimBadge />
        </div>
      </Card>

      {/* ACTIVE 2-MINUTE COUNTDOWN CARD */}
      {presenceCheck.active && activeSession ? (
        <Card
          className={
            'space-y-4 border-2 transition-colors ' +
            (isUrgent
              ? 'border-[#EF4444] bg-red-50/30'
              : 'border-[#F59E0B] bg-amber-50/20')
          }
        >
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-amber-900">
              <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping" />
              2-Hour Check #{presenceCheck.cycleCount} Active
            </span>
            <span className="text-[11px] text-slate-500 tabular-nums">
              Sent {presenceCheck.triggeredAt} · {activeSession.deskId}
            </span>
          </div>

          {/* Live 02:00 Countdown Display */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 text-center space-y-2.5 shadow-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Time Remaining to Confirm
            </div>
            <div className={'text-5xl font-extrabold tracking-tight tabular-nums ' + timerColor}>
              {formatCountdown(presenceCheck.secondsLeft)}
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={'h-full rounded-full transition-all duration-700 ' + barColor}
                style={{ width: pctLeft + '%' }}
              />
            </div>
            <p className="text-xs text-slate-600 pt-1">
              Are you still studying at <strong>{activeSession.deskId}</strong> ({activeSession.watts}W)?
              If unconfirmed at <strong>00:00</strong>, power cuts to <strong>0W</strong> automatically.
            </p>
          </div>

          {/* 3 Student Response Choices */}
          <div className="space-y-2">
            <Button
              variant="primary"
              className="w-full py-3 flex items-center justify-center gap-1.5"
              onClick={() => dispatch({ type: 'CHECK_CONFIRM_STUDYING' })}
            >
              <Icon name="check" className="w-4 h-4" />
              Yes, I am Still Studying (+5 GP)
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="amber"
                onClick={() => dispatch({ type: 'CHECK_TAKE_BREAK', kind: 'quick' })}
              >
                Break · 15m (+5 GP)
              </Button>
              <Button
                variant="amber"
                onClick={() => dispatch({ type: 'CHECK_TAKE_BREAK', kind: 'eco' })}
              >
                Eco Break · 45m (+15 GP)
              </Button>
            </div>

            <Button
              variant="dark"
              className="w-full"
              onClick={() => dispatch({ type: 'CHECK_OUT' })}
            >
              No, I Finished Studying — Check Out (+10 GP)
            </Button>
          </div>

          {/* Demo Fast-Forward Timeout Button */}
          <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-400">Demo shortcut (skip 02:00 wait)</span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'CHECK_FORCE_TIMEOUT' })}
              className="text-[11px] font-semibold text-[#EF4444] hover:underline cursor-pointer"
            >
              Simulate 00:00 Timeout →
            </button>
          </div>
        </Card>
      ) : (
        /* IDLE / STANDBY CHECK STATE */
        <Card className="space-y-3.5">
          {activeSession ? (
            <div className="bg-[#F7FAF7] border border-slate-200/70 rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  Active Desk: {activeSession.deskId}
                </span>
                <span
                  className={
                    'text-[10px] font-semibold px-2 py-0.5 rounded-full ' +
                    (activeSession.powerOn
                      ? 'bg-[#22C55E]/15 text-[#166534]'
                      : 'bg-slate-200 text-slate-600')
                  }
                >
                  {activeSession.powerOn ? 'Power On · ' + activeSession.watts + 'W' : 'Power Off · 0W'}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Next automatic push + student email check is scheduled in <strong>2 hours</strong>.
              </p>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3.5 text-xs text-slate-600 space-y-1">
              <div className="font-bold text-slate-800">No Active Desk Session</div>
              <p>
                Reserve a desk on the Energy tab, or click below to auto-start a Floor 1 PC session and test the 2-hour notification right away.
              </p>
            </div>
          )}

          <Button
            variant="primary"
            className="w-full py-3 flex items-center justify-center gap-1.5"
            onClick={() => dispatch({ type: 'TRIGGER_2H_CHECK', openCheckPage: false })}
          >
            <Icon name="bell" className="w-4 h-4" />
            Trigger 2-Hour Notification (Start 02:00)
          </Button>

          {presenceCheck.lastMessage && (
            <div
              className={
                'p-3 rounded-xl text-xs leading-relaxed border animate-fade-up ' +
                (presenceCheck.lastOutcome === 'timeout'
                  ? 'bg-red-50 text-[#EF4444] border-red-200/70'
                  : 'bg-[#F7FAF7] text-[#166534] border-[#22C55E]/30')
              }
            >
              {presenceCheck.lastMessage}
            </div>
          )}
        </Card>
      )}

      {/* How the 2-Hour Policy Works */}
      <Card className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Why 2-Hour Checks Matter
        </h3>
        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="bg-[#F7FAF7] rounded-xl p-2.5 border border-slate-100">
            <div className="font-extrabold text-[#166534] text-sm">2h</div>
            <div className="text-slate-500 mt-0.5">Alert Cycle</div>
          </div>
          <div className="bg-[#F7FAF7] rounded-xl p-2.5 border border-slate-100">
            <div className="font-extrabold text-[#F59E0B] text-sm">02:00</div>
            <div className="text-slate-500 mt-0.5">Reply Window</div>
          </div>
          <div className="bg-[#F7FAF7] rounded-xl p-2.5 border border-slate-100">
            <div className="font-extrabold text-slate-900 text-sm">0W</div>
            <div className="text-slate-500 mt-0.5">Auto Cutoff</div>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          If a student forgets to scan the exit QR, the 2-hour push + student email check confirms occupancy without requiring continuous GPS tracking.
        </p>
      </Card>

      {/* Notification & Verification Log */}
      <Card className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Recent Check Log
          </h3>
          <span className="text-[10px] text-slate-400">
            {presenceCheck.notificationsLog.length} events
          </span>
        </div>

        {presenceCheck.notificationsLog.length === 0 ? (
          <p className="text-xs text-slate-400 py-1">
            No 2-hour notifications triggered yet. Tap the button above to simulate one.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {presenceCheck.notificationsLog.map((log) => (
              <div key={log.id} className="py-2 first:pt-0 last:pb-0 text-xs space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">
                    {log.channel} · {log.deskId}
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">{log.ts}</span>
                </div>
                <p
                  className={
                    'text-[11px] ' +
                    (log.status === 'timeout' ? 'text-[#EF4444]' : 'text-slate-500')
                  }
                >
                  {log.summary}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
