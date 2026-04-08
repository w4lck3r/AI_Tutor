import { useState, useMemo } from 'react';

function pickOptions(q) {
  if (Array.isArray(q?.options) && q.options.length) return q.options.map(String);
  if (Array.isArray(q?.choices) && q.choices.length) return q.choices.map(String);
  if (Array.isArray(q?.alternatives) && q.alternatives.length) return q.alternatives.map(String);
  return [];
}

function pickStem(q, i) {
  if (typeof q?.question === 'string' && q.question.trim()) return q.question.trim();
  if (typeof q?.text === 'string' && q.text.trim()) return q.text.trim();
  if (typeof q?.stem === 'string' && q.stem.trim()) return q.stem.trim();
  return `Question ${i + 1}`;
}

function normalizeQuiz(quiz) {
  if (!quiz?.questions || !Array.isArray(quiz.questions)) return [];
  return quiz.questions
    .slice(0, 10)
    .map((q, i) => {
      const options = pickOptions(q).map((s) => s.trim()).filter(Boolean).slice(0, 6);
      const answer =
        typeof q?.answer === 'string'
          ? q.answer.trim()
          : typeof q?.correct === 'string'
            ? q.correct.trim()
            : '';
      return {
        id: i,
        question: pickStem(q, i),
        options,
        answer,
      };
    })
    .filter((q) => q.options.length >= 2);
}

export default function AIQuizBlock({ quiz }) {
  const questions = useMemo(() => normalizeQuiz(quiz), [quiz]);
  const [choices, setChoices] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) return null;

  function setChoice(qid, option) {
    if (submitted) return;
    setChoices((prev) => ({ ...prev, [qid]: option }));
  }

  function score() {
    let correct = 0;
    questions.forEach((q) => {
      if (choices[q.id] != null && choices[q.id] === q.answer) correct += 1;
    });
    return { correct, total: questions.length };
  }

  const { correct, total } = submitted ? score() : { correct: 0, total: questions.length };

  return (
    <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50/60 p-4">
      <h4 className="text-sm font-semibold uppercase tracking-wide text-sky-900 mb-1">
        Practice quiz
      </h4>
      <p className="text-xs text-sky-800 mb-4">
        AI-generated — separate from your instructor&apos;s graded quizzes below. Practice here does not
        affect your course record.
      </p>
      <ul className="space-y-5">
        {questions.map((q) => (
          <li key={q.id} className="border border-slate-200 rounded-lg bg-white p-3 shadow-sm">
            <p className="font-medium text-slate-800 mb-2">
              {q.id + 1}. {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, optIdx) => {
                const selected = choices[q.id] === opt;
                const showResult = submitted;
                const isCorrect = opt === q.answer;
                let ring = 'border-slate-200';
                if (showResult && selected && isCorrect) ring = 'border-green-500 bg-green-50';
                else if (showResult && selected && !isCorrect) ring = 'border-red-400 bg-red-50';
                else if (showResult && isCorrect) ring = 'border-green-300 bg-green-50/50';

                return (
                  <label
                    key={`${q.id}-${optIdx}`}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer ${ring} ${
                      !submitted ? 'hover:border-sky-300' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name={`ai-q-${q.id}`}
                      checked={selected}
                      onChange={() => setChoice(q.id, opt)}
                      disabled={submitted}
                      className="text-sky-600"
                    />
                    <span className="text-slate-700">{opt}</span>
                  </label>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!submitted ? (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="bg-sky-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-sky-700"
          >
            Check answers
          </button>
        ) : (
          <>
            <p className="text-sm font-medium text-slate-800">
              Score: {correct} / {total} correct
            </p>
            <button
              type="button"
              onClick={() => {
                setChoices({});
                setSubmitted(false);
              }}
              className="text-sm font-medium text-sky-700 underline hover:text-sky-900"
            >
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
