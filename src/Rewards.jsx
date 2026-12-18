// GP Rewards Store: Spend earned Green Points on campus food, study, and sustainability perks
import React, { useState, useMemo } from 'react';
import { GP_REWARDS, DAILY_GP_CAP } from './data.js';
import { calculateGPBalance, calculateTodayEarnedGP, getTier } from './logic.js';
import { Card, Button, SimBadge, Icon } from './ui.jsx';

export default function Rewards({ state, dispatch }) {
  const [category, setCategory] = useState('All');

  const gpBalance = useMemo(() => calculateGPBalance(state.ledger), [state.ledger]);
  const todayEarned = useMemo(() => calculateTodayEarnedGP(state.ledger), [state.ledger]);
  const tier = useMemo(() => getTier(gpBalance), [gpBalance]);

  const categories = ['All', 'Food', 'Study', 'Campus'];
  const filteredRewards =
    category === 'All'
      ? GP_REWARDS
      : GP_REWARDS.filter((r) => r.category === category);

  const activeVouchers = state.redeemedVouchers.filter((v) => !v.used);
  const usedVouchers = state.redeemedVouchers.filter((v) => v.used);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Wallet Hero */}
      <div className="bg-[#166534] text-white rounded-2xl border border-[#14532d] shadow-xs p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/15 text-emerald-50 px-2.5 py-0.5 rounded-full">
              GP Rewards Store
            </span>
            <div className="flex items-baseline gap-2 mt-2 tabular-nums">
              <span className="text-3xl font-extrabold tracking-tight">{gpBalance} GP</span>
              <span className="text-xs text-emerald-100 font-medium">available to spend</span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white text-[#166534] shrink-0">
            {tier.name}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-emerald-100/95 bg-white/10 rounded-xl px-3 py-2 tabular-nums">
          <span>Earned today: <strong className="text-white">{todayEarned}/{DAILY_GP_CAP} GP</strong></span>
          <span>Active vouchers: <strong className="text-white">{activeVouchers.length}</strong></span>
        </div>
      </div>

      {/* Active Redeemed QR Vouchers */}
      {state.redeemedVouchers.length > 0 && (
        <Card className="border-[#22C55E]/50 bg-[#F7FAF7]/70 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Icon name="ticket" className="w-4 h-4 text-[#166534]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#166534]">
                My QR Vouchers ({activeVouchers.length} active)
              </h3>
            </div>
            <SimBadge label="Simulated QR" />
          </div>

          <div className="space-y-2">
            {activeVouchers.map((v) => (
              <div
                key={v.id}
                className="bg-white rounded-xl border border-[#22C55E]/40 p-3 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#166534] text-white flex items-center justify-center shrink-0">
                    <Icon name="qr" className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{v.title}</div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {v.location} · Code: <strong className="text-[#166534] tabular-nums">{v.code}</strong>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className="px-2.5 py-1.5 text-[10px] shrink-0"
                  onClick={() => dispatch({ type: 'MARK_VOUCHER_USED', voucherId: v.id })}
                >
                  Scan / Use
                </Button>
              </div>
            ))}

            {usedVouchers.map((v) => (
              <div
                key={v.id}
                className="bg-slate-50 rounded-xl border border-slate-200/70 px-3 py-2 flex items-center justify-between text-[11px] text-slate-400"
              >
                <span className="truncate line-through">{v.title} ({v.code})</span>
                <span className="font-semibold uppercase text-[10px]">Used</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Category Filter */}
      <div className="flex items-center justify-between gap-2">
        <div className="bg-slate-200/70 p-1 rounded-xl grid grid-cols-4 gap-1 text-xs flex-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={
                'py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ' +
                (category === cat ? 'bg-white text-[#166534] shadow-xs' : 'text-slate-600 hover:text-slate-900')
              }
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Rewards Catalog */}
      <div className="space-y-2.5">
        {filteredRewards.map((reward) => {
          const canAfford = gpBalance >= reward.cost;
          const missing = Math.max(0, reward.cost - gpBalance);
          return (
            <Card key={reward.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#F7FAF7] border border-slate-200/70 text-[#166534] flex items-center justify-center shrink-0">
                    <Icon name={reward.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 leading-snug">{reward.title}</div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{reward.subtitle}</p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                        {reward.location}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#F7FAF7] text-[#166534] font-semibold border border-[#22C55E]/30">
                        {reward.valueLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 tabular-nums">
                  <div className="text-sm font-extrabold text-[#166534]">{reward.cost} GP</div>
                  <div className="text-[10px] text-slate-400">{reward.category}</div>
                </div>
              </div>

              <Button
                variant={canAfford ? 'primary' : 'ghost'}
                disabled={!canAfford}
                className="w-full flex items-center justify-center gap-1.5"
                onClick={() => dispatch({ type: 'REDEEM_REWARD', rewardId: reward.id })}
              >
                <Icon name="gift" className="w-3.5 h-3.5" />
                {canAfford
                  ? 'Redeem Now (-' + reward.cost + ' GP)'
                  : 'Need ' + missing + ' more GP'}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Need More GP? Quick Shortcuts */}
      <Card className="bg-slate-50/90 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Need More GP? Earn Fast
          </h3>
          <SimBadge />
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <Button variant="ghost" className="px-2 py-2" onClick={() => dispatch({ type: 'SET_TAB', tab: 'energy' })}>
            Eco Break +15
          </Button>
          <Button variant="ghost" className="px-2 py-2" onClick={() => dispatch({ type: 'SET_TAB', tab: 'food' })}>
            80% Tray +15
          </Button>
          <Button variant="ghost" className="px-2 py-2" onClick={() => dispatch({ type: 'SET_TAB', tab: 'circular' })}>
            Book QR +20
          </Button>
        </div>
      </Card>
    </div>
  );
}
