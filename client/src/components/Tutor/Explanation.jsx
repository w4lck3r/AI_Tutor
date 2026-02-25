export default function Explanation({ explanation, figureUrl, examples }) {
  return (
    <div className="mt-6 pt-6 border-t border-slate-200">
      <h3 className="text-lg font-medium text-slate-800 mb-2">Explanation</h3>
      <div className="prose prose-slate max-w-none text-slate-700 whitespace-pre-wrap">
        {explanation}
      </div>
      {figureUrl && (
        <div className="mt-4">
          <img src={figureUrl} alt="Explanation figure" className="max-w-full rounded-lg border border-slate-200" />
        </div>
      )}
      {examples && examples.length > 0 && (
        <div className="mt-4">
          <h4 className="font-medium text-slate-800 mb-2">Example exercises</h4>
          <ul className="list-disc list-inside space-y-1 text-slate-700">
            {examples.map((ex, i) => (
              <li key={i}>{typeof ex === 'string' ? ex : ex.text || ex.title}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
