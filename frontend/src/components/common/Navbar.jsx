import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Navbar: top bar with brand, links and auth controls.
// - Not logged in -> Login button
// - Logged in     -> user name + Logout button
// All auth state comes from AuthContext so the bar updates the moment
// login/logout happens — no page refresh needed.
function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  // Mobile menu state
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();              // clears AuthContext + localStorage
    closeMenu();
    navigate('/');         // send to the Login page
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">

        {/* Brand */}
        <Link to="/home" className="navbar-brand" onClick={closeMenu}>
          <svg className="navbar-logo" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2a4 4 0 0 0-4 4v1H6a2 2 0 0 0-2 2v11h16V9a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4Zm2 5h-4V6a2 2 0 1 1 4 0v1Z" />
          </svg>
          MediSlot
        </Link>

        {/* Desktop navigation links — depend on the logged-in user's role */}
        <nav className="navbar-links">
          <Link to="/home" className="navbar-link">Home</Link>
          {(!isAuthenticated || user?.role === 'patient') && (
            <>
              <Link to="/book"         className="navbar-link">Book Appointment</Link>
              <Link to="/appointments" className="navbar-link">My Appointments</Link>
            </>
          )}
          {user?.role === 'doctor' && (
            <Link to="/doctor" className="navbar-link">Doctor Panel</Link>
          )}
        </nav>

        {/* Desktop auth controls */}
        <div className="navbar-actions">
          {isAuthenticated ? (
            <div className="navbar-user">
              <span className="navbar-username">👤 {user?.name || 'User'}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
          )}
        </div>

        {/* Hamburger — mobile only */}
        <button
          type="button"
          className="navbar-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span className="navbar-toggle-bar" />
          <span className="navbar-toggle-bar" />
          <span className="navbar-toggle-bar" />
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <nav className="navbar-mobile">
          <Link to="/home" className="navbar-link" onClick={closeMenu}>Home</Link>
          {(!isAuthenticated || user?.role === 'patient') && (
            <>
              <Link to="/book"         className="navbar-link" onClick={closeMenu}>Book Appointment</Link>
              <Link to="/appointments" className="navbar-link" onClick={closeMenu}>My Appointments</Link>
            </>
          )}
          {user?.role === 'doctor' && (
            <Link to="/doctor" className="navbar-link" onClick={closeMenu}>Doctor Panel</Link>
          )}

          {isAuthenticated ? (
            <>
              <span className="navbar-link" style={{ cursor: 'default' }}>
                👤 {user?.name || 'User'}
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary" onClick={closeMenu}>Login</Link>
          )}
        </nav>
      )}
    </header>
  );
}

export default Navbar;
