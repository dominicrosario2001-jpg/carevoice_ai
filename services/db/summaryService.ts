import { getSupabaseClient } from '@/lib/supabase/client';
import { isDemoMode, DEFAULT_FAMILY_ID } from '@/lib/supabase/config';
import { dailySummary as seedSummary } from '@/lib/mock-data';
import type { DailySummary } from '@/lib/types';

// ─── Row → Domain mapping ─────────────────────────────────────────────────────

function rowToSummary(row: Record<string, unknown>): DailySummary {
  const alerts = (row.alerts_count as number) ?? 0;
  return {
    id: row.id as string,
    date: row.date as string,
    totalTasks: ((row.completed_tasks as number) ?? 0) + ((row.missed_tasks as number) ?? 0),
    completedTasks: (row.completed_tasks as number) ?? 0,
    missedTasks: (row.missed_tasks as number) ?? 0,
    alerts,
    alertCount: alerts,
    elderSummaries: [],
  };
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export async function getSummaries(): Promise<DailySummary[]> {
  if (isDemoMode()) return [seedSummary];
  const sb = getSupabaseClient()!;
  const { data, error } = await sb
    .from('daily_summaries')
    .select('*')
    .eq('family_id', DEFAULT_FAMILY_ID)
    .order('date', { ascending: false })
    .limit(30);
  if (error) throw new Error(error.message);
  return (data ?? []).map(rowToSummary);
}

export async function getTodaySummary(): Promise<DailySummary | null> {
  if (isDemoMode()) return seedSummary;
  const sb = getSupabaseClient()!;
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await sb
    .from('daily_summaries')
    .select('*')
    .eq('family_id', DEFAULT_FAMILY_ID)
    .eq('date', today)
    .single();
  if (error) return null;
  return rowToSummary(data);
}

export async function upsertSummary(
  date: string,
  values: { completedTasks: number; missedTasks: number; alertsCount: number; summaryText?: string }
): Promise<DailySummary> {
  if (isDemoMode()) {
    return {
      id: `ds_${date}`,
      date,
      totalTasks: values.completedTasks + values.missedTasks,
      completedTasks: values.completedTasks,
      missedTasks: values.missedTasks,
      alerts: values.alertsCount,
      alertCount: values.alertsCount,
      elderSummaries: [],
    };
  }
  const sb = getSupabaseClient()!;
  const { data, error } = await sb
    .from('daily_summaries')
    .upsert(
      {
        family_id: DEFAULT_FAMILY_ID,
        date,
        completed_tasks: values.completedTasks,
        missed_tasks: values.missedTasks,
        alerts_count: values.alertsCount,
        summary_text: values.summaryText ?? null,
      },
      { onConflict: 'family_id,date' }
    )
    .select()
    .single();
  if (error) throw new Error(error.message);
  return rowToSummary(data);
}
