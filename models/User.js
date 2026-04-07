const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'super-admin'],
        default: 'user'
    }
}, { timestamps: true }); // This automatically adds createdAt and updatedAt dates!

// Hash the password BEFORE saving it to the database
userSchema.pre('save', async function() {
    // If the password wasn't changed, skip this
    if (!this.isModified('password')) return;
    
    // Scramble the password
    this.password = await bcrypt.hash(this.password, 12);
});

module.exports = mongoose.model('User', userSchema);