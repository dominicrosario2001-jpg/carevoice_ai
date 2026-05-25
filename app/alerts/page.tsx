'use client';

import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { elders } from '@/lib/mock-data';
import { useCallStore } from '@/hooks/useCallStore';
import { callStore } from '@/lib/callStore';
import { useState } from 'react';
import { Alert } from '@/lib/types';
import {
  AlertTriangle,
  Clock,
  XCircle,
  CheckCircle2,
  Phone,
  MessageSquare,
  Filter,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const priorityConfig = {
  critical: {
    label: 'Critical',
    color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400',
    icon: AlertTriangle,
    iconColor: 'text-red-500',
    border: 'border-red-200 dark:border-red-800',
    bg: 'bg-red-50 dark:bg-red-950',
    dot: 'bg-red-500',
  },
  warning: {
    label: 'Warning',
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
    icon: Clock,
    iconColor: 'text-amber-500',
    border: 'border-amber-200 dark:border-amber-800',
    bg: 'bg-amber-50 dark:bg-amber-950',
    dot: 'bg-amber-400',
  },
  info: {
    label: 'Info',
    color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-400',
    icon: MessageSquare,
    iconColor: 'text-blue-500',
    border: 'border-blue-200 dark:border-blue-800',
    bg: 'bg-blue-50 dark:bg-blue-950',
    dot: 'bg-blue-400',
  },
};

const avatarColors = [
  'bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300',
  'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
  'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300',
  'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
];

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AlertsPage() {
  // Use live store alerts so new agent-generated alerts appear automatically
  const store = useCallStore();
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning'>('all');

  function resolveAlert(id: string) {
    callStore.resolveAlert(id);
  }

  const filtered = store.alerts.filter(
    (a) => !a.resolved && (filter === 'all' || a.priority === filter)
  );
  const resolved = store.alerts.filter((a) => a.resolved);

  const criticalCount = store.alerts.filter((a) => !a.resolved && a.priority === 'critical').length;
  const warningCount = store.alerts.filter((a) => !a.resolved && a.priority === 'warning').length;

  const grouped = {
    critical: filtered.filter((a) => a.priority === 'critical'),
    warning: filtered.filter((a) => a.priority === 'warning'),
    info: filtered.filter((a) => a.priority === 'info'),
  };

  return (
    <div>
      <Header title="Alerts" subtitle={`${filtered.length} active alerts`} />

      <div className="p-6 space-y-6">
        {/* Summary strip */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Critical Alerts', value: criticalCount, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950', icon: AlertTriangle },
            { label: 'Warnings', value: warningCount, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950', icon: Clock },
            { label: 'Resolved Today', value: resolved.length, color: 'text-teal-500', bg: 'bg-teal-50 dark:bg-teal-950', icon: CheckCircle2 },
          ].map(({ label, value, color, bg, icon: Icon }) => (
            <Card key={label} className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-4">
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-2', bg)}>
                  <Icon className={cn('w-4.5 h-4.5', color)} size={18} />
                </div>
                <p className={cn('text-2xl font-bold', color)}>{value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          {[
            { value: 'all', label: 'All Alerts' },
            { value: 'critical', label: 'Critical' },
            { value: 'warning', label: 'Warnings' },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value as typeof filter)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                filter === value
                  ? 'bg-slate-800 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Alert sections */}
        {filtered.length === 0 ? (
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardContent className="p-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-teal-400 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-700 dark:text-slate-200">All Clear!</p>
              <p className="text-sm text-slate-400 mt-1">No active alerts at this time.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {(['critical', 'warning', 'info'] as const).map((priority) => {
              const section = grouped[priority];
              if (section.length === 0) return null;
              const config = priorityConfig[priority];
              const SectionIcon = config.icon;

              return (
                <div key={priority}>
                  <div className="flex items-center gap-2 mb-3">
                    <SectionIcon className={cn('w-4 h-4', config.iconColor)} />
                    <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
                      {config.label}
                    </h2>
                    <Badge className={cn('text-[10px] rounded-lg', config.color)}>{section.length}</Badge>
                  </div>

                  <div className="space-y-3">
                    {section.map((alert) => {
                      const elderIndex = elders.findIndex((e) => e.id === alert.elderId);
                      const Icon = config.icon;
                      return (
                        <Card
                          key={alert.id}
                          className={cn('rounded-2xl shadow-sm border', config.border)}
                        >
                          <CardContent className={cn('p-4', config.bg)}>
                            <div className="flex items-start gap-3">
                              {/* Elder avatar */}
                              <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0', avatarColors[elderIndex % 4])}>
                                {alert.elderName.charAt(0)}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <div className="flex items-center gap-2">
                                    <span className={cn('w-2 h-2 rounded-full shrink-0', config.dot)} />
                                    <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                                      {alert.title}
                                    </p>
                                  </div>
                                  <span className="text-[11px] text-slate-400 whitespace-nowrap">{timeAgo(alert.createdAt)}</span>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mb-1">
                                  {alert.elderName}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                  {alert.description}
                                </p>

                                {/* Actions */}
                                <div className="flex items-center gap-2 mt-3">
                                  <Button
                                    size="sm"
                                    className="h-7 px-3 text-xs rounded-lg bg-slate-800 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-700 dark:hover:bg-slate-100"
                                    onClick={() => resolveAlert(alert.id)}
                                  >
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                    Resolve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 px-3 text-xs rounded-lg border-current"
                                  >
                                    <Phone className="w-3 h-3 mr-1" />
                                    Call Elder
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Resolved section */}
        {resolved.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-slate-400" />
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wide">Resolved</h2>
              <Badge className="text-[10px] rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">{resolved.length}</Badge>
            </div>
            <div className="space-y-2">
              {resolved.map((alert) => (
                <div key={alert.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl opacity-60">
                  <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate line-through">{alert.title}</p>
                    <p className="text-[11px] text-slate-400">{alert.elderName}</p>
                  </div>
                  <span className="text-[11px] text-slate-400">{timeAgo(alert.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
