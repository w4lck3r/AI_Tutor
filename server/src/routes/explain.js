const express = require('express');
const explainController = require('../controllers/explainController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// Students request AI explanations
router.post(
  '/',
  authenticate,
  requireRole('student'),
  explainController.explain,
);

module.exports = router;

