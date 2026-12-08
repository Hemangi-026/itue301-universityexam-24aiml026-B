import { useState } from 'react';
import { Link } from 'react-router-dom';

// Navbar: fixed top bar with the MediSlot brand, navigation links and a
// login button. On mobile (<= 768px) the links collapse behind a hamburger
// button that toggles a dropdown menu.
function Navbar() {
  // open tells us whether the mobile menu is currently shown
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever a link is clicked
  const closeMenu = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">

        {/* Brand / logo — links to the home page */}
        <Link to="/home" className="navbar-brand" onClick={closeMenu}>
          <svg className="navbar-logo" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2a4 4 0 0 0-4 4v1H6a2 2 0 0 0-2 2v11h16V9a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4Zm2 5h-4V6a2 2 0 1 1 4 0v1Z" />
          </svg>
          MediSlot
        </Link>

        {/* Desktop navigation links */}
        <nav className="navbar-links">
          <Link to="/home" className="navbar-link">Home</Link>
          <Link to="/book" className="navbar-link">Book Appointment</Link>
          <Link to="/appointments" className="navbar-link">My Appointments</Link>
          <Link to="/doctor" className="navbar-link">Doctor Panel</Link>
        </nav>

        {/* Login button (auth not implemented yet) */}
        <div className="navbar-actions">
          <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
        </div>

        {/* Hamburger button — only visible on mobile */}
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

      {/* Mobile dropdown menu — rendered only when open is true */}
      {open && (
        <nav className="navbar-mobile">
          <Link to="/home" className="navbar-link" onClick={closeMenu}>Home</Link>
          <Link to="/book" className="navbar-link" onClick={closeMenu}>Book Appointment</Link>
          <Link to="/appointments" className="navbar-link" onClick={closeMenu}>My Appointments</Link>
          <Link to="/doctor" className="navbar-link" onClick={closeMenu}>Doctor Panel</Link>
          <Link to="/login" className="btn btn-primary" onClick={closeMenu}>Login</Link>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
