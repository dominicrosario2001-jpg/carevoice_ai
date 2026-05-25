import { create } from 'zustand';
import { isDemoMode } from '@/lib/supabase/config';
import type { Elder, Reminder, CallRecord, Alert, DailySummary, ReminderStatus } from '@/lib/types';
import {
  elders as seedElders,
  reminders as seedReminders,
  callHistory as seedCalls,
  alerts as seedAlerts,
  dailySummary as seedSummary,
} from '@/lib/mock-data';

// ─── State shape ──────────────────────────────────────────────────────────────

interface AppState {
  // Data
  elders: Elder[];
  reminders: Reminder[];
  calls: CallRecord[];
  alerts: Alert[];
  summaries: DailySummary[];

  // UI meta
  isLoading: boolean;
  error: string | null;
  isDemoMode: boolean;

  // ── Async fetch actions ──────────────────────────────────────────────────
  fetchElders: () => Promise<void>;
  fetchReminders: () => Promise<void>;
  fetchAlerts: () => Promise<void>;
  fetchCalls: () => Promise<void>;
  fetchSummaries: () => Promise<void>;

  // ── Elder CRUD ───────────────────────────────────────────────────────────
  addElder: (elder: Elder) => void;
  updateElder: (id: string, updates: Partial<Elder>) => void;
  removeElder: (id: string) => void;

  // ── Reminder CRUD ────────────────────────────────────────────────────────
  addReminder: (reminder: Reminder) => void;
  updateReminderStatus: (id: string, status: ReminderStatus) => void;
  removeReminder: (id: string) => void;

  // ── Alert CRUD ───────────────────────────────────────────────────────────
  addAlert: (alert: Alert) => void;
  resolveAlert: (id: string) => void;

  // ── Call log ─────────────────────────────────────────────────────────────
  addCallLog: (call: CallRecord) => void;

  // ── Utility ──────────────────────────────────────────────────────────────
  clearError: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>()((set, get) => ({
  // Seed synchronously so the UI is never blank on first render
  elders: seedElders,
  reminders: seedReminders,
  calls: seedCalls,
  alerts: seedAlerts,
  summaries: [seedSummary],
  isLoading: false,
  error: null,
  isDemoMode: isDemoMode(),

  // ── Async fetchers ─────────────────────────────────────────────────────────

  fetchElders: async () => {
    set({ isLoading: true, error: null });
    try {
      const { getElders } = await import('@/services/db/elderService');
      const elders = await getElders();
      set({ elders });
    } catch (err) {
      set({ error: (err as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchReminders: async () => {
    set({ isLoading: true, error: null });
    try {
      const { getReminders } = await import('@/services/db/reminderService');
      const reminders = await getReminders();
      set({ reminders });
    } catch (err) {
      set({ error: (err as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchAlerts: async () => {
    try {
      const { getAlerts } = await import('@/services/db/alertService');
      const alerts = await getAlerts();
      set({ alerts });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  fetchCalls: async () => {
    try {
      const { getCalls } = await import('@/services/db/callService');
      const calls = await getCalls();
      set({ calls });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  fetchSummaries: async () => {
    try {
      const { getSummaries } = await import('@/services/db/summaryService');
      const summaries = await getSummaries();
      set({ summaries });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  // ── Elder CRUD ──────────────────────────────────────────────────────────────

  addElder: (elder) => set((s) => ({ elders: [...s.elders, elder] })),

  updateElder: (id, updates) =>
    set((s) => ({
      elders: s.elders.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    })),

  removeElder: (id) =>
    set((s) => ({
      elders: s.elders.filter((e) => e.id !== id),
      reminders: s.reminders.filter((r) => r.elderId !== id),
    })),

  // ── Reminder CRUD ───────────────────────────────────────────────────────────

  addReminder: (reminder) => set((s) => ({ reminders: [...s.reminders, reminder] })),

  updateReminderStatus: (id, status) =>
    set((s) => ({
      reminders: s.reminders.map((r) =>
        r.id === id ? { ...r, status, active: status === 'active' } : r
      ),
    })),

  removeReminder: (id) =>
    set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),

  // ── Alert CRUD ──────────────────────────────────────────────────────────────

  addAlert: (alert) => set((s) => ({ alerts: [alert, ...s.alerts] })),

  resolveAlert: (id) =>
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === id ? { ...a, resolved: true } : a)),
    })),

  // ── Call log ────────────────────────────────────────────────────────────────

  addCallLog: (call) => set((s) => ({ calls: [call, ...s.calls] })),

  // ── Utility ─────────────────────────────────────────────────────────────────

  clearError: () => set({ error: null }),
}));
