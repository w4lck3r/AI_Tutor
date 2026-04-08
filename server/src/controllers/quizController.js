const quizModel = require('../models/quizModel');
const studentQuizModel = require('../models/studentQuizModel');
const quizAssignmentModel = require('../models/quizAssignmentModel');
const quizService = require('../services/quizService');

async function listQuizzes(req, res, next) {
  try {
    let quizzes;
    if (req.user.role === 'student') {
      quizzes = await quizAssignmentModel.listVisibleQuizzesForStudent(req.user.id);
    } else if (req.user.role === 'instructor') {
      quizzes = await quizModel.listQuizzesByInstructor(req.user.id);
    } else {
      quizzes = await quizModel.listQuizzes();
    }
    res.json(quizzes);
  } catch (err) {
    next(err);
  }
}

async function listMyQuizzes(req, res, next) {
  try {
    const rows = await quizModel.listQuizzesByInstructorWithAssignees(req.user.id);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getQuiz(req, res, next) {
  try {
    const { id } = req.params;
    const quiz = await quizModel.findQuizById(id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    if (req.user.role === 'student') {
      const ok = await quizAssignmentModel.isQuizVisibleToStudent(Number(id), req.user.id);
      if (!ok) {
        return res.status(403).json({ error: 'You do not have access to this quiz' });
      }
    }
    res.json(quiz);
  } catch (err) {
    next(err);
  }
}

async function createQuiz(req, res, next) {
  try {
    const { title, description, questions, studentIds } = req.body;

    if (!title || !questions) {
      return res.status(400).json({ error: 'Title and questions are required' });
    }

    const quiz = await quizModel.createQuiz({
      title,
      description,
      instructorId: req.user.id,
      questions,
    });

    if (Array.isArray(studentIds)) {
      await quizAssignmentModel.replaceAssignments(quiz.id, studentIds);
    }

    res.status(201).json(quiz);
  } catch (err) {
    next(err);
  }
}

async function draftQuizAI(req, res, next) {
  try {
    const { concept, level, numQuestions } = req.body;
    if (!concept || !String(concept).trim()) {
      return res.status(400).json({ error: 'Concept is required' });
    }
    const n = Math.min(25, Math.max(1, Number(numQuestions) || 5));
    const draft = await quizService.generateDraftQuizForInstructor({
      concept: String(concept).trim(),
      level: level || 'beginner',
      numQuestions: n,
    });
    res.json(draft);
  } catch (err) {
    next(err);
  }
}

async function assignQuiz(req, res, next) {
  try {
    const { id } = req.params;
    const { studentIds } = req.body;
    if (!Array.isArray(studentIds)) {
      return res.status(400).json({ error: 'studentIds must be an array' });
    }
    const quiz = await quizModel.findQuizById(id);
    if (!quiz || quiz.instructor_id !== req.user.id) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    await quizAssignmentModel.replaceAssignments(Number(id), studentIds);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

async function submitAttempt(req, res, next) {
  try {
    const { id } = req.params;
    const { answers, score } = req.body;

    if (!answers) {
      return res.status(400).json({ error: 'Answers are required' });
    }

    const quiz = await quizModel.findQuizById(id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const visible = await quizAssignmentModel.isQuizVisibleToStudent(Number(id), req.user.id);
    if (!visible) {
      return res.status(403).json({ error: 'You do not have access to this quiz' });
    }

    const attempt = await studentQuizModel.createStudentQuiz({
      studentId: req.user.id,
      quizId: id,
      answers,
      score: score ?? null,
    });

    res.status(201).json(attempt);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listQuizzes,
  listMyQuizzes,
  getQuiz,
  createQuiz,
  draftQuizAI,
  assignQuiz,
  submitAttempt,
};
