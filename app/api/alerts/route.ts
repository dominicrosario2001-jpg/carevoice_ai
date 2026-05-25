/**
 * /api/alerts
 * Returns local alert data. Future: query database.
 */

import { NextResponse } from 'next/server';
import { alerts } from '@/lib/mock-data';
import type { Alert } from '@/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const elderId = searchParams.get('elderId');
  const resolved = searchParams.get('resolved');

  let data = elderId ? alerts.filter((a) => a.elderId === elderId) : alerts;
  if (resolved !== null) data = data.filter((a) => a.resolved === (resolved === 'true'));

  return NextResponse.json({
    data,
    count: data.length,
    source: 'local',
    timestamp: new Date().toISOString(),
  });
}

export async function PATCH(request: Request) {
  const body: { id: string; resolved: boolean } = await request.json();

  if (!body.id) {
    return NextResponse.json({ error: 'Missing required field: id' }, { status: 400 });
  }

  // Future: update in database
  return NextResponse.json({
    data: { id: body.id, resolved: true },
    message: 'Alert resolved (local)',
    source: 'local',
  });
}

export async function POST(request: Request) {
  const body: Partial<Alert> = await request.json();

  if (!body.elderId || !body.title || !body.severity) {
    return NextResponse.json(
      { error: 'Missing required fields: elderId, title, severity' },
      { status: 400 }
    );
  }

  // Future: persist and trigger notification
  const newAlert: Alert = {
    id: `al_${Date.now()}`,
    elderId: body.elderId,
    elderName: body.elderName ?? '',
    severity: body.severity,
    priority: body.severity,
    title: body.title,
    message: body.message ?? body.title,
    description: body.message ?? body.title,
    createdAt: new Date().toISOString(),
    resolved: false,
    type: body.type ?? 'missed_reminder',
  };

  return NextResponse.json(
    { data: newAlert, message: 'Alert created (local)', source: 'local' },
    { status: 201 }
  );
}
