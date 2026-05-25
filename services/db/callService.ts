import { getSupabaseClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/supabase/config';
import { callHistory as seedCalls } from '@/lib/mock-data';
import type { CallRecord } from '@/lib/types';

// ─── Row → Domain mapping ─────────────────────────────────────────────────────

function rowToCall(row: Record<string, unknown>): CallRecord {
  const status = (row.call_status as CallRecord['callStatus']) ?? 'scheduled';
  const script = (row.generated_script as string) ?? '';
  const ts = (row.timestamp as string) ?? new Date().toISOString();
  return {
    id: row.id as string,
    elderId: row.elder_id as string,
    reminderId: (row.reminder_id as string) ?? '',
    reminderTitle: (row.reminder_title as string) ?? '',
    generatedScript: script,
    aiScript: script,
    callStatus: status,
    status,
    response: row.response as CallRecord['response'],
    timestamp: ts,
    scheduledAt: ts,
    completedAt: row.completed_at as string | undefined,
    duration: row.duration as number | undefined,
  };
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export async function getCalls(elderId?: string): Promise<CallRecord[]> {
  if (isDemoMode()) {
    return elderId ? seedCalls.filter((c) => c.elderId === elderId) : seedCalls;
  }
  const sb = getSupabaseClient()!;
  let query = sb.from('calls').select('*').order('timestamp', { ascending: false });
  if (elderId) query = query.eq('elder_id', elderId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map(rowToCall);
}

export async function getCallById(id: string): Promise<CallRecord | null> {
  if (isDemoMode()) return seedCalls.find((c) => c.id === id) ?? null;
  const sb = getSupabaseClient()!;
  const { data, error } = await sb.from('calls').select('*').eq('id', id).single();
  if (error) return null;
  return rowToCall(data);
}

export async function createCall(call: Omit<CallRecord, 'id'>): Promise<CallRecord> {
  if (isDemoMode()) return { ...call, id: `c_${Date.now()}` };
  const sb = getSupabaseClient()!;
  const { data, error } = await sb
    .from('calls')
    .insert({
      elder_id: call.elderId,
      reminder_id: call.reminderId || null,
      generated_script: call.generatedScript,
      call_status: call.callStatus,
      response: call.response ?? null,
      duration: call.duration ?? null,
      timestamp: call.timestamp,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return rowToCall(data);
}

export async function updateCallStatus(
  id: string,
  callStatus: CallRecord['callStatus'],
  response?: CallRecord['response']
): Promise<void> {
  if (isDemoMode()) return;
  const sb = getSupabaseClient()!;
  const patch: Record<string, unknown> = { call_status: callStatus };
  if (response) patch.response = response;
  if (callStatus === 'completed' || callStatus === 'missed' || callStatus === 'no_response') {
    patch.completed_at = new Date().toISOString();
  }
  const { error } = await sb.from('calls').update(patch).eq('id', id);
  if (error) throw new Error(error.message);
}
