'use client';

/**
 * AgentOrchestrator — mounted once in the root layout.
 *
 * Responsibilities:
 *  1. Exposes a "Start Scheduler" control that family members can trigger.
 *  2. When running, schedules mock calls using setTimeout (staggered intervals).
 *  3. For each scheduled slot, calls reminderAgent to generate a personalised script,
 *     enqueues the call in callStore, then auto-triggers the live call flow.
 *  4. Renders <LiveCallBanner> whenever a live call is in progress.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { callStore, type QueuedCall, type SchedulerJob } from '@/lib/callStore';
import { generateCallScript } from '@/agents/reminderAgent';
import { reminders, elders } from '@/lib/mock-data';
import { useCallSimulator } from '@/hooks/useCallSimulator';
import { useCallStore } from '@/hooks/useCallStore';
import LiveCallBanner from './LiveCallBanner';

// Staggered schedule config — (queueDelayMs, triggerDelayAfterQueueMs)
const SCHEDULE: Array<[number, number]> = [
  [10_000, 6_000],   // call 1: queued at 10s, triggered 6s later
  [35_000, 6_000],   // call 2: queued at 35s
  [60_000, 6_000],   // call 3: queued at 60s
  [85_000, 6_000],   // call 4: queued at 85s
  [110_000, 6_000],  // call 5: queued at 110s
  [135_000, 6_000],  // call 6: queued at 135s
];

function getRelationship(elderId: string): string {
  const map: Record<string, string> = {
    e1: 'Amma',
    e2: 'Thatha',
    e3: 'Paati',
    e4: 'Dada ji',
  };
  return map[elderId] ?? 'Ji';
}

export default function AgentOrchestrator() {
  const store = useCallStore();
  const { startCall } = useCallSimulator();
  const timerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);
  const startedRef = useRef(false);

  const cancelAllTimers = useCallback(() => {
    timerRefs.current.forEach(clearTimeout);
    timerRefs.current = [];
  }, []);

  const startScheduler = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    callStore.setSchedulerRunning(true);

    // Build and persist the jobs list for UI display
    const activeReminders = reminders.filter((r) => r.active);
    const jobs: SchedulerJob[] = activeReminders.map((r, i) => ({
      id: `job_${r.id}`,
      reminderId: r.id,
      elderName: r.elderName,
      reminderTitle: r.title,
      reminderType: r.type,
      scheduledIn: SCHEDULE[i % SCHEDULE.length][0],
      status: 'waiting',
    }));
    callStore.setSchedulerJobs(jobs);

    activeReminders.forEach((reminder, index) => {
      const [queueDelay, triggerOffset] = SCHEDULE[index % SCHEDULE.length];
      const jobId = `job_${reminder.id}`;

      // Queue the call
      const queueTimer = setTimeout(() => {
        const elder = elders.find((e) => e.id === reminder.elderId);
        if (!elder) return;

        const script = generateCallScript({
          elderName: elder.name,
          age: elder.age,
          healthConditions: elder.healthConditions,
          reminderType: reminder.type,
          reminderTitle: reminder.title,
          time: reminder.time,
          notes: reminder.notes,
          relationship: getRelationship(elder.id),
        });

        const queuedCall: QueuedCall = {
          id: `qc_${reminder.id}_${Date.now()}`,
          elderId: reminder.elderId,
          elderName: reminder.elderName,
          reminderId: reminder.id,
          reminderTitle: reminder.title,
          reminderType: reminder.type,
          aiScript: script.fullScript,
          scheduledAt: new Date().toISOString(),
          status: 'queued',
        };

        callStore.enqueueCall(queuedCall);
        callStore.markJobTriggered(jobId);

        // Auto-trigger the live call after a short delay (simulates dialling time)
        const triggerTimer = setTimeout(() => {
          // Only start if no other call is live
          if (!callStore.liveCall) {
            startCall(queuedCall);
          }
        }, triggerOffset);

        timerRefs.current.push(triggerTimer);
      }, queueDelay);

      timerRefs.current.push(queueTimer);
    });
  }, [startCall]);

  const stopScheduler = useCallback(() => {
    cancelAllTimers();
    startedRef.current = false;
    callStore.setSchedulerRunning(false);
    callStore.setSchedulerJobs([]);
  }, [cancelAllTimers]);

  useEffect(() => {
    return () => cancelAllTimers();
  }, [cancelAllTimers]);

  // Expose start/stop control to children via window (for calls page button)
  useEffect(() => {
    (window as any).__careVoiceScheduler = { start: startScheduler, stop: stopScheduler };
    return () => { delete (window as any).__careVoiceScheduler; };
  }, [startScheduler, stopScheduler]);

  return (
    <>
      {store.liveCall && <LiveCallBanner />}
    </>
  );
}
