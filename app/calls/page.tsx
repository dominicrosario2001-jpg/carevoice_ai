'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/useAppStore';
import { useCallStore } from '@/hooks/useCallStore';
import { useCallSimulator } from '@/hooks/useCallSimulator';
import { generateCallScript } from '@/agents/reminderAgent';
import type { CallResponse } from '@/lib/types';
import type { QueuedCall } from '@/lib/callStore';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Mic,
  ChevronDown,
  Play,
  Square,
  Zap,
  ListOrdered,
  Bot,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Types kept from original ─────────────────────────────────────────────────

type SimulationState = 'idle' | 'calling' | 'listening' | 'completed' | 'missed' | 'no_response';

const responseOptions = [
  { value: 'done' as CallResponse, label: 'Yes, Done!', icon: CheckCircle2, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950', border: 'border-teal-300 dark:border-teal-700' },
  { value: 'forgot' as CallResponse, label: 'No, Forgot', icon: XCircle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950', border: 'border-red-300 dark:border-red-700' },
  { value: 'unwell' as CallResponse, label: 'Not Feeling Well', icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950', border: 'border-amber-300 dark:border-amber-700' },
];

const outcomeConfig: Record<string, { label: string; description: string; color: string; bg: string }> = {
  done:        { label: 'Completed',   description: 'Task confirmed done. Wonderful!',                  color: 'text-teal-700 dark:text-teal-400',  bg: 'bg-teal-50 dark:bg-teal-950 border-teal-200 dark:border-teal-800' },
  forgot:      { label: 'Missed',      description: 'Marked as missed. Family has been notified.',      color: 'text-red-700 dark:text-red-400',    bg: 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800' },
  unwell:      { label: 'Alert Raised',description: 'Elder is unwell. Critical alert sent to family.', color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800' },
  no_response: { label: 'No Response', description: 'No response detected. Alert sent to family.',     color: 'text-slate-700 dark:text-slate-300', bg: 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700' },
};

const avatarColors = [
  'bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300',
  'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
  'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300',
  'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
];

const statusCallBadge: Record<string, string> = {
  completed:   'bg-teal-50 text-teal-700 dark:bg-teal-900 dark:text-teal-400',
  missed:      'bg-red-50 text-red-700 dark:bg-red-900 dark:text-red-400',
  no_response: 'bg-amber-50 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
  alert:       'bg-red-50 text-red-700 dark:bg-red-900 dark:text-red-400',
  queued:      'bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-400',
  calling:     'bg-purple-50 text-purple-700 dark:bg-purple-900 dark:text-purple-400',
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CallsPage() {
  // ── Store + simulator ────────────────────────────────────────────────────
  const { elders, reminders } = useAppStore();
  const store = useCallStore();
  const { startCall: agentStartCall, handleResponse: agentHandleResponse } = useCallSimulator();

  // ── Manual simulator state (existing, unchanged) ─────────────────────────
  const [selectedElder, setSelectedElder] = useState(() => elders[0]?.id ?? '');
  const [selectedReminder, setSelectedReminder] = useState('');
  const [simState, setSimState] = useState<SimulationState>('idle');
  const [response, setResponse] = useState<CallResponse | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [manualScript, setManualScript] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  // ── Scheduler toggle ─────────────────────────────────────────────────────
  const [schedulerStatus, setSchedulerStatus] = useState<'idle' | 'running' | 'stopped'>('idle');

  const elder = elders.find((e) => e.id === selectedElder) ?? elders[0];
  const elderIndex = elders.findIndex((e) => e.id === selectedElder);
  const elderReminders = reminders.filter((r) => r.elderId === selectedElder);
  const reminder = reminders.find((r) => r.id === selectedReminder) ?? elderReminders[0];

  // Live call log from store (for selected elder)
  const elderCallLog = store.callLog.filter((c) => c.elderId === selectedElder);

  useEffect(() => {
    if (elderReminders.length > 0 && !selectedReminder) {
      setSelectedReminder(elderReminders[0].id);
    }
  }, [selectedElder]);

  // Generate AI script whenever elder / reminder changes
  useEffect(() => {
    if (!reminder || !elder) return;
    const script = generateCallScript({
      elderName: elder.name,
      age: elder.age,
      healthConditions: elder.healthConditions,
      reminderType: reminder.type,
      reminderTitle: reminder.title,
      time: reminder.time,
      notes: reminder.notes,
      relationship: elder.relationship ?? elder.name.split(' ')[0],
    });
    setManualScript(script.fullScript);
  }, [selectedElder, selectedReminder]);

  // Call duration timer
  useEffect(() => {
    if (simState === 'calling') {
      timerRef.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [simState]);

  const formatDuration = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // ── Manual simulator actions ───────────────────────────────────────────

  function speakScript(text: string, onDone: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTimeout(() => { setSpeaking(false); onDone(); }, 4000);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.82;
    utter.pitch = 1.05;
    utter.volume = isMuted ? 0 : 1;
    const voices = window.speechSynthesis.getVoices();
    const pick = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Samantha') || v.name.includes('Google')));
    if (pick) utter.voice = pick;
    utter.onstart  = () => setSpeaking(true);
    utter.onend    = () => { setSpeaking(false); onDone(); };
    utter.onerror  = () => { setSpeaking(false); onDone(); };
    utterRef.current = utter;
    window.speechSynthesis.speak(utter);
  }

  function startCall() {
    setSimState('calling');
    setResponse(null);
    setCallDuration(0);
    setTimeout(() => {
      speakScript(manualScript, () => setSimState('listening'));
    }, 800);
  }

  function handleResponse(r: CallResponse) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setResponse(r);
    const outcome: SimulationState = r === 'done' ? 'completed' : r === 'forgot' ? 'missed' : 'no_response';
    setSimState(outcome);
  }

  function simulateNoResponse() { handleResponse('no_response'); }

  function resetSim() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setSimState('idle');
    setResponse(null);
    setCallDuration(0);
    setSpeaking(false);
  }

  // ── Mute toggle ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (isMuted) window.speechSynthesis.pause();
      else          window.speechSynthesis.resume();
    }
  }, [isMuted]);

  // ── Scheduler controls ───────────────────────────────────────────────────
  function handleSchedulerToggle() {
    const scheduler = (window as any).__careVoiceScheduler;
    if (!scheduler) return;
    if (schedulerStatus !== 'running') {
      scheduler.start();
      setSchedulerStatus('running');
    } else {
      scheduler.stop();
      setSchedulerStatus('stopped');
    }
  }

  // ── Manual trigger from queue ─────────────────────────────────────────
  function triggerQueuedCall(call: QueuedCall) {
    if (store.liveCall) return; // already a live call
    agentStartCall(call);
  }

  return (
    <div>
      <Header title="Voice Call Simulation" subtitle="AI agent scheduler + manual call simulator" />

      <div className="p-6 space-y-6">

        {/* ── Agent Scheduler Panel ─────────────────────────────────────── */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-teal-100 dark:bg-teal-900 rounded-xl flex items-center justify-center">
                  <Bot className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">AI Call Scheduler</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {schedulerStatus === 'running'
                      ? `Running — queuing calls at 10s intervals`
                      : 'Start to let the agent auto-schedule reminder calls'}
                  </p>
                </div>
              </div>
              <Button
                onClick={handleSchedulerToggle}
                className={cn(
                  'rounded-xl text-sm font-semibold shrink-0',
                  schedulerStatus === 'running'
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-teal-500 hover:bg-teal-600 text-white'
                )}
              >
                {schedulerStatus === 'running' ? (
                  <><Square className="w-3.5 h-3.5 mr-1.5" /> Stop Scheduler</>
                ) : (
                  <><Play className="w-3.5 h-3.5 mr-1.5" /> Start Scheduler</>
                )}
              </Button>
            </div>

            {/* Scheduler jobs */}
            {store.schedulerJobs.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                  <ListOrdered className="w-3 h-3" /> Scheduled Jobs
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {store.schedulerJobs.map((job) => (
                    <div key={job.id} className={cn(
                      'flex items-center gap-2.5 p-2.5 rounded-xl border',
                      job.status === 'triggered'
                        ? 'bg-teal-50 dark:bg-teal-950 border-teal-200 dark:border-teal-800'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    )}>
                      <div className={cn('w-2 h-2 rounded-full shrink-0', job.status === 'triggered' ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600 animate-pulse')} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">{job.elderName}</p>
                        <p className="text-[10px] text-slate-400 truncate">{job.reminderTitle}</p>
                      </div>
                      <Badge className={cn('text-[9px] rounded-md shrink-0', job.status === 'triggered' ? 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400')}>
                        {job.status === 'triggered' ? 'Done' : `in ${Math.round(job.scheduledIn / 1000)}s`}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Agent call queue */}
            {store.callQueue.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-500" /> Call Queue ({store.callQueue.length})
                </p>
                <div className="space-y-2">
                  {store.callQueue.map((qc) => {
                    const ei = elders.findIndex((e) => e.id === qc.elderId);
                    const isLive = store.liveCall?.call.id === qc.id;
                    return (
                      <div key={qc.id} className={cn(
                        'flex items-start gap-3 p-3 rounded-xl border transition-all',
                        isLive
                          ? 'border-teal-400 bg-teal-50 dark:bg-teal-950'
                          : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900'
                      )}>
                        <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0', avatarColors[ei % 4])}>
                          {qc.elderName.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">{qc.elderName}</p>
                            <Badge className={cn('text-[9px] rounded-md shrink-0 capitalize', statusCallBadge[qc.status] ?? statusCallBadge.queued)}>
                              {isLive ? 'Live' : qc.status}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{qc.reminderTitle}</p>
                          <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 italic">"{qc.aiScript.slice(0, 70)}…"</p>
                        </div>
                        {qc.status === 'queued' && !store.liveCall && (
                          <button
                            onClick={() => triggerQueuedCall(qc)}
                            className="shrink-0 px-2.5 py-1.5 text-[10px] font-bold bg-teal-500 hover:bg-teal-600 text-white rounded-lg transition-colors"
                          >
                            Call Now
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {schedulerStatus === 'idle' && store.callQueue.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-2">
                Press <strong>Start Scheduler</strong> — the agent will begin generating and queuing calls automatically.
              </p>
            )}
          </CardContent>
        </Card>

        {/* ── Existing simulator + call log ────────────────────────────── */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Elder & reminder selector */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Manual Simulator — Select Elder</p>
                  <div className="flex gap-2 flex-wrap">
                    {elders.map((e, i) => (
                      <button
                        key={e.id}
                        onClick={() => { setSelectedElder(e.id); resetSim(); }}
                        className={cn(
                          'flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all',
                          selectedElder === e.id
                            ? 'border-teal-500 bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400'
                            : 'border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-200 dark:hover:border-slate-600'
                        )}
                      >
                        <div className={cn('w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold', avatarColors[i % 4])}>
                          {e.name.charAt(0)}
                        </div>
                        {e.name.split(' ')[0]}
                        {e.relationship && <span className="text-[10px] opacity-60">({e.relationship})</span>}
                      </button>
                    ))}
                  </div>
                </div>

                {elderReminders.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Select Reminder</p>
                    <div className="relative">
                      <select
                        value={selectedReminder}
                        onChange={(e) => { setSelectedReminder(e.target.value); resetSim(); }}
                        className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-white px-3 py-2.5 pr-8 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      >
                        {elderReminders.map((r) => (
                          <option key={r.id} value={r.id}>{r.title} · {r.time}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Generated script preview */}
                {manualScript && (
                  <div className="p-3 bg-teal-50 dark:bg-teal-950 rounded-xl">
                    <p className="text-[10px] font-semibold text-teal-600 dark:text-teal-400 mb-1 uppercase tracking-wide">AI-generated script</p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">"{manualScript}"</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Phone simulation UI */}
            <Card className="rounded-2xl border-0 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 text-center">
                <div className="mb-6">
                  <div className={cn('w-24 h-24 rounded-full mx-auto flex items-center justify-center text-3xl font-bold mb-4 transition-all', avatarColors[elderIndex % 4],
                    (simState === 'calling' || simState === 'listening') && 'ring-4 ring-white/20 ring-offset-4 ring-offset-slate-900 scale-110'
                  )}>
                    {elder.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <h3 className="text-white text-xl font-bold">{elder.name}</h3>
                  <p className="text-slate-400 text-sm mt-1">{elder.phone}</p>
                  {elder.relationship && (
                    <p className="text-teal-400 text-xs mt-0.5">{elder.relationship}</p>
                  )}
                </div>

                <div className="mb-6">
                  {simState === 'idle' && <Badge className="bg-slate-700 text-slate-300 rounded-xl px-4 py-1.5 text-sm"><Clock className="w-3.5 h-3.5 mr-1.5" /> Scheduled</Badge>}
                  {simState === 'calling' && (
                    <Badge className="bg-teal-500/20 text-teal-300 rounded-xl px-4 py-1.5 text-sm animate-pulse">
                      <PhoneCall className="w-3.5 h-3.5 mr-1.5" /> {speaking ? 'AI Speaking…' : 'Calling…'} {formatDuration(callDuration)}
                    </Badge>
                  )}
                  {simState === 'listening' && <Badge className="bg-blue-500/20 text-blue-300 rounded-xl px-4 py-1.5 text-sm"><Mic className="w-3.5 h-3.5 mr-1.5 animate-pulse" /> Waiting for response…</Badge>}
                  {simState === 'completed'   && <Badge className="bg-teal-500/20 text-teal-300 rounded-xl px-4 py-1.5 text-sm"><CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Call Completed</Badge>}
                  {simState === 'missed'      && <Badge className="bg-red-500/20 text-red-300 rounded-xl px-4 py-1.5 text-sm"><XCircle className="w-3.5 h-3.5 mr-1.5" /> Missed</Badge>}
                  {simState === 'no_response' && <Badge className="bg-amber-500/20 text-amber-300 rounded-xl px-4 py-1.5 text-sm"><AlertTriangle className="w-3.5 h-3.5 mr-1.5" /> No Response · Alert Sent</Badge>}
                </div>

                {/* AI script bubble */}
                {(simState === 'calling' || simState === 'listening') && manualScript && (
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-6 text-left">
                    <div className="flex items-start gap-2.5">
                      <div className={cn('w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center shrink-0', speaking && 'animate-pulse')}>
                        <Volume2 className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-sm text-white/90 leading-relaxed">{manualScript}</p>
                    </div>
                  </div>
                )}

                <div className="flex justify-center gap-4">
                  {simState === 'idle' && (
                    <button onClick={startCall} className="w-16 h-16 bg-teal-500 hover:bg-teal-400 rounded-full flex items-center justify-center transition-all shadow-lg shadow-teal-500/30 hover:scale-105">
                      <Phone className="w-6 h-6 text-white" />
                    </button>
                  )}
                  {(simState === 'calling' || simState === 'listening') && (
                    <>
                      <button onClick={() => setIsMuted((m) => !m)} className={cn('w-12 h-12 rounded-full flex items-center justify-center transition-all', isMuted ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white hover:bg-white/20')}>
                        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                      </button>
                      <button onClick={resetSim} className="w-16 h-16 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-105">
                        <PhoneOff className="w-6 h-6 text-white" />
                      </button>
                    </>
                  )}
                  {(simState === 'completed' || simState === 'missed' || simState === 'no_response') && (
                    <button onClick={resetSim} className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-semibold transition-all">Start New Call</button>
                  )}
                </div>
              </div>

              {simState === 'listening' && (
                <CardContent className="p-5">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 text-center mb-4">Elder's Response</p>
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    {responseOptions.map(({ value, label, icon: Icon, color, bg, border }) => (
                      <button key={value} onClick={() => handleResponse(value)} className={cn('p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all hover:scale-105', bg, border)}>
                        <Icon className={cn('w-5 h-5', color)} />
                        <span className={cn('text-xs font-semibold', color)}>{label}</span>
                      </button>
                    ))}
                  </div>
                  <button onClick={simulateNoResponse} className="w-full py-2.5 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:border-slate-300 transition-all">
                    Simulate No Response (timeout)
                  </button>
                </CardContent>
              )}

              {response && (simState === 'completed' || simState === 'missed' || simState === 'no_response') && (
                <CardContent className="p-5">
                  <div className={cn('rounded-xl p-4 border', outcomeConfig[response]?.bg)}>
                    <p className={cn('text-sm font-bold', outcomeConfig[response]?.color)}>{outcomeConfig[response]?.label}</p>
                    <p className={cn('text-xs mt-1', outcomeConfig[response]?.color)}>{outcomeConfig[response]?.description}</p>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">
                  {elder.name.split(' ')[0]}'s Call Log
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {elderCallLog.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-4">No calls yet</p>
                ) : (
                  elderCallLog.map((call) => (
                    <div key={call.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{call.reminderTitle}</p>
                        <Badge className={cn('text-[10px] rounded-lg capitalize shrink-0', statusCallBadge[call.status] ?? statusCallBadge.queued)}>
                          {call.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {new Date(call.scheduledAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {call.duration !== undefined && call.duration > 0 && (
                        <p className="text-[11px] text-slate-400">Duration: {call.duration}s</p>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">Response Outcomes</p>
                <div className="space-y-2">
                  {[
                    { icon: CheckCircle2, color: 'text-teal-500', label: 'Yes, Done → Completed' },
                    { icon: XCircle,      color: 'text-red-500',  label: 'No, Forgot → Missed' },
                    { icon: AlertTriangle,color: 'text-amber-500',label: 'Not Well → Alert' },
                    { icon: Clock,        color: 'text-slate-400',label: 'No Response → Alert' },
                  ].map(({ icon: Icon, color, label }) => (
                    <div key={label} className="flex items-center gap-2">
                      <Icon className={cn('w-3.5 h-3.5 shrink-0', color)} />
                      <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
