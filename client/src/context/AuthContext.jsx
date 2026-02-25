import { createContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/api';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  const setToken = useCallback((newToken) => {
    if (newToken) {
      localStorage.setItem('token', newToken);
      setTokenState(newToken);
    } else {
      localStorage.removeItem('token');
      setTokenState(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api.auth.me(token).then((userData) => {
      setUser(userData);
      setLoading(false);
    }).catch(() => {
      setToken(null);
      setLoading(false);
    });
  }, [token, setToken]);

  const value = {
    user,
    setUser,
    token,
    setToken,
    loading,
    isStudent: user?.role === 'student',
    isInstructor: user?.role === 'instructor',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
