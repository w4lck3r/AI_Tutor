const db = require('../config/db');

async function createQuiz({ title, description, instructorId, questions }) {
  const result = await db.query(
    `INSERT INTO quizzes (title, description, instructor_id, questions)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, description, instructor_id, questions, created_at`,
    [title, description, instructorId, questions],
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

module.exports = {
  createQuiz,
  listQuizzes,
  findQuizById,
};

