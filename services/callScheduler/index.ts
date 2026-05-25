/**
 * Call Scheduler Service
 * Manages scheduled reminder call jobs.
 * Future: replace in-memory map with a real queue (BullMQ, Inngest, etc.).
 */

export interface ScheduledJob {
  id: string;
  reminderId: string;
  elderId: string;
  triggerAt: Date;
  status: 'waiting' | 'triggered' | 'cancelled';
  createdAt: Date;
}

// In-memory store — replaced by a database or queue service later
const jobs = new Map<string, ScheduledJob>();

export async function scheduleCall(
  reminderId: string,
  elderId: string,
  triggerAt: Date
): Promise<string> {
  const id = `job_${reminderId}_${Date.now()}`;
  jobs.set(id, { id, reminderId, elderId, triggerAt, status: 'waiting', createdAt: new Date() });
  return id;
}

export async function cancelCall(jobId: string): Promise<void> {
  const job = jobs.get(jobId);
  if (job) jobs.set(jobId, { ...job, status: 'cancelled' });
}

export async function markTriggered(jobId: string): Promise<void> {
  const job = jobs.get(jobId);
  if (job) jobs.set(jobId, { ...job, status: 'triggered' });
}

export function getScheduledJobs(): ScheduledJob[] {
  return Array.from(jobs.values());
}

export function getJobById(jobId: string): ScheduledJob | undefined {
  return jobs.get(jobId);
}
