// AuthContext: global state for the logged-in user (user info, token,
// login/logout/register functions). Shared across the whole app via a Provider.

import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  return children;
}

// Convenience hook so components can call useAuth() instead of
// useContext(AuthContext) directly.
export function useAuth() {
  return useContext(AuthContext);
}
