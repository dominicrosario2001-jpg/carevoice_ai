/**
 * Reminder Agent Service
 * Generates personalised, elder-friendly call scripts.
 * Future: replace local template logic with Claude API call.
 */

import {
  generateCallScript as agentGenerateScript,
  getScriptExample,
} from '@/agents/reminderAgent';
import type { ScriptInput, GeneratedScript } from '@/agents/reminderAgent';
import type { ReminderType } from '@/lib/types';

export type { ScriptInput, GeneratedScript };

export async function generateScript(input: ScriptInput): Promise<GeneratedScript> {
  // Local template engine — swap this line for a Claude API call when ready
  return agentGenerateScript(input);
}

export async function getExample(type: ReminderType, relationship?: string): Promise<string> {
  return getScriptExample(type, relationship);
}
