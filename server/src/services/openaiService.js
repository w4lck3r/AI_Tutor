const fetch = global.fetch || require('node-fetch');

const AI_PROVIDER = process.env.AI_PROVIDER || 'mock';

const config = {
  ollama: {
    url: 'http://localhost:11434/v1/chat/completions',
    key: 'ollama',
    model: process.env.OLLAMA_MODEL || 'llama3.2',
  },
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    key: process.env.OPENAI_API_KEY,
    model: 'gpt-4o-mini',
  },
};

// ─────────────────────────────────────────────────────────────
// JSON helper (LLM output)
// ─────────────────────────────────────────────────────────────
/** Extract first complete JSON object or array (handles nested braces; fixes truncated LLM output). */
function extractFirstBalancedJson(str) {
  const s = String(str);
  const start = s.search(/[\[{]/);
  if (start === -1) return null;
  const stack = [];
  let inString = false;
  let escape = false;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (inString) {
      if (c === '\\') escape = true;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') {
      inString = true;
      continue;
    }
    if (c === '{' || c === '[') {
      stack.push(c === '{' ? '}' : ']');
    } else if (c === '}' || c === ']') {
      if (!stack.length || stack[stack.length - 1] !== c) return null;
      stack.pop();
      if (stack.length === 0) return s.slice(start, i + 1);
    }
  }
  return null;
}

function stripTrailingCommas(jsonStr) {
  return String(jsonStr).replace(/,(\s*[\]}])/g, '$1');
}

function tryParseJsonLenient(s) {
  try {
    return JSON.parse(s);
  } catch {
    try {
      return JSON.parse(stripTrailingCommas(s));
    } catch {
      return null;
    }
  }
}

function safeJSONParse(text, fallback) {
  if (text == null || text === '') return fallback;
  let s = String(text).trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  let parsed = tryParseJsonLenient(s);
  if (parsed != null) return parsed;
  const balanced = extractFirstBalancedJson(s);
  if (balanced) {
    parsed = tryParseJsonLenient(balanced);
    if (parsed != null) return parsed;
  }
  return fallback;
}

