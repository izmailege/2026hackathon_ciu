// App shell: Student Portal SSO (auto class-year detection), Header with clickable Spend GP pill, AI Assistant, 6 Tabs + Guide
import React, { useReducer, useState, useEffect, useMemo } from 'react';
import { DEMO_USER, PORTAL_DIRECTORY, DEPARTMENTS, DAILY_GP_CAP } from './data.js';
import {
  calculateGPBalance,
  calculateTodayEarnedGP,
  getTier,
  formatCountdown,
  parseStudentAcademicProfile,
} from './logic.js';
import { createInitialState, appReducer } from './store.js';
import { Icon, Button, BottomNav } from './ui.jsx';
import Energy from './Energy.jsx';
import Check from './Check.jsx';
import QuickGuide from './QuickGuide.jsx';
import Food from './Food.jsx';
import Circular from './Circular.jsx';
import Rewards from './Rewards.jsx';
import Impact from './Impact.jsx';
import Chatbot from './Chatbot.jsx';

export default function App() {
  const [state, dispatch] = useReducer(appReducer, undefined, () => createInitialState(false));
  const [portalId, setPortalId] = useState('20230418');
  const [portalPassword, setPortalPassword] = useState('campus2026');
  const [customDept, setCustomDept] = useState('Software Engineering');
  const [loginError, setLoginError] = useState('');

  // AI Chatbot modal state
  const [chatOpen, setChatOpen] = useState(false);
  const [pendingChatPrompt, setPendingChatPrompt] = useState(null);

  const openChatWithPrompt = (promptText) => {
    setPendingChatPrompt(promptText || null);
    setChatOpen(true);
  };

  // Live 1-second tick for the 2-minute presence check countdown
  useEffect(() => {
    if (!state.presenceCheck.active) return undefined;
    const timer = setInterval(() => {
      dispatch({ type: 'TICK_CHECK_TIMER' });
    }, 1000);
    return () => clearInterval(timer);
  }, [state.presenceCheck.active]);

  // Auto-dismiss toast after 4.5s
  useEffect(() => {
    if (!state.toast) return undefined;
    const id = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 4500);
    return () => clearTimeout(id);
  }, [state.toast]);

  const gpBalance = calculateGPBalance(state.ledger);
  const todayGP = calculateTodayEarnedGP(state.ledger);
  const tier = getTier(gpBalance);
  const userProfile = useMemo(() => parseStudentAcademicProfile(state.user), [state.user]);

  // Live preview of class year while typing Student ID on Login screen
  const loginIdPreview = useMemo(() => {
    const clean = portalId.trim();
    const match = PORTAL_DIRECTORY.find(
      (u) => u.studentId === clean || u.email.toLowerCase() === clean.toLowerCase()
    );
    if (match) {
      const p = parseStudentAcademicProfile(match);
      return match.name + ' · ' + p.yearLabelEn + ' · ' + match.department;
    }
    if (/^20[1-2][0-9]{5}$/.test(clean)) {
      const p = parseStudentAcademicProfile({ studentId: clean, department: customDept });
      return 'Detected: ' + p.yearLabelEn + ' · ' + customDept;
    }
    return null;
  }, [portalId, customDept]);

  const handlePortalLogin = (e) => {
    e.preventDefault();
    const raw = portalId.trim();
    if (!raw || !portalPassword.trim()) {
      setLoginError('Please enter your Student ID (or .edu email) and portal password.');
      return;
    }

    const match = PORTAL_DIRECTORY.find(
      (u) => u.studentId === raw || u.email.toLowerCase() === raw.toLowerCase()
    );

    if (match) {
      setLoginError('');
      dispatch({ type: 'LOGIN', user: match });
      return;
    }

    // Support any 8-digit Student ID starting with 2018-2026 so class year can be tested freely
    if (/^20[1-2][0-9]{5}$/.test(raw)) {
      setLoginError('');
      dispatch({
        type: 'LOGIN',
        user: {
          studentId: raw,
          name: 'Student #' + raw.slice(-4),
          email: 's' + raw + '@campus.edu',
          department: customDept,
        },
      });
      return;
    }

    if (raw.toLowerCase().endsWith('.edu') && raw.includes('@')) {
      const localName = raw
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      setLoginError('');
      dispatch({
        type: 'LOGIN',
        user: {
          studentId: '2026' + Math.floor(1000 + Math.random() * 8999),
          name: localName || 'Campus Student',
          email: raw.toLowerCase(),
          department: customDept,
        },
      });
      return;
    }

    setLoginError('Use an 8-digit Student ID (e.g. 20260114, 20250512, 20230418) or a .edu email.');
  };

  // ---- STUDENT PORTAL SSO LOGIN SCREEN ----
  if (!state.loggedIn) {
    return (
      <div className="min-h-screen bg-[#eef4ef] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-5 animate-fade-up">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#166534] text-white flex items-center justify-center mx-auto shadow-xs">
              <Icon name="leaf" className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">InCampus</h1>
              <p className="text-xs text-slate-500 mt-0.5">University Student Portal SSO</p>
            </div>
          </div>

          <form onSubmit={handlePortalLogin} className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Student ID (auto-detects class year) or .edu Email
              </label>
              <input
                type="text"
                value={portalId}
                onChange={(e) => setPortalId(e.target.value)}
                placeholder="20260114, 20250512, 20240609, 20230418"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#166534] tabular-nums"
              />
              {loginIdPreview && (
                <div className="mt-1.5 px-2.5 py-1 rounded-lg bg-[#F7FAF7] border border-[#22C55E]/30 text-[10px] font-semibold text-[#166534]">
                  {loginIdPreview}
                </div>
              )}
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Department (for custom IDs)
              </label>
              <select
                value={customDept}
                onChange={(e) => setCustomDept(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#166534]"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Portal Password
              </label>
              <input
                type="password"
                value={portalPassword}
                onChange={(e) => setPortalPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#166534]"
              />
            </div>

            {loginError && <p className="text-[11px] text-[#EF4444] font-medium">{loginError}</p>}

            <Button type="submit" variant="primary" className="w-full py-3">
              Sign In via Student Portal
            </Button>
          </form>

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 text-[10px] font-medium uppercase text-slate-400">or quick class demo</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {PORTAL_DIRECTORY.map((u) => {
              const p = parseStudentAcademicProfile(u);
              return (
                <button
                  key={u.studentId}
                  type="button"
                  onClick={() => dispatch({ type: 'LOGIN', user: u })}
                  className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#166534] hover:bg-[#F7FAF7] text-left transition cursor-pointer"
                >
                  <div className="text-[11px] font-bold text-slate-900 truncate">{u.name}</div>
                  <div className="text-[10px] text-[#166534] font-semibold tabular-nums">
                    {p.yearLabelEn} · #{u.studentId.slice(0, 4)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ---- MAIN APP SHELL ----
  return (
    <div className="min-h-screen bg-[#eef4ef] flex justify-center sm:py-4">
      <div className="w-full max-w-md min-h-screen sm:min-h-[calc(100vh-2rem)] bg-[#F7FAF7] sm:rounded-3xl sm:border sm:border-slate-200/90 sm:shadow-sm flex flex-col overflow-hidden relative">
        {/* Sticky Clean Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 pt-3 pb-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#166534] text-white flex items-center justify-center shrink-0">
                <Icon name="leaf" className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-slate-900 truncate">{state.user.name}</span>
                  <span className={'text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ' + tier.badgeClass}>
                    {tier.name}
                  </span>
                </div>
                <div className="text-[10.5px] text-slate-500 truncate flex items-center gap-1.5">
                  <span>{userProfile.yearLabelEn} · {state.user.department} · #{state.user.studentId}</span>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'LOGOUT' })}
                    className="text-slate-400 hover:text-slate-700 underline cursor-pointer shrink-0"
                  >
                    Out
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  dispatch({ type: 'SET_TAB', tab: state.activeTab === 'guide' ? 'energy' : 'guide' })
                }
                title="Quick Guide"
                className={
                  'p-1.5 rounded-xl border text-[11px] font-semibold flex items-center justify-center transition cursor-pointer ' +
                  (state.activeTab === 'guide'
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#166534]')
                }
              >
                <Icon name="guide" className="w-4 h-4" />
              </button>

              {/* Clickable GP Balance -> Opens GP Rewards Store */}
              <button
                type="button"
                onClick={() => dispatch({ type: 'SET_TAB', tab: 'rewards' })}
                title="Open GP Rewards Store"
                className={
                  'px-2.5 py-1 rounded-xl border text-right tabular-nums transition cursor-pointer ' +
                  (state.activeTab === 'rewards'
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : 'bg-[#F7FAF7] text-[#166534] border-[#22C55E]/40 hover:border-[#166534]')
                }
              >
                <div className="text-xs font-extrabold leading-tight flex items-center gap-1">
                  <Icon name="gift" className="w-3 h-3" />
                  <span>{gpBalance} GP</span>
                </div>
                <div
                  className={
                    'text-[9px] font-semibold ' +
                    (state.activeTab === 'rewards' ? 'text-emerald-100' : 'text-slate-500')
                  }
                >
                  Spend · {todayGP}/{DAILY_GP_CAP}
                </div>
              </button>
            </div>
          </div>

          {/* Scenario A / B / Reset Demo Segmented Bar */}
          <div className="bg-slate-100/90 p-1 rounded-xl grid grid-cols-3 gap-1 text-[11px]">
            <button
              type="button"
              onClick={() => dispatch({ type: 'APPLY_SCENARIO_A' })}
              className={
                'py-1.5 rounded-lg font-semibold transition cursor-pointer ' +
                (state.activeScenario === 'A'
                  ? 'bg-[#166534] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900')
              }
            >
              Scenario A
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'APPLY_SCENARIO_B' })}
              className={
                'py-1.5 rounded-lg font-semibold transition cursor-pointer ' +
                (state.activeScenario === 'B'
                  ? 'bg-[#166534] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900')
              }
            >
              Scenario B
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'RESET_DEMO' })}
              className="py-1.5 rounded-lg font-semibold text-slate-500 hover:text-slate-900 transition cursor-pointer"
            >
              Reset Demo
            </button>
          </div>
        </header>

        {/* Live 2-Hour Presence Notification Alert Banner */}
        {state.presenceCheck.active && state.activeTab !== 'check' && (
          <div className="mx-4 mt-3 bg-amber-50 border border-[#F59E0B] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-xs animate-fade-up">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-amber-950 truncate">
                  2-Hour Study Check · {formatCountdown(state.presenceCheck.secondsLeft)}
                </div>
                <div className="text-[10px] text-amber-800 truncate">
                  Confirm {state.activeSession ? state.activeSession.deskId : 'desk'} or power cuts OFF
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_TAB', tab: 'check' })}
              className="px-2.5 py-1.5 rounded-xl bg-[#166534] text-white text-[11px] font-bold shrink-0 cursor-pointer"
            >
              Check Now
            </button>
          </div>
        )}

        {/* Toast Feedback */}
        {state.toast && (
          <div className="px-4 pt-3">
            <div
              className={
                'px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between gap-2 border animate-fade-up ' +
                (state.toast.type === 'error'
                  ? 'bg-red-50 text-[#EF4444] border-red-200/70'
                  : state.toast.type === 'info'
                  ? 'bg-amber-50 text-amber-950 border-amber-200/70'
                  : 'bg-[#166534] text-white border-[#166534]')
              }
            >
              <span className="leading-snug">{state.toast.text}</span>
              <button
                type="button"
                onClick={() => dispatch({ type: 'CLEAR_TOAST' })}
                className="opacity-70 hover:opacity-100 text-xs font-bold shrink-0 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Active Tab Content */}
        <main className="flex-1 px-4 pt-4 pb-28">
          {state.activeTab === 'energy' && <Energy state={state} dispatch={dispatch} />}
          {state.activeTab === 'check' && <Check state={state} dispatch={dispatch} />}
          {state.activeTab === 'food' && <Food state={state} dispatch={dispatch} />}
          {state.activeTab === 'circular' && (
            <Circular state={state} dispatch={dispatch} onAskAI={openChatWithPrompt} />
          )}
          {state.activeTab === 'rewards' && <Rewards state={state} dispatch={dispatch} />}
          {state.activeTab === 'impact' && <Impact state={state} dispatch={dispatch} />}
          {state.activeTab === 'guide' && (
            <QuickGuide dispatch={dispatch} onOpenAI={() => openChatWithPrompt(null)} />
          )}
        </main>

        {/* Floating AI Campus Assistant Button */}
        <div className="fixed bottom-20 inset-x-0 z-30 pointer-events-none">
          <div className="max-w-md mx-auto px-4 flex justify-end">
            <button
              type="button"
              onClick={() => openChatWithPrompt(null)}
              className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#166534] hover:bg-[#14532d] text-white text-xs font-bold shadow-lg border border-emerald-700/60 transition active:scale-95 cursor-pointer"
            >
              <Icon name="sparkles" className="w-4 h-4 text-emerald-200" />
              <span>AI Assistant</span>
            </button>
          </div>
        </div>

        {/* AI Chatbot Drawer */}
        <Chatbot
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          state={state}
          dispatch={dispatch}
          pendingPrompt={pendingChatPrompt}
          onConsumePrompt={() => setPendingChatPrompt(null)}
        />

        {/* Bottom Navigation */}
        <BottomNav
          activeTab={state.activeTab}
          hasActiveCheck={state.presenceCheck.active}
          onSelect={(tab) => dispatch({ type: 'SET_TAB', tab })}
        />
      </div>
    </div>
  );
}
