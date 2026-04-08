const db = require('../config/db');

async function replaceAssignments(quizId, studentIds) {
  const ids = [...new Set((studentIds || []).map(Number).filter((n) => n > 0))];
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM quiz_assignments WHERE quiz_id = $1', [quizId]);
    for (const sid of ids) {
      await client.query(
        `INSERT INTO quiz_assignments (quiz_id, student_id) VALUES ($1, $2)
         ON CONFLICT (quiz_id, student_id) DO NOTHING`,
        [quizId, sid],
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function listVisibleQuizzesForStudent(studentId) {
  const result = await db.query(
    `(
      SELECT q.id, q.title, q.description, q.instructor_id, q.questions, q.created_at
      FROM quizzes q
      WHERE NOT EXISTS (SELECT 1 FROM quiz_assignments qa WHERE qa.quiz_id = q.id)
    )
    UNION
    (
      SELECT q.id, q.title, q.description, q.instructor_id, q.questions, q.created_at
      FROM quizzes q
      INNER JOIN quiz_assignments qa ON qa.quiz_id = q.id AND qa.student_id = $1
    )
    ORDER BY id ASC`,
    [studentId],
  );
  return result.rows;
}

async function isQuizVisibleToStudent(quizId, studentId) {
  const result = await db.query(
    `SELECT EXISTS (
      SELECT 1 FROM quizzes q
      WHERE q.id = $1
      AND (
        NOT EXISTS (SELECT 1 FROM quiz_assignments qa WHERE qa.quiz_id = q.id)
        OR EXISTS (
          SELECT 1 FROM quiz_assignments qa
          WHERE qa.quiz_id = q.id AND qa.student_id = $2
        )
      )
    ) AS ok`,
    [quizId, studentId],
  );
  return result.rows[0]?.ok === true;
}

module.exports = {
  replaceAssignments,
  listVisibleQuizzesForStudent,
  isQuizVisibleToStudent,
};