// ─────────────────────────────────────────────────────────────
// 🧠 1. LLM CALLER
// ─────────────────────────────────────────────────────────────
async function callLLM({ question, context, level, system }) {
  if (AI_PROVIDER === 'mock') return `Mock response for: ${question}`;

  const { url, key, model } = config[AI_PROVIDER];
  if (!key) throw new Error(`API key not set for provider: ${AI_PROVIDER}`);

  const systemPrompt =
    system ||
    `You are an AI tutor. Adapt your explanation strictly to the student's level:
- beginner: simple words, step-by-step, analogies
- intermediate: proper terminology
- advanced: technical explanation and theory
Do not use markdown. Use clear paragraphs.`;

  const userContent = [
    level ? `Level: ${level}` : null,
    context ? `Context: ${context}` : null,
    `Question: ${question}`,
  ]
    .filter(Boolean)
    .join('\n');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`${AI_PROVIDER} API error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

// ─────────────────────────────────────────────────────────────
// 🧹 2. INPUT NORMALIZATION
// ─────────────────────────────────────────────────────────────
function normalizeInput(question) {
  return question
    .toLowerCase()
    .replace(/[^\w\s^=()+\-*/]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ─────────────────────────────────────────────────────────────
// 🧠 3. CONCEPT EXTRACTION (LLM)
// ─────────────────────────────────────────────────────────────
async function extractConceptData(question) {
  const response = await callLLM({
    question: `
Analyze the user question and extract structured data.

Return ONLY valid JSON:
{
  "concept": "main concept name (max 3 words)",
  "domain": "field (math, physics, computer science, medicine, etc.)",
  "level_hint": "beginner | intermediate | advanced"
}

Examples:
"why (a+b)^2 = a^2+2ab+b^2" →
{"concept":"binomial expansion","domain":"mathematics","level_hint":"beginner"}

"what is a binary tree" →
{"concept":"binary tree","domain":"computer science","level_hint":"beginner"}

"explain quicksort complexity deeply" →
{"concept":"quicksort","domain":"computer science","level_hint":"advanced"}

Question: ${question}
`,
    system: 'You extract structured academic concepts. Return only valid JSON.',
  });

  const fallback = {
    concept: question,
    domain: 'general',
    level_hint: 'beginner',
  };
  const parsed = safeJSONParse(response, fallback);
  return {
    concept: typeof parsed.concept === 'string' ? parsed.concept : fallback.concept,
    domain: typeof parsed.domain === 'string' ? parsed.domain : fallback.domain,
    level_hint: ['beginner', 'intermediate', 'advanced'].includes(parsed.level_hint)
      ? parsed.level_hint
      : fallback.level_hint,
  };
}

// ─────────────────────────────────────────────────────────────
// 🛡 4. VALIDATION
// ─────────────────────────────────────────────────────────────
function validateConceptData(data, originalQuestion) {
  if (!data?.concept || data.concept.length > 50) {
    return {
      concept: originalQuestion,
      domain: 'general',
      level_hint: 'beginner',
    };
  }
  return data;
}

// ─────────────────────────────────────────────────────────────
// 🎯 5. LEVEL RESOLUTION
// ─────────────────────────────────────────────────────────────
function resolveLevel(userLevel, aiLevel) {
  return userLevel || aiLevel || 'beginner';
}

// ─────────────────────────────────────────────────────────────
// 🔍 6. SEARCH QUERY BUILDER
// ─────────────────────────────────────────────────────────────
function buildSearchQueries({ concept, domain }, level) {
  const levelMap = {
    beginner: 'for beginners',
    intermediate: 'explained',
    advanced: 'in depth explanation',
  };

  const suffix = levelMap[level] || 'explained';

  return {
    youtube: `${concept} ${suffix}`,
    image: `${concept} ${domain} diagram`,
    wiki: concept,
  };
}

// ─────────────────────────────────────────────────────────────
// 🖼 7. WIKIPEDIA IMAGE
// ─────────────────────────────────────────────────────────────
async function getWikipediaImage(keyword) {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(keyword)}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    return data.thumbnail?.source || null;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// 🎥 8. YOUTUBE VIDEO
// ─────────────────────────────────────────────────────────────
async function getYouTubeVideo(keyword) {
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) return null;

    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(keyword)}&type=video&maxResults=5&key=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();

    const best =
      data.items.find((v) => v.snippet.title.toLowerCase().includes(keyword.split(' ')[0])) ||
      data.items[0];

    const videoId = best?.id?.videoId;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// 📘 GENERATE EXAMPLE (JSON)
// ─────────────────────────────────────────────────────────────
const EXAMPLE_FALLBACK = { problem: '', steps: [], result: '' };

async function generateExample(concept, level) {
  const lvl = level || 'beginner';
  if (AI_PROVIDER === 'mock') {
    return {
      problem: `Simple practice question about ${concept}.`,
      steps: ['Read the problem carefully.', 'Apply the core idea step by step.', 'Check your answer.'],
      result: 'Solution verified.',
    };
  }

  try {
    const raw = await callLLM({
      question: `Concept to illustrate: ${concept}`,
      context: null,
      level: lvl,
      system: `You output ONLY valid JSON. No markdown. No text before or after the JSON.

Exact schema:
{"problem":"string","steps":["step1","step2"],"result":"string"}

Rules:
- One simple, concrete example for the concept.
- steps: clear step-by-step solution (plain text only, no markdown).
- Adapt difficulty to level: ${lvl} (beginner = very simple; intermediate = moderate; advanced = more challenging but still short).
- Strings must not contain ** or backticks or # headers.`,
    });

    const parsed = safeJSONParse(raw, EXAMPLE_FALLBACK);
    return {
      problem: typeof parsed.problem === 'string' ? parsed.problem : String(parsed.problem ?? ''),
      steps: Array.isArray(parsed.steps) ? parsed.steps.map((s) => String(s)) : [],
      result: typeof parsed.result === 'string' ? parsed.result : String(parsed.result ?? ''),
    };
  } catch {
    return { ...EXAMPLE_FALLBACK };
  }
}

// ─────────────────────────────────────────────────────────────
// 📝 GENERATE QUIZ (JSON)
// ─────────────────────────────────────────────────────────────
const QUIZ_FALLBACK = { questions: [] };

function pickTrimmedString(v) {
  if (typeof v === 'string' && v.trim()) return v.trim();
  return '';
}

/** LLMs (esp. local) often use different keys; map them into a uniform shape. */
function extractQuestionStem(q) {
  if (!q || typeof q !== 'object') return '';
  for (const key of ['question', 'text', 'stem', 'prompt', 'title', 'q']) {
    const s = pickTrimmedString(q[key]);
    if (s) return s;
  }
  return '';
}

