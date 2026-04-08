const API_URL = import.meta.env.VITE_API_URL || '/api';

export async function fetchWithAuth(endpoint, token, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText || 'Request failed');
  return data;
}

export async function fetchPublic(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText || 'Request failed');
  return data;
}

export const api = {
  auth: {
    login: (email, password) =>
      fetchPublic('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    signup: (body) =>
      fetchPublic('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    me: (token) => fetchWithAuth('/auth/me', token),
  },
  explain: (token, body) =>
    fetchWithAuth('/explain', token, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  quizzes: {
    list: (token) => fetchWithAuth('/quizzes', token),
    listMine: (token) => fetchWithAuth('/quizzes/mine', token),
    get: (token, id) => fetchWithAuth(`/quizzes/${id}`, token),
    create: (token, body) =>
      fetchWithAuth('/quizzes', token, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    draftAI: (token, body) =>
      fetchWithAuth('/quizzes/draft-ai', token, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    assign: (token, quizId, studentIds) =>
      fetchWithAuth(`/quizzes/${quizId}/assign`, token, {
        method: 'POST',
        body: JSON.stringify({ studentIds }),
      }),
    submitAttempt: (token, quizId, body) =>
      fetchWithAuth(`/quizzes/${quizId}/attempts`, token, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },
  students: {
    list: (token) => fetchWithAuth('/students', token),
    getQuizzes: (token, studentId) =>
      fetchWithAuth(`/students/${studentId}/quizzes`, token),
  },
};
