const express = require('express');
const usersRoutes = require('./users.routes');
const authRoutes = require('./auth');
const explainRoutes = require('./explain');
const quizRoutes = require('./quiz');
const studentRoutes = require('./student');

const router = express.Router();

router.use('/users', usersRoutes);
router.use('/auth', authRoutes);
router.use('/explain', explainRoutes);
router.use('/quizzes', quizRoutes);
router.use('/students', studentRoutes);

module.exports = router;

