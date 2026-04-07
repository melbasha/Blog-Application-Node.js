const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

// IMPORT YOUR ROUTES
const authRouter = require('./routes/authRoutes');
const postRouter = require('./routes/postRoutes'); 
const groupRouter = require('./routes/groupRoutes');
// IMPORT YOUR ERROR HANDLERS
const AppError = require('./utils/AppError');
const globalErrorHandler = require('./middleware/errorMiddleware');

const app = express();
app.use(express.json());

// USE YOUR ROUTES
app.use('/api/auth', authRouter);
app.use('/api/posts', postRouter); 
app.use('/api/groups', groupRouter);

// Catch all routes that don't exist (e.g., /api/tacos)
// Catch all routes that don't exist
// Catch all routes that don't exist
app.use((req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// USE THE GLOBAL ERROR HANDLER (MUST BE HERE AT THE END!)
app.use(globalErrorHandler);

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB successfully!');
        app.listen(PORT, () => {
            console.log(`🚀 Server is listening on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log('❌ Database connection failed:', error);
    });