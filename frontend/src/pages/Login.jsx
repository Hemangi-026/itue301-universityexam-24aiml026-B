import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Login: email + password form with client-side validation.
// On a valid submit, calls the real backend via AuthContext.login()
// and redirects to the page the user came from (or /home).
function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // where the user was trying to go
  // --- Form state -------------------------------------------------------
  const [values, setValues] = useState({ email: '', password: '' });

  // --- UI state ---------------------------------------------------------
  const [showPassword, setShowPassword] = useState(false); // show/hide toggle
  const [errors, setErrors] = useState({});                  // field errors
  const [touched, setTouched] = useState({});                // fields user visited
  const [submitting, setSubmitting] = useState(false);       // button loading state
  const [serverError, setServerError] = useState('');        // backend error message

  // Validate a single field, return an error message or ''.
  const validateField = (name, value) => {
    switch (name) {
      case 'email':
        if (!value.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
          return 'Please enter a valid email address';
        return '';
      case 'password':
        if (!value) return 'Password is required';
        return '';
      default:
        return '';
    }
  };

  // Update state + clear the field's error as the user types.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (serverError) setServerError(''); // typing clears the server error

    // Re-validate live, but only for fields already touched/errored,
    // so errors don't appear before the user has even typed.
    if (touched[name] || errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  // Mark a field as touched when the user leaves it, then validate.
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  // Submit: validate the form, then call the real backend.
  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser from reloading the page

    const newErrors = {
      email: validateField('email', values.email),
      password: validateField('password', values.password),
    };
    setErrors(newErrors);
    setTouched({ email: true, password: true });

    // Stop if anything is invalid
    if (newErrors.email || newErrors.password) {
      setServerError('');
      return;
    }

    // --- Real backend call ---------------------------------------------
    setSubmitting(true);
    setServerError('');
    try {
      await login(values.email.trim(), values.password);
      // Send the user back to the page they were trying to reach
      navigate(location.state?.from || '/home');
    } catch (err) {
      // Show the backend's message (e.g. "Invalid email or password.")
      setServerError(err.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container auth-layout">

        {/* Left panel: healthcare-themed info, hidden on mobile */}
        <aside className="auth-panel">
          <div className="auth-panel-content">
            <span className="badge badge-info">Welcome back</span>
            <h1>Your health, one slot away</h1>
            <p>
              Log in to manage your appointments, view upcoming visits and
              book new slots with your doctor — in just a few clicks.
            </p>
            <ul className="auth-panel-points">
              <li>🩺 Choose from trusted doctors</li>
              <li>📅 Morning slots from 09:00 to 12:30</li>
              <li>🔒 Your data stays private</li>
            </ul>
          </div>
        </aside>

        {/* Right panel: the login form */}
        <div className="auth-card card">
          <h2>Log in to MediSlot</h2>
          <p className="auth-subtitle">Enter your details below</p>

          <form onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className={`input ${errors.email ? 'error' : ''}`}
                placeholder="you@example.com"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="email"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            {/* Password with show/hide */}
            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="password-field">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input ${errors.password ? 'error' : ''}`}
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            {/* Submit — loading state while the request is in flight */}
            <button
              type="submit"
              className="btn btn-primary btn-lg w-full mt-2"
              disabled={submitting}
            >
              {submitting ? 'Logging in...' : 'Login'}
            </button>

            {/* Backend error, e.g. invalid credentials */}
            {serverError && (
              <div className="alert alert-danger mt-4" role="alert">
                {serverError}
              </div>
            )}
          </form>

          {/* Link to Register */}
          <p className="auth-switch">
            New to MediSlot?{' '}
            <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
