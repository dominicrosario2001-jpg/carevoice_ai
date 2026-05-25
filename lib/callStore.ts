/**
 * callStore — browser-only singleton reactive store.
 * All agent state (queue, live call, alerts, elder statuses) lives here.
 * Components subscribe via useCallStore() and re-render on each notify().
 */

import type { Alert, CallRecord, Elder } from './types';
import {
  alerts as seedAlerts,
  elders as seedElders,
  callHistory as seedCallHistory,
} from './mock-data';

// ─── Public types ─────────────────────────────────────────────────────────────

export type AgentCallResponse = 'done' | 'forgot' | 'unwell' | 'no_response';

export type QueuedCallStatus =
  | 'queued'
  | 'calling'
  | 'completed'
  | 'missed'
  | 'alert'
  | 'no_response';

export interface QueuedCall {
  id: string;
  elderId: string;
  elderName: string;
  reminderId: string;
  reminderTitle: string;
  reminderType: 'medicine' | 'appointment' | 'checkin';
  aiScript: string;
  scheduledAt: string;
  triggeredAt?: string;
  completedAt?: string;
  status: QueuedCallStatus;
  response?: AgentCallResponse;
}

export type LiveCallPhase = 'ringing' | 'speaking' | 'listening' | 'done';

export interface LiveCallState {
  call: QueuedCall;
  phase: LiveCallPhase;
  startedAt: Date;
}

export interface SchedulerJob {
  id: string;
  reminderId: string;
  elderName: string;
  reminderTitle: string;
  reminderType: string;
  scheduledIn: number; // ms from scheduler start
  status: 'waiting' | 'triggered' | 'cancelled';
}

type Listener = () => void;

// ─── Store class ──────────────────────────────────────────────────────────────

class CallStore {
  private listeners = new Set<Listener>();

  // ── State ──────────────────────────────────────────────────────────────────
  callQueue: QueuedCall[] = [];
  liveCall: LiveCallState | null = null;
  alerts: Alert[] = seedAlerts.map((a) => ({ ...a }));
  callLog: CallRecord[] = seedCallHistory.map((c) => ({ ...c }));
  elderStatuses: Record<string, Elder['status']> = Object.fromEntries(
    seedElders.map((e) => [e.id, e.status])
  );
  schedulerJobs: SchedulerJob[] = [];
  schedulerRunning = false;
  completedToday = 4;
  missedToday = 2;

  // ── Subscribe ──────────────────────────────────────────────────────────────
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    // Batch via microtask so multiple synchronous mutations emit one update
    queueMicrotask(() => this.listeners.forEach((l) => l()));
  }

  // ── Scheduler actions ──────────────────────────────────────────────────────

  setSchedulerRunning(running: boolean) {
    this.schedulerRunning = running;
    this.notify();
  }

  setSchedulerJobs(jobs: SchedulerJob[]) {
    this.schedulerJobs = jobs;
    this.notify();
  }

  markJobTriggered(jobId: string) {
    this.schedulerJobs = this.schedulerJobs.map((j) =>
      j.id === jobId ? { ...j, status: 'triggered' as const } : j
    );
    this.notify();
  }

  // ── Queue actions ──────────────────────────────────────────────────────────

  enqueueCall(call: QueuedCall) {
    this.callQueue = [...this.callQueue, call];
    this.notify();
  }

  // ── Live-call lifecycle ────────────────────────────────────────────────────

  startLiveCall(callId: string) {
    const call = this.callQueue.find((c) => c.id === callId);
    if (!call) return;
    call.status = 'calling';
    call.triggeredAt = new Date().toISOString();
    this.liveCall = { call: { ...call }, phase: 'ringing', startedAt: new Date() };
    this.callQueue = [...this.callQueue];
    this.notify();
  }

  setLiveCallPhase(phase: LiveCallPhase) {
    if (!this.liveCall) return;
    this.liveCall = { ...this.liveCall, phase };
    this.notify();
  }

  resolveCall(callId: string, response: AgentCallResponse) {
    const call = this.callQueue.find((c) => c.id === callId);
    if (!call) return;

    call.response = response;
    call.completedAt = new Date().toISOString();

    let finalStatus: QueuedCallStatus;
    if (response === 'done') {
      finalStatus = 'completed';
      this.completedToday += 1;
      this.elderStatuses[call.elderId] = 'healthy';
    } else if (response === 'forgot') {
      finalStatus = 'missed';
      this.missedToday += 1;
      this.elderStatuses[call.elderId] = 'reminder_pending';
    } else {
      // 'unwell' | 'no_response'
      finalStatus = response === 'no_response' ? 'no_response' : 'alert';
      this.elderStatuses[call.elderId] = 'alert';
    }

    call.status = finalStatus;
    this.liveCall = null;
    this.callQueue = [...this.callQueue];

    // ── Create alert for non-completion ────────────────────────────────────
    if (response !== 'done') {
      const alertMap = {
        forgot: {
          priority: 'warning' as const,
          title: `${call.elderName} missed: ${call.reminderTitle}`,
          description: `${call.elderName} responded that they forgot. Please follow up with them.`,
          type: 'missed_reminder' as const,
        },
        unwell: {
          priority: 'critical' as const,
          title: `${call.elderName} is not feeling well`,
          description: `During the "${call.reminderTitle}" call, ${call.elderName} indicated they are unwell. Immediate family attention required.`,
          type: 'unwell' as const,
        },
        no_response: {
          priority: 'critical' as const,
          title: `No response from ${call.elderName}`,
          description: `${call.elderName} did not respond to the "${call.reminderTitle}" call. Please check on them immediately.`,
          type: 'no_response' as const,
        },
      };

      const cfg = alertMap[response];
      const newAlert: Alert = {
        id: `al_agent_${Date.now()}`,
        elderId: call.elderId,
        elderName: call.elderName,
        severity: cfg.priority,
        priority: cfg.priority,
        title: cfg.title,
        message: cfg.description,
        description: cfg.description,
        createdAt: new Date().toISOString(),
        resolved: false,
        type: cfg.type,
      };
      this.alerts = [newAlert, ...this.alerts];
    }

    // ── Add to call log ────────────────────────────────────────────────────
    const elapsed = call.triggeredAt
      ? Math.round((Date.now() - new Date(call.triggeredAt).getTime()) / 1000)
      : 0;

    const resolvedStatus =
      response === 'done' ? 'completed' : response === 'forgot' ? 'missed' : 'no_response';

    const logEntry: CallRecord = {
      id: `cr_agent_${Date.now()}`,
      elderId: call.elderId,
      reminderId: call.reminderId,
      reminderTitle: call.reminderTitle,
      generatedScript: call.aiScript,
      aiScript: call.aiScript,
      callStatus: resolvedStatus,
      status: resolvedStatus,
      response,
      timestamp: call.scheduledAt,
      scheduledAt: call.scheduledAt,
      completedAt: call.completedAt,
      duration: elapsed,
    };
    this.callLog = [logEntry, ...this.callLog];

    this.notify();
  }

  // ── Alert actions ──────────────────────────────────────────────────────────

  resolveAlert(alertId: string) {
    this.alerts = this.alerts.map((a) =>
      a.id === alertId ? { ...a, resolved: true } : a
    );
    this.notify();
  }
}

// ─── Singleton export ─────────────────────────────────────────────────────────

export const callStore = new CallStore();
