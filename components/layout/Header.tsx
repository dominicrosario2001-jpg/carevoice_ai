'use client';

import { Bell, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCallStore } from '@/hooks/useCallStore';
import Link from 'next/link';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const store = useCallStore();
  const unresolvedAlerts = store.alerts.filter((a) => !a.resolved).length;

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white leading-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <Link href="/alerts">
          <Button variant="ghost" size="icon" className="relative rounded-xl w-9 h-9">
            <Bell className="w-4 h-4 text-slate-500" />
            {unresolvedAlerts > 0 && (
              <Badge className="absolute -top-1 -right-1 w-4 h-4 p-0 flex items-center justify-center text-[10px] bg-red-500 border-0">
                {unresolvedAlerts}
              </Badge>
            )}
          </Button>
        </Link>

        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-1.5">
          <div className="w-7 h-7 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center">
            <span className="text-xs font-bold text-teal-700 dark:text-teal-400">A</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-tight">Anjali Sharma</p>
            <p className="text-[10px] text-slate-400">Family Manager</p>
          </div>
        </div>
      </div>
    </header>
  );
}
