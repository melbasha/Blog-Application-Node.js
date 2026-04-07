const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Helper function to generate a token
const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '90d' // Token expires in 90 days
    });
};

// --- REGISTER A NEW USER ---
exports.register = async (req, res) => {
    try {
        // 1. Create the user using data from the frontend (req.body)
        const newUser = await User.create({
            username: req.body.username,
            email: req.body.email,
            password: req.body.password,
            role: req.body.role // usually defaults to 'user'
        });

        // 2. Generate a token
        const token = signToken(newUser._id);

        // 3. Send the response back
        res.status(201).json({
            status: 'success',
            token,
            data: {
                user: newUser
            }
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

// --- LOGIN EXISTING USER ---
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Check if email and password exist in the request
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        // 2. Check if user exists & password is correct
        const user = await User.findOne({ email });
        
        // Compare the plain text password with the hashed password in DB
        const isMatch = user ? await bcrypt.compare(password, user.password) : false;

        if (!user || !isMatch) {
            return res.status(401).json({ message: 'Incorrect email or password' });
        }

        // 3. If everything is ok, send token to client
        const token = signToken(user._id);
        
        res.status(200).json({
            status: 'success',
            token,
            data: {
                user
            }
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};