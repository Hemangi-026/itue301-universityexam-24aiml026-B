import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ProtectedRoute: blocks unauthenticated users from private pages.
// - No token -> redirect to /login, remembering where the user wanted
//   to go so we can send them back after logging in.
// - role (optional) -> also require that role, e.g. <ProtectedRoute role="doctor">.
function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }} // remember target page
      />
    );
  }

  if (role && user?.role !== role) {
    // Logged in but wrong role (e.g. patient opening the doctor panel)
    return <Navigate to="/home" replace />;
  }

  return children;
}

export default ProtectedRoute;
