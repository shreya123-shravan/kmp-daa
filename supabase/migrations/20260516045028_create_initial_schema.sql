/*
  # Create initial schema for Plagiarism Analyzer

  1. New Tables
    - `profiles` - User profiles extending auth.users
      - `id` (uuid, PK, FK to auth.users)
      - `full_name` (text)
      - `avatar_url` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    - `documents` - Uploaded documents
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to auth.users)
      - `title` (text)
      - `content` (text) - extracted text content
      - `file_type` (text) - pdf, docx, txt
      - `file_size` (bigint)
      - `created_at` (timestamptz)
    - `analysis_reports` - Plagiarism and analysis reports
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to auth.users)
      - `doc_a_id` (uuid, FK to documents)
      - `doc_b_id` (uuid, FK to documents, nullable)
      - `report_type` (text) - plagiarism, pattern_search, semantic
      - `plagiarism_score` (float)
      - `results` (jsonb) - detailed analysis results
      - `algorithm_metrics` (jsonb) - KMP/brute force metrics
      - `ai_insights` (text, nullable)
      - `created_at` (timestamptz)
    - `search_history` - Pattern search history
      - `id` (uuid, PK)
      - `user_id` (uuid, FK to auth.users)
      - `document_id` (uuid, FK to documents)
      - `pattern` (text)
      - `algorithm` (text)
      - `matches` (integer)
      - `comparisons` (integer)
      - `execution_time_ms` (float)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own data
    - Profiles readable by authenticated users
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  avatar_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  file_type text NOT NULL DEFAULT 'txt',
  file_size bigint DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own documents"
  ON documents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own documents"
  ON documents FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Analysis Reports table
CREATE TABLE IF NOT EXISTS analysis_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_a_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  doc_b_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  report_type text NOT NULL DEFAULT 'plagiarism',
  plagiarism_score float DEFAULT 0,
  results jsonb DEFAULT '{}',
  algorithm_metrics jsonb DEFAULT '{}',
  ai_insights text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE analysis_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reports"
  ON analysis_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reports"
  ON analysis_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reports"
  ON analysis_reports FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Search History table
CREATE TABLE IF NOT EXISTS search_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  pattern text NOT NULL,
  algorithm text NOT NULL DEFAULT 'kmp',
  matches integer DEFAULT 0,
  comparisons integer DEFAULT 0,
  execution_time_ms float DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own search history"
  ON search_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own search history"
  ON search_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own search history"
  ON search_history FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_reports_user_id ON analysis_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_reports_doc_a ON analysis_reports(doc_a_id);
