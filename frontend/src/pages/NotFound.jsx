import { Link } from 'react-router-dom';

// NotFound: 404 page shown for unknown URLs.
function NotFound() {
  return (
    <div className="page-wrapper">
      <div className="container text-center">
        <h1>404</h1>
        <p className="mb-4" style={{ color: 'var(--color-text-soft)' }}>
          The page you are looking for does not exist.
        </p>
        <Link to="/home" className="btn btn-primary">Go to Home</Link>
      </div>
    </div>
  );
}

export default NotFound;
