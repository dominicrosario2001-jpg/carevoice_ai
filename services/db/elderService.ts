import { getSupabaseClient } from '@/lib/supabase/client';
import { isDemoMode, DEFAULT_FAMILY_ID } from '@/lib/supabase/config';
import { elders as seedElders } from '@/lib/mock-data';
import type { Elder } from '@/lib/types';

// ─── Row → Domain mapping ─────────────────────────────────────────────────────

function rowToElder(row: Record<string, unknown>): Elder {
  return {
    id: row.id as string,
    name: row.name as string,
    age: row.age as number,
    relationship: (row.relationship as string) ?? '',
    phoneNumber: (row.phone_number as string) ?? '',
    phone: (row.phone_number as string) ?? '',
    healthConditions: (row.health_conditions as string[]) ?? [],
    status: (row.status as Elder['status']) ?? 'healthy',
    address: (row.address as string) ?? '',
    emergencyContact: row.emergency_contact as string | undefined,
    lastCheckin: row.last_checkin as string | undefined,
  };
}

function elderToRow(elder: Omit<Elder, 'id'>) {
  return {
    family_id: DEFAULT_FAMILY_ID,
    name: elder.name,
    age: elder.age,
    relationship: elder.relationship,
    phone_number: elder.phoneNumber,
    health_conditions: elder.healthConditions,
    status: elder.status,
    address: elder.address,
    emergency_contact: elder.emergencyContact ?? null,
    last_checkin: elder.lastCheckin ?? null,
  };
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export async function getElders(): Promise<Elder[]> {
  if (isDemoMode()) return seedElders;
  const sb = getSupabaseClient()!;
  const { data, error } = await sb
    .from('elders')
    .select('*')
    .eq('family_id', DEFAULT_FAMILY_ID)
    .order('created_at');
  if (error) throw new Error(error.message);
  return (data ?? []).map(rowToElder);
}

export async function getElderById(id: string): Promise<Elder | null> {
  if (isDemoMode()) return seedElders.find((e) => e.id === id) ?? null;
  const sb = getSupabaseClient()!;
  const { data, error } = await sb.from('elders').select('*').eq('id', id).single();
  if (error) return null;
  return rowToElder(data);
}

export async function createElder(elder: Omit<Elder, 'id'>): Promise<Elder> {
  if (isDemoMode()) return { ...elder, id: `e_${Date.now()}` };
  const sb = getSupabaseClient()!;
  const { data, error } = await sb.from('elders').insert(elderToRow(elder)).select().single();
  if (error) throw new Error(error.message);
  return rowToElder(data);
}

export async function updateElder(id: string, updates: Partial<Elder>): Promise<Elder> {
  if (isDemoMode()) {
    const base = seedElders.find((e) => e.id === id) ?? ({} as Elder);
    return { ...base, ...updates };
  }
  const sb = getSupabaseClient()!;
  const patch: Record<string, unknown> = {};
  if (updates.name !== undefined) patch.name = updates.name;
  if (updates.age !== undefined) patch.age = updates.age;
  if (updates.relationship !== undefined) patch.relationship = updates.relationship;
  if (updates.phoneNumber !== undefined) patch.phone_number = updates.phoneNumber;
  if (updates.healthConditions !== undefined) patch.health_conditions = updates.healthConditions;
  if (updates.status !== undefined) patch.status = updates.status;
  if (updates.address !== undefined) patch.address = updates.address;
  if (updates.emergencyContact !== undefined) patch.emergency_contact = updates.emergencyContact;
  const { data, error } = await sb.from('elders').update(patch).eq('id', id).select().single();
  if (error) throw new Error(error.message);
  return rowToElder(data);
}

export async function deleteElder(id: string): Promise<void> {
  if (isDemoMode()) return;
  const sb = getSupabaseClient()!;
  const { error } = await sb.from('elders').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
