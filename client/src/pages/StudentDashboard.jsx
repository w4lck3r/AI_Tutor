import { useContext, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import AITutor from '../components/Tutor/AITutor';
import QuizList from '../components/Quiz/QuizList';

export default function StudentDashboard() {
  const { user, setToken } = useContext(AuthContext);
  const navigate = useNavigate();
  const [instructorQuizCount, setInstructorQuizCount] = useState(null);

  const onQuizzesLoaded = useCallback((list) => {
    setInstructorQuizCount(Array.isArray(list) ? list.length : 0);
  }, []);

  function handleLogout() {
    setToken(null);
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold text-slate-800">AI Tutor – Student</h1>
          <div className="flex items-center gap-4">
            <span className="text-slate-600 text-sm">{user?.name || user?.email}</span>
            <button
              onClick={handleLogout}
              className="text-slate-600 hover:text-slate-800 text-sm font-medium"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {instructorQuizCount > 0 && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950 text-sm shadow-sm"
          >
            <span className="font-medium">Your instructor has added quizzes for you.</span>{' '}
            <a href="#instructor-quizzes" className="text-amber-900 underline font-medium hover:no-underline">
              Jump to instructor quizzes ({instructorQuizCount})
            </a>
          </div>
        )}
        <AITutor />
        <QuizList onQuizzesLoaded={onQuizzesLoaded} />
      </main>
    </div>
  );
}
