const express = require('express');
const groupController = require('../controllers/groupController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All group actions require the user to be logged in!
router.use(authMiddleware.protect);

router.route('/')
    .get(groupController.getAllGroups)
    .post(groupController.createGroup);

// Route for adding a user to a specific group
// Expects the group ID in the URL, and the new member's user ID in the body
router.route('/:id/add-member')
    .post(groupController.addMember);

module.exports = router;