import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Login: shared form for patients and doctors.
// A role-tab above the form lets the user pick which account type they
// are logging in as. The same backend endpoint handles both — the
// returned role is verified client-side so the wrong account type is
// rejected with a clear message.
function Login() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 'patient' or 'doctor' — which tab is active
  const [loginAs, setLoginAs] = useState('patient');

  // --- Form state -------------------------------------------------------
  const [values, setValues] = useState({ email: '', password: '' });

  // --- UI state ---------------------------------------------------------
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // Switch tab: clear errors and server messages.
  const handleTabSwitch = (role) => {
    setLoginAs(role);
    setErrors({});
    setTouched({});
    setServerError('');
  };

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (serverError) setServerError('');
    if (touched[name] || errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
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
      email:    validateField('email',    values.email),
      password: validateField('password', values.password),
    };
    setErrors(newErrors);
    setTouched({ email: true, password: true });
    if (newErrors.email || newErrors.password) {
      setServerError('');
      return;
    }

    setSubmitting(true);
    setServerError('');
    try {
      // login() stores the token + user in AuthContext and returns the user.
      const user = await login(values.email.trim(), values.password);

      if (loginAs === 'patient' && user.role !== 'patient') {
        logout(); // clear the wrong-role session immediately
        setServerError(
          'This account is not a patient account. Please use Doctor Login.'
        );
        return;
      }
      if (loginAs === 'doctor' && user.role !== 'doctor') {
        logout();
        setServerError(
          'This account is not a doctor account. Please use Patient Login.'
        );
        return;
      }

      // --- Role-based redirect -----------------------------------------
      if (user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate(location.state?.from || '/home');
      }
    } catch (err) {
      setServerError(err.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Panel copy that changes with the selected tab
  const panelContent = loginAs === 'doctor'
    ? {
        badge: 'Doctor Portal',
        heading: 'Manage your clinic, your way',
        body: 'Log in to view today\'s appointments, update patient statuses and keep your schedule organised.',
        points: ['🗓️ Today\'s appointments at a glance', '🔄 Update status in one click', '🔒 Secure doctor access'],
      }
    : {
        badge: 'Welcome back',
        heading: 'Your health, one slot away',
        body: 'Log in to manage your appointments, view upcoming visits and book new slots with your doctor — in just a few clicks.',
        points: ['🩺 Choose from trusted doctors', '📅 Morning slots from 09:00 to 12:30', '🔒 Your data stays private'],
      };

  return (
    <div className="page-wrapper">
      <div className="container auth-layout">

        {/* Left panel */}
        <aside className="auth-panel">
          <div className="auth-panel-content">
            <span className="badge badge-info">{panelContent.badge}</span>
            <h1>{panelContent.heading}</h1>
            <p>{panelContent.body}</p>
            <ul className="auth-panel-points">
              {panelContent.points.map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
          </div>
        </aside>

        {/* Right panel */}
        <div className="auth-card card">
          <h2>Log in to MediSlot</h2>

          {/* Role tabs — only visual change to the existing card */}
          <div className="login-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={loginAs === 'patient'}
              className={`login-tab ${loginAs === 'patient' ? 'active' : ''}`}
              onClick={() => handleTabSwitch('patient')}
            >
              🧑‍⚕️ Patient Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={loginAs === 'doctor'}
              className={`login-tab ${loginAs === 'doctor' ? 'active' : ''}`}
              onClick={() => handleTabSwitch('doctor')}
            >
              👨‍⚕️ Doctor Login
            </button>
          </div>

          <p className="auth-subtitle">
            {loginAs === 'patient'
              ? 'Enter your patient account details'
              : 'Enter your doctor account details'}
          </p>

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

            {/* Password */}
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

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full mt-2"
              disabled={submitting}
            >
              {submitting
                ? 'Logging in...'
                : loginAs === 'doctor' ? 'Doctor Login' : 'Patient Login'}
            </button>

            {serverError && (
              <div className="alert alert-danger mt-4" role="alert">
                {serverError}
              </div>
            )}
          </form>

          {/* Only show register link on the patient tab */}
          {loginAs === 'patient' && (
            <p className="auth-switch">
              New to MediSlot?{' '}
              <Link to="/register">Create an account</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
