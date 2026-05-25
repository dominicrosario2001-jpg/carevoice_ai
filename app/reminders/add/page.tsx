'use client';

import { useState } from 'react';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/useAppStore';
import { ReminderType, ReminderFrequency } from '@/lib/types';
import { generateCallScript } from '@/agents/reminderAgent';
import {
  Pill,
  Calendar,
  Activity,
  Clock,
  Mic,
  CheckCircle2,
  ChevronDown,
  Heart,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const reminderTypes: { value: ReminderType; label: string; icon: typeof Pill; color: string; bg: string }[] = [
  { value: 'medicine', label: 'Medicine', icon: Pill, color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-950' },
  { value: 'appointment', label: 'Appointment', icon: Calendar, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950' },
  { value: 'checkin', label: 'Daily Check-in', icon: Activity, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950' },
];

const frequencies: { value: ReminderFrequency; label: string }[] = [
  { value: 'once', label: 'Once' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

const RELATIONSHIP_OPTIONS = ['Amma', 'Appa', 'Grandma', 'Grandpa', 'Paati', 'Thatha', 'Dada ji', 'Dadi ji', 'Nana ji', 'Nani ji'];

export default function AddReminderPage() {
  const { elders } = useAppStore();
  const [selectedElder, setSelectedElder] = useState('');
  const [type, setType] = useState<ReminderType>('medicine');
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('08:00');
  const [frequency, setFrequency] = useState<ReminderFrequency>('daily');
  const [notes, setNotes] = useState('');
  const [relationship, setRelationship] = useState('');
  const [saved, setSaved] = useState(false);

  const elder = elders.find((e) => e.id === selectedElder);

  // Use the real reminderAgent to generate the script
  const generatedScript = elder
    ? generateCallScript({
        elderName: elder.name,
        age: elder.age,
        healthConditions: elder.healthConditions,
        reminderType: type,
        reminderTitle: title || 'your reminder',
        time,
        notes: notes || undefined,
        relationship: relationship || elder.relationship || elder.name.split(' ')[0],
      }).fullScript
    : '';

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div>
      <Header title="Add Reminder" subtitle="Schedule an AI voice reminder for an elder" />

      <div className="p-6 max-w-3xl mx-auto space-y-6">
        {saved && (
          <div className="bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0" />
            <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
              Reminder saved! The AI call will be placed at the scheduled time.
            </p>
          </div>
        )}

        {/* Step 1: Select elder */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
              Select Elder
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {elders.map((e, i) => {
                const colors = [
                  'bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300',
                  'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
                  'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300',
                  'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
                ];
                const selected = selectedElder === e.id;
                return (
                  <button
                    key={e.id}
                    onClick={() => setSelectedElder(e.id)}
                    className={cn(
                      'p-3 rounded-xl border-2 text-left transition-all',
                      selected
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950'
                        : 'border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600'
                    )}
                  >
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold mb-2', colors[i % 4])}>
                      {e.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-white leading-tight">{e.name.split(' ')[0]}</p>
                    <p className="text-[11px] text-slate-400">{e.age}y</p>
                    {selected && <CheckCircle2 className="w-3.5 h-3.5 text-teal-500 mt-1" />}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Step 2: Reminder type */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
              Reminder Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {reminderTypes.map(({ value, label, icon: Icon, color, bg }) => (
                <button
                  key={value}
                  onClick={() => setType(value)}
                  className={cn(
                    'p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all',
                    type === value
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950'
                      : 'border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600'
                  )}
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', bg)}>
                    <Icon className={cn('w-5 h-5', color)} />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 text-center">{label}</p>
                  {type === value && <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" />}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Step 3: Details */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
              Reminder Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block">Reminder Title</Label>
              <Input
                placeholder="e.g. Morning Medicines, Dr. Sharma Appointment"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            {/* Relationship — personalises the AI call script */}
            <div>
              <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                <Heart className="w-3 h-3 text-red-400" /> How does the elder call you? (Relationship)
              </Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {RELATIONSHIP_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRelationship(r)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all',
                      relationship === r
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <Input
                placeholder="Or type custom (e.g. Nana ji, Chachaji)"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="rounded-xl border-slate-200 dark:border-slate-700 text-sm"
              />
              <p className="text-[10px] text-slate-400 mt-1">The AI will address the elder by this name during the call</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Time
                </Label>
                <Input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="rounded-xl border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block">Frequency</Label>
                <div className="relative">
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as ReminderFrequency)}
                    className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-white px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {frequencies.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 block">Additional Notes</Label>
              <Textarea
                placeholder="e.g. Take after meals, bring blood reports, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl border-slate-200 dark:border-slate-700 text-sm resize-none"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Step 4: Preview */}
        <Card className="rounded-2xl border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center text-xs font-bold">4</span>
              AI Call Preview
              <Badge className="bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-400 text-[10px] rounded-lg ml-1">
                Auto-generated
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedElder ? (
              <div className="text-center py-6">
                <Mic className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Select an elder to preview the AI call script</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Caller info */}
                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900 rounded-full flex items-center justify-center shrink-0">
                    <Mic className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-white">CareVoice AI</p>
                    <p className="text-xs text-slate-400">Calling {elder?.name} · {time}</p>
                  </div>
                  <Badge className="ml-auto text-[10px] bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-400 rounded-lg">
                    {frequency}
                  </Badge>
                </div>

                {/* Script bubble */}
                <div className="bg-teal-50 dark:bg-teal-950 rounded-2xl rounded-tl-sm p-4 relative">
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {generatedScript}
                  </p>
                  <div className="absolute -top-1.5 left-4 w-3 h-3 bg-teal-50 dark:bg-teal-950 rotate-45" />
                </div>

                <p className="text-[11px] text-slate-400 text-center">
                  This script will be spoken by the AI voice assistant during the call
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Save button */}
        <div className="flex gap-3 pb-6">
          <Button
            variant="outline"
            className="flex-1 rounded-xl border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
          >
            Cancel
          </Button>
          <Button
            className="flex-1 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold"
            onClick={handleSave}
            disabled={!selectedElder || !title}
          >
            Save Reminder
          </Button>
        </div>
      </div>
    </div>
  );
}
