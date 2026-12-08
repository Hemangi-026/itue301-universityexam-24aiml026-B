import { useMemo, useState } from 'react';
import AppointmentCard from '../components/appointments/AppointmentCard';

// DoctorPanel: the doctor's dashboard.
//
// No backend yet — `appointments` starts empty and a TODO marks where
// the fetch will go. Expected appointment shape (after backend
// .populate('patientId')):
//   {
//     _id, appointmentNo,
//     patient:  { name, phone, email },
//     date,            // 'YYYY-MM-DD'
//     timeSlot,        // '09:00' ... '12:30'
//     visitType,       // 'in-person' | 'video'
//     fee,             // number
//     status           // 'booked' | 'checked-in' | 'in-consultation' |
//                     //  'completed' | 'cancelled'
//   }
const appointments = [];

// DoctorPanel renders a heading, status summary tiles, and the
// appointment management list. Status updates are prepared for the
// backend via handleUpdateStatus.
function DoctorPanel() {
  // Which appointments are currently having their status saved.
  // Maps appointmentId -> true, so cards disable independently.
  const [updatingIds, setUpdatingIds] = useState({});

  // --- Derived summary (never stored in state) -------------------------
  const summary = useMemo(() => {
    const counts = {
      booked: 0,
      'checked-in': 0,
      'in-consultation': 0,
      completed: 0,
      cancelled: 0,
    };
    appointments.forEach((a) => {
      if (counts[a.status] !== undefined) counts[a.status] += 1;
    });
    return counts;
  }, [appointments]);

  // Future filter: show only today's appointments by default.
  // const [showAll, setShowAll] = useState(false);

  // --- Status update (ready for API) ------------------------------------
  const handleUpdateStatus = (appointmentId, newStatus) => {
    // ---- Future API integration point -----------------------------
    // setUpdatingIds((prev) => ({ ...prev, [appointmentId]: true }));
    // try {
    //   await appointmentService.updateStatus(appointmentId, newStatus);
    //   // refresh list or update local state with the response
    // } catch (err) {
    //   // show error toast
    // } finally {
    //   setUpdatingIds((prev) => {
    //     const next = { ...prev };
    //     delete next[appointmentId];
    //     return next;
    //   });
    // }
    // ----------------------------------------------------------------
    // eslint-disable-next-line no-console
    console.log('Status update ready for API integration:', {
      appointmentId,
      newStatus,
    });
  };

  return (
    <div className="page-wrapper">
      <div className="container">

        {/* 1. Dashboard heading */}
        <div className="doctor-panel-header">
          <div>
            <h1>Doctor Panel</h1>
            <p className="panel-subtitle">
              Manage today's appointments and patient flow
            </p>
          </div>
          <span className="badge badge-info">Doctor</span>
        </div>

        {/* 2. Status summary tiles (derived from the list) */}
        <div className="grid-4 doctor-summary">
          <div className="summary-tile">
            <span className="summary-value">{summary.booked}</span>
            <span className="summary-label">Booked</span>
          </div>
          <div className="summary-tile">
            <span className="summary-value">{summary['checked-in']}</span>
            <span className="summary-label">Checked-in</span>
          </div>
          <div className="summary-tile">
            <span className="summary-value">{summary['in-consultation']}</span>
            <span className="summary-label">In consultation</span>
          </div>
          <div className="summary-tile">
            <span className="summary-value">{summary.completed}</span>
            <span className="summary-label">Completed</span>
          </div>
        </div>

        {/* 3. Appointments management section */}
        <section className="doctor-panel-section">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2>Appointments</h2>
            <span className="badge badge-info">
              {appointments.length} total
            </span>
          </div>

          {/* Empty state while no backend is connected */}
          {appointments.length === 0 ? (
            <div className="empty-state card">
              <div className="empty-state-icon">🗓️</div>
              <h3>No appointments to show</h3>
              <p>
                Appointment data will appear here once the backend API is
                connected. The list, summary tiles and status controls are
                all ready to receive live data.
              </p>
            </div>
          ) : (
            <div className="grid-2">
              {appointments.map((appointment) => (
                <AppointmentCard
                  key={appointment._id}
                  appointment={appointment}
                  onUpdateStatus={handleUpdateStatus}
                  updating={Boolean(updatingIds[appointment._id])}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default DoctorPanel;
