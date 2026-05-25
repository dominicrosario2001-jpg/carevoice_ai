/**
 * Alert Engine Service
 * Creates, escalates, and resolves health alerts for elders.
 * Future: send push notifications, SMS (via Twilio/Firebase), and email.
 */

import type { Alert, AlertSeverity } from '@/lib/types';

export interface AlertPayload {
  elderId: string;
  elderName: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  type: Alert['type'];
}

export function buildAlert(payload: AlertPayload): Alert {
  const now = new Date().toISOString();
  return {
    id: `al_${Date.now()}`,
    elderId: payload.elderId,
    elderName: payload.elderName,
    severity: payload.severity,
    priority: payload.severity,
    title: payload.title,
    message: payload.message,
    description: payload.message,
    createdAt: now,
    resolved: false,
    type: payload.type,
  };
}

export function shouldEscalate(alert: Alert): boolean {
  return alert.severity === 'critical';
}

export function getSeverityLabel(severity: AlertSeverity): string {
  const labels: Record<AlertSeverity, string> = {
    critical: 'Critical — Immediate attention required',
    warning: 'Warning — Follow up recommended',
    info: 'Info — For your awareness',
  };
  return labels[severity];
}
