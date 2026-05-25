/**
 * /api/elders
 * Returns local elder data. Future: query database.
 */

import { NextResponse } from 'next/server';
import { elders } from '@/lib/mock-data';
import type { Elder } from '@/lib/types';

export async function GET() {
  return NextResponse.json({
    data: elders,
    count: elders.length,
    source: 'local',
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  const body: Partial<Elder> = await request.json();

  if (!body.name || !body.age || !body.phoneNumber) {
    return NextResponse.json(
      { error: 'Missing required fields: name, age, phoneNumber' },
      { status: 400 }
    );
  }

  // Future: persist to database
  const newElder: Elder = {
    id: `e_${Date.now()}`,
    name: body.name,
    age: body.age,
    relationship: body.relationship ?? '',
    phoneNumber: body.phoneNumber,
    phone: body.phoneNumber,
    healthConditions: body.healthConditions ?? [],
    status: 'healthy',
    address: body.address ?? '',
    emergencyContact: body.emergencyContact,
    lastCheckin: body.lastCheckin,
  };

  return NextResponse.json(
    { data: newElder, message: 'Elder created (local)', source: 'local' },
    { status: 201 }
  );
}
