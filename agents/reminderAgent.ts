import type { ReminderType } from '@/lib/types';

// ─── Input / Output types ────────────────────────────────────────────────────

export interface ScriptInput {
  elderName: string;
  age: number;
  healthConditions: string[];
  reminderType: ReminderType;
  reminderTitle: string;
  time: string;
  notes?: string;
  relationship: string; // e.g. 'Amma', 'Appa', 'Grandma', 'Thatha', 'Paati', 'Dada ji'
}

export interface GeneratedScript {
  fullScript: string;
  shortPreview: string;
  tone: 'warm' | 'gentle' | 'caring';
  estimatedDuration: number; // seconds to speak
}

// ─── Template banks ──────────────────────────────────────────────────────────

type MedTemplate = (address: string, title: string, notes?: string) => string;

const MEDICINE_TEMPLATES: MedTemplate[] = [
  (a, t, n) =>
    `Hi ${a}, this is your health companion. It is time to take your ${t}. ${n ? n + '. ' : ''}Have you taken your medicine?`,
  (a, t, n) =>
    `Hello ${a}, just a gentle reminder — please take your ${t} now. ${n ? n + '. ' : ''}Did you take it?`,
  (a, t, n) =>
    `Hi ${a}, hope you are resting well. It is medicine time. Please take your ${t}. ${n ? n + '. ' : ''}Have you had it yet?`,
  (a, t, n) =>
    `Hello ${a}, this is CareVoice. Your ${t} is due right now. ${n ? n + '. ' : ''}Have you taken your medicine today?`,
];

type ApptTemplate = (address: string, title: string, notes?: string) => string;

const APPOINTMENT_TEMPLATES: ApptTemplate[] = [
  (a, t, n) =>
    `Hi ${a}, this is your health companion. Just reminding you about your ${t}. ${n ? n + '. ' : ''}Are you ready for it?`,
  (a, t, n) =>
    `Hello ${a}, you have an upcoming ${t}. ${n ? n + '. ' : ''}Please be ready on time. Do you need any help?`,
  (a, t, n) =>
    `Hi ${a}, gentle reminder about your ${t}. ${n ? n + '. ' : ''}Is everything prepared? Should I remind you again?`,
];

type CheckinTemplate = (address: string) => string;

const CHECKIN_TEMPLATES: CheckinTemplate[] = [
  (a) => `Hi ${a}, this is your health companion. How are you feeling today? Is everything okay?`,
  (a) => `Hello ${a}, just checking in on you. How are you doing today? Are you feeling well?`,
  (a) => `Hi ${a}, hope you are having a nice day. Just wanted to see how you are. Are you feeling good?`,
  (a) => `Hello ${a}, this is CareVoice checking in. How are you feeling right now? Is there anything you need?`,
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getAddress(elderName: string, relationship: string): string {
  return relationship.trim() || elderName.split(' ')[0];
}

function estimateDuration(text: string): number {
  // ~0.42 seconds per word at slow, clear speech rate
  return Math.round(text.split(/\s+/).length * 0.42);
}

// ─── Main export ─────────────────────────────────────────────────────────────

export function generateCallScript(input: ScriptInput): GeneratedScript {
  const address = getAddress(input.elderName, input.relationship);
  let fullScript: string;

  switch (input.reminderType) {
    case 'medicine':
      fullScript = pick(MEDICINE_TEMPLATES)(address, input.reminderTitle, input.notes);
      break;
    case 'appointment':
      fullScript = pick(APPOINTMENT_TEMPLATES)(address, input.reminderTitle, input.notes);
      break;
    case 'checkin':
    default:
      fullScript = pick(CHECKIN_TEMPLATES)(address);
      break;
  }

  return {
    fullScript,
    shortPreview: fullScript.length > 90 ? fullScript.slice(0, 87) + '…' : fullScript,
    tone: 'warm',
    estimatedDuration: estimateDuration(fullScript),
  };
}

// ─── Script examples (used in UI previews) ───────────────────────────────────

export function getScriptExample(type: ReminderType, relationship = 'Amma'): string {
  switch (type) {
    case 'medicine':
      return `Hi ${relationship}, this is your health companion. It is time to take your medicine. Have you taken it?`;
    case 'appointment':
      return `Hi ${relationship}, this is a reminder that you have a doctor appointment today. Are you ready?`;
    case 'checkin':
      return `Hi ${relationship}, just checking in on you. How are you feeling today? Are you okay?`;
  }
}
