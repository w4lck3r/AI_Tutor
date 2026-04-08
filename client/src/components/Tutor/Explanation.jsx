import AIExampleBlock from './AIExampleBlock';
import AIQuizBlock from './AIQuizBlock';

const YOUTUBE_EMBED_PREFIX = 'https://www.youtube.com/embed/';

function isYouTubeEmbedUrl(url) {
  return typeof url === 'string' && url.startsWith(YOUTUBE_EMBED_PREFIX);
}

export default function Explanation({
  explanation,
  figureUrl,
  videoEmbedUrl,
  videoUrl,
  keyword,
  concept,
  domain,
  workedExample,
  aiQuiz,
  examples,
}) {
  const showVideoSection = isYouTubeEmbedUrl(videoEmbedUrl) || videoUrl;

  return (
    <div className="mt-6 pt-6 border-t border-slate-200">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <h3 className="text-lg font-medium text-slate-800">Explanation</h3>
        {(concept || domain) && (
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {[concept, domain].filter(Boolean).join(' · ')}
          </span>
        )}
      </div>
      <p className="text-xs text-slate-500 mb-2">AI-generated learning package</p>
      <div className="prose prose-slate max-w-none text-slate-700 whitespace-pre-wrap">
        {explanation?.replace(/\*\*(.*?)\*\*/g, '$1')}
      </div>
      {figureUrl && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-slate-700 mb-2">Illustration</h4>
          <img
            src={figureUrl}
            alt={keyword ? `Illustration for ${keyword}` : 'Topic illustration'}
            className="max-w-full max-h-80 object-contain rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>
      )}
      {showVideoSection && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-slate-700 mb-2">Video</h4>
          {keyword && (
            <p className="text-sm text-slate-600 mb-2">
              Related topic: <span className="font-medium text-slate-800">{keyword}</span>
            </p>
          )}
          {isYouTubeEmbedUrl(videoEmbedUrl) ? (
            <div className="relative w-full overflow-hidden rounded-lg border border-slate-200 bg-black aspect-video">
              <iframe
                className="absolute inset-0 h-full w-full"
                src={videoEmbedUrl}
                title={keyword ? `Video: ${keyword}` : 'Related video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : (
            videoUrl && (
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-indigo-600 shadow-sm hover:bg-slate-50 hover:border-indigo-200"
              >
                Open related videos on YouTube
                <span aria-hidden>↗</span>
              </a>
            )
          )}
        </div>
      )}
      <AIExampleBlock example={workedExample} />
      <AIQuizBlock quiz={aiQuiz} />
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
