import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { api } from '../../api/api';

const defaultQuestion = () => ({ text: '', options: ['', ''], correctAnswer: 0 });

export default function CreateQuiz() {
  const { token } = useContext(AuthContext);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([defaultQuestion()]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  function addQuestion() {
    setQuestions((q) => [...q, defaultQuestion()]);
  }

  function removeQuestion(i) {
    setQuestions((q) => q.filter((_, idx) => idx !== i));
  }

  function updateQuestion(i, field, value) {
    setQuestions((q) => {
      const next = [...q];
      next[i] = { ...next[i], [field]: value };
      return next;
    });
  }

  function updateOption(questionIndex, optionIndex, value) {
    setQuestions((q) => {
      const next = [...q];
      const opts = [...(next[questionIndex].options || [])];
      opts[optionIndex] = value;
      next[questionIndex] = { ...next[questionIndex], options: opts };
      return next;
    });
  }

  function addOption(questionIndex) {
    setQuestions((q) => {
      const next = [...q];
      const opts = [...(next[questionIndex].options || []), ''];
      next[questionIndex] = { ...next[questionIndex], options: opts };
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    const payload = questions.map((q, i) => ({
      id: i,
      text: q.text,
      options: q.options.filter(Boolean),
      correctAnswer: Number(q.correctAnswer) || 0,
    }));
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (payload.some((p) => !p.text || p.options.length < 2)) {
      setError('Each question needs text and at least 2 options');
      return;
    }
    setLoading(true);
    try {
      await api.quizzes.create(token, {
        title: title.trim(),
        description: description.trim() || undefined,
        questions: payload,
      });
      setSuccess(true);
      setTitle('');
      setDescription('');
      setQuestions([defaultQuestion()]);
    } catch (err) {
      setError(err.message || 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">Create a quiz</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}
        {success && <p className="text-sm text-green-600 bg-green-50 p-2 rounded">Quiz created.</p>}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description (optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-slate-700">Questions</label>
            <button
              type="button"
              onClick={addQuestion}
              className="text-sm text-indigo-600 font-medium"
            >
              + Add question
            </button>
          </div>
          <div className="space-y-6">
            {questions.map((q, qi) => (
              <div key={qi} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-sm font-medium text-slate-600">Q{qi + 1}</span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qi)}
                      className="text-red-600 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Question text"
                  value={q.text}
                  onChange={(e) => updateQuestion(qi, 'text', e.target.value)}
                  className="w-full mt-2 border border-slate-300 rounded-lg px-3 py-2"
                />
                <div className="mt-3">
                  <span className="text-sm text-slate-600">Options (select correct index)</span>
                  {(q.options || []).map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2 mt-1">
                      <input
                        type="radio"
                        name={`correct-${qi}`}
                        checked={q.correctAnswer === oi}
                        onChange={() => updateQuestion(qi, 'correctAnswer', oi)}
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                        placeholder={`Option ${oi + 1}`}
                        className="flex-1 border border-slate-300 rounded px-2 py-1 text-sm"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addOption(qi)}
                    className="mt-2 text-sm text-indigo-600"
                  >
                    + Option
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Creating…' : 'Create quiz'}
        </button>
      </form>
    </section>
  );
}
