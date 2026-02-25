const express = require('express');
const studentController = require('../controllers/studentController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// Instructors view students and their results
router.get(
  '/',
  authenticate,
  requireRole('instructor'),
  studentController.listStudents,
);

router.get(
  '/:id/quizzes',
  authenticate,
  requireRole('instructor'),
  studentController.getStudentResults,
);

module.exports = router;

