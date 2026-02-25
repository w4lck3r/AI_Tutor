const express = require('express');
const quizController = require('../controllers/quizController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// List and view quizzes (any authenticated user)
router.get('/', authenticate, quizController.listQuizzes);
router.get('/:id', authenticate, quizController.getQuiz);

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

