// StatusBadge: small colored pill showing an appointment's status.
// Reusable anywhere a status appears (doctor panel, patient lists, tables).

// Maps each status to a design-system badge class.
const STATUS_CLASS = {
  booked:          'badge-info',    // blue
  'checked-in':    'badge-success', // green
  'in-consultation': 'badge-warning', // amber
  completed:       'badge-success', // green
  cancelled:       'badge-danger',  // red
};

// Human-readable labels (the enum values use hyphens).
const STATUS_LABEL = {
  booked: 'Booked',
  'checked-in': 'Checked-in',
  'in-consultation': 'In consultation',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

function StatusBadge({ status }) {
  if (!status) return null;

  return (
    <span className={`badge ${STATUS_CLASS[status] || 'badge-info'}`}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}

// Export the label map too — other components (e.g. status dropdowns)
// can reuse the same labels without duplicating them.
export { STATUS_CLASS, STATUS_LABEL };
export default StatusBadge;
