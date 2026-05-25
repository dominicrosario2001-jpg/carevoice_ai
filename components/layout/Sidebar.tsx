'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Bell,
  Phone,
  PlusCircle,
  FileBarChart2,
  AlertTriangle,
  Heart,
  Shield,
  FlaskConical,
} from 'lucide-react';
import { isDemoMode } from '@/lib/supabase/config';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/elders', label: 'Elders', icon: Users },
  { href: '/reminders/add', label: 'Add Reminder', icon: PlusCircle },
  { href: '/calls', label: 'Voice Calls', icon: Phone },
  { href: '/alerts', label: 'Alerts', icon: AlertTriangle },
  { href: '/summary', label: 'Daily Summary', icon: FileBarChart2 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col z-40">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800">
        <div className="w-9 h-9 bg-teal-500 rounded-xl flex items-center justify-center shadow-sm">
          <Heart className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-slate-800 dark:text-white text-base leading-tight">CareVoice</p>
          <p className="text-[10px] text-teal-500 font-medium tracking-wide uppercase">AI Health Companion</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white'
              )}
            >
              <Icon className={cn('w-4.5 h-4.5', active ? 'text-teal-600 dark:text-teal-400' : '')} size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Mode badge */}
      <div className="px-4 py-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
        {isDemoMode() && (
          <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950 rounded-xl px-3 py-2.5">
            <FlaskConical className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">Demo Mode</p>
              <p className="text-[10px] text-amber-600/70 dark:text-amber-500 leading-tight">Using local sample data</p>
            </div>
          </div>
        )}
        <div className="flex items-center gap-2 bg-teal-50 dark:bg-teal-950 rounded-xl px-3 py-2.5">
          <Shield className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
          <div>
            <p className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">Privacy First</p>
            <p className="text-[10px] text-teal-600/70 dark:text-teal-500 leading-tight">All data stays on device</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
