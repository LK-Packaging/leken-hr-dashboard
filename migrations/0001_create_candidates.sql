CREATE TABLE IF NOT EXISTS candidates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  nickname TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'Junior Graphic Designer',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  salary_expected TEXT DEFAULT '',
  salary_note TEXT DEFAULT '',
  education TEXT DEFAULT '',
  headline TEXT DEFAULT '',
  strengths_json TEXT NOT NULL DEFAULT '[]',
  skills_json TEXT NOT NULL DEFAULT '[]',
  summary TEXT DEFAULT '',
  experience_json TEXT NOT NULL DEFAULT '[]',
  links_json TEXT NOT NULL DEFAULT '[]',
  hr_reason TEXT DEFAULT '',
  review_points_json TEXT NOT NULL DEFAULT '[]',
  interview_questions_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'รอตรวจผลงาน',
  priority INTEGER NOT NULL DEFAULT 99,
  evaluation_json TEXT NOT NULL DEFAULT '{}',
  interview_date TEXT DEFAULT '',
  interview_notes TEXT DEFAULT '',
  test_notes TEXT DEFAULT '',
  hr_notes TEXT DEFAULT '',
  source_url TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_candidates_status ON candidates(status);
CREATE INDEX IF NOT EXISTS idx_candidates_priority ON candidates(priority);
CREATE INDEX IF NOT EXISTS idx_candidates_name ON candidates(name);
