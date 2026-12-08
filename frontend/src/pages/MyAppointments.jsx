import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import appointmentService from '../services/appointmentService';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/appointments/AppointmentCard';

// MyAppointments: the logged-in patient's appointment list.
// Fetches GET /appointments/my with the Bearer token (attached
// automatically by api.js) and renders one AppointmentCard per item.
function MyAppointments() {
  const { token } = useAuth();
  const navigate = useNavigate();

  // Backend response shape: { success, count, appointments: [...] }
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null); // id being cancelled
  const [notice, setNotice] = useState('');

  // (Re)fetch the list. useCallback keeps it stable so useEffect
  // doesn't re-run on every render.
  const fetchAppointments = useCallback(async () => {
    if (!token) {
      navigate('/login', { state: { from: '/appointments' } });
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await appointmentService.getMy();
      // Read the actual response structure — the array lives in
      // data.appointments, NOT directly in data.
      setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
    } catch (err) {
      if (err.status === 401) {
        navigate('/login', { state: { from: '/appointments' } });
        return;
      }
      setError(err.message || 'Could not load your appointments.');
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  // Fetch once when the page opens.
  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Cancel handler — calls the backend, then refreshes the list.
  const handleCancel = async (appointmentId) => {
    if (!window.confirm('Cancel this appointment?')) return;

    setCancellingId(appointmentId);
    setNotice('');
    try {
      const data = await appointmentService.cancel(appointmentId);
      setNotice(data.message || 'Appointment cancelled.');
      await fetchAppointments(); // re-fetch so the card shows 'cancelled'
    } catch (err) {
      if (err.status === 401) {
        navigate('/login', { state: { from: '/appointments' } });
        return;
      }
      setError(err.message || 'Could not cancel the appointment.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">

        {/* Page heading */}
        <div className="doctor-panel-header">
          <div>
            <h1>My Appointments</h1>
            <p className="panel-subtitle">
              All your visits in one place
            </p>
          </div>
          <Link to="/book" className="btn btn-primary btn-sm">
            + Book New
          </Link>
        </div>

        {/* Success notice after cancelling */}
        {notice && (
          <div className="alert alert-success" role="status">{notice}</div>
        )}

        {/* Error state */}
        {error && (
          <div className="alert alert-danger" role="alert">{error}</div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center" style={{ padding: 'var(--space-8)' }}>
            <div className="spinner" role="status" aria-label="Loading appointments" />
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && appointments.length === 0 && (
          <div className="empty-state card">
            <div className="empty-state-icon">🗓️</div>
            <h3>You haven't booked any appointments yet.</h3>
            <p>
              Book your first visit — pick a doctor, choose a morning slot
              and confirm.
            </p>
            <Link to="/book" className="btn btn-primary mt-4">
              Book an Appointment
            </Link>
          </div>
        )}

        {/* Appointment cards */}
        {!loading && appointments.length > 0 && (
          <div className="grid-2">
            {appointments.map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointment={appointment}
                onCancel={handleCancel}
                updating={cancellingId === appointment._id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyAppointments;
