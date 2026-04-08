function stripMarkdown(s) {
  if (typeof s !== 'string') return s;
  return s.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
}

export default function AIExampleBlock({ example }) {
  if (!example || typeof example !== 'object') return null;

  const problem = example.problem?.trim?.() || '';
  const steps = Array.isArray(example.steps) ? example.steps.filter(Boolean) : [];
  const result = example.result?.trim?.() || '';

  if (!problem && steps.length === 0 && !result) return null;

  return (
    <div className="mt-6 rounded-xl border border-violet-200 bg-violet-50/60 p-4">
      <h4 className="text-sm font-semibold uppercase tracking-wide text-violet-800 mb-1">
        Worked example
      </h4>
      <p className="text-xs text-violet-700 mb-3">AI-generated — for practice only, not graded.</p>
      {problem && (
        <div className="mb-3">
          <p className="text-xs font-medium text-slate-600 mb-1">Problem</p>
          <p className="text-slate-800 whitespace-pre-wrap">{stripMarkdown(problem)}</p>
        </div>
      )}
      {steps.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-slate-600 mb-1">Step-by-step</p>
          <ol className="list-decimal list-inside space-y-1 text-slate-800">
            {steps.map((step, i) => (
              <li key={i} className="whitespace-pre-wrap">
                {stripMarkdown(String(step))}
              </li>
            ))}
          </ol>
        </div>
      )}
      {result && (
        <div>
          <p className="text-xs font-medium text-slate-600 mb-1">Result</p>
          <p className="text-slate-800 font-medium whitespace-pre-wrap">{stripMarkdown(result)}</p>
        </div>
      )}
    </div>
  );
}
