import { Link } from 'react-router-dom';

// Footer: bottom bar with the brand description, quick links and contact
// information. All contact details are clearly marked placeholders.
function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-grid">

        {/* 1. Brand + description */}
        <div className="footer-brand">
          <h3>MediSlot</h3>
          <p>
            A simple and reliable clinic appointment booking system.
            Choose your doctor, pick a time slot, and manage your visits —
            all in one place.
          </p>
        </div>

        {/* 2. Quick navigation links */}
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/home">Home</Link></li>
            <li><Link to="/book">Book Appointment</Link></li>
            <li><Link to="/appointments">My Appointments</Link></li>
            <li><Link to="/login">Login</Link></li>
          </ul>
        </div>

        {/* 3. Contact information (placeholders) */}
        <div className="footer-section">
          <h4>Contact</h4>
          <ul className="footer-contact">
            <li>📍 123 Clinic Street, City, State — <em>(placeholder address)</em></li>
            <li>📞 +91 00000 00000 — <em>(placeholder phone)</em></li>
            <li>✉️ contact@medislot.example — <em>(placeholder email)</em></li>
            <li>🕒 Mon–Sat, 09:00 AM – 01:00 PM — <em>(placeholder hours)</em></li>
          </ul>
        </div>
      </div>

      {/* 4. Copyright */}
      <div className="footer-bottom">
        <div className="container">
          <p>© {year} MediSlot. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
