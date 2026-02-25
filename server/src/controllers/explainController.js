const openaiService = require('../services/openaiService');

async function explain(req, res, next) {
  try {
    const { question, context, level } = req.body;

    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const explanation = await openaiService.getExplanation({
      question,
      context,
      level,
    });

    res.json({ explanation });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  explain,
};

