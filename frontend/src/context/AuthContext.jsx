import { createContext, useContext, useState } from 'react';
import authService from '../services/authService';

// AuthContext: holds the logged-in user + token app-wide.
// The token is persisted in localStorage so a page refresh keeps the
// session. The password never exists here — it is only used inside
// the login POST and never stored.

const TOKEN_KEY = 'medislot_token';
const USER_KEY = 'medislot_user';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Initialize from localStorage so refreshes keep the user logged in.
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY)) || null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  // login: called by the Login page with credentials.
  // On success, stores token + user and returns the user.
  // On failure, re-throws the backend's error message.
  const login = async (email, password) => {
    const data = await authService.login(email, password);

    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);

    return data.user;
  };

  // register: called by the Register page. Backend always creates the
  // user with role 'patient'. On success, stores token + user and
  // returns the user.
  const register = async (name, email, phone, password) => {
    const data = await authService.register(name, email, phone, password);

    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);

    return data.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  const value = {
    user,           // logged-in user object or null
    token,          // JWT string or null
    isAuthenticated: Boolean(token),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Convenience hook: call useAuth() in any component.
export function useAuth() {
  return useContext(AuthContext);
}
