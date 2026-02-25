const quizModel = require('../models/quizModel');
const studentQuizModel = require('../models/studentQuizModel');

async function listQuizzes(req, res, next) {
  try {
    const quizzes = await quizModel.listQuizzes();
    res.json(quizzes);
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
    res.json(quiz);
  } catch (err) {
    next(err);
  }
}

async function createQuiz(req, res, next) {
  try {
    const { title, description, questions } = req.body;

    if (!title || !questions) {
      return res.status(400).json({ error: 'Title and questions are required' });
    }

    const quiz = await quizModel.createQuiz({
      title,
      description,
      instructorId: req.user.id,
      questions,
    });

    res.status(201).json(quiz);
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
  getQuiz,
  createQuiz,
  submitAttempt,
};

