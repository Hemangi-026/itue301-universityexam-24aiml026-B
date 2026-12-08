const Doctor = require('../models/Doctor');

// @desc   Get all available doctors (optionally only available ones)
// @route  GET /api/v1/doctors
// @access Public
const getDoctors = async (req, res) => {
    try {
        const filter = req.query.available === 'true' ? { isAvailable: true } : {};
        const doctors = await Doctor.find(filter).sort({ name: 1 });

        return res.status(200).json({
            success: true,
            count: doctors.length,
            doctors
        });
    } catch (err) {
        console.error('Get doctors error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Server error while fetching doctors.'
        });
    }
};

// @desc   Update a doctor's availability
// @route  PATCH /api/v1/doctors/:id/availability
// @access Admin
const updateAvailability = async (req, res) => {
    try {
        const { isAvailable } = req.body;

        if (typeof isAvailable !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'isAvailable must be true or false.'
            });
        }

        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            { isAvailable },
            { new: true, runValidators: true }
        );

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: `Dr. ${doctor.name} is now ${isAvailable ? 'available' : 'unavailable'}.`,
            doctor
        });
    } catch (err) {
        console.error('Update availability error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Server error while updating availability.'
        });
    }
};

module.exports = { getDoctors, updateAvailability };
