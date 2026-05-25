/** Returns true when Supabase env vars are absent — app falls back to local mock data. */
export const isDemoMode = (): boolean =>
  !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Placeholder family id used until auth is implemented. */
export const DEFAULT_FAMILY_ID = '00000000-0000-0000-0000-000000000001';
