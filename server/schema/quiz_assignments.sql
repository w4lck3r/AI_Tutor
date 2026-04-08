-- Run once against your DB (psql or GUI), e.g. psql -d ai_tutor -f server/schema/quiz_assignments.sql
-- Quizzes with NO rows here are visible to ALL students.
-- Quizzes with one or more rows are visible ONLY to those students.

CREATE TABLE IF NOT EXISTS quiz_assignments (
  id SERIAL PRIMARY KEY,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (quiz_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_quiz_assignments_student ON quiz_assignments(student_id);
CREATE INDEX IF NOT EXISTS idx_quiz_assignments_quiz ON quiz_assignments(quiz_id);
