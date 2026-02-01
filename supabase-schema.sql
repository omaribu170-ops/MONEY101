-- =====================================================
-- MONEY 101 Workshop Application - Supabase Schema
-- =====================================================
-- Run this SQL in your Supabase SQL Editor
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- SETTINGS TABLE
-- Stores application settings like video_url, passing_score
-- =====================================================
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- QUESTIONS TABLE
-- Stores quiz questions
-- =====================================================
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  text TEXT NOT NULL,
  order_index INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- OPTIONS TABLE
-- Stores options for each question with point values
-- =====================================================
CREATE TABLE IF NOT EXISTS options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  points INTEGER DEFAULT 0,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- SUBMISSIONS TABLE
-- Stores user submissions with answers and scores
-- =====================================================
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL,
  answers JSONB DEFAULT '[]'::jsonb,
  total_score INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES for better query performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_questions_order ON questions(order_index);
CREATE INDEX IF NOT EXISTS idx_questions_active ON questions(is_active);
CREATE INDEX IF NOT EXISTS idx_options_question ON options(question_id);
CREATE INDEX IF NOT EXISTS idx_options_order ON options(order_index);
CREATE INDEX IF NOT EXISTS idx_submissions_created ON submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_score ON submissions(total_score);
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) Policies
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE options ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- PUBLIC ACCESS POLICIES (for anonymous users)
-- =====================================================

-- Settings: Public can read video_url and other public settings
CREATE POLICY "Public can read settings" ON settings
  FOR SELECT USING (true);

-- Questions: Public can read active questions
CREATE POLICY "Public can read active questions" ON questions
  FOR SELECT USING (is_active = true);

-- Options: Public can read options for active questions
CREATE POLICY "Public can read options" ON options
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM questions 
      WHERE questions.id = options.question_id 
      AND questions.is_active = true
    )
  );

-- Submissions: Public can insert submissions (for the form)
CREATE POLICY "Public can insert submissions" ON submissions
  FOR INSERT WITH CHECK (true);

-- =====================================================
-- AUTHENTICATED USER POLICIES (for admin)
-- =====================================================

-- Settings: Authenticated users have full access
CREATE POLICY "Admin full access to settings" ON settings
  FOR ALL USING (auth.role() = 'authenticated');

-- Questions: Authenticated users have full access
CREATE POLICY "Admin full access to questions" ON questions
  FOR ALL USING (auth.role() = 'authenticated');

-- Options: Authenticated users have full access
CREATE POLICY "Admin full access to options" ON options
  FOR ALL USING (auth.role() = 'authenticated');

-- Submissions: Authenticated users can read all submissions
CREATE POLICY "Admin can read submissions" ON submissions
  FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- SAMPLE DATA (Optional - Remove in production)
-- =====================================================

-- Insert default settings
INSERT INTO settings (key, value) VALUES 
  ('video_url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
  ('passing_score', '70')
ON CONFLICT (key) DO NOTHING;

-- Insert sample questions
INSERT INTO questions (id, text, order_index, is_active) VALUES 
  ('11111111-1111-1111-1111-111111111111', 'ما هو أول شيء تفعله عندما تحصل على راتبك؟', 0, true),
  ('22222222-2222-2222-2222-222222222222', 'كم نسبة من دخلك تدخرها شهرياً؟', 1, true),
  ('33333333-3333-3333-3333-333333333333', 'هل لديك صندوق طوارئ؟', 2, true)
ON CONFLICT DO NOTHING;

-- Insert sample options for question 1
INSERT INTO options (question_id, text, points, order_index) VALUES 
  ('11111111-1111-1111-1111-111111111111', 'أدفع الفواتير والالتزامات أولاً', 10, 0),
  ('11111111-1111-1111-1111-111111111111', 'أشتري شيء أريده', 5, 1),
  ('11111111-1111-1111-1111-111111111111', 'أدخر جزء منه فوراً', 15, 2),
  ('11111111-1111-1111-1111-111111111111', 'أصرفه بدون تخطيط', 0, 3)
ON CONFLICT DO NOTHING;

-- Insert sample options for question 2
INSERT INTO options (question_id, text, points, order_index) VALUES 
  ('22222222-2222-2222-2222-222222222222', 'لا أدخر شيء', 0, 0),
  ('22222222-2222-2222-2222-222222222222', 'أقل من 10%', 5, 1),
  ('22222222-2222-2222-2222-222222222222', 'بين 10% و 20%', 10, 2),
  ('22222222-2222-2222-2222-222222222222', 'أكثر من 20%', 15, 3)
ON CONFLICT DO NOTHING;

-- Insert sample options for question 3
INSERT INTO options (question_id, text, points, order_index) VALUES 
  ('33333333-3333-3333-3333-333333333333', 'لا، ليس لدي', 0, 0),
  ('33333333-3333-3333-3333-333333333333', 'نعم، يكفي لشهر واحد', 5, 1),
  ('33333333-3333-3333-3333-333333333333', 'نعم، يكفي لـ 3 أشهر', 10, 2),
  ('33333333-3333-3333-3333-333333333333', 'نعم، يكفي لـ 6 أشهر أو أكثر', 15, 3)
ON CONFLICT DO NOTHING;

-- =====================================================
-- DONE! Your database is ready.
-- =====================================================
-- Next steps:
-- 1. Go to Authentication > Settings and enable Email auth
-- 2. Create an admin user in Authentication > Users
-- 3. Copy your Project URL and Anon Key to your .env file
-- =====================================================
