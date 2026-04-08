const quizModel = require('../models/quizModel');
const studentQuizModel = require('../models/studentQuizModel');
const { generateQuiz } = require('./openaiService');

function instructorQuestionsFromAi(aiResult) {
  const list = (aiResult && aiResult.questions) || [];
  return list.map((q, i) => {
    const opts = Array.isArray(q.options) ? q.options.map(String) : [];
    const ans = typeof q.answer === 'string' ? q.answer : '';
    let correctAnswer = opts.findIndex((o) => o === ans);
    if (correctAnswer < 0) correctAnswer = 0;
    return {
      id: i,
      text: q.question || `Question ${i + 1}`,
      options: opts.length >= 2 ? opts : ['', '', ''],
      correctAnswer,
    };
  });
}

async function generateDraftQuizForInstructor({ concept, level, numQuestions }) {
  const ai = await generateQuiz(concept, level || 'beginner', numQuestions);
  return { questions: instructorQuestionsFromAi(ai) };
}

async function createQuizForInstructor({ title, description, questions, instructorId }) {
  if (!title || !questions) {
    throw new Error('Title and questions are required');
  }

  return await quizModel.createQuiz({
    title,
    description,
    instructorId,
    questions,
  });
}

function calculateScore(quiz, answers) {
  let score = 0;
  const list = Array.isArray(quiz.questions) ? quiz.questions : [];
  list.forEach((q, index) => {
    const key = q.id ?? index;
    const user = answers[key];
    const correctOpt = q.options?.[q.correctAnswer];
    const expected = correctOpt !== undefined ? correctOpt : q.answer;
    if (user !== undefined && String(user) === String(expected)) score += 1;
  });
  return score;
}

async function submitAndGradeQuiz({ studentId, quizId, answers }) {
  const quiz = await quizModel.findQuizById(quizId);

  if (!quiz) {
    throw new Error('Quiz not found');
  }

  const score = calculateScore(quiz, answers);

  const attempt = await studentQuizModel.createStudentQuiz({
    studentId,
    quizId,
    answers,
    score,
  });

  return {
    attempt,
    score,
    total: Array.isArray(quiz.questions) ? quiz.questions.length : 0,
  };
}

module.exports = {
  generateDraftQuizForInstructor,
  createQuizForInstructor,
  submitAndGradeQuiz,
};
