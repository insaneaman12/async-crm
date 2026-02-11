-- Async CRM Schema
-- Tables: people, moments, considerations, memberships, experiences, response_templates

-- ENUMS
CREATE TYPE relationship_stage AS ENUM ('prospect', 'first_visit', 'familiar', 'member', 'anchor');
CREATE TYPE communication_tone AS ENUM ('curious', 'practical', 'warm', 'reserved');
CREATE TYPE message_intent AS ENUM ('acknowledge', 'reassure', 'orient', 'invite_low_stakes', 'invite_experience', 'deepen', 'anchor', 'convert', 'pause');
CREATE TYPE consideration_action AS ENUM ('message', 'wait', 'silence');
CREATE TYPE membership_status AS ENUM ('prospect', 'trial', 'active', 'dormant');
CREATE TYPE moment_type AS ENUM ('message_sent', 'message_received', 'visit', 'signup', 'payment', 'note', 'consideration_resolved');

-- PEOPLE
CREATE TABLE people (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  tone communication_tone DEFAULT 'warm',
  how_found TEXT,
  relationship_stage relationship_stage DEFAULT 'prospect',
  surfaces TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- MOMENTS
CREATE TABLE moments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  type moment_type NOT NULL,
  meta JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_moments_person_created ON moments(person_id, created_at DESC);

-- CONSIDERATIONS
CREATE TABLE considerations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  suggestion TEXT NOT NULL,
  intent message_intent,
  friction_type TEXT,
  draft_message TEXT,
  action consideration_action DEFAULT 'message',
  created_at TIMESTAMPTZ DEFAULT now(),
  resolved_at TIMESTAMPTZ,
  resolved_by TEXT
);

CREATE INDEX idx_considerations_person ON considerations(person_id, created_at DESC, resolved_at);
CREATE INDEX idx_considerations_active ON considerations(resolved_at) WHERE resolved_at IS NULL;

-- MEMBERSHIPS
CREATE TABLE memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  status membership_status DEFAULT 'prospect',
  started_at TIMESTAMPTZ DEFAULT now(),
  ended_at TIMESTAMPTZ
);

CREATE INDEX idx_memberships_person ON memberships(person_id);

-- EXPERIENCES
CREATE TABLE experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  surface TEXT,
  starts_at TIMESTAMPTZ,
  location TEXT,
  capacity INTEGER
);

-- RESPONSE TEMPLATES
CREATE TABLE response_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  intent message_intent NOT NULL,
  tone communication_tone NOT NULL,
  template TEXT NOT NULL
);

-- Seed some default response templates
INSERT INTO response_templates (intent, tone, template) VALUES
  ('acknowledge', 'warm', 'Thanks for reaching out, {name}. I saw your message and wanted you to know I''m here.'),
  ('acknowledge', 'practical', 'Got it, {name}. I''ll follow up soon.'),
  ('acknowledge', 'curious', 'Interesting, {name}! I''d love to hear more about that.'),
  ('acknowledge', 'reserved', 'Thank you for sharing, {name}.'),
  ('reassure', 'warm', 'No pressure at all, {name}. Take your time and reach out whenever feels right.'),
  ('reassure', 'practical', 'No rush, {name}. Let me know when you''re ready.'),
  ('orient', 'warm', 'Hey {name}, just wanted to check in and see how things are going for you.'),
  ('orient', 'practical', 'Hi {name}, following up to see if you have any questions.'),
  ('invite_low_stakes', 'warm', 'Hey {name}, we have a casual gathering coming up. No commitment—just wanted you to know you''re welcome.'),
  ('invite_low_stakes', 'practical', 'Hi {name}, there''s an open session on {date} if you''re interested.'),
  ('invite_experience', 'warm', '{name}, I think you might really enjoy our upcoming {experience}. Would love to see you there.'),
  ('deepen', 'warm', 'Hey {name}, I''ve been thinking about our last conversation. Would love to continue it sometime.'),
  ('pause', 'warm', 'Taking a note to give {name} some space for now.'),
  ('pause', 'reserved', 'Noted: waiting for {name} to reach out.');
