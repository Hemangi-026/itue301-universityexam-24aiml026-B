import StatusBadge from './StatusBadge';

// AppointmentCard: displays ONE appointment with its details and a
// status update control. Reusable in both the doctor panel and the
// patient's "My Appointments" list.
//
// Props:
//   appointment  — appointment object (shape documented in DoctorPanel)
//   onUpdateStatus — function(appointmentId, newStatus); supplied by the
//                  parent. The card itself never talks to the API.
//   updating     — true while this card's status is being saved (disables
//                  the control so the user can't double-click)
function AppointmentCard({ appointment, onUpdateStatus, updating = false }) {
  // Guard: render nothing if an incomplete appointment somehow arrives
  if (!appointment) return null;

  // Destructure the fields we display. `patient` is the populated User
  // document (from backend .populate('patientId')).
  const {
    _id,
    appointmentNo,
    patient,
    date,
    timeSlot,
    visitType,
    fee,
    status,
  } = appointment;

  // Statuses a doctor can move an appointment through (per requirements).
  // 'cancelled' is handled from the patient side, so it is not listed.
  const DOCTOR_STATUSES = [
    { value: 'booked',           label: 'Booked' },
    { value: 'checked-in',      label: 'Checked-in' },
    { value: 'in-consultation', label: 'In consultation' },
    { value: 'completed',       label: 'Completed' },
  ];

  // Format the stored date (YYYY-MM-DD) into a friendlier string.
  const formattedDate = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  const handleStatusChange = (e) => {
    if (onUpdateStatus) onUpdateStatus(_id, e.target.value);
  };

  return (
    <div className="card card-hover appointment-card">

      <div className="card-header flex items-center justify-between gap-3">
        <div>
          <h3 className="card-title">{patient?.name || 'Unknown patient'}</h3>
          <p className="card-subtitle">
            {appointmentNo} · {formattedDate} · {timeSlot}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="card-body appointment-details">
        <span className="detail">
          <span className="detail-label">Phone</span>
          {patient?.phone || '—'}
        </span>
        <span className="detail">
          <span className="detail-label">Visit</span>
          {visitType === 'video' ? 'Video' : 'In-person'}
        </span>
        <span className="detail">
          <span className="detail-label">Fee</span>
          ₹ {fee ?? '—'}
        </span>
      </div>

      <div className="card-footer">
        <label
          htmlFor={`status-${_id}`}
          className="status-select-label"
        >
          Update status
        </label>
        <select
          id={`status-${_id}`}
          className="select status-select"
          value={status}
          disabled={updating}
          onChange={handleStatusChange}
        >
          {DOCTOR_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default AppointmentCard;
