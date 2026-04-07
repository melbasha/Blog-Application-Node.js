const jwt = require('jsonwebtoken');
const User = require('../models/User');

// --- THE PROTECT GUARD (Checks if logged in) ---
exports.protect = async (req, res, next) => {
    try {
        let token;
        
        // 1. Check if the token was sent in the headers
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            // The header looks like "Bearer eyJhbGciOi...", so we split it to just get the token
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({ message: 'You are not logged in! Please log in to get access.' });
        }

        // 2. Verify the token hasn't been tampered with
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 3. Find the user in the database using the ID inside the token
        const currentUser = await User.findById(decoded.id);
        
        if (!currentUser) {
            return res.status(401).json({ message: 'The user belonging to this token no longer exists.' });
        }

        // 4. Attach the user data to the request object so the next functions can use it!
        req.user = currentUser;
        
        // Let the user pass to the next function
        next(); 
    } catch (err) {
        res.status(401).json({ message: 'Invalid token or token has expired.' });
    }
};

// --- THE ROLE GUARD (Checks if admin/super-admin) ---
exports.restrictTo = (...roles) => {
    // We return a middleware function
    return (req, res, next) => {
        // req.user was attached by the 'protect' function right above this!
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'You do not have permission to perform this action.' });
        }
        next();
    };
};