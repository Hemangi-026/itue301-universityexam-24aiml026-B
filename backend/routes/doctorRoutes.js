const express = require('express');
const { getDoctors, updateAvailability } = require('../controllers/doctorController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/v1/doctors — public list of doctors
router.get('/', getDoctors);

// PATCH /api/v1/doctors/:id/availability — admin only
router.patch('/:id/availability', auth, authorize('admin'), updateAvailability);

module.exports = router;
