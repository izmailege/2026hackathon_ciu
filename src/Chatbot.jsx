// AI Campus Assistant: Class-year detection from Student ID, Circular course compatibility, live occupancy & campus Q&A
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { parseStudentAcademicProfile, generateChatbotReply } from './logic.js';
import { Icon } from './ui.jsx';

export default function Chatbot({ isOpen, onClose, state, dispatch, pendingPrompt, onConsumePrompt }) {
  const profile = useMemo(() => parseStudentAcademicProfile(state.user), [state.user]);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  // Initialize personalized greeting whenever user changes
  useEffect(() => {
    const welcome = generateChatbotReply('hello', state);
    setMessages([
      {
        id: 'welcome-' + state.user.studentId,
        role: 'assistant',
        text: welcome.text,
        actions: welcome.actions,
      },
    ]);
  }, [state.user.studentId, state.user.department]);

  // Handle external deep-link prompt (e.g. "AI Analysis" button on a Circular book card)
  useEffect(() => {
    if (isOpen && pendingPrompt) {
      sendMessage(pendingPrompt);
      onConsumePrompt();
    }
  }, [isOpen, pendingPrompt]);

  useEffect(() => {
    if (isOpen && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = (textOverride) => {
    const clean = (textOverride !== undefined ? textOverride : input).trim();
    if (!clean) return;

    const reply = generateChatbotReply(clean, state);
    setMessages((prev) => [
      ...prev,
      { id: 'u-' + Date.now(), role: 'user', text: clean },
      {
        id: 'a-' + Date.now() + '-r',
        role: 'assistant',
        text: reply.text,
        actions: reply.actions || [],
      },
    ]);
    if (textOverride === undefined) setInput('');
  };

  const quickPrompts = [
    'What year am I & which books match?',
    'Library occupancy & free desks?',
    'Where can I spend GP?',
    'Cafeteria queues & hours?',
    'General campus info',
  ];

  // Lightweight inline bold parser (**bold**) for clean chat formatting
  const renderFormattedText = (text) => {
    return text.split('\n').map((line, lineIdx) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <div key={lineIdx} className={line === '' ? 'h-1.5' : 'leading-relaxed'}>
          {parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={pIdx} className="font-bold">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return <span key={pIdx}>{part}</span>;
          })}
        </div>
      );
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md h-[84vh] sm:h-[600px] bg-[#F7FAF7] rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-fade-up">
        {/* Top Bar */}
        <div className="bg-[#166534] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Icon name="sparkles" className="w-5 h-5 text-emerald-100" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold leading-tight">InCampus AI Assistant</div>
              <div className="text-[10px] text-emerald-100 truncate">
                #{profile.studentId} · {profile.yearLabelEn} · {profile.department}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center text-xs font-bold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Academic Context Strip */}
        <div className="bg-emerald-50/90 border-b border-emerald-200/70 px-4 py-2 text-[10px] text-[#166534] flex items-center justify-between gap-2 shrink-0">
          <span className="truncate font-medium">
            <strong>Courses:</strong> {profile.courses.join(' · ')}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-white border border-emerald-200 font-bold shrink-0">
            Live State
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={'flex flex-col ' + (m.role === 'user' ? 'items-end' : 'items-start')}
            >
              <div
                className={
                  'max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ' +
                  (m.role === 'user'
                    ? 'bg-[#166534] text-white rounded-br-sm'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm')
                }
              >
                {renderFormattedText(m.text)}
              </div>

              {m.actions && m.actions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {m.actions.map((act, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        dispatch({ type: 'SET_TAB', tab: act.tab });
                        onClose();
                      }}
                      className="px-2.5 py-1 rounded-full bg-white hover:bg-[#166534] hover:text-white text-[#166534] border border-[#166534]/30 text-[10px] font-bold transition cursor-pointer"
                    >
                      {act.label} →
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3.5 py-2 bg-white/80 border-t border-slate-200/70 flex gap-1.5 overflow-x-auto shrink-0">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessage(qp)}
              className="px-2.5 py-1.5 rounded-full bg-[#F7FAF7] hover:bg-emerald-100 text-[#166534] border border-emerald-200/80 text-[10px] font-semibold whitespace-nowrap transition cursor-pointer shrink-0"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about occupancy, book match, GP, or campus info..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#166534]"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="w-10 h-10 rounded-xl bg-[#166534] hover:bg-[#14532d] disabled:opacity-40 text-white flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <Icon name="send" className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
