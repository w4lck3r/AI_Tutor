// Mock implementation used during development / when you don't want to call OpenAI.
async function getExplanation({ question, context, level = 'beginner' }) {
  if (!question) {
    throw new Error('Question is required');
  }

  const explanation = `This is a mock explanation for: ${question}${
    context ? `\nContext: ${context}` : ''
  }\n(Level: ${level})`;

  return explanation;
}

// --- Original OpenAI implementation (kept for later use) ---
//
// const fetch = global.fetch || require('node-fetch');
//
// const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
//
// if (!OPENAI_API_KEY) {
//   // The API key is required at runtime; we don't throw here to avoid crashing on import.
//   // Requests will fail with a clear error instead.
//   console.error('OPENAI_API_KEY is not set in environment');
// }
//
// async function getExplanation({ question, context, level = 'beginner' }) {
//   if (!OPENAI_API_KEY) {
//     throw new Error('OPENAI_API_KEY is not set in environment');
//   }
//
//   const body = {
//     model: 'gpt-4o-mini',
//     messages: [
//       {
//         role: 'system',
//         content:
//           'You are an AI tutor. Explain concepts clearly to the student at the requested level (beginner/intermediate/advanced).',
//       },
//       {
//         role: 'user',
//         content: [
//           `Level: ${level}`,
//           context ? `Context: ${context}` : null,
//           `Question: ${question}`,
//         ]
//           .filter(Boolean)
//           .join('\n'),
//       },
//     ],
//   };
//
//   const response = await fetch('https://api.openai.com/v1/chat/completions', {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Bearer ${OPENAI_API_KEY}`,
//     },
//     body: JSON.stringify(body),
//   });
//
//   if (!response.ok) {
//     const errorText = await response.text();
//     throw new Error(`OpenAI API error: ${response.status} ${errorText}`);
//   }
//
//   const data = await response.json();
//   const message = data.choices?.[0]?.message?.content || '';
//   return message;
// }

module.exports = {
  getExplanation,
};

