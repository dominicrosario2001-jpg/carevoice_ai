/**
 * /api/calls
 * Returns local call log data. Future: query database.
 */

import { NextResponse } from 'next/server';
import { callHistory } from '@/lib/mock-data';
import type { CallRecord } from '@/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const elderId = searchParams.get('elderId');
  const status = searchParams.get('status');

  let data = elderId ? callHistory.filter((c) => c.elderId === elderId) : callHistory;
  if (status) data = data.filter((c) => c.callStatus === status);

  return NextResponse.json({
    data,
    count: data.length,
    source: 'local',
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  const body: Partial<CallRecord> = await request.json();

  if (!body.elderId || !body.reminderId) {
    return NextResponse.json(
      { error: 'Missing required fields: elderId, reminderId' },
      { status: 400 }
    );
  }

  // Future: initiate real telephony call and persist record
  const now = new Date().toISOString();
  const newCall: CallRecord = {
    id: `c_${Date.now()}`,
    elderId: body.elderId,
    reminderId: body.reminderId,
    reminderTitle: body.reminderTitle ?? '',
    generatedScript: body.generatedScript ?? '',
    aiScript: body.generatedScript ?? '',
    callStatus: 'scheduled',
    status: 'scheduled',
    timestamp: now,
    scheduledAt: now,
  };

  return NextResponse.json(
    { data: newCall, message: 'Call scheduled (local)', source: 'local' },
    { status: 201 }
  );
}
