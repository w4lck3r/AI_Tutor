import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import AITutor from '../components/Tutor/AITutor';
import QuizList from '../components/Quiz/QuizList';

export default function StudentDashboard() {
  const { user, setToken } = useContext(AuthContext);
  const navigate = useNavigate();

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
        <AITutor />
        <QuizList />
      </main>
    </div>
  );
}
