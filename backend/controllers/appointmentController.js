const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

// Doctor-side status flow: exactly one stage forward each update.
const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

// Unique appointment number, e.g. APT-1732-X4F9 (timestamp + random hex)
const generateAppointmentNo = () =>
    `APT-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

// Server-side fee rule: video = 80% of the doctor's fee, rounded.
const calcFee = (consultationFee, visitType) =>
    visitType === 'video'
        ? Math.round(consultationFee * 0.8)
        : consultationFee;

// @desc   Book an appointment (patient only)
// @route  POST /api/v1/appointments
// @access Private (patient)
const bookAppointment = async (req, res) => {
    try {
        const { doctorId, date, timeSlot, visitType } = req.body;

        // --- Validate input ---------------------------------------------
        if (!doctorId || !date || !timeSlot) {
            return res.status(400).json({
                success: false,
                message: 'Please provide doctorId, date and timeSlot.'
            });
        }
        if (!TIME_SLOTS.includes(timeSlot)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid time slot. Choose between 09:00 and 12:30 (30-min steps).'
            });
        }
        if (visitType && !['in-person', 'video'].includes(visitType)) {
            return res.status(400).json({
                success: false,
                message: 'visitType must be "in-person" or "video".'
            });
        }
        const bookingDate = new Date(date);
        if (isNaN(bookingDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format.'
            });
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (bookingDate < today) {
            return res.status(400).json({
                success: false,
                message: 'Appointment date cannot be in the past.'
            });
        }

        // --- Doctor must exist and be available -------------------------
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found.'
            });
        }
        if (!doctor.isAvailable) {
            return res.status(409).json({
                success: false,
                message: `Dr. ${doctor.name} is not available right now.`
            });
        }

        // --- Double-booking prevention: same doctor + date + slot,
        //     ignoring already-cancelled appointments -------------------
        const bookingDayStart = new Date(bookingDate);
        bookingDayStart.setHours(0, 0, 0, 0);
        const bookingDayEnd = new Date(bookingDate);
        bookingDayEnd.setHours(23, 59, 59, 999);

        const clash = await Appointment.findOne({
            doctorId,
            date: { $gte: bookingDayStart, $lte: bookingDayEnd },
            timeSlot,
            status: { $ne: 'cancelled' }
        });

        if (clash) {
            return res.status(409).json({
                success: false,
                message: `Slot ${timeSlot} on ${date} is already booked for Dr. ${doctor.name}.`
            });
        }

        // --- Fee is calculated ON THE SERVER (client value ignored) ---
        const type = visitType || 'in-person';
        const fee = calcFee(doctor.consultationFee, type);

        const appointment = await Appointment.create({
            appointmentNo: generateAppointmentNo(),
            patientId: req.user.id,      // from the JWT, never the body
            doctorId,
            date: bookingDate,
            timeSlot,
            visitType: type,
            fee,
            status: 'booked'
        });

        await appointment.populate([
            { path: 'patientId', select: 'name email phone' },
            { path: 'doctorId', select: 'name specialization consultationFee' }
        ]);

        return res.status(201).json({
            success: true,
            message: 'Appointment booked successfully.',
            appointment
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map((e) => e.message);
            return res.status(400).json({ success: false, message: messages.join(' ') });
        }
        console.error('Book appointment error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Server error while booking the appointment.'
        });
    }
};

// @desc   Get the logged-in patient's appointments
// @route  GET /api/v1/appointments/my
// @access Private (patient)
const getMyAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user.id })
            .populate('doctorId', 'name specialization consultationFee')
            .populate('patientId', 'name email phone')
            .sort({ date: -1 });

        return res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });
    } catch (err) {
        console.error('Get appointments error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Server error while fetching appointments.'
        });
    }
};

// @desc   Cancel an appointment (owner patient only)
// @route  PATCH /api/v1/appointments/:id/cancel
// @access Private (patient, owner only)
const cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found.'
            });
        }

        // Owner check: only the patient who booked it may cancel.
        if (appointment.patientId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden. You can only cancel your own appointments.'
            });
        }

        if (appointment.status === 'cancelled') {
            return res.status(409).json({
                success: false,
                message: 'This appointment is already cancelled.'
            });
        }
        if (['in-consultation', 'completed'].includes(appointment.status)) {
            return res.status(409).json({
                success: false,
                message: `Cannot cancel an appointment that is ${appointment.status.replace('-', ' ')}.`
            });
        }

        appointment.status = 'cancelled';
        await appointment.save();

        return res.status(200).json({
            success: true,
            message: 'Appointment cancelled successfully.',
            appointment
        });
    } catch (err) {
        console.error('Cancel appointment error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Server error while cancelling the appointment.'
        });
    }
};

// @desc   Advance an appointment's status (doctor only, one stage forward)
// @route  PATCH /api/v1/appointments/:id/status
// @access Private (doctor)
const updateStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Please provide the new status.'
            });
        }

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found.'
            });
        }

        // One-stage-forward rule:
        const currentIndex = STATUS_FLOW.indexOf(appointment.status);
        const requestedIndex = STATUS_FLOW.indexOf(status);

        if (requestedIndex === -1) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Allowed: ${STATUS_FLOW.join(', ')}.`
            });
        }
        if (requestedIndex !== currentIndex + 1) {
            return res.status(409).json({
                success: false,
                message: `Status can only move one stage forward: current is "${appointment.status}", next is "${STATUS_FLOW[currentIndex + 1] || 'none (completed)'}".`
            });
        }

        appointment.status = status;
        await appointment.save();

        return res.status(200).json({
            success: true,
            message: `Status updated to "${status}".`,
            appointment
        });
    } catch (err) {
        console.error('Update status error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Server error while updating the status.'
        });
    }
};

module.exports = { bookAppointment, getMyAppointments, cancelAppointment, updateStatus };
