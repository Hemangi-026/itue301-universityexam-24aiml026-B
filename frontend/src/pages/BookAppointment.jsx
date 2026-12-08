import { useState, useMemo } from 'react';

// The 8 allowed time slots — matches the Appointment model's enum.
const TIME_SLOTS = [
  '09:00', '09:30',
  '10:00', '10:30',
  '11:00', '11:30',
  '12:00', '12:30',
];

// Visit types offered by the clinic.
const VISIT_TYPES = [
  { value: 'in-person', label: 'In-person' },
  { value: 'video',     label: 'Video' },
];

// Placeholder doctor list — will be replaced by data fetched from the
// backend (doctorService.getDoctors()) once the API is connected.
// Shape per doctor: { _id, name, specialization, consultationFee }
const doctors = [];

// BookAppointment: the appointment booking form.
// No API call yet — the TODO block inside handleSubmit is where the
// real booking request will go.
function BookAppointment() {
  // --- Form state (all inputs are controlled) --------------------------
  const [values, setValues] = useState({
    doctorId: '',
    date: '',
    timeSlot: '',
    visitType: 'in-person', // default per the model
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Today's date (local timezone) in YYYY-MM-DD — the earliest allowed date.
  const today = new Date().toLocaleDateString('en-CA');

  // --- Validation --------------------------------------------------------
  const validateField = (name, value) => {
    switch (name) {
      case 'doctorId':
        if (!value) return 'Please select a doctor';
        return '';
      case 'date':
        if (!value) return 'Please select a date';
        if (value < today) return 'Appointment date cannot be in the past';
        return '';
      case 'timeSlot':
        if (!value) return 'Please select a time slot';
        return '';
      case 'visitType':
        if (!['in-person', 'video'].includes(value))
          return 'Please choose a visit type';
        return '';
      default:
        return '';
    }
  };

  // Look up the currently selected doctor's base fee.
  // Returns undefined when no doctor is chosen yet.
  const selectedDoctor = useMemo(
    () => doctors.find((d) => d._id === values.doctorId),
    [values.doctorId]
  );

  // The fee is DERIVED, never stored in state:
  //   in-person -> full consultation fee
  //   video     -> 80% of the fee, rounded to the nearest rupee
  const fee = useMemo(() => {
    if (!selectedDoctor) return null;
    if (values.visitType === 'video') {
      return Math.round(selectedDoctor.consultationFee * 0.8);
    }
    return selectedDoctor.consultationFee;
  }, [selectedDoctor, values.visitType]);

  // --- Handlers -----------------------------------------------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (touched[name] || errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {
      doctorId:  validateField('doctorId',  values.doctorId),
      date:      validateField('date',      values.date),
      timeSlot:  validateField('timeSlot',  values.timeSlot),
      visitType: validateField('visitType', values.visitType),
    };
    setErrors(newErrors);
    setTouched({ doctorId: true, date: true, timeSlot: true, visitType: true });

    if (Object.values(newErrors).some((msg) => msg)) return;

    // ---- Future API integration point -------------------------------
    // setSubmitting(true);
    // try {
    //   const payload = { ...values, fee };
    //   await appointmentService.book(payload);   // includes computed fee
    //   // navigate('/appointments') or success toast
    // } catch (err) {
    //   // show slot-taken / server error
    // } finally {
    //   setSubmitting(false);
    // }
    // ------------------------------------------------------------------
    // eslint-disable-next-line no-console
    console.log('Booking form valid, ready for API integration:', values, {
      fee,
    });
  };

  return (
    <div className="page-wrapper">
      <div className="container booking-layout">

        {/* Left: the booking form */}
        <div className="booking-card card">
          <h2>Book an Appointment</h2>
          <p className="auth-subtitle">
            Fill in the details below to reserve your slot
          </p>

          <form onSubmit={handleSubmit} noValidate>

            {/* 1. Doctor dropdown */}
            <div className="form-group">
              <label htmlFor="doctorId" className="form-label">Doctor</label>
              <select
                id="doctorId"
                name="doctorId"
                className={`select ${errors.doctorId ? 'error' : ''}`}
                value={values.doctorId}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">-- Select a doctor --</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.name} — {doctor.specialization}
                  </option>
                ))}
              </select>
              {errors.doctorId && (
                <span className="form-error">{errors.doctorId}</span>
              )}
            </div>

            {/* 2. Appointment date */}
            <div className="form-group">
              <label htmlFor="date" className="form-label">
                Appointment Date
              </label>
              <input
                id="date"
                name="date"
                type="date"
                className={`input ${errors.date ? 'error' : ''}`}
                min={today}
                value={values.date}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.date && <span className="form-error">{errors.date}</span>}
            </div>

            {/* 3. Time slot dropdown */}
            <div className="form-group">
              <label htmlFor="timeSlot" className="form-label">Time Slot</label>
              <select
                id="timeSlot"
                name="timeSlot"
                className={`select ${errors.timeSlot ? 'error' : ''}`}
                value={values.timeSlot}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">-- Select a slot --</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
              {errors.timeSlot && (
                <span className="form-error">{errors.timeSlot}</span>
              )}
              <span className="form-hint">
                Morning slots only (09:00 – 12:30)
              </span>
            </div>

            {/* 4. Visit type — segmented radio buttons */}
            <div className="form-group">
              <span className="form-label">Visit Type</span>
              <div className="visit-type-options" role="radiogroup"
                   aria-label="Visit type">
                {VISIT_TYPES.map((type) => (
                  <label
                    key={type.value}
                    className={`visit-type-option ${
                      values.visitType === type.value ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="visitType"
                      value={type.value}
                      checked={values.visitType === type.value}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <span>{type.label}</span>
                  </label>
                ))}
              </div>
              {errors.visitType && (
                <span className="form-error">{errors.visitType}</span>
              )}
            </div>

            {/* 5. Fee summary — derived, read-only */}
            <div className="fee-summary">
              <div>
                <span className="fee-label">Consultation Fee</span>
                <span className="fee-note">
                  {values.visitType === 'video'
                    ? 'Video consultation (80% of base fee)'
                    : 'In-person consultation'}
                </span>
              </div>
              <span className="fee-amount">
                {fee === null
                  ? '— select a doctor —'
                  : `₹ ${fee}`}
              </span>
            </div>

            {/* 6. Submit */}
            <button
              type="submit"
              className="btn btn-primary btn-lg w-full mt-2"
              disabled={submitting}
            >
              {submitting ? 'Booking...' : 'Book Appointment'}
            </button>
          </form>
        </div>

        {/* Right: info sidebar */}
        <aside className="booking-info">
          <div className="booking-info-card">
            <h3>🩺 How booking works</h3>
            <ol>
              <li>Choose your doctor and a date.</li>
              <li>Pick one of the 8 morning slots.</li>
              <li>Select in-person or video visit.</li>
              <li>Confirm — your slot is reserved.</li>
            </ol>
          </div>
          <div className="booking-info-card">
            <h3>ℹ️ Good to know</h3>
            <ul>
              <li>Video consultations are charged at 80% of the doctor's base fee.</li>
              <li>One slot per doctor, per day, per time.</li>
              <li>You can cancel from My Appointments.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default BookAppointment;
