import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { api } from '../../api/api';

export default function QuizDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.quizzes.get(token, id)
      .then(setQuiz)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, id]);

  if (loading) return <p className="text-slate-600">Loading quiz…</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!quiz) return null;

  const questions = Array.isArray(quiz.questions) ? quiz.questions : (quiz.questions?.questions || []);

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <Link to="/student" className="text-indigo-600 text-sm font-medium mb-4 inline-block">← Back to dashboard</Link>
      <h1 className="text-2xl font-bold text-slate-800">{quiz.title}</h1>
      {quiz.description && <p className="text-slate-600 mt-2">{quiz.description}</p>}
      <p className="mt-4 text-slate-600">{questions.length} question(s)</p>
      <button
        onClick={() => navigate(`/student/quiz/${id}/attempt`)}
        className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700"
      >
        Start attempt
      </button>
    </div>
  );
}
