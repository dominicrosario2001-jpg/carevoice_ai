import { getSupabaseClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/supabase/config';
import { alerts as seedAlerts } from '@/lib/mock-data';
import type { Alert } from '@/lib/types';

// ─── Row → Domain mapping ─────────────────────────────────────────────────────

function rowToAlert(row: Record<string, unknown>): Alert {
  const severity = (row.severity as Alert['severity']) ?? 'warning';
  const message = (row.message as string) ?? '';
  return {
    id: row.id as string,
    elderId: row.elder_id as string,
    elderName: (row.elder_name as string) ?? '',
    severity,
    priority: severity,
    title: (row.title as string) ?? '',
    message,
    description: message,
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
    resolved: (row.resolved as boolean) ?? false,
    type: (row.type as Alert['type']) ?? 'missed_reminder',
  };
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export async function getAlerts(options?: { elderId?: string; resolved?: boolean }): Promise<Alert[]> {
  if (isDemoMode()) {
    let result = seedAlerts;
    if (options?.elderId) result = result.filter((a) => a.elderId === options.elderId);
    if (options?.resolved !== undefined) result = result.filter((a) => a.resolved === options.resolved);
    return result;
  }
  const sb = getSupabaseClient()!;
  let query = sb
    .from('alerts')
    .select('*, elders(name)')
    .order('created_at', { ascending: false });
  if (options?.elderId) query = query.eq('elder_id', options.elderId);
  if (options?.resolved !== undefined) query = query.eq('resolved', options.resolved);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) =>
    rowToAlert({ ...row, elder_name: (row.elders as { name: string } | null)?.name ?? '' })
  );
}

export async function createAlert(alert: Omit<Alert, 'id' | 'createdAt'>): Promise<Alert> {
  if (isDemoMode()) return { ...alert, id: `al_${Date.now()}`, createdAt: new Date().toISOString() };
  const sb = getSupabaseClient()!;
  const { data, error } = await sb
    .from('alerts')
    .insert({
      elder_id: alert.elderId,
      severity: alert.severity,
      title: alert.title,
      message: alert.message,
      resolved: false,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return rowToAlert({ ...data, elder_name: alert.elderName });
}

export async function resolveAlert(id: string): Promise<void> {
  if (isDemoMode()) return;
  const sb = getSupabaseClient()!;
  const { error } = await sb.from('alerts').update({ resolved: true }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteAlert(id: string): Promise<void> {
  if (isDemoMode()) return;
  const sb = getSupabaseClient()!;
  const { error } = await sb.from('alerts').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
