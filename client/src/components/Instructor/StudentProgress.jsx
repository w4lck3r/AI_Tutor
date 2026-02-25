import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { api } from '../../api/api';
import { formatDate } from '../../utils/helpers';

export default function StudentProgress() {
  const { token } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attemptsLoading, setAttemptsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.students.list(token)
      .then(setStudents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    if (!selectedId) {
      setAttempts([]);
      return;
    }
    setAttemptsLoading(true);
    api.students.getQuizzes(token, selectedId)
      .then(setAttempts)
      .catch(() => setAttempts([]))
      .finally(() => setAttemptsLoading(false));
  }, [token, selectedId]);

  const selectedStudent = students.find((s) => s.id === selectedId);

  if (loading) return <p className="text-slate-600">Loading students…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <section className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">Student progress</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-medium text-slate-700 mb-2">Students</h3>
          {students.length === 0 ? (
            <p className="text-slate-600">No students yet.</p>
          ) : (
            <ul className="space-y-1 border border-slate-200 rounded-lg divide-y divide-slate-200">
              {students.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 ${selectedId === s.id ? 'bg-indigo-50 text-indigo-800' : 'text-slate-800'}`}
                  >
                    {s.name || s.email} <span className="text-slate-500 text-sm">({s.email})</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="font-medium text-slate-700 mb-2">
            {selectedStudent ? `${selectedStudent.name || selectedStudent.email} – attempts` : 'Select a student'}
          </h3>
          {!selectedId ? (
            <p className="text-slate-500 text-sm">Click a student to see their quiz attempts and scores.</p>
          ) : attemptsLoading ? (
            <p className="text-slate-600">Loading…</p>
          ) : attempts.length === 0 ? (
            <p className="text-slate-600">No quiz attempts yet.</p>
          ) : (
            <ul className="space-y-2">
              {attempts.map((a) => (
                <li key={a.id} className="flex justify-between items-center border border-slate-200 rounded-lg p-3">
                  <span className="text-slate-800">{a.quiz_title || `Quiz #${a.quiz_id}`}</span>
                  <span className="font-medium text-indigo-600">{a.score != null ? `${a.score}%` : '—'}</span>
                  <span className="text-slate-500 text-sm">{formatDate(a.completed_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
