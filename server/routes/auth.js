const express = require('express');
const { register, login } = require('../controllers/authController');
const rateLimit = require('express-rate-limit');

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 auth requests per window
    validate: { forwardedHeader: false },
    message: 'Too many requests from this IP, please try again after 15 minutes'
});

router.post('/signup', authLimiter, register);
router.post('/login', authLimiter, login);

module.exports = router;
