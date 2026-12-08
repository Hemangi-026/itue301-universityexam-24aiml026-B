// appointmentService: appointment-related API calls.
import api from './api';

// POST /appointments — books a slot.
// Payload: { doctorId, date, timeSlot, visitType }
// The backend computes the fee server-side.
const book = async (payload) => {
  const data = await api.post('/appointments', payload);
  return data; // { success, message, appointment }
};

// GET /appointments/my — the logged-in patient's appointments.
const getMy = async () => {
  const data = await api.get('/appointments/my');
  return data; // { success, count, appointments }
};

// PATCH /appointments/:id/cancel
const cancel = async (id) => {
  const data = await api.patch(`/appointments/${id}/cancel`);
  return data;
};

export default { book, getMy, cancel };
