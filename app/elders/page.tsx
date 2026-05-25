'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/useAppStore';
import { useCallStore } from '@/hooks/useCallStore';
import { deleteElder } from '@/services/db/elderService';
import {
  Phone,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  PlusCircle,
  Users,
  Trash2,
  Pencil,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { HealthStatus } from '@/lib/types';

const statusConfig: Record<HealthStatus, { label: string; color: string; icon: typeof CheckCircle2 }> = {
  healthy: {
    label: 'Healthy',
    color: 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-400',
    icon: CheckCircle2,
  },
  reminder_pending: {
    label: 'Reminder Pending',
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
    icon: Clock,
  },
  alert: {
    label: 'Alert',
    color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400',
    icon: AlertTriangle,
  },
};

const avatarColors = [
  'bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300',
  'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
  'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300',
  'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
];

function ElderCardSkeleton() {
  return (
    <Card className="rounded-2xl border-0 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start gap-4 mb-4 animate-pulse">
          <div className="w-16 h-16 rounded-2xl bg-slate-200 dark:bg-slate-700 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
          </div>
        </div>
        <div className="flex gap-2 mb-4">
          <div className="h-5 w-20 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
          <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3 animate-pulse" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4 animate-pulse" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function EldersPage() {
  const { elders, isLoading, isDemoMode, removeElder } = useAppStore();
  const liveStore = useCallStore();
  const router = useRouter();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Merge live status from callStore into elder profiles
  const liveElders = elders.map((e) => ({
    ...e,
    status: liveStore.elderStatuses[e.id] ?? e.status,
  }));

  const healthyCount = liveElders.filter((e) => e.status === 'healthy').length;
  const attentionCount = liveElders.filter((e) => e.status !== 'healthy').length;

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteElder(id);
      removeElder(id);
    } catch {
      // In demo mode deleteElder is a no-op, store still updates
      removeElder(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  return (
    <div>
      <Header
        title="Elders"
        subtitle={isLoading ? 'Loading…' : `Managing ${liveElders.length} elder${liveElders.length !== 1 ? 's' : ''}`}
      />

      <div className="p-6 space-y-6">
        {/* Summary row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Elders', value: liveElders.length, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950' },
            { label: 'Healthy', value: healthyCount, color: 'text-teal-500', bg: 'bg-teal-50 dark:bg-teal-950' },
            { label: 'Need Attention', value: attentionCount, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950' },
          ].map(({ label, value, color, bg }) => (
            <Card key={label} className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                {isLoading ? (
                  <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded mx-auto mb-1 animate-pulse" />
                ) : (
                  <p className={cn('text-2xl font-bold', color)}>{value}</p>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Loading skeletons */}
        {isLoading && (
          <div className="grid sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => <ElderCardSkeleton key={n} />)}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && liveElders.length === 0 && (
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardContent className="p-16 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
                <Users className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="text-base font-semibold text-slate-700 dark:text-slate-200">No elders added yet</p>
                <p className="text-sm text-slate-400 mt-1">Add a family member to start managing their health reminders.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Delete confirmation overlay */}
        {confirmDeleteId && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <Card className="rounded-2xl border-0 shadow-xl w-full max-w-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-950 rounded-2xl flex items-center justify-center mb-4">
                  <Trash2 className="w-6 h-6 text-red-500" />
                </div>
                <p className="text-base font-bold text-slate-800 dark:text-white mb-1">Delete Elder?</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                  This will remove{' '}
                  <strong>{liveElders.find((e) => e.id === confirmDeleteId)?.name}</strong> and all
                  their reminders. This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(confirmDeleteId)}
                    disabled={deletingId === confirmDeleteId}
                    className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                  >
                    {deletingId === confirmDeleteId ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Elder cards grid */}
        {!isLoading && liveElders.length > 0 && (
          <div className="grid sm:grid-cols-2 xl:grid-cols-2 gap-4">
            {liveElders.map((elder, i) => {
              const status = statusConfig[elder.status];
              const StatusIcon = status.icon;
              return (
                <Card key={elder.id} className="rounded-2xl border-0 shadow-sm hover:shadow-md transition-all duration-200 group relative">
                  {/* Action buttons */}
                  <div className="absolute top-4 right-4 flex items-center gap-1.5 z-10">
                    <Link
                      href={`/elders/${elder.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="w-7 h-7 bg-white dark:bg-slate-700 shadow-sm rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-50 dark:hover:bg-slate-600"
                      title="Edit elder"
                    >
                      <Pencil className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                    </Link>
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(elder.id); }}
                      className="w-7 h-7 bg-white dark:bg-slate-700 shadow-sm rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 dark:hover:bg-red-950"
                      title="Delete elder"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>

                  <Link href={`/elders/${elder.id}`}>
                    <CardContent className="p-5">
                      {/* Top row */}
                      <div className="flex items-start gap-4 mb-4">
                        <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 text-2xl font-bold', avatarColors[i % 4])}>
                          {elder.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0 pr-16">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-slate-800 dark:text-white text-base leading-tight">{elder.name}</h3>
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                {elder.age} years old{elder.relationship ? ` · ${elder.relationship}` : ''}
                              </p>
                            </div>
                          </div>
                          <Badge className={cn('text-xs rounded-xl mt-2 flex items-center gap-1 w-fit', status.color)}>
                            <StatusIcon className="w-3 h-3" />
                            {status.label}
                          </Badge>
                        </div>
                      </div>

                      {/* Health conditions */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {elder.healthConditions.map((condition) => (
                          <span
                            key={condition}
                            className="text-[11px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-lg font-medium"
                          >
                            {condition}
                          </span>
                        ))}
                      </div>

                      {/* Contact & location */}
                      <div className="space-y-1.5 mb-4">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-xs text-slate-500 dark:text-slate-400">{elder.phoneNumber}</span>
                        </div>
                        {elder.address && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{elder.address}</span>
                          </div>
                        )}
                      </div>

                      {/* Last check-in */}
                      {elder.lastCheckin && (
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                          <span className="text-[11px] text-slate-400">Last check-in</span>
                          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            {new Date(elder.lastCheckin).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      )}

                      {/* View detail arrow */}
                      <div className="flex items-center justify-end mt-3">
                        <span className="text-xs text-teal-600 dark:text-teal-400 font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                          View details <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              );
            })}

            {/* Add new elder card */}
            <Card className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 shadow-none hover:border-teal-300 dark:hover:border-teal-700 transition-colors cursor-pointer group">
              <CardContent className="p-5 flex flex-col items-center justify-center h-full min-h-[200px] gap-3">
                <div className="w-12 h-12 bg-teal-50 dark:bg-teal-950 rounded-2xl flex items-center justify-center group-hover:bg-teal-100 dark:group-hover:bg-teal-900 transition-colors">
                  <PlusCircle className="w-6 h-6 text-teal-500" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Add New Elder</p>
                  <p className="text-xs text-slate-400 mt-0.5">Add a family member to care for</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
