const express = require('express');
const { register, login } = require('../controllers/authController');

// Small standalone router. Mounted at /api/v1/auth in server.js.
const router = express.Router();

// POST /api/v1/auth/register  — create a patient account
router.post('/register', register);

// POST /api/v1/auth/login     — authenticate and receive a JWT
router.post('/login', login);

module.exports = router;
