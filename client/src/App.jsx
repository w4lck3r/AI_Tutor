import { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import StudentDashboard from './pages/StudentDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import QuizDetail from './components/Quiz/QuizDetail';
import QuizAttempt from './components/Quiz/QuizAttempt';

function ProtectedStudent({ children }) {
  const { token, loading, isStudent } = useContext(AuthContext);
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;
  if (!token) return <Navigate to="/login" replace />;
  if (!isStudent) return <Navigate to="/instructor" replace />;
  return children;
}

function ProtectedInstructor({ children }) {
  const { token, loading, isInstructor } = useContext(AuthContext);
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;
  if (!token) return <Navigate to="/login" replace />;
  if (!isInstructor) return <Navigate to="/student" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/student"
          element={
            <ProtectedStudent>
              <StudentDashboard />
            </ProtectedStudent>
          }
        />
        <Route
          path="/student/quiz/:id"
          element={
            <ProtectedStudent>
              <div className="min-h-screen bg-slate-100 p-4">
                <div className="max-w-2xl mx-auto">
                  <QuizDetail />
                </div>
              </div>
            </ProtectedStudent>
          }
        />
        <Route
          path="/student/quiz/:id/attempt"
          element={
            <ProtectedStudent>
              <div className="min-h-screen bg-slate-100 p-4">
                <div className="max-w-2xl mx-auto">
                  <QuizAttempt />
                </div>
              </div>
            </ProtectedStudent>
          }
        />
        <Route
          path="/instructor"
          element={
            <ProtectedInstructor>
              <InstructorDashboard />
            </ProtectedInstructor>
          }
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
