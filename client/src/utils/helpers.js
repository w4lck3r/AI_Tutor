export function formatDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function computeScore(questions, answers) {
  if (!questions?.length || !answers) return null;
  let correct = 0;
  const list = Array.isArray(questions) ? questions : (questions.questions || questions);
  list.forEach((q, i) => {
    const key = q.id ?? i;
    const userAnswer = answers[key];
    if (userAnswer === undefined) return;
    const correctOption = q.options?.[q.correctAnswer];
    const correctValue = correctOption !== undefined ? correctOption : q.correctAnswer;
    if (String(userAnswer) === String(correctValue)) correct += 1;
  });
  return list.length ? Math.round((correct / list.length) * 100) : 0;
}

export function getInitials(name) {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