function optionFromCell(x) {
  if (x == null) return '';
  if (typeof x === 'string') return x.trim();
  if (typeof x === 'object') {
    return pickTrimmedString(
      x.text ?? x.label ?? x.value ?? x.option ?? x.content ?? x.title ?? x.choice
    );
  }
  return String(x).trim();
}

function toOptionArray(val) {
  if (Array.isArray(val)) {
    return val.map(optionFromCell).filter(Boolean);
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const vals = Object.values(val)
      .map(optionFromCell)
      .filter(Boolean);
    if (vals.length) return vals;
  }
  if (typeof val === 'string' && val.trim()) {
    let lines = val
      .split(/\s*\|\s*|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      lines = val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (lines.length >= 2) return lines;
    const numbered = [];
    const re = /(?:^|\s)(?:[a-cA-C]|\d+)[\).\]]\s*([^\n]+?)(?=(?:\s+[a-cA-C]|\s+\d+)[\).\]]|$)/g;
    let m;
    while ((m = re.exec(val)) !== null) {
      const t = m[1]?.trim();
      if (t) numbered.push(t);
    }
    if (numbered.length) return numbered;
    return lines;
  }
  return [];
}

function mergeCorrectAndIncorrect(q) {
  const wrong = toOptionArray(
    q.incorrect ?? q.wrong ?? q.distractors ?? q.incorrect_answers ?? q.wrong_answers
  );
  let correct = pickTrimmedString(q.correct ?? q.correct_answer ?? q.right ?? q.true_option);
  const answerField = pickTrimmedString(q.answer);
  if (!correct && wrong.length && answerField && !/^[ABC]$/i.test(answerField)) {
    correct = answerField;
  }
  if (correct && wrong.length >= 2) {
    const merged = [correct, ...wrong];
    return [...new Set(merged)].slice(0, 6);
  }
  if (correct && wrong.length === 1) {
    return [correct, wrong[0]];
  }
  return [];
}

function extractOptionsFromQuestion(q) {
  if (!q || typeof q !== 'object') return [];

  const merged = mergeCorrectAndIncorrect(q);
  let best = merged.filter(Boolean);

  for (const key of ['options', 'choices', 'alternatives', 'answers', 'responses', 'possible_answers']) {
    const arr = toOptionArray(q[key]);
    if (arr.length > best.length) best = arr;
  }

  const abc = ['a', 'b', 'c', 'A', 'B', 'C'].map((k) => pickTrimmedString(q[k])).filter(Boolean);
  if (abc.length > best.length) best = abc;

  const numbered = [1, 2, 3]
    .map((n) => pickTrimmedString(q[`option${n}`] || q[`opt${n}`] || q[`choice${n}`]))
    .filter(Boolean);
  if (numbered.length > best.length) best = numbered;

  return best.slice(0, 6);
}

function extractCorrectAnswer(q, options) {
  if (!options.length) return '';

  for (const key of ['answer', 'correct', 'correct_answer', 'correctAnswer', 'solution']) {
    const s = pickTrimmedString(q[key]);
    if (s && options.includes(s)) return s;
  }

  for (const key of ['answer', 'correct']) {
    const s = pickTrimmedString(q[key])?.toUpperCase();
    if (s && /^[ABC]$/.test(s)) {
      const idx = s.charCodeAt(0) - 65;
      if (options[idx]) return options[idx];
    }
  }

  const n = Number(q.correctIndex ?? q.answer_index);
  if (!Number.isNaN(n) && options[n] !== undefined) return options[n];

  const letter = pickTrimmedString(q.correct_letter)?.toUpperCase();
  if (letter && /^[ABC]$/.test(letter)) {
    const idx = letter.charCodeAt(0) - 65;
    if (options[idx]) return options[idx];
  }

  return options[0] || '';
}

