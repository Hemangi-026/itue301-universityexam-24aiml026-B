import StatusBadge from './StatusBadge';

// AppointmentCard: displays ONE appointment with its details.
// Two modes, decided by which callback is provided:
//   onUpdateStatus -> doctor mode (status advance dropdown)
//   onCancel        -> patient mode (Cancel button, only when 'booked')
//
// Props:
//   appointment     — appointment object (see DoctorPanel for shape)
//   onUpdateStatus  — function(appointmentId, newStatus); doctor mode
//   onCancel        — function(appointmentId); patient mode
//   updating        — true while this card's action is saving
function AppointmentCard({ appointment, onUpdateStatus, onCancel, updating = false }) {
  // Guard: render nothing if an incomplete appointment somehow arrives
  if (!appointment) return null;

  const {
    _id,
    appointmentNo,
    doctorId,   // populated Doctor object
    patientId,  // populated User object (doctor mode)
    date,
    timeSlot,
    visitType,
    fee,
    status,
  } = appointment;
  const patient = patientId;
  const doctor = doctorId;

  // Doctor-side status flow (one stage forward).
  const DOCTOR_STATUSES = [
    { value: 'booked',           label: 'Booked' },
    { value: 'checked-in',      label: 'Checked-in' },
    { value: 'in-consultation', label: 'In consultation' },
    { value: 'completed',       label: 'Completed' },
  ];

  // Date in DD/MM/YYYY (patient page) or a friendlier long form.
  const dateObj = date ? new Date(date) : null;
  const formattedDate = dateObj
    ? dateObj.toLocaleDateString('en-GB', {
        day: '2-digit', month: '2-digit', year: 'numeric',
      })
    : '—';

  const isDoctorMode = Boolean(onUpdateStatus);

  const handleStatusChange = (e) => {
    if (onUpdateStatus) onUpdateStatus(_id, e.target.value);
  };

  const handleCancel = () => {
    if (onCancel) onCancel(_id);
  };

  return (
    <div className="card card-hover appointment-card">

      <div className="card-header flex items-center justify-between gap-3">
        <div>
          <h3 className="card-title">
            {isDoctorMode
              ? (patient?.name || 'Unknown patient')
              : (doctor?.name || 'Appointment')}
          </h3>
          <p className="card-subtitle">
            {appointmentNo} · {formattedDate} · {timeSlot}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="card-body appointment-details">
        {isDoctorMode ? (
          <>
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
          </>
        ) : (
          <>
            <span className="detail">
              <span className="detail-label">Appointment No</span>
              {appointmentNo || '—'}
            </span>
            <span className="detail">
              <span className="detail-label">Doctor</span>
              {doctor?.name || '—'}
            </span>
            <span className="detail">
              <span className="detail-label">Date</span>
              {formattedDate}
            </span>
            <span className="detail">
              <span className="detail-label">Time Slot</span>
              {timeSlot}
            </span>
            <span className="detail">
              <span className="detail-label">Visit Type</span>
              {visitType === 'video' ? 'Video' : 'In-person'}
            </span>
            <span className="detail">
              <span className="detail-label">Fee</span>
              ₹ {fee ?? '—'}
            </span>
          </>
        )}
      </div>

      {/* Footer: doctor gets a status dropdown, patient gets a
          Cancel button — shown ONLY while the status is 'booked' */}
      <div className="card-footer">
        {isDoctorMode ? (
          <>
            <label htmlFor={`status-${_id}`} className="status-select-label">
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
          </>
        ) : (
          status === 'booked' ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={updating}
              onClick={handleCancel}
            >
              {updating ? 'Cancelling...' : 'Cancel Appointment'}
            </button>
          ) : (
            <span className="form-hint">
              {status === 'cancelled'
                ? 'This appointment was cancelled.'
                : 'This appointment is in progress or completed.'}
            </span>
          )
        )}
      </div>
    </div>
  );
}

export default AppointmentCard;
