export type HealthStatus = 'healthy' | 'reminder_pending' | 'alert';

export type ReminderType = 'medicine' | 'appointment' | 'checkin';

export type ReminderFrequency = 'once' | 'daily' | 'weekly' | 'monthly';

export type ReminderStatus = 'active' | 'paused' | 'completed';

export type CallStatus = 'scheduled' | 'calling' | 'completed' | 'missed' | 'no_response';

export type CallResponse = 'done' | 'forgot' | 'unwell' | 'no_response';

export type AlertPriority = 'critical' | 'warning' | 'info';

export type AlertSeverity = AlertPriority;

// ─── Domain models ────────────────────────────────────────────────────────────

export interface Family {
  id: string;
  name: string;
  email: string;
}

export interface Elder {
  id: string;
  name: string;
  age: number;
  relationship: string;
  phoneNumber: string;
  phone: string; // legacy alias kept for backward compatibility
  avatar?: string;
  healthConditions: string[];
  status: HealthStatus;
  address: string;
  emergencyContact?: string;
  lastCheckin?: string;
}

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  time: string[];
  prescribedFor: string;
}

export interface Appointment {
  id: string;
  elderId: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  notes?: string;
}

export interface Reminder {
  id: string;
  elderId: string;
  elderName: string;
  type: ReminderType;
  title: string;
  time: string;
  frequency: ReminderFrequency;
  notes?: string;
  status: ReminderStatus;
  active: boolean; // legacy alias: true === 'active'
  nextCallAt?: string;
  generatedScript?: string;
}

export interface CallRecord {
  id: string;
  elderId: string;
  reminderId: string;
  reminderTitle: string;
  generatedScript: string;
  aiScript: string; // legacy alias
  callStatus: CallStatus;
  status: CallStatus; // legacy alias
  response?: CallResponse;
  timestamp: string;
  scheduledAt: string; // legacy alias
  completedAt?: string;
  duration?: number;
}

export interface Alert {
  id: string;
  elderId: string;
  elderName: string;
  elderAvatar?: string;
  severity: AlertSeverity;
  priority: AlertPriority; // legacy alias
  title: string;
  message: string;
  description: string; // legacy alias
  createdAt: string;
  resolved: boolean;
  type: 'missed_reminder' | 'no_response' | 'unwell' | 'critical';
}

export interface DailySummary {
  id: string;
  date: string;
  totalTasks: number;
  completedTasks: number;
  missedTasks: number;
  alerts: number;
  alertCount: number; // legacy alias
  elderSummaries: ElderDailySummary[];
}

export interface ElderDailySummary {
  elderId: string;
  elderName: string;
  completedReminders: string[];
  missedReminders: string[];
  healthConcerns: string[];
  overallStatus: HealthStatus;
}
