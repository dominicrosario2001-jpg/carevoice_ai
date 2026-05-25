import { getSupabaseClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/supabase/config';
import { reminders as seedReminders } from '@/lib/mock-data';
import type { Reminder } from '@/lib/types';

// ─── Row → Domain mapping ─────────────────────────────────────────────────────

function rowToReminder(row: Record<string, unknown>): Reminder {
  const status = (row.status as Reminder['status']) ?? 'active';
  return {
    id: row.id as string,
    elderId: row.elder_id as string,
    elderName: (row.elder_name as string) ?? '',
    type: row.type as Reminder['type'],
    title: row.title as string,
    time: (row.time as string) ?? '09:00',
    frequency: (row.frequency as Reminder['frequency']) ?? 'daily',
    notes: row.notes as string | undefined,
    status,
    active: status === 'active',
    generatedScript: row.generated_script as string | undefined,
  };
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export async function getReminders(elderId?: string): Promise<Reminder[]> {
  if (isDemoMode()) {
    return elderId ? seedReminders.filter((r) => r.elderId === elderId) : seedReminders;
  }
  const sb = getSupabaseClient()!;
  let query = sb
    .from('reminders')
    .select('*, elders(name)')
    .order('created_at');
  if (elderId) query = query.eq('elder_id', elderId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) =>
    rowToReminder({ ...row, elder_name: (row.elders as { name: string } | null)?.name ?? '' })
  );
}

export async function getReminderById(id: string): Promise<Reminder | null> {
  if (isDemoMode()) return seedReminders.find((r) => r.id === id) ?? null;
  const sb = getSupabaseClient()!;
  const { data, error } = await sb
    .from('reminders')
    .select('*, elders(name)')
    .eq('id', id)
    .single();
  if (error) return null;
  return rowToReminder({ ...data, elder_name: (data.elders as { name: string } | null)?.name ?? '' });
}

export async function createReminder(reminder: Omit<Reminder, 'id'>): Promise<Reminder> {
  if (isDemoMode()) return { ...reminder, id: `r_${Date.now()}` };
  const sb = getSupabaseClient()!;
  const { data, error } = await sb
    .from('reminders')
    .insert({
      elder_id: reminder.elderId,
      type: reminder.type,
      title: reminder.title,
      frequency: reminder.frequency,
      time: reminder.time,
      notes: reminder.notes ?? null,
      status: reminder.status,
      generated_script: reminder.generatedScript ?? null,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return rowToReminder({ ...data, elder_name: reminder.elderName });
}

export async function updateReminderStatus(id: string, status: Reminder['status']): Promise<void> {
  if (isDemoMode()) return;
  const sb = getSupabaseClient()!;
  const { error } = await sb.from('reminders').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteReminder(id: string): Promise<void> {
  if (isDemoMode()) return;
  const sb = getSupabaseClient()!;
  const { error } = await sb.from('reminders').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
