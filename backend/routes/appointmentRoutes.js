const express = require('express');
const {
    bookAppointment,
    getMyAppointments,
    cancelAppointment,
    updateStatus
} = require('../controllers/appointmentController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// All appointment routes require a valid JWT
router.use(auth);

// POST /api/v1/appointments — book (patient only)
router.post('/', authorize('patient'), bookAppointment);

// GET /api/v1/appointments/my — the patient's own list
router.get('/my', authorize('patient'), getMyAppointments);

// PATCH /api/v1/appointments/:id/cancel — cancel (patient, owner)
router.patch('/:id/cancel', authorize('patient'), cancelAppointment);

// PATCH /api/v1/appointments/:id/status — advance status (doctor only)
router.patch('/:id/status', authorize('doctor'), updateStatus);

module.exports = router;
