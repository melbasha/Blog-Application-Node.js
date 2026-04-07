const express = require('express');
const postController = require('../controllers/postController');
const authMiddleware = require('../middleware/authMiddleware');
// 1. Import your new upload middleware
const uploadMiddleware = require('../middleware/uploadMiddleware'); 

const router = express.Router();

router.route('/')
    .get(postController.getAllPosts)
    .post(
        authMiddleware.protect, 
        uploadMiddleware.uploadPostImages, // 2. Catch the files
        uploadMiddleware.uploadToImageKit, // 3. Upload to cloud
        postController.createPost          // 4. Save to database
    );

router.route('/:id')
    .patch(authMiddleware.protect, postController.updatePost)
    .delete(authMiddleware.protect, postController.deletePost);

module.exports = router;