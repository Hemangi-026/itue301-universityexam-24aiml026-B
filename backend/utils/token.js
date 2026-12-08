const jwt = require('jsonwebtoken');

// Generate a signed JWT for a user.
// Payload contains only the user's MongoDB id and role — never the
// password or anything sensitive.
const generateToken = (id, role) => {
    return jwt.sign(
        { id, role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
};

module.exports = generateToken;
