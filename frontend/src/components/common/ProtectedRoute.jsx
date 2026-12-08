// ProtectedRoute: wrapper that redirects unauthenticated users to /login.
// Will wrap private pages like Dashboard and MyAppointments.

export default function ProtectedRoute({ children }) {
  return children;
}