function hashStringToUint(str) {
  let h = 2166136261;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic “wrong answer” lines; rotated per question so quizzes don’t repeat the same triple. */
function wrongAnswerPoolForConcept(concept) {
  const c = (concept || 'this topic').trim() || 'this topic';
  return [
    `${c} is only meaningful for already-sorted numeric data.`,
    `Working with ${c} never involves trees, nesting, or hierarchy.`,
    `${c} is identical to a normal array with no extra structure or rules.`,
    `Every practical use of ${c} requires at least three children per node.`,
    `${c} mainly exists to speed up writing to disk, not reasoning about data.`,
    `You can always replace ${c} with a single number with no loss of meaning.`,
    `The standard definition of ${c} says cycles between elements are required.`,
    `${c} cannot represent partial, empty, or unfinished cases.`,
    `Operations on ${c} are always O(1) regardless of size.`,
    `Memory for ${c} is fixed and never grows with input.`,
    `There is no standard terminology or notation associated with ${c}.`,
    `${c} applies only to graphics and never to abstract data.`,
  ];
}

function pickDistinctWrongLines(concept, questionIndex, count) {
  const pool = wrongAnswerPoolForConcept(concept);
  const n = pool.length;
  const start = (hashStringToUint(`${concept}|${questionIndex}`) + questionIndex * 7) % n;
  const out = [];
  for (let k = 0; k < count; k++) {
    const line = pool[(start + k * 5) % n];
    if (!out.includes(line)) out.push(line);
  }
  let extra = 0;
  while (out.length < count && extra < n) {
    const line = pool[(start + out.length + extra) % n];
    if (!out.includes(line)) out.push(line);
    extra++;
  }
  while (out.length < count) {
    out.push(`Distractor ${questionIndex + 1}-${out.length + 1} about "${concept}".`);
  }
  return out.slice(0, count);
}

function orderThreeDeterministic(items, concept, questionIndex) {
  const seed = hashStringToUint(`${concept}|q${questionIndex}|order`);
  const idx = [0, 1, 2];
  for (let i = 2; i > 0; i--) {
    const j = (seed >> (i * 5)) % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.map((i) => items[i]);
}

const QUIZ_STEM_FALLBACKS = (concept) => [
  `What is the most accurate description of "${concept}"?`,
  `Which property or use case best matches "${concept}"?`,
  `For "${concept}", which statement is false or misleading?`,
  `Which example best illustrates "${concept}"?`,
  `What is a key limitation or caveat of "${concept}"?`,
  `How is "${concept}" usually applied in practice?`,
  `Which comparison best contrasts "${concept}" with a related idea?`,
  `What prerequisite idea helps understand "${concept}"?`,
];

function normalizeQuizQuestion(q, index, concept) {
  const stem = extractQuestionStem(q);
  const stems = QUIZ_STEM_FALLBACKS(concept);
  const questionText = stem || stems[index % stems.length];

  let options = extractOptionsFromQuestion(q);
  const c = (concept || 'this topic').trim() || 'this topic';

  let answer;

  if (options.length === 0) {
    if (index % 3 === 2) {
      const falseLine = pickDistinctWrongLines(c, index, 1)[0];
      const trueA = `An accurate, textbook-style description of "${c}" (what it is and how it behaves).`;
      const trueB = `A true but partial fact about "${c}" that students often learn first.`;
      options = orderThreeDeterministic([falseLine, trueA, trueB], c, index);
      answer = falseLine;
    } else {
      const correctLine = `A standard definition: what "${c}" means, how it is structured, and a typical use case.`;
      const wrongs = pickDistinctWrongLines(c, index, 2);
      options = orderThreeDeterministic([correctLine, wrongs[0], wrongs[1]], c, index);
      answer = correctLine;
    }
  } else {
    const need = 3 - options.length;
    if (need > 0) {
      const pads = pickDistinctWrongLines(c, index + options.length * 3, need);
      options = [...options, ...pads].slice(0, 3);
    } else {
      options = options.slice(0, 3);
    }
    answer = extractCorrectAnswer(q, options);
    if (!options.includes(answer)) answer = options[0];
  }

  return { question: questionText, options, answer };
}

function getQuestionsArrayFromParsed(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (!parsed || typeof parsed !== 'object') return [];
  for (const key of ['questions', 'question', 'quiz', 'items', 'data']) {
    if (Array.isArray(parsed[key])) return parsed[key];
  }
  return [];
}

function coerceQuestionEntry(item) {
  if (item == null) return {};
  if (typeof item === 'string') {
    const t = item.trim();
    if (t.startsWith('{')) {
      const parsed = tryParseJsonLenient(t);
      if (parsed && typeof parsed === 'object') return parsed;
    }
    return { question: t };
  }
  return item;
}

function normalizeQuizPayload(parsed, concept, numQuestions) {
  const n = Math.min(25, Math.max(1, Number(numQuestions) || 3));

  let rawList = getQuestionsArrayFromParsed(parsed);

  if (rawList.length === 0 && parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    if (extractQuestionStem(parsed) || extractOptionsFromQuestion(parsed).length >= 2) {
      rawList = [parsed];
    }
  }

  rawList = rawList.map(coerceQuestionEntry);

  const questions = [];
  for (let i = 0; i < n; i++) {
    questions.push(normalizeQuizQuestion(rawList[i] || {}, i, concept));
  }
  return { questions };
}

function mockQuizQuestions(concept, lvl, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      question: `Mock question ${i + 1} about ${concept} (${lvl})?`,
      options: [
        `Valid idea about ${concept} (${i + 1})`,
        `Unrelated distractor (${i + 1})`,
        `Misleading distractor (${i + 1})`,
      ],
      answer: `Valid idea about ${concept} (${i + 1})`,
    });
  }
  return { questions: out };
}

