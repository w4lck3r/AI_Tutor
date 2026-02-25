import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { api } from '../../api/api';
import { computeScore } from '../../utils/helpers';

export default function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [quiz, setQuiz] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.quizzes.get(token, id)
      .then(setQuiz)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, id]);

  const questions = quiz ? (Array.isArray(quiz.questions) ? quiz.questions : (quiz.questions?.questions || [])) : [];
  const current = questions[currentIndex];
  const isLast = currentIndex >= questions.length - 1;
  const canSubmit = questions.length > 0 && Object.keys(answers).length >= questions.length;

  function handleAnswer(key, value) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function handleNext() {
    if (isLast) return;
    setCurrentIndex((i) => i + 1);
  }

  function handlePrev() {
    if (currentIndex === 0) return;
    setCurrentIndex((i) => i - 1);
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setSubmitLoading(true);
    const computed = computeScore(questions, answers);
    try {
      await api.quizzes.submitAttempt(token, id, {
        answers,
        score: computed,
      });
      setScore(computed);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to submit');
    } finally {
      setSubmitLoading(false);
    }
  }

  if (loading) return <p className="text-slate-600">Loading quiz…</p>;
  if (error && !quiz) return <p className="text-red-600">{error}</p>;
  if (!quiz || questions.length === 0) return <p className="text-slate-600">No questions in this quiz.</p>;

  if (submitted) {
    return (
      <div className="bg-white rounded-xl shadow p-8 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Quiz complete</h2>
        <p className="mt-4 text-3xl font-semibold text-indigo-600">Score: {score}%</p>
        <button
          onClick={() => navigate('/student')}
          className="mt-6 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  const questionId = current?.id ?? currentIndex;
  const options = current?.options || [];

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <Link to={`/student/quiz/${id}`} className="text-indigo-600 text-sm font-medium mb-4 inline-block">← Back to quiz</Link>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-slate-800">{quiz.title}</h2>
        <span className="text-slate-500">Question {currentIndex + 1} of {questions.length}</span>
      </div>
      <p className="text-slate-800 font-medium mb-4">{current?.text || current?.question}</p>
      <div className="space-y-2">
        {options.map((opt, i) => {
          const value = typeof opt === 'string' ? opt : (opt.value ?? opt.text ?? i);
          const label = typeof opt === 'string' ? opt : (opt.label ?? opt.text ?? value);
          return (
            <label key={i} className="flex items-center gap-2 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
              <input
                type="radio"
                name={`q-${questionId}`}
                checked={answers[questionId] === value || answers[questionId] === String(value)}
                onChange={() => handleAnswer(questionId, value)}
                className="text-indigo-600"
              />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
      <div className="mt-6 flex justify-between">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="px-4 py-2 border border-slate-300 rounded-lg font-medium disabled:opacity-50"
        >
          Previous
        </button>
        {isLast ? (
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || submitLoading}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitLoading ? 'Submitting…' : 'Submit quiz'}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
