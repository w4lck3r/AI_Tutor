const db = require('../config/db');

/**
 * Ensures JSONB receives a plain serializable array (fixes 22P02 from double-encoded or messy LLM/client payloads).
 */
function normalizeQuestionsForDb(questions) {
  let raw = questions;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      throw new Error('questions must be a JSON array');
    }
  }
  if (!Array.isArray(raw)) {
    throw new Error('questions must be an array');
  }

  return raw.map((item, i) => {
    let q = item;
    if (typeof q === 'string') {
      try {
        q = JSON.parse(q);
      } catch {
        q = { text: q, options: [], correctAnswer: 0 };
      }
    }
    if (!q || typeof q !== 'object') {
      return { id: i, text: '', options: [], correctAnswer: 0 };
    }
    const opts = Array.isArray(q.options) ? q.options.map((o) => String(o)) : [];
    const text = String(q.text ?? q.question ?? '').trim();
    const id = Number.isFinite(Number(q.id)) ? Number(q.id) : i;
    const correctAnswer = Math.max(0, Math.floor(Number(q.correctAnswer) || 0));
    return { id, text, options: opts, correctAnswer };
  });
}

async function createQuiz({ title, description, instructorId, questions }) {
  const normalized = normalizeQuestionsForDb(questions);
  const result = await db.query(
    `INSERT INTO quizzes (title, description, instructor_id, questions)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, description, instructor_id, questions, created_at`,
    [title, description, instructorId, normalized],
  );
  return result.rows[0];
}

async function listQuizzes() {
  const result = await db.query(
    'SELECT id, title, description, instructor_id, questions, created_at FROM quizzes ORDER BY id',
  );
  return result.rows;
}

async function findQuizById(id) {
  const result = await db.query(
    'SELECT id, title, description, instructor_id, questions, created_at FROM quizzes WHERE id = $1',
    [id],
  );
  return result.rows[0] || null;
}

async function listQuizzesByInstructor(instructorId) {
  const result = await db.query(
    `SELECT id, title, description, instructor_id, questions, created_at
     FROM quizzes WHERE instructor_id = $1 ORDER BY id DESC`,
    [instructorId],
  );
  return result.rows;
}

async function listQuizzesByInstructorWithAssignees(instructorId) {
  const result = await db.query(
    `SELECT q.id, q.title, q.description, q.instructor_id, q.questions, q.created_at,
            COALESCE(
              array_agg(qa.student_id) FILTER (WHERE qa.student_id IS NOT NULL),
              ARRAY[]::integer[]
            ) AS assigned_student_ids
     FROM quizzes q
     LEFT JOIN quiz_assignments qa ON qa.quiz_id = q.id
     WHERE q.instructor_id = $1
     GROUP BY q.id
     ORDER BY q.id DESC`,
    [instructorId],
  );
  return result.rows.map((row) => ({
    ...row,
    assigned_student_ids: Array.isArray(row.assigned_student_ids)
      ? row.assigned_student_ids
      : [],
  }));
}

module.exports = {
  createQuiz,
  listQuizzes,
  findQuizById,
  listQuizzesByInstructor,
  listQuizzesByInstructorWithAssignees,
};

