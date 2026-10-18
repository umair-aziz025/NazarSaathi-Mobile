/*
# Create NazarSaathi schema

1. New Tables
- `checkpoints` — fictional demo checkpoints used for structured wayfinding announcements.
  - `id` (uuid, pk)
  - `code` (text, unique short identifier, e.g. "gate")
  - `name_en` (text, English name)
  - `name_ur` (text, Urdu name)
  - `description_en` (text, English description)
  - `description_ur` (text, Urdu description)
  - `neighbors` (text[], array of neighbor checkpoint codes)
  - `created_at` (timestamptz)
- `app_usage_log` — lightweight event log of in-app actions (used for research/analytics).
  - `id` (uuid, pk)
  - `event_type` (text, e.g. "vision_start", "voice_command", "checkpoint_detected")
  - `event_detail` (text, optional extra detail, e.g. the recognized command text)
  - `language` (text, "en" or "ur")
  - `created_at` (timestamptz)

2. Security
- Enable RLS on both tables.
- Single-tenant app (no sign-in): allow anon + authenticated CRUD on both tables.
  The data is intentionally shared/demo; `USING (true)` is documented and acceptable.

3. Important Notes
- The `checkpoints` table is seeded with the five fictional campus locations from the
  NazarSaathi demo: Welcome Point (gate), Reception (lobby), Library, Help Desk, Computer Lab.
- Neighbor relationships follow the original repo's `paths` map.
*/

CREATE TABLE IF NOT EXISTS checkpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name_en text NOT NULL,
  name_ur text NOT NULL,
  description_en text NOT NULL,
  description_ur text NOT NULL,
  neighbors text[] NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE checkpoints ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_checkpoints" ON checkpoints;
CREATE POLICY "anon_read_checkpoints" ON checkpoints FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_checkpoints" ON checkpoints;
CREATE POLICY "anon_insert_checkpoints" ON checkpoints FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_checkpoints" ON checkpoints;
CREATE POLICY "anon_update_checkpoints" ON checkpoints FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_checkpoints" ON checkpoints;
CREATE POLICY "anon_delete_checkpoints" ON checkpoints FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS app_usage_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  event_detail text,
  language text NOT NULL DEFAULT 'en',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE app_usage_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_usage" ON app_usage_log;
CREATE POLICY "anon_read_usage" ON app_usage_log FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_usage" ON app_usage_log;
CREATE POLICY "anon_insert_usage" ON app_usage_log FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_usage" ON app_usage_log;
CREATE POLICY "anon_update_usage" ON app_usage_log FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_usage" ON app_usage_log;
CREATE POLICY "anon_delete_usage" ON app_usage_log FOR DELETE
  TO anon, authenticated USING (true);

-- Seed the five fictional demo checkpoints (idempotent via ON CONFLICT)
INSERT INTO checkpoints (code, name_en, name_ur, description_en, description_ur, neighbors) VALUES
  ('gate', 'Welcome Point', 'استقبالیہ گیٹ',
   'The main entrance where your visit begins.',
   'اہم دروازہ جہاں سے آپ کا سفر شروع ہوتا ہے۔',
   ARRAY['lobby']),
  ('lobby', 'Reception', 'استقبالیہ',
   'The central reception area connecting all other checkpoints.',
   'وسطی استقبالیہ جو تمام دوسرے مقامات سے جڑا ہے۔',
   ARRAY['gate', 'library', 'helpdesk', 'lab']),
  ('library', 'Library', 'لائبریری',
   'A quiet space for reading and study.',
   'پڑھائی اور مطالعے کی خاموش جگہ۔',
   ARRAY['lobby']),
  ('helpdesk', 'Help Desk', 'مدد کا کاؤنٹر',
   'Ask here for directions and assistance.',
   'راستے اور مدد کے لیے یہاں آئیں۔',
   ARRAY['lobby']),
  ('lab', 'Computer Lab', 'کمپیوٹر لیب',
   'Where computing work and classes happen.',
   'جہاں کمپیوٹر کا کام اور کلاسز ہوتی ہیں۔',
   ARRAY['lobby'])
ON CONFLICT (code) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_checkpoints_code ON checkpoints(code);
CREATE INDEX IF NOT EXISTS idx_usage_log_created_at ON app_usage_log(created_at DESC);