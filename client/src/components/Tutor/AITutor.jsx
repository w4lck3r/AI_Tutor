import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { api } from '../../api/api';
import Explanation from './Explanation';

export default function AITutor() {
  const { token } = useContext(AuthContext);
  const [question, setQuestion] = useState('');
  const [context, setContext] = useState('');
  const [level, setLevel] = useState('beginner');
  const [explanation, setExplanation] = useState(null);
  const [figureUrl, setFigureUrl] = useState(null);
  const [videoEmbedUrl, setVideoEmbedUrl] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [keyword, setKeyword] = useState(null);
  const [concept, setConcept] = useState(null);
  const [domain, setDomain] = useState(null);
  const [workedExample, setWorkedExample] = useState(null);
  const [aiQuiz, setAiQuiz] = useState(null);
  const [examples, setExamples] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAsk(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setError('');
    setExplanation(null);
    setFigureUrl(null);
    setVideoEmbedUrl(null);
    setVideoUrl(null);
    setKeyword(null);
    setConcept(null);
    setDomain(null);
    setWorkedExample(null);
    setAiQuiz(null);
    setExamples(null);
    setLoading(true);
    try {
      const res = await api.explain(token, { question: question.trim(), context: context.trim() || undefined, level });
      setExplanation(res.explanation);
      if (res.figure) setFigureUrl(res.figure);
      if (res.videoEmbedUrl) setVideoEmbedUrl(res.videoEmbedUrl);
      if (res.videoUrl) setVideoUrl(res.videoUrl);
      if (res.keyword) setKeyword(res.keyword);
      if (res.concept) setConcept(res.concept);
      if (res.domain) setDomain(res.domain);
      if (res.example) setWorkedExample(res.example);
      if (res.quiz) setAiQuiz(res.quiz);
      if (res.examples) setExamples(res.examples);
    } catch (err) {
      setError(err.message || 'Failed to get explanation');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">Ask the AI Tutor</h2>
      <form onSubmit={handleAsk} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Question or concept</label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. What is a binary search tree?"
            rows={3}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Context (optional)</label>
          <input
            type="text"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g. Data structures class"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Level</label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Getting explanation…' : 'Get explanation'}
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {explanation && (
        <Explanation
          explanation={explanation}
          figureUrl={figureUrl}
          videoEmbedUrl={videoEmbedUrl}
          videoUrl={videoUrl}
          keyword={keyword}
          concept={concept}
          domain={domain}
          workedExample={workedExample}
          aiQuiz={aiQuiz}
          examples={examples}
        />
      )}
    </section>
  );
}
