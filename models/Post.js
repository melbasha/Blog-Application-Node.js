const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    images: [{
        type: String // We will store the ImageKit URLs here
    }],
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Links to the User model
        required: true
    },
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group' // Links to the Group model (optional, as some posts might be global)
    }
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);