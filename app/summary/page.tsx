'use client';

import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/useAppStore';
import { useCallStore } from '@/hooks/useCallStore';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Bell,
  TrendingUp,
  Calendar,
  Activity,
  Heart,
  Users,
  ArrowRight,
  CalendarDays,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { HealthStatus } from '@/lib/types';

const statusConfig: Record<HealthStatus, { label: string; color: string; dot: string }> = {
  healthy: { label: 'Healthy', color: 'text-teal-600 dark:text-teal-400', dot: 'bg-teal-500' },
  reminder_pending: { label: 'Pending', color: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-400' },
  alert: { label: 'Alert', color: 'text-red-600 dark:text-red-400', dot: 'bg-red-500' },
};

const avatarColors = [
  'bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300',
  'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
  'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300',
  'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
];

const familyNotifications = [
  { icon: Bell, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950', message: 'Rajamma Devi missed her morning medicines. Please follow up.' },
  { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950', message: 'Meenakshi Rao has not responded to 2 calls since yesterday.' },
  { icon: TrendingUp, color: 'text-teal-500', bg: 'bg-teal-50 dark:bg-teal-950', message: 'Suresh Kumar completed all reminders successfully today!' },
  { icon: Heart, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950', message: 'Harbhajan Singh took all heart medicines on time. Keep it up!' },
];

export default function SummaryPage() {
  const { summaries, elders, isLoading } = useAppStore();
  const liveStore = useCallStore();

  const summary = summaries[0];
  const unresolvedAlerts = liveStore.alerts.filter((a) => !a.resolved);

  // Empty state — no summaries yet
  if (!isLoading && !summary) {
    return (
      <div>
        <Header title="Daily Summary" subtitle="Health overview for all elders" />
        <div className="p-6">
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardContent className="p-16 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
                <CalendarDays className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="text-base font-semibold text-slate-700 dark:text-slate-200">No summary available</p>
                <p className="text-sm text-slate-400 mt-1">Add elders and reminders to generate daily health summaries.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const totalTasks = summary?.totalTasks ?? 0;
  const completedTasks = isLoading ? 0 : (liveStore.completedToday || summary?.completedTasks || 0);
  const missedTasks = isLoading ? 0 : (liveStore.missedToday || summary?.missedTasks || 0);
  const adherencePercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div>
      <Header
        title="Daily Summary"
        subtitle={`${summary?.date ? new Date(summary.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Today'} · Health overview for all elders`}
      />

      <div className="p-6 space-y-6">
        {/* Overview cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Tasks',
              value: isLoading ? '—' : totalTasks,
              icon: Calendar,
              color: 'text-blue-500',
              bg: 'bg-blue-50 dark:bg-blue-950',
            },
            {
              label: 'Completed',
              value: isLoading ? '—' : completedTasks,
              icon: CheckCircle2,
              color: 'text-teal-500',
              bg: 'bg-teal-50 dark:bg-teal-950',
            },
            {
              label: 'Missed',
              value: isLoading ? '—' : missedTasks,
              icon: XCircle,
              color: 'text-red-500',
              bg: 'bg-red-50 dark:bg-red-950',
            },
            {
              label: 'Active Alerts',
              value: isLoading ? '—' : unresolvedAlerts.length,
              icon: AlertTriangle,
              color: 'text-amber-500',
              bg: 'bg-amber-50 dark:bg-amber-950',
            },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label} className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-4">
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', bg)}>
                  <Icon className={cn('w-4.5 h-4.5', color)} size={18} />
                </div>
                <p className={cn('text-2xl font-bold', color)}>{value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Overall adherence */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">Overall Adherence Rate</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Based on {totalTasks} scheduled tasks today
                </p>
              </div>
              <p className={cn('text-2xl font-bold', adherencePercent >= 80 ? 'text-teal-500' : adherencePercent >= 60 ? 'text-amber-500' : 'text-red-500')}>
                {adherencePercent}%
              </p>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3">
              <div
                className={cn('h-3 rounded-full transition-all', adherencePercent >= 80 ? 'bg-teal-500' : adherencePercent >= 60 ? 'bg-amber-400' : 'bg-red-400')}
                style={{ width: `${adherencePercent}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 mt-1.5">
              <span>0%</span>
              <span className="text-amber-500 font-medium">80% threshold</span>
              <span>100%</span>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Per-elder summaries */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide flex items-center gap-2">
              <Users className="w-4 h-4" /> Elder-wise Summary
            </h2>

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2].map((n) => (
                  <Card key={n} className="rounded-2xl border-0 shadow-sm">
                    <CardContent className="p-4 animate-pulse">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : summary?.elderSummaries.length === 0 ? (
              <Card className="rounded-2xl border-0 shadow-sm">
                <CardContent className="p-8 text-center">
                  <p className="text-sm text-slate-400">No elder data available yet.</p>
                </CardContent>
              </Card>
            ) : (
              summary?.elderSummaries.map((es, i) => {
                const status = statusConfig[es.overallStatus];
                const elder = elders.find((e) => e.id === es.elderId);
                return (
                  <Card key={es.elderId} className="rounded-2xl border-0 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0', avatarColors[i % 4])}>
                          {es.elderName.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-800 dark:text-white">{es.elderName}</p>
                            <span className={cn('w-2 h-2 rounded-full', status.dot)} />
                            <span className={cn('text-xs font-semibold', status.color)}>{status.label}</span>
                          </div>
                          <p className="text-xs text-slate-400">{elder?.healthConditions.join(', ')}</p>
                        </div>
                        <Link href={`/elders/${es.elderId}`} className="text-[11px] text-teal-600 dark:text-teal-400 flex items-center gap-0.5 hover:underline">
                          View <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>

                      {es.completedReminders.length > 0 && (
                        <div className="mb-2">
                          <p className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 mb-1 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Completed ({es.completedReminders.length})
                          </p>
                          <div className="space-y-0.5">
                            {es.completedReminders.map((r) => (
                              <p key={r} className="text-[11px] text-slate-500 dark:text-slate-400 pl-4">• {r}</p>
                            ))}
                          </div>
                        </div>
                      )}

                      {es.missedReminders.length > 0 && (
                        <div className="mb-2">
                          <p className="text-[11px] font-semibold text-red-500 mb-1 flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Missed ({es.missedReminders.length})
                          </p>
                          <div className="space-y-0.5">
                            {es.missedReminders.map((r) => (
                              <p key={r} className="text-[11px] text-slate-500 dark:text-slate-400 pl-4">• {r}</p>
                            ))}
                          </div>
                        </div>
                      )}

                      {es.healthConcerns.length > 0 && (
                        <div className="mt-2 p-2.5 bg-red-50 dark:bg-red-950 rounded-xl">
                          <p className="text-[11px] font-semibold text-red-600 dark:text-red-400 mb-1 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Health Concern
                          </p>
                          {es.healthConcerns.map((c) => (
                            <p key={c} className="text-[11px] text-red-500 dark:text-red-400">• {c}</p>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Family notifications */}
            <div>
              <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide flex items-center gap-2 mb-3">
                <Bell className="w-4 h-4" /> Family Notifications
              </h2>
              <div className="space-y-3">
                {familyNotifications.map(({ icon: Icon, color, bg, message }, i) => (
                  <div key={i} className={cn('flex gap-3 p-3.5 rounded-xl', bg)}>
                    <Icon className={cn('w-4 h-4 shrink-0 mt-0.5', color)} />
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{message}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI health coach */}
            <div>
              <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide flex items-center gap-2 mb-3">
                <Activity className="w-4 h-4 text-teal-500" /> AI Health Coach
              </h2>
              <Card className="rounded-2xl border-0 shadow-sm">
                <CardContent className="p-4 space-y-3">
                  {[
                    'Schedule a follow-up reminder for Rajamma\'s missed morning medicines at 11 AM.',
                    'Meenakshi Rao\'s check-in rate has dropped. Consider calling her directly.',
                    'Harbhajan\'s heart medicine adherence has been 100% for 7 days. Great progress!',
                    'Suresh Kumar\'s arthritis appointment is in 5 days — send a reminder tomorrow.',
                  ].map((tip, i) => (
                    <div key={i} className="flex gap-2.5">
                      <div className="w-5 h-5 bg-teal-100 dark:bg-teal-900 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400">{i + 1}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{tip}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Quick stats */}
            <Card className="rounded-2xl border-0 shadow-sm bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-950 dark:to-blue-950">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-red-400" />
                  This Week's Health Score
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Medicine Adherence', value: '72%', color: 'text-amber-600 dark:text-amber-400' },
                    { label: 'Check-in Rate', value: '68%', color: 'text-amber-600 dark:text-amber-400' },
                    { label: 'Appointments kept', value: '100%', color: 'text-teal-600 dark:text-teal-400' },
                    { label: 'Alert Response', value: '50%', color: 'text-red-500' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-white/60 dark:bg-slate-800/60 rounded-xl p-2.5">
                      <p className={cn('text-base font-bold', color)}>{value}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-tight">{label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
