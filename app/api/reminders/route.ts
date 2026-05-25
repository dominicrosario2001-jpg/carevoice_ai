/**
 * /api/reminders
 * Returns local reminder data. Future: query database.
 */

import { NextResponse } from 'next/server';
import { reminders } from '@/lib/mock-data';
import type { Reminder } from '@/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const elderId = searchParams.get('elderId');

  const data = elderId ? reminders.filter((r) => r.elderId === elderId) : reminders;

  return NextResponse.json({
    data,
    count: data.length,
    source: 'local',
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  const body: Partial<Reminder> = await request.json();

  if (!body.elderId || !body.title || !body.type) {
    return NextResponse.json(
      { error: 'Missing required fields: elderId, title, type' },
      { status: 400 }
    );
  }

  // Future: persist to database
  const newReminder: Reminder = {
    id: `r_${Date.now()}`,
    elderId: body.elderId,
    elderName: body.elderName ?? '',
    type: body.type,
    title: body.title,
    time: body.time ?? '09:00',
    frequency: body.frequency ?? 'daily',
    notes: body.notes,
    status: 'active',
    active: true,
    generatedScript: body.generatedScript,
  };

  return NextResponse.json(
    { data: newReminder, message: 'Reminder created (local)', source: 'local' },
    { status: 201 }
  );
}
