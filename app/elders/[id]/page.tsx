'use client';

import { useState } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppStore } from '@/store/useAppStore';
import { deleteElder, updateElder as updateElderDB } from '@/services/db/elderService';
import { deleteReminder } from '@/services/db/reminderService';
import { medicines, appointments, callHistory } from '@/lib/mock-data';
import {
  Phone,
  MapPin,
  Pill,
  Calendar,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  PlusCircle,
  User,
  ArrowLeft,
  Pencil,
  Trash2,
  Save,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Elder } from '@/lib/types';

const statusConfig = {
  healthy: { label: 'Healthy', color: 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-400' },
  reminder_pending: { label: 'Reminder Pending', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400' },
  alert: { label: 'Alert', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400' },
};

const callResponseConfig = {
  done: { label: 'Confirmed Done', color: 'text-teal-600 dark:text-teal-400', icon: CheckCircle2 },
  forgot: { label: 'Forgot', color: 'text-red-500 dark:text-red-400', icon: XCircle },
  unwell: { label: 'Not Feeling Well', color: 'text-amber-500 dark:text-amber-400', icon: AlertTriangle },
  no_response: { label: 'No Response', color: 'text-slate-400', icon: Clock },
};

const avatarColors = [
  'bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300',
  'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
  'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300',
  'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
];

const HEALTH_STATUS_OPTIONS = ['healthy', 'reminder_pending', 'alert'] as const;

interface EditForm {
  name: string;
  age: string;
  relationship: string;
  phoneNumber: string;
  address: string;
  emergencyContact: string;
  healthConditions: string;
  status: Elder['status'];
}

export default function ElderDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const { elders, reminders, updateElder, removeElder, removeReminder } = useAppStore();

  const elderIndex = elders.findIndex((e) => e.id === id);
  const elder = elders[elderIndex];

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletingReminderId, setDeletingReminderId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({
    name: '',
    age: '',
    relationship: '',
    phoneNumber: '',
    address: '',
    emergencyContact: '',
    healthConditions: '',
    status: 'healthy',
  });

  if (!elder) {
    // In client components we can't call notFound() conditionally after hooks,
    // so render a redirect-like empty state
    return null;
  }

  const elderMeds = medicines[id] ?? [];
  const elderAppts = appointments.filter((a) => a.elderId === id);
  const elderCalls = callHistory.filter((c) => c.elderId === id);
  const elderReminders = reminders.filter((r) => r.elderId === id);
  const status = statusConfig[elder.status];

  function startEditing() {
    setEditForm({
      name: elder.name,
      age: String(elder.age),
      relationship: elder.relationship ?? '',
      phoneNumber: elder.phoneNumber ?? elder.phone ?? '',
      address: elder.address ?? '',
      emergencyContact: elder.emergencyContact ?? '',
      healthConditions: elder.healthConditions.join(', '),
      status: elder.status,
    });
    setIsEditing(true);
  }

  async function saveEdits() {
    setIsSaving(true);
    const updates: Partial<Elder> = {
      name: editForm.name.trim(),
      age: parseInt(editForm.age, 10) || elder.age,
      relationship: editForm.relationship.trim(),
      phoneNumber: editForm.phoneNumber.trim(),
      phone: editForm.phoneNumber.trim(),
      address: editForm.address.trim(),
      emergencyContact: editForm.emergencyContact.trim() || undefined,
      healthConditions: editForm.healthConditions
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status: editForm.status,
    };
    try {
      await updateElderDB(id, updates);
    } catch {
      // demo mode — no-op
    }
    updateElder(id, updates);
    setIsEditing(false);
    setIsSaving(false);
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteElder(id);
    } catch {
      // demo mode — no-op
    }
    removeElder(id);
    router.push('/elders');
  }

  async function handleDeleteReminder(reminderId: string) {
    setDeletingReminderId(reminderId);
    try {
      await deleteReminder(reminderId);
    } catch {
      // demo mode — no-op
    }
    removeReminder(reminderId);
    setDeletingReminderId(null);
  }

  return (
    <div>
      <Header title={elder.name} subtitle="Elder profile & health timeline" />

      <div className="p-6 space-y-6">
        {/* Back link */}
        <div className="flex items-center justify-between">
          <Link
            href="/elders"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Elders
          </Link>
          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                onClick={startEditing}
                className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
            )}
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 transition-colors font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Delete confirmation overlay */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <Card className="rounded-2xl border-0 shadow-xl w-full max-w-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-950 rounded-2xl flex items-center justify-center mb-4">
                  <Trash2 className="w-6 h-6 text-red-500" />
                </div>
                <p className="text-base font-bold text-slate-800 dark:text-white mb-1">Delete Elder?</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                  This will remove <strong>{elder.name}</strong> and all their reminders. This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                  >
                    {isDeleting ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Profile card */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardContent className="p-6">
            {isEditing ? (
              /* ── Edit form ─────────────────────────────────────────────── */
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">Edit Elder Profile</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Cancel
                    </button>
                    <button
                      onClick={saveEdits}
                      disabled={isSaving}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-white transition-colors disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" /> {isSaving ? 'Saving…' : 'Save'}
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">Full Name</label>
                    <input
                      value={editForm.name}
                      onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">Age</label>
                    <input
                      type="number"
                      value={editForm.age}
                      onChange={(e) => setEditForm((f) => ({ ...f, age: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">Relationship</label>
                    <input
                      value={editForm.relationship}
                      onChange={(e) => setEditForm((f) => ({ ...f, relationship: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">Phone Number</label>
                    <input
                      value={editForm.phoneNumber}
                      onChange={(e) => setEditForm((f) => ({ ...f, phoneNumber: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-400"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">Address</label>
                    <input
                      value={editForm.address}
                      onChange={(e) => setEditForm((f) => ({ ...f, address: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">Emergency Contact</label>
                    <input
                      value={editForm.emergencyContact}
                      onChange={(e) => setEditForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                      placeholder="Optional"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-400 placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">Health Status</label>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as Elder['status'] }))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-400"
                    >
                      {HEALTH_STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{statusConfig[s].label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">
                      Health Conditions <span className="font-normal">(comma-separated)</span>
                    </label>
                    <input
                      value={editForm.healthConditions}
                      onChange={(e) => setEditForm((f) => ({ ...f, healthConditions: e.target.value }))}
                      placeholder="e.g. Diabetes, Hypertension"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-400 placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* ── Profile view ──────────────────────────────────────────── */
              <div className="flex flex-col sm:flex-row gap-6">
                <div className={cn('w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold shrink-0', avatarColors[elderIndex % 4])}>
                  {elder.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-start gap-3 mb-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 dark:text-white">{elder.name}</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {elder.age} years old{elder.relationship ? ` · ${elder.relationship}` : ''}
                      </p>
                    </div>
                    <Badge className={cn('rounded-xl text-xs', status.color)}>{status.label}</Badge>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-sm text-slate-600 dark:text-slate-300">{elder.phoneNumber || elder.phone}</span>
                    </div>
                    {elder.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-sm text-slate-600 dark:text-slate-300 truncate">{elder.address}</span>
                      </div>
                    )}
                    {elder.emergencyContact && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-sm text-slate-600 dark:text-slate-300">Emergency: {elder.emergencyContact}</span>
                      </div>
                    )}
                    {elder.lastCheckin && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-sm text-slate-600 dark:text-slate-300">
                          Last check-in:{' '}
                          {new Date(elder.lastCheckin).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {elder.healthConditions.map((c) => (
                      <span
                        key={c}
                        className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-lg font-medium"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Health summary mini cards */}
                <div className="grid grid-cols-3 sm:grid-cols-1 sm:grid-rows-3 gap-2 sm:min-w-[130px]">
                  {[
                    { label: 'Medicines', value: elderMeds.length, icon: Pill, color: 'text-teal-500', bg: 'bg-teal-50 dark:bg-teal-950' },
                    { label: 'Appointments', value: elderAppts.length, icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950' },
                    { label: 'Reminders', value: elderReminders.length, icon: Activity, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950' },
                  ].map(({ label, value, icon: Icon, color, bg }) => (
                    <div key={label} className={cn('rounded-xl p-3 flex flex-col items-center gap-1', bg)}>
                      <Icon className={cn('w-4 h-4', color)} />
                      <p className="text-lg font-bold text-slate-800 dark:text-white">{value}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium text-center">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="medicines">
          <TabsList className="bg-slate-100 dark:bg-slate-800 rounded-xl p-1 gap-1">
            <TabsTrigger value="medicines" className="rounded-lg text-xs font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm">
              Medicines
            </TabsTrigger>
            <TabsTrigger value="appointments" className="rounded-lg text-xs font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm">
              Appointments
            </TabsTrigger>
            <TabsTrigger value="reminders" className="rounded-lg text-xs font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm">
              Reminders
            </TabsTrigger>
            <TabsTrigger value="calls" className="rounded-lg text-xs font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm">
              Call History
            </TabsTrigger>
          </TabsList>

          {/* Medicines tab */}
          <TabsContent value="medicines" className="mt-4">
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Current Medicines</CardTitle>
                  <Link href="/reminders/add" className="flex items-center gap-1 text-xs text-teal-600 dark:text-teal-400 font-medium hover:underline">
                    <PlusCircle className="w-3.5 h-3.5" /> Add
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {elderMeds.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-6">No medicines added yet</p>
                )}
                {elderMeds.map((med) => (
                  <div key={med.id} className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <div className="w-9 h-9 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center shrink-0">
                      <Pill className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">{med.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{med.dosage} · {med.frequency}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">For: {med.prescribedFor}</p>
                      {med.time.length > 0 && (
                        <div className="flex gap-1.5 mt-2">
                          {med.time.map((t) => (
                            <span key={t} className="text-[11px] bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 px-2 py-0.5 rounded-md font-medium">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appointments tab */}
          <TabsContent value="appointments" className="mt-4">
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Upcoming Appointments</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {elderAppts.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-6">No appointments scheduled</p>
                )}
                {elderAppts.map((appt) => (
                  <div key={appt.id} className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <div className="w-9 h-9 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">{appt.doctor}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{appt.specialty}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-xs bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-md font-medium">
                          {new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} at {appt.time}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{appt.location}</p>
                      {appt.notes && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic">{appt.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reminders tab */}
          <TabsContent value="reminders" className="mt-4">
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Active Reminders</CardTitle>
                  <Link
                    href={`/reminders/add?elderId=${id}`}
                    className="flex items-center gap-1 text-xs text-teal-600 dark:text-teal-400 font-medium hover:underline"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Add
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {elderReminders.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-6">No reminders set</p>
                )}
                {elderReminders.map((r) => (
                  <div key={r.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl group relative">
                    {/* Delete button */}
                    <button
                      onClick={() => handleDeleteReminder(r.id)}
                      disabled={deletingReminderId === r.id}
                      className="absolute top-3 right-3 w-7 h-7 bg-white dark:bg-slate-700 shadow-sm rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-40"
                      title="Delete reminder"
                    >
                      {deletingReminderId === r.id ? (
                        <span className="text-[10px] text-slate-400">…</span>
                      ) : (
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      )}
                    </button>

                    <div className="flex items-center justify-between mb-2 pr-8">
                      <div className="flex items-center gap-2">
                        <span className={cn('w-2 h-2 rounded-full', r.active ? 'bg-teal-500' : 'bg-slate-300')} />
                        <p className="text-sm font-semibold text-slate-800 dark:text-white">{r.title}</p>
                      </div>
                      <Badge className="text-[10px] rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 capitalize">
                        {r.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">{r.time} · {r.frequency}</p>
                    {r.notes && <p className="text-xs text-slate-400 dark:text-slate-500 italic">{r.notes}</p>}
                    {r.generatedScript && (
                      <div className="mt-2 p-2.5 bg-teal-50 dark:bg-teal-950 rounded-lg">
                        <p className="text-[11px] text-teal-700 dark:text-teal-400 leading-relaxed">
                          &ldquo;{r.generatedScript.slice(0, 120)}&hellip;&rdquo;
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Call history tab */}
          <TabsContent value="calls" className="mt-4">
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Call History Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                {elderCalls.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-6">No call history yet</p>
                )}
                <div className="relative pl-5">
                  <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-700" />
                  <div className="space-y-4">
                    {elderCalls.map((call) => {
                      const responseKey = call.response ?? 'no_response';
                      const resp = callResponseConfig[responseKey as keyof typeof callResponseConfig];
                      const RespIcon = resp.icon;
                      const dotColor =
                        call.status === 'completed'
                          ? 'bg-teal-500'
                          : call.status === 'missed'
                          ? 'bg-red-400'
                          : 'bg-amber-400';

                      return (
                        <div key={call.id} className="relative">
                          <div className={cn('absolute -left-3.5 top-2 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900', dotColor)} />
                          <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl ml-2">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <p className="text-sm font-semibold text-slate-800 dark:text-white">{call.reminderTitle}</p>
                              <span className="text-[11px] text-slate-400 whitespace-nowrap">
                                {new Date(call.scheduledAt).toLocaleString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <RespIcon className={cn('w-3.5 h-3.5', resp.color)} />
                              <span className={cn('text-xs font-medium', resp.color)}>{resp.label}</span>
                              {call.duration !== undefined && call.duration > 0 && (
                                <span className="text-xs text-slate-400 ml-1">· {call.duration}s</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
