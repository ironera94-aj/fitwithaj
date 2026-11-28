import { createContext, useContext, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AuthContext = createContext(null);

const SESSION_KEY = 'fitwithaj_session';

const DEMO_USERS = [
  {
    username: 'admin',
    password: 'admin123',
    role: 'Admin',
    displayName: 'Aj',
  },
  {
    username: 'reception',
    password: 'rec123',
    role: 'Receptionist',
    displayName: 'Reception',
  },
];

function readStoredSession() {
  try {
    const local = window.localStorage.getItem(SESSION_KEY);
    if (local) return JSON.parse(local);
    const session = window.sessionStorage.getItem(SESSION_KEY);
    if (session) return JSON.parse(session);
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [users] = useLocalStorage('fitwithaj_users', DEMO_USERS);
  const [session, setSession] = useState(() => readStoredSession());

  const login = ({ username, password, role, rememberMe }) => {
    const cleanUser = username.trim().toLowerCase();
    const matched = users.find(
      (u) =>
        u.username.toLowerCase() === cleanUser &&
        u.password === password &&
        u.role === role
    );

    if (!matched) {
      return {
        ok: false,
        error: 'Invalid username, password, or role selected.',
      };
    }

    const sessionPayload = {
      username: matched.username,
      role: matched.role,
      displayName: matched.displayName,
    };

    try {
      window.localStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
      const targetStorage = rememberMe
        ? window.localStorage
        : window.sessionStorage;
      targetStorage.setItem(SESSION_KEY, JSON.stringify(sessionPayload));
    } catch (error) {
      console.error('Error persisting session:', error);
    }

    setSession(sessionPayload);
    return { ok: true, session: sessionPayload };
  };

  const logout = () => {
    try {
      window.localStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
      console.error('Error clearing session:', error);
    }
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
