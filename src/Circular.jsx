// Circular tab: Minimal peer-sharing list with category icons and QR Pick Up & Return
import React from 'react';
import { Card, Button, SimBadge, Icon } from './ui.jsx';

export default function Circular({ state, dispatch }) {
  const { circularItems, circularRole, circularStats, activeScenario } = state;

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Compact Summary + Role Switch */}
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
      </Card>

      {/* Clean Item List */}
      <div className="space-y-2.5">
        {circularItems.map((item) => {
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
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#F7FAF7] border border-slate-200/70 text-[#166534] flex items-center justify-center shrink-0">
                    <Icon name={item.category} className="w-4 h-4" />
                  </div>
                  <div>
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
