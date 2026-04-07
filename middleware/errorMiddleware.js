module.exports = (err, req, res, next) => {
    // If the error doesn't have a status code, default to 500 (Internal Server Error)
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    // Send the clean JSON response
    res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
        // In a real app, you'd hide the 'stack' (the scary red code lines) in production, 
        // but it's helpful to see it while you are building!
        stack: err.stack 
    });
};