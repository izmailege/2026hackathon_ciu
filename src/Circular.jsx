// Circular tab: Student ID year detection, AI Course Compatibility score per item, QR Pick Up & Return
import React, { useState, useMemo } from 'react';
import { parseStudentAcademicProfile, evaluateCircularCompatibility } from './logic.js';
import { Card, Button, SimBadge, Icon } from './ui.jsx';

export default function Circular({ state, dispatch, onAskAI }) {
  const { circularItems, circularRole, circularStats, activeScenario, user } = state;
  const [sortByMatch, setSortByMatch] = useState(true);
  const [filterType, setFilterType] = useState('all'); // all | book | gear

  const profile = useMemo(() => parseStudentAcademicProfile(user), [user]);

  const enrichedItems = useMemo(() => {
    const list = circularItems
      .filter((item) => {
        if (filterType === 'book') return item.category === 'book';
        if (filterType === 'gear') return item.category !== 'book';
        return true;
      })
      .map((item) => ({
        item,
        compat: evaluateCircularCompatibility(item, user),
      }));

    if (sortByMatch) {
      list.sort((a, b) => b.compat.score - a.compat.score);
    }
    return list;
  }, [circularItems, user, sortByMatch, filterType]);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* AI Academic Year Profile Banner */}
      <Card className="bg-[#F7FAF7] border-[#22C55E]/40 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#166534] text-white flex items-center justify-center shrink-0">
              <Icon name="graduation" className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">
                #{profile.studentId} → {profile.yearLabelEn}
              </div>
              <div className="text-[11px] text-slate-500">{profile.department}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAskAI('What year am I & which books match my courses?')}
            className="px-2.5 py-1 rounded-xl bg-[#166534] text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:bg-[#14532d] shrink-0"
          >
            <Icon name="sparkles" className="w-3 h-3" />
            AI Match
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {profile.courses.map((course, idx) => (
            <span
              key={idx}
              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white text-slate-700 border border-slate-200/80"
            >
              {course}
            </span>
          ))}
        </div>
      </Card>

      {/* Compact Summary + Role Switch + Filters */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">Circular Sharing</h2>
          <SimBadge />
        </div>

        <div className="flex items-center justify-between bg-[#F7FAF7] border border-slate-200/60 rounded-xl px-3.5 py-2.5 text-xs tabular-nums">
          <div>
            <span className="text-slate-500">Saved: </span>
            <strong className="text-[#166534]">{circularStats.tlSaved} TL</strong>
          </div>
          <div className="text-slate-300">|</div>
          <div>
            <strong className="text-[#166534]">{circularStats.co2Saved} kg</strong>
            <span className="text-slate-500"> CO2</span>
          </div>
          <div className="text-slate-300">|</div>
          <div>
            <strong className="text-slate-900">{circularStats.itemsCirculated}</strong>
            <span className="text-slate-500"> items</span>
          </div>
        </div>

        <div className="bg-slate-100/80 p-1 rounded-xl grid grid-cols-2 gap-1 text-xs">
          {['borrower', 'lender'].map((role) => (
            <button
              key={role}
              onClick={() => dispatch({ type: 'SET_CIRCULAR_ROLE', role })}
              className={
                'py-1.5 rounded-lg font-semibold capitalize transition cursor-pointer ' +
                (circularRole === role ? 'bg-white text-[#166534] shadow-xs' : 'text-slate-500')
              }
            >
              Simulate as {role}
            </button>
          ))}
        </div>

        {/* Filter & Course-Match Sort */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex gap-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'book', label: 'Books' },
              { id: 'gear', label: 'Gear' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterType(f.id)}
                className={
                  'px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ' +
                  (filterType === f.id
                    ? 'bg-[#166534] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900')
                }
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSortByMatch(!sortByMatch)}
            className="text-[11px] font-semibold text-[#166534] hover:underline cursor-pointer"
          >
            {sortByMatch ? 'Sorted by Course Match ✓' : 'Sort by Course Match'}
          </button>
        </div>
      </Card>

      {/* Clean Item List with AI Course Compatibility */}
      <div className="space-y-2.5">
        {enrichedItems.map(({ item, compat }) => {
          const isMatch = activeScenario === 'A' && item.scenarioAMatch;
          const activeGP = circularRole === 'lender' ? item.lenderGP : item.borrowerGP;
          return (
            <Card
              key={item.id}
              className={
                'space-y-3 transition-all ' +
                (isMatch ? 'border-[#22C55E] ring-1 ring-[#22C55E]/20 bg-[#F7FAF7]/50' : '')
              }
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#F7FAF7] border border-slate-200/70 text-[#166534] flex items-center justify-center shrink-0">
                    <Icon name={item.category} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900">{item.title}</span>
                      {isMatch && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#166534]">
                          Scenario A Match
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {item.owner} · {item.gpBadge}
                    </div>
                  </div>
                </div>
                <span
                  className={
                    'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ' +
                    (item.status === 'available'
                      ? 'bg-[#F7FAF7] text-[#166534] border border-[#22C55E]/30'
                      : item.status === 'borrowed'
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-slate-100 text-slate-500')
                  }
                >
                  {item.status}
                </span>
              </div>

              {/* AI Course Compatibility Box */}
              <div className="bg-slate-50/90 border border-slate-200/70 rounded-xl p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={
                      'inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border tabular-nums ' +
                      compat.badgeClass
                    }
                  >
                    <Icon name="sparkles" className="w-3 h-3" />
                    {compat.score}% {compat.level}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAskAI('How well does ' + item.title + ' match my courses?')}
                    className="text-[10px] font-semibold text-[#166534] hover:underline cursor-pointer"
                  >
                    AI Analysis →
                  </button>
                </div>

                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={'h-full rounded-full transition-all duration-300 ' + compat.barClass}
                    style={{ width: compat.score + '%' }}
                  />
                </div>

                <p className="text-[11px] text-slate-600 leading-snug">
                  <strong className="text-slate-800">{compat.matchedCourse}:</strong> {compat.reasonEn}
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 bg-slate-50/80 rounded-xl px-3 py-2 tabular-nums">
                <span>Saves <strong className="text-slate-800">{item.savedTL} TL</strong></span>
                <span>Avoids <strong className="text-[#166534]">{item.savedCO2} kg CO2</strong></span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="primary"
                  disabled={item.status !== 'available'}
                  onClick={() => dispatch({ type: 'CIRCULAR_PICKUP', itemId: item.id })}
                  className="flex items-center justify-center gap-1.5"
                >
                  <Icon name="qr" className="w-3.5 h-3.5" />
                  Pick Up (+{activeGP} GP)
                </Button>
                <Button
                  variant="dark"
                  disabled={item.status !== 'borrowed'}
                  onClick={() => dispatch({ type: 'CIRCULAR_RETURN', itemId: item.id })}
                  className="flex items-center justify-center gap-1.5"
                >
                  <Icon name="qr" className="w-3.5 h-3.5" />
                  Return (+5 GP)
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
