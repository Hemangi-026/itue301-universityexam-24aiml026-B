import { Link } from 'react-router-dom';

// Home: public landing page with a hero section.
// More sections (features, doctors) will be added later.
function Home() {
  return (
    <div className="page-wrapper">
      <div className="container text-center home-hero">
        <span className="badge badge-info">Clinic Appointment Booking</span>
        <h1>Your health, one slot away</h1>
        <p className="home-lead">
          MediSlot lets you book clinic appointments in seconds — pick a
          doctor, choose a morning time slot, and manage all your visits
          from one place.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link to="/book" className="btn btn-primary btn-lg">Book an Appointment</Link>
          <Link to="/register" className="btn btn-secondary btn-lg">Create Account</Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
