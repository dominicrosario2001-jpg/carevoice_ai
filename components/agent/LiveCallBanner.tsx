'use client';

/**
 * LiveCallBanner — fixed overlay that appears whenever a live call is active.
 * Shows the AI script, speaking animation, and response buttons.
 * Visible regardless of which page the user is on.
 */

import { useEffect, useRef, useState } from 'react';
import {
  Phone,
  PhoneOff,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Mic,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCallStore } from '@/hooks/useCallStore';
import { useCallSimulator } from '@/hooks/useCallSimulator';
import { useAppStore } from '@/store/useAppStore';
import type { AgentCallResponse } from '@/lib/callStore';

const avatarColors = [
  'bg-teal-100 text-teal-700',
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-amber-100 text-amber-700',
];

const responseOptions: {
  value: AgentCallResponse;
  label: string;
  icon: typeof CheckCircle2;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    value: 'done',
    label: 'Yes, Done!',
    icon: CheckCircle2,
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    border: 'border-teal-300',
  },
  {
    value: 'forgot',
    label: 'No, Forgot',
    icon: XCircle,
    color: 'text-red-500',
    bg: 'bg-red-50',
    border: 'border-red-200',
  },
  {
    value: 'unwell',
    label: 'Not Feeling Well',
    icon: AlertTriangle,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
];

export default function LiveCallBanner() {
  const { elders } = useAppStore();
  const store = useCallStore();
  const { handleResponse, hangUp } = useCallSimulator();
  const [isMuted, setIsMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const liveCall = store.liveCall;

  // Elapsed call timer
  useEffect(() => {
    if (!liveCall) {
      if (timerRef.current) clearInterval(timerRef.current);
      setElapsed(0);
      return;
    }
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [!!liveCall]);

  // Mute / unmute
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (isMuted) window.speechSynthesis.pause();
      else window.speechSynthesis.resume();
    }
  }, [isMuted]);

  if (!liveCall) return null;

  const { call, phase } = liveCall;
  const elderIndex = elders.findIndex((e) => e.id === call.elderId);
  const initials = call.elderName.split(' ').map((n) => n[0]).join('').slice(0, 2);
  const fmt = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[360px] shadow-2xl rounded-2xl overflow-hidden border border-slate-200">
      {/* Header — dark phone bar */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-4 py-3 flex items-center gap-3">
        {/* Avatar */}
        <div
          className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0',
            avatarColors[elderIndex % 4],
            phase === 'ringing' && 'animate-pulse'
          )}
        >
          {initials}
        </div>

        {/* Identity + status */}
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-semibold truncate">{call.elderName}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            {phase === 'ringing' && (
              <>
                <Loader2 className="w-3 h-3 text-teal-400 animate-spin" />
                <span className="text-teal-400 text-xs">Ringing…</span>
              </>
            )}
            {phase === 'speaking' && (
              <>
                <Volume2 className="w-3 h-3 text-teal-400 animate-pulse" />
                <span className="text-teal-400 text-xs">AI speaking…</span>
              </>
            )}
            {phase === 'listening' && (
              <>
                <Mic className="w-3 h-3 text-blue-400 animate-pulse" />
                <span className="text-blue-400 text-xs">Waiting for response…</span>
              </>
            )}
          </div>
        </div>

        {/* Elapsed + controls */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-slate-400 text-xs tabular-nums">{fmt(elapsed)}</span>
          <button
            onClick={() => setIsMuted((m) => !m)}
            className={cn(
              'w-7 h-7 rounded-full flex items-center justify-center transition-colors',
              isMuted ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-slate-300 hover:bg-white/20'
            )}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => hangUp(call.id)}
            className="w-7 h-7 rounded-full bg-red-500 hover:bg-red-400 flex items-center justify-center transition-colors"
          >
            <PhoneOff className="w-3.5 h-3.5 text-white" />
          </button>
        </div>
      </div>

      {/* AI script bubble */}
      <div className="bg-white px-4 py-3 border-b border-slate-100">
        <div className="flex items-start gap-2.5">
          <div
            className={cn(
              'w-7 h-7 bg-teal-500 rounded-full flex items-center justify-center shrink-0 mt-0.5',
              phase === 'speaking' && 'animate-pulse'
            )}
          >
            <Phone className="w-3.5 h-3.5 text-white" />
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{call.aiScript}</p>
        </div>
      </div>

      {/* Response buttons — only shown when elder is expected to respond */}
      {phase === 'listening' && (
        <div className="bg-white px-4 pb-4 pt-3">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2">
            Elder's Response
          </p>
          <div className="grid grid-cols-3 gap-2 mb-2">
            {responseOptions.map(({ value, label, icon: Icon, color, bg, border }) => (
              <button
                key={value}
                onClick={() => handleResponse(call.id, value)}
                className={cn(
                  'p-2.5 rounded-xl border-2 flex flex-col items-center gap-1 transition-all hover:scale-105 active:scale-95',
                  bg,
                  border
                )}
              >
                <Icon className={cn('w-4 h-4', color)} />
                <span className={cn('text-[10px] font-bold leading-tight text-center', color)}>
                  {label}
                </span>
              </button>
            ))}
          </div>
          <button
            onClick={() => handleResponse(call.id, 'no_response')}
            className="w-full py-2 rounded-xl border border-dashed border-slate-200 text-[10px] text-slate-400 hover:text-slate-600 hover:border-slate-300 transition-colors"
          >
            Simulate No Response (timeout)
          </button>
        </div>
      )}

      {/* Ringing / speaking state — minimal hint */}
      {(phase === 'ringing' || phase === 'speaking') && (
        <div className="bg-white px-4 pb-3 pt-1">
          <p className="text-[11px] text-slate-400 text-center">
            {phase === 'ringing'
              ? 'Dialling elder…'
              : 'AI is reading the reminder message aloud'}
          </p>
        </div>
      )}
    </div>
  );
}
