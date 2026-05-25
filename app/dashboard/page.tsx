'use client';

import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/useAppStore';
import { useCallStore } from '@/hooks/useCallStore';
import {
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  Phone,
  PlusCircle,
  ArrowRight,
  Pill,
  Calendar,
  Activity,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const categoryBudgets = [
  { category: 'Food', label: 'Rajamma – Medicine adherence', value: 40, color: 'bg-red-400' },
  { category: 'Travel', label: 'Suresh – Medicine adherence', value: 100, color: 'bg-teal-400' },
  { category: 'Shopping', label: 'Meenakshi – Check-in rate', value: 60, color: 'bg-amber-400' },
  { category: 'Bills', label: 'Harbhajan – Medicine adherence', value: 95, color: 'bg-teal-400' },
];

const aiInsights = [
  {
    icon: AlertTriangle,
    color: 'text-red-500',
    bg: 'bg-red-50 dark:bg-red-950',
    text: 'Rajamma Devi missed her critical heart medicines this morning. Immediate family follow-up recommended.',
  },
  {
    icon: Clock,
    color: 'text-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-950',
    text: 'Meenakshi Rao has not responded to any calls in the last 24 hours. Please check on her.',
  },
  {
    icon: TrendingUp,
    color: 'text-teal-500',
    bg: 'bg-teal-50 dark:bg-teal-950',
    text: 'Suresh Kumar has maintained 100% medicine adherence this week. Great progress!',
  },
  {
    icon: TrendingDown,
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-950',
    text: 'Harbhajan Singh\'s appointment with cardiologist is in 16 days. Consider scheduling a pre-visit check-in.',
  },
];

export default function DashboardPage() {
  const { elders, reminders, summaries } = useAppStore();
  const dailySummary = summaries[0];

  // Live data from agent store
  const store = useCallStore();
  const unresolvedAlerts = store.alerts.filter((a) => !a.resolved);
  const criticalAlerts = unresolvedAlerts.filter((a) => a.priority === 'critical');
  const recentCalls = store.callLog.slice(0, 5);

  // Merge live elder statuses with Zustand elder profiles
  const liveElders = elders.map((e) => ({
    ...e,
    status: store.elderStatuses[e.id] ?? e.status,
  }));

  const statusColor: Record<string, string> = {
    healthy: 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-400',
    reminder_pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
    alert: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400',
  };
  const statusLabel: Record<string, string> = {
    healthy: 'Healthy',
    reminder_pending: 'Pending',
    alert: 'Alert',
  };

  return (
    <div>
      <Header
        title="Family Dashboard"
        subtitle="Sunday, 25 May 2026 · Good morning, Anjali"
      />

      <div className="p-6 space-y-6">
        {/* Critical alert banner */}
        {criticalAlerts.length > 0 && (
          <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                {criticalAlerts.length} Critical Alert{criticalAlerts.length > 1 ? 's' : ''} Require Attention
              </p>
              <p className="text-sm text-red-600 dark:text-red-500 mt-0.5">{criticalAlerts[0].title}</p>
            </div>
            <Link
              href="/alerts"
              className="text-xs font-semibold text-red-600 dark:text-red-400 whitespace-nowrap hover:underline"
            >
              View All
            </Link>
          </div>
        )}

        {/* Live agent queue strip */}
        {store.callQueue.length > 0 && (
          <div className="bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 rounded-2xl p-4 flex items-center gap-3">
            <Zap className="w-5 h-5 text-teal-500 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
                Agent Scheduler Active — {store.callQueue.filter(c => c.status === 'queued').length} call{store.callQueue.filter(c => c.status === 'queued').length !== 1 ? 's' : ''} queued
              </p>
              <p className="text-xs text-teal-600 dark:text-teal-500 mt-0.5">
                {store.liveCall ? `Live call in progress with ${store.liveCall.call.elderName}` : 'Next call will trigger automatically'}
              </p>
            </div>
            <Link href="/calls" className="text-xs font-semibold text-teal-600 dark:text-teal-400 whitespace-nowrap hover:underline">
              View Calls
            </Link>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Elders',
              value: liveElders.length,
              icon: Users,
              color: 'text-blue-500',
              bg: 'bg-blue-50 dark:bg-blue-950',
              sub: `${liveElders.filter((e) => e.status === 'alert').length} need attention`,
            },
            {
              label: 'Completed Today',
              value: store.completedToday,
              icon: CheckCircle2,
              color: 'text-teal-500',
              bg: 'bg-teal-50 dark:bg-teal-950',
              sub: `of ${(dailySummary?.totalTasks ?? 0) + store.callQueue.length} tasks`,
            },
            {
              label: 'Missed Tasks',
              value: store.missedToday,
              icon: XCircle,
              color: 'text-red-500',
              bg: 'bg-red-50 dark:bg-red-950',
              sub: 'requires follow-up',
            },
            {
              label: 'Active Alerts',
              value: unresolvedAlerts.length,
              icon: AlertTriangle,
              color: 'text-amber-500',
              bg: 'bg-amber-50 dark:bg-amber-950',
              sub: `${criticalAlerts.length} critical`,
            },
          ].map(({ label, value, icon: Icon, color, bg, sub }) => (
            <Card key={label} className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', bg)}>
                    <Icon className={cn('w-5 h-5', color)} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">{value}</p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Elders status */}
          <div className="lg:col-span-2 space-y-6">
            {/* Elder health cards */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Elder Health Status</CardTitle>
                  <Link href="/elders" className="text-xs text-teal-600 dark:text-teal-400 font-medium flex items-center gap-1 hover:gap-2 transition-all">
                    View all <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {liveElders.map((elder) => (
                  <Link key={elder.id} href={`/elders/${elder.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                      <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center shrink-0 relative">
                        <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                          {elder.name.charAt(0)}
                        </span>
                        {store.liveCall?.call.elderId === elder.id && (
                          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-teal-500 rounded-full animate-pulse border-2 border-white dark:border-slate-900" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{elder.name}</p>
                        <p className="text-xs text-slate-400 truncate">{elder.healthConditions.join(', ')}</p>
                      </div>
                      <Badge className={cn('text-xs rounded-lg shrink-0', statusColor[elder.status])}>
                        {statusLabel[elder.status]}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Adherence bars */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Medicine Adherence This Week</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {categoryBudgets.map(({ label, value, color }) => (
                  <div key={label}>
                    <div className="flex justify-between items-center mb-1.5">
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">{label}</p>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{value}%</p>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                      <div
                        className={cn('h-2 rounded-full transition-all', color)}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent call activity */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Recent Call Activity</CardTitle>
                  <Link href="/calls" className="text-xs text-teal-600 dark:text-teal-400 font-medium flex items-center gap-1 hover:gap-2 transition-all">
                    View all <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentCalls.map((call) => {
                  const elder = liveElders.find((e) => e.id === call.elderId);
                  const statusStyles: Record<string, string> = {
                    completed: 'bg-teal-50 text-teal-700 dark:bg-teal-900 dark:text-teal-400',
                    missed: 'bg-red-50 text-red-700 dark:bg-red-900 dark:text-red-400',
                    no_response: 'bg-amber-50 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
                    scheduled: 'bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-400',
                    calling: 'bg-purple-50 text-purple-700 dark:bg-purple-900 dark:text-purple-400',
                  };
                  return (
                    <div
                      key={call.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                          {elder?.name} – {call.reminderTitle}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {new Date(call.scheduledAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <Badge className={cn('text-xs rounded-lg capitalize', statusStyles[call.status])}>
                        {call.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Quick actions */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { href: '/reminders/add', icon: PlusCircle, label: 'Add Reminder', color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950' },
                  { href: '/calls', icon: Phone, label: 'Simulate Call', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950' },
                  { href: '/elders', icon: Users, label: 'Manage Elders', color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950' },
                  { href: '/alerts', icon: AlertTriangle, label: 'View Alerts', color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950' },
                ].map(({ href, icon: Icon, label, color, bg }) => (
                  <Link key={href} href={href}>
                    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', bg)}>
                        <Icon className={cn('w-4 h-4', color)} />
                      </div>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 ml-auto" />
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* AI Insights */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-500" />
                  AI Health Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {aiInsights.map(({ icon: Icon, color, bg, text }, i) => (
                  <div key={i} className={cn('flex gap-2.5 p-3 rounded-xl', bg)}>
                    <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', color)} />
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Today's schedule */}
            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800 dark:text-white">Today's Reminders</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {reminders.slice(0, 4).map((r) => (
                  <div key={r.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center shrink-0">
                      {r.type === 'medicine' ? (
                        <Pill className="w-3.5 h-3.5 text-teal-500" />
                      ) : r.type === 'appointment' ? (
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                      ) : (
                        <Activity className="w-3.5 h-3.5 text-purple-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{r.title}</p>
                      <p className="text-[11px] text-slate-400">{r.elderName} · {r.time}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
