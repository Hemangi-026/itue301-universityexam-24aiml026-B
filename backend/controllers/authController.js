const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/token');

// Helper: the user data safe to send to the client (never the password).
const safeUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role
});

// @desc   Register a new patient
// @route  POST /api/v1/auth/register
// @access Public
const register = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        // --- Basic input checks -----------------------------------------
        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, password and phone.'
            });
        }

        // --- Prevent duplicate accounts ---------------------------------
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.'
            });
        }

        // --- Hash the password (10 salt rounds is the standard cost) ---
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // --- Create the user. Role is ALWAYS 'patient' here: the model
        //     default assigns it, and we never read a role from the
        //     request body, so a client cannot self-promote. -----------
        const user = await User.create({
            name,
            email,
            phone,
            password: hashedPassword
            // role omitted on purpose -> defaults to 'patient'
        });

        // 201 = Created. Token + safe details, no password hash.
        return res.status(201).json({
            success: true,
            message: 'Registration successful.',
            token: generateToken(user._id, user.role),
            user: safeUser(user)
        });
    } catch (err) {
        // Mongoose validation errors (bad phone format etc.)
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map((e) => e.message);
            return res.status(400).json({
                success: false,
                message: messages.join(' ')
            });
        }

        console.error('Register error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Server error during registration.'
        });
    }
};

// @desc   Login an existing user
// @route  POST /api/v1/auth/login
// @access Public
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // --- Basic input checks -----------------------------------------
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password.'
            });
        }

        // --- Find the user. The schema sets select: false on the
        //     password, so we must explicitly request it with +password.
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

        // Same message for both cases — never tell an attacker
        // which part of the credentials was wrong.
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // --- Compare the plain password against the stored hash.
        //     bcrypt.compare hashes the input and safely compares. ----
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // 200 = OK. Token + safe details, no password hash.
        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            token: generateToken(user._id, user.role),
            user: safeUser(user)
        });
    } catch (err) {
        console.error('Login error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Server error during login.'
        });
    }
};

module.exports = { register, login };
