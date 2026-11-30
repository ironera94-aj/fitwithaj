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
    mustChangePassword: true,
  },
  {
    username: 'reception',
    password: 'rec123',
    role: 'Receptionist',
    displayName: 'Reception',
    mustChangePassword: false,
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

function persistSession(payload, rememberMe) {
  try {
    const inLocal = Boolean(window.localStorage.getItem(SESSION_KEY));
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    const useLocal = rememberMe !== undefined ? rememberMe : inLocal;
    const targetStorage = useLocal
      ? window.localStorage
      : window.sessionStorage;
    targetStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  } catch (error) {
    console.error('Error persisting session:', error);
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage('fitwithaj_users', DEMO_USERS);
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

    const mustChange =
      matched.role === 'Admin' &&
      (matched.mustChangePassword ?? matched.password === 'admin123');

    const sessionPayload = {
      username: matched.username,
      role: matched.role,
      displayName: matched.displayName,
      mustChangePassword: mustChange,
    };

    persistSession(sessionPayload, rememberMe);
    setSession(sessionPayload);
    return { ok: true, session: sessionPayload };
  };

  const changePassword = ({ currentPassword, newPassword }) => {
    if (!session) {
      return { ok: false, error: 'Not authenticated.' };
    }
    const matched = users.find(
      (u) =>
        u.username.toLowerCase() === session.username.toLowerCase() &&
        u.role === session.role
    );
    if (!matched || matched.password !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return {
        ok: false,
        error: 'New password must be at least 6 characters.',
      };
    }
    if (newPassword === currentPassword) {
      return {
        ok: false,
        error: 'New password must be different from the current password.',
      };
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.username.toLowerCase() === matched.username.toLowerCase() &&
        u.role === matched.role
          ? { ...u, password: newPassword, mustChangePassword: false }
          : u
      )
    );

    const updatedSession = { ...session, mustChangePassword: false };
    persistSession(updatedSession);
    setSession(updatedSession);
    return { ok: true };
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
    <AuthContext.Provider value={{ session, login, logout, changePassword }}>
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
