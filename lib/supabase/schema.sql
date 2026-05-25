-- ─── CareVoice AI — Supabase Schema ──────────────────────────────────────────
-- Run this in the Supabase SQL editor to create all required tables.
-- Enable Row Level Security (RLS) after adding auth.

-- ─── Extensions ──────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── families ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS families (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed a default family for demo/dev (matches DEFAULT_FAMILY_ID in config.ts)
INSERT INTO families (id, name, email)
VALUES ('00000000-0000-0000-0000-000000000001', 'Demo Family', 'demo@carevoice.ai')
ON CONFLICT (id) DO NOTHING;

-- ─── elders ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS elders (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id         UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  age               INTEGER NOT NULL CHECK (age > 0 AND age < 150),
  relationship      TEXT NOT NULL DEFAULT '',
  phone_number      TEXT NOT NULL DEFAULT '',
  health_conditions TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL DEFAULT 'healthy'
                    CHECK (status IN ('healthy', 'reminder_pending', 'alert')),
  address           TEXT NOT NULL DEFAULT '',
  emergency_contact TEXT,
  last_checkin      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_elders_family_id ON elders(family_id);

-- ─── reminders ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reminders (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  elder_id         UUID NOT NULL REFERENCES elders(id) ON DELETE CASCADE,
  type             TEXT NOT NULL CHECK (type IN ('medicine', 'appointment', 'checkin')),
  title            TEXT NOT NULL,
  frequency        TEXT NOT NULL DEFAULT 'daily'
                   CHECK (frequency IN ('once', 'daily', 'weekly', 'monthly')),
  time             TEXT NOT NULL DEFAULT '09:00',
  notes            TEXT,
  status           TEXT NOT NULL DEFAULT 'active'
                   CHECK (status IN ('active', 'paused', 'completed')),
  generated_script TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reminders_elder_id ON reminders(elder_id);

-- ─── calls ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS calls (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  elder_id         UUID NOT NULL REFERENCES elders(id) ON DELETE CASCADE,
  reminder_id      UUID REFERENCES reminders(id) ON DELETE SET NULL,
  generated_script TEXT NOT NULL DEFAULT '',
  call_status      TEXT NOT NULL DEFAULT 'scheduled'
                   CHECK (call_status IN ('scheduled', 'calling', 'completed', 'missed', 'no_response')),
  response         TEXT CHECK (response IN ('done', 'forgot', 'unwell', 'no_response')),
  duration         INTEGER,
  timestamp        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calls_elder_id ON calls(elder_id);

-- ─── alerts ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS alerts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  elder_id    UUID NOT NULL REFERENCES elders(id) ON DELETE CASCADE,
  reminder_id UUID REFERENCES reminders(id) ON DELETE SET NULL,
  severity    TEXT NOT NULL DEFAULT 'warning'
              CHECK (severity IN ('critical', 'warning', 'info')),
  title       TEXT NOT NULL,
  message     TEXT NOT NULL,
  resolved    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_elder_id ON alerts(elder_id);
CREATE INDEX IF NOT EXISTS idx_alerts_resolved  ON alerts(resolved);

-- ─── daily_summaries ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_summaries (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id       UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  date            DATE NOT NULL,
  completed_tasks INTEGER NOT NULL DEFAULT 0,
  missed_tasks    INTEGER NOT NULL DEFAULT 0,
  alerts_count    INTEGER NOT NULL DEFAULT 0,
  summary_text    TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (family_id, date)
);

CREATE INDEX IF NOT EXISTS idx_summaries_family_date ON daily_summaries(family_id, date DESC);
