import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import { Toaster } from '@/components/ui/sonner';
import AgentOrchestrator from '@/components/agent/AgentOrchestrator';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'CareVoice AI — Elder Health Companion',
  description: 'AI-powered voice health companion for elderly people, managed by family members.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.variable} font-sans antialiased bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 h-full`}>
        <div className="flex h-full min-h-screen">
          <div className="hidden md:block">
            <Sidebar />
          </div>
          <main className="flex-1 md:ml-64 min-h-screen overflow-y-auto">
            {children}
          </main>
        </div>
        <AgentOrchestrator />
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
