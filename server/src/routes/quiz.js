const express = require('express');
const quizController = require('../controllers/quizController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get(
  '/mine',
  authenticate,
  requireRole('instructor'),
  quizController.listMyQuizzes,
);

router.post(
  '/draft-ai',
  authenticate,
  requireRole('instructor'),
  quizController.draftQuizAI,
);

// List and view quizzes (students: assigned + unassigned quizzes; instructors: all)
router.get('/', authenticate, quizController.listQuizzes);

router.get('/:id', authenticate, quizController.getQuiz);

router.post(
  '/:id/assign',
  authenticate,
  requireRole('instructor'),
  quizController.assignQuiz,
);

// Instructors create quizzes
router.post(
  '/',
  authenticate,
  requireRole('instructor'),
  quizController.createQuiz,
);

// Students submit quiz attempts
router.post(
  '/:id/attempts',
  authenticate,
  requireRole('student'),
  quizController.submitAttempt,
);

module.exports = router;

