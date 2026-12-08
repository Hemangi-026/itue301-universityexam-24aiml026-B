import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Register: patient sign-up form (name, email, phone, password).
// On a valid submit, calls the real backend via AuthContext.register()
// and redirects to /home on success.
function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  // --- Form state (all controlled inputs) ------------------------------
  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  // --- UI state ---------------------------------------------------------
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // --- Validation ---------------------------------------------------------
  // Returns an error message string, or '' when the field is valid.
  const validateField = (name, value, allValues = values) => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Full name is required';
        if (value.trim().length < 3) return 'Name must be at least 3 characters';
        return '';
      case 'email':
        if (!value.trim()) return 'Email address is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
          return 'Please enter a valid email address';
        return '';
      case 'phone':
        if (!value.trim()) return 'Phone number is required';
        if (!/^\d{10}$/.test(value.trim()))
          return 'Phone number must be exactly 10 digits';
        return '';
      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        return '';
      case 'confirmPassword':
        if (!value) return 'Please confirm your password';
        if (value !== allValues.password) return 'Passwords do not match';
        return '';
      default:
        return '';
    }
  };

  // --- Handlers -------------------------------------------------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    if (serverError) setServerError('');

    // Live re-validate only fields already touched or errored.
    if (touched[name] || errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value, nextValues),
      }));
    }

    // If the user is editing the password while confirmPassword is already
    // filled, re-check the match so the message updates live.
    if (name === 'password' && (touched.confirmPassword || errors.confirmPassword)) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateField(
          'confirmPassword',
          nextValues.confirmPassword,
          nextValues
        ),
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {
      name:           validateField('name',           values.name),
      email:          validateField('email',          values.email),
      phone:          validateField('phone',          values.phone),
      password:       validateField('password',       values.password),
      confirmPassword: validateField('confirmPassword', values.confirmPassword),
    };
    setErrors(newErrors);
    setTouched({
      name: true, email: true, phone: true,
      password: true, confirmPassword: true,
    });

    if (Object.values(newErrors).some((msg) => msg)) {
      setServerError('');
      return;
    }

    // --- Real backend call ---------------------------------------------
    // confirmPassword is UI-only — never sent to the server.
    setSubmitting(true);
    setServerError('');
    try {
      await register(
        values.name.trim(),
        values.email.trim(),
        values.phone.trim(),
        values.password
      );
      navigate('/home'); // success -> logged in and on the home page
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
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
            <span className="badge badge-info">Join MediSlot</span>
            <h1>Create your patient account</h1>
            <p>
              Register once to book appointments, manage your visits and
              keep your appointment history in one secure place.
            </p>
            <ul className="auth-panel-points">
              <li>🩺 Choose from trusted doctors</li>
              <li>📅 Morning slots from 09:00 to 12:30</li>
              <li>🔒 Your password is never stored in plain text</li>
            </ul>
          </div>
        </aside>

        {/* Right panel: the registration form */}
        <div className="auth-card card">
          <h2>Create Account</h2>
          <p className="auth-subtitle">Register as a patient</p>

          <form onSubmit={handleSubmit} noValidate>

            {/* 1. Full name */}
            <div className="form-group">
              <label htmlFor="name" className="form-label">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                className={`input ${errors.name ? 'error' : ''}`}
                placeholder="e.g. Priya Sharma"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="name"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            {/* 2. Email */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address</label>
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

            {/* 3. Phone (10 digits) */}
            <div className="form-group">
              <label htmlFor="phone" className="form-label">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                className={`input ${errors.phone ? 'error' : ''}`}
                placeholder="10-digit mobile number"
                value={values.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="tel"
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            {/* 4. Password with show/hide */}
            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="password-field">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input ${errors.password ? 'error' : ''}`}
                  placeholder="At least 6 characters"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="new-password"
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
              {errors.password && (
                <span className="form-error">{errors.password}</span>
              )}
            </div>

            {/* 5. Confirm password with show/hide */}
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password
              </label>
              <div className="password-field">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  className={`input ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Re-enter your password"
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="form-error">{errors.confirmPassword}</span>
              )}
            </div>

            {/* 6. Submit — loading state while the request is in flight */}
            <button
              type="submit"
              className="btn btn-primary btn-lg w-full mt-2"
              disabled={submitting}
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>

            {/* Backend error, e.g. duplicate email */}
            {serverError && (
              <div className="alert alert-danger mt-4" role="alert">
                {serverError}
              </div>
            )}
          </form>

          {/* Link back to Login */}
          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