async function generateQuiz(concept, level, numQuestions = 3) {
  const lvl = level || 'beginner';
  const n = Math.min(25, Math.max(1, Number(numQuestions) || 3));

  if (AI_PROVIDER === 'mock') {
    return mockQuizQuestions(concept, lvl, n);
  }

  try {
    const raw = await callLLM({
      question: `Concept: ${concept}`,
      context: null,
      level: lvl,
      system: `You output ONLY valid JSON. No markdown fences, no commentary.

Return exactly ${n} multiple-choice questions in "questions" (array length ${n}).

Each item must have:
- "question": string (distinct from other items)
- "options": array of exactly 3 meaningful strings (not "Option A/B/C")
- "answer": string, must equal one of the three options exactly

Alternative per item: "correct" (string) + "incorrect" (array of 2 wrong strings).

Level: ${lvl}. All questions must be different.`,
    });

    const parsed = safeJSONParse(raw, QUIZ_FALLBACK);
    return normalizeQuizPayload(parsed, concept, n);
  } catch {
    return normalizeQuizPayload(QUIZ_FALLBACK, concept, n);
  }
}

// ─────────────────────────────────────────────────────────────
// 🚀 MAIN: full learning package
// ─────────────────────────────────────────────────────────────
async function getExplanation({ question, context, level }) {
  if (!question) throw new Error('Question is required');

  console.log('AI_PROVIDER:', AI_PROVIDER);

  if (AI_PROVIDER === 'mock') {
    return {
      explanation: `Mock explanation for: ${question}`,
      diagram: null,
      figure: null,
      example: {
        problem: 'Simple practice question about the topic.',
        steps: [
          'Read the problem carefully.',
          'Apply the core idea step by step.',
          'Check your answer.',
        ],
        result: 'Solution verified.',
      },
      videoEmbedUrl: null,
      videoUrl: null,
      keyword: null,
      quiz: {
        questions: [
          {
            question: 'What best describes this topic?',
            options: ['A core idea in the topic', 'Unrelated term', 'Only a historical name'],
            answer: 'A core idea in the topic',
          },
          {
            question: 'Good learning usually starts with:',
            options: ['Definitions and simple cases', 'Ignoring basics', 'Skipping examples'],
            answer: 'Definitions and simple cases',
          },
          {
            question: 'Which is least helpful when studying?',
            options: ['Practicing varied examples', 'Memorizing without understanding', 'Checking your reasoning'],
            answer: 'Memorizing without understanding',
          },
        ],
      },
      concept: 'mock concept',
      domain: 'general',
      level: level || 'beginner',
    };
  }

  const cleanQuestion = normalizeInput(question);
  let conceptData = await extractConceptData(cleanQuestion);
  conceptData = validateConceptData(conceptData, cleanQuestion);
  const finalLevel = resolveLevel(level, conceptData.level_hint);
  const queries = buildSearchQueries(conceptData, finalLevel);

  const [explanation, diagram, videoEmbedUrl, example, quiz] = await Promise.all([
    callLLM({ question, context, level: finalLevel }),
    getWikipediaImage(queries.wiki),
    getYouTubeVideo(queries.youtube),
    generateExample(conceptData.concept, finalLevel),
    generateQuiz(conceptData.concept, finalLevel, 3),
  ]);

  const videoUrl =
    !videoEmbedUrl && queries.youtube
      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(queries.youtube)}`
      : null;
  const keyword = queries.youtube;

  return {
    explanation,
    diagram,
    figure: diagram,
    example,
    videoEmbedUrl,
    videoUrl,
    keyword,
    quiz,
    concept: conceptData.concept,
    domain: conceptData.domain,
    level: finalLevel,
  };
}

module.exports = {
  getExplanation,
  generateExample,
  generateQuiz,
  safeJSONParse,
};
