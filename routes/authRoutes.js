const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

// When a POST request hits /register, run the register function
router.post('/register', authController.register);

// When a POST request hits /login, run the login function
router.post('/login', authController.login);

module.exports = router;