import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { api } from '../../api/api';

export default function InstructorQuizList() {
  const { token } = useContext(AuthContext);
  const [quizzes, setQuizzes] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [selection, setSelection] = useState(() => new Set());
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    Promise.all([api.quizzes.listMine(token), api.students.list(token)])
      .then(([qz, st]) => {
        setQuizzes(qz);
        setStudents(st);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [token]);

  function openAssign(quiz) {
    setEditingId(quiz.id);
    const ids = quiz.assigned_student_ids || [];
    setSelection(new Set(ids.map(Number)));
  }

  function toggleStudent(studentId) {
    setSelection((prev) => {
      const n = new Set(prev);
      if (n.has(studentId)) n.delete(studentId);
      else n.add(studentId);
      return n;
    });
  }

  async function saveAssign() {
    if (editingId == null) return;
    setSaving(true);
    try {
      await api.quizzes.assign(token, editingId, [...selection]);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message || 'Failed to save assignments');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-slate-600">Loading your quizzes…</p>;

  return (
    <section className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-1">Your quizzes</h2>
      <p className="text-sm text-slate-600 mb-4">
        Create more than one quiz from the form above. Assign each quiz to specific students, or leave a quiz
        unassigned so every student can see it.
      </p>
      {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded mb-3">{error}</p>}

      {quizzes.length === 0 ? (
        <p className="text-slate-600">No quizzes yet. Create one above.</p>
      ) : (
        <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
          {quizzes.map((q) => {
            const assignees = q.assigned_student_ids || [];
            const label =
              assignees.length === 0
                ? 'All students'
                : `${assignees.length} student${assignees.length === 1 ? '' : 's'}`;
            return (
              <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <h3 className="font-medium text-slate-800">{q.title}</h3>
                  <p className="text-xs text-slate-500">Visible to: {label}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openAssign(q)}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Assign students
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {editingId != null && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[85vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200">
              <h3 className="font-semibold text-slate-800">Who can take this quiz?</h3>
              <p className="text-sm text-slate-600 mt-1">
                Select none to allow <strong>all</strong> students. Select one or more to restrict access.
              </p>
            </div>
            <div className="p-4 overflow-y-auto space-y-2">
              {students.length === 0 ? (
                <p className="text-sm text-slate-600">No student accounts yet.</p>
              ) : (
                students.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selection.has(s.id)}
                      onChange={() => toggleStudent(s.id)}
                    />
                    <span>{s.name || s.email}</span>
                  </label>
                ))
              )}
            </div>
            <div className="p-4 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-3 py-2 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={saveAssign}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
