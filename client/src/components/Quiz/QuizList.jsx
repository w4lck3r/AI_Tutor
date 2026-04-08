import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { api } from '../../api/api';

export default function QuizList({ onQuizzesLoaded }) {
  const { token } = useContext(AuthContext);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.quizzes
      .list(token)
      .then((list) => {
        setQuizzes(list);
        onQuizzesLoaded?.(list);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, onQuizzesLoaded]);

  if (loading) return <p className="text-slate-600">Loading quizzes…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <section id="instructor-quizzes" className="bg-white rounded-xl shadow p-6 scroll-mt-24">
      <h2 className="text-xl font-semibold text-slate-800 mb-1">Quizzes from your instructor</h2>
      <p className="text-sm text-slate-600 mb-4">
        These are course quizzes from your instructor (separate from the AI practice block above). If your
        instructor assigned only certain quizzes to you, you will only see those here; otherwise you see all
        shared quizzes.
      </p>
      {quizzes.length === 0 ? (
        <p className="text-slate-600">
          No quizzes available yet. Ask your instructor if you should have an assigned quiz.
        </p>
      ) : (
        <ul className="space-y-3">
          {quizzes.map((q) => (
            <li key={q.id} className="flex items-center justify-between border border-slate-200 rounded-lg p-4 hover:bg-slate-50">
              <div>
                <h3 className="font-medium text-slate-800">{q.title}</h3>
                {q.description && <p className="text-sm text-slate-600 mt-1">{q.description}</p>}
              </div>
              <Link
                to={`/student/quiz/${q.id}`}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
              >
                Start quiz
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
