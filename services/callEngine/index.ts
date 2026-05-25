/**
 * Call Engine Service
 * Manages the lifecycle of a voice call (initiate → active → resolve).
 * Future: integrate with Twilio, Exotel, or similar telephony provider.
 */

import type { CallStatus, CallResponse } from '@/lib/types';

export interface CallSession {
  id: string;
  elderId: string;
  script: string;
  status: CallStatus;
  startedAt: Date;
  endedAt?: Date;
  response?: CallResponse;
}

// In-memory sessions — replaced by telephony webhooks later
const sessions = new Map<string, CallSession>();

export async function initiateCall(elderId: string, script: string): Promise<string> {
  const id = `call_${elderId}_${Date.now()}`;
  sessions.set(id, { id, elderId, script, status: 'calling', startedAt: new Date() });
  return id;
}

export async function updateCallStatus(callId: string, status: CallStatus): Promise<void> {
  const session = sessions.get(callId);
  if (session) sessions.set(callId, { ...session, status });
}

export async function endCall(callId: string, response: CallResponse): Promise<CallSession> {
  const session = sessions.get(callId);
  if (!session) throw new Error(`Call session not found: ${callId}`);
  const resolved: CallSession = {
    ...session,
    status: response === 'done' ? 'completed' : 'missed',
    response,
    endedAt: new Date(),
  };
  sessions.set(callId, resolved);
  return resolved;
}

export function getCallSession(callId: string): CallSession | undefined {
  return sessions.get(callId);
}
