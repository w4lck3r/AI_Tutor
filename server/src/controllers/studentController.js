const userModel = require('../models/userModel');
const studentQuizModel = require('../models/studentQuizModel');

async function listStudents(req, res, next) {
  try {
    const students = await userModel.listStudents();
    res.json(students);
  } catch (err) {
    next(err);
  }
}

async function getStudentResults(req, res, next) {
  try {
    const { id } = req.params;
    const attempts = await studentQuizModel.listStudentQuizzesByStudent(id);
    res.json(attempts);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listStudents,
  getStudentResults,
};

