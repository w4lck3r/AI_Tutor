const db = require('../config/db');

async function createStudentQuiz({ studentId, quizId, answers, score }) {
  const result = await db.query(
    `INSERT INTO student_quizzes (student_id, quiz_id, answers, score)
     VALUES ($1, $2, $3, $4)
     RETURNING id, student_id, quiz_id, answers, score, completed_at`,
    [studentId, quizId, answers, score],
  );
  return result.rows[0];
}

async function listStudentQuizzesByStudent(studentId) {
  const result = await db.query(
    `SELECT sq.id,
            sq.student_id,
            sq.quiz_id,
            sq.answers,
            sq.score,
            sq.completed_at,
            q.title AS quiz_title
     FROM student_quizzes sq
     JOIN quizzes q ON q.id = sq.quiz_id
     WHERE sq.student_id = $1
     ORDER BY sq.completed_at DESC`,
    [studentId],
  );
  return result.rows;
}

async function listStudentQuizzesByQuiz(quizId) {
  const result = await db.query(
    `SELECT sq.id,
            sq.student_id,
            sq.quiz_id,
            sq.answers,
            sq.score,
            sq.completed_at
     FROM student_quizzes sq
     WHERE sq.quiz_id = $1
     ORDER BY sq.completed_at DESC`,
    [quizId],
  );
  return result.rows;
}

module.exports = {
  createStudentQuiz,
  listStudentQuizzesByStudent,
  listStudentQuizzesByQuiz,
};

