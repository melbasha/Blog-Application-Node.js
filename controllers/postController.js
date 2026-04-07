const Post = require('../models/Post');

// --- GET ALL POSTS ---
exports.getAllPosts = async (req, res) => {
    try {
        // .sort('-createdAt') puts the newest posts at the top
        // .populate() replaces the author's ID string with their actual username and email!
        const posts = await Post.find()
            .sort('-createdAt')
            .populate('author', 'username email'); 

        res.status(200).json({
            status: 'success',
            results: posts.length,
            data: { posts }
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

// --- CREATE A POST ---
exports.createPost = async (req, res) => {
    try {
        const newPost = await Post.create({
            title: req.body.title,
            content: req.body.content,
            // We get the author ID directly from the security guard (authMiddleware)
            author: req.user._id 
        });

        res.status(201).json({
            status: 'success',
            data: { post: newPost }
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

// --- UPDATE A POST ---
exports.updatePost = async (req, res) => {
    try {
        // 1. Find the post the user wants to update
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // 2. Security Check: Is the logged-in user the author? Or a super-admin?
        if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'super-admin') {
            return res.status(403).json({ message: 'You can only edit your own posts!' });
        }

        // 3. If they pass the check, update the post
        const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });

        res.status(200).json({
            status: 'success',
            data: { post: updatedPost }
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

// --- DELETE A POST ---
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Security Check: Is the logged-in user the author? Or a super-admin?
        if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'super-admin') {
            return res.status(403).json({ message: 'You can only delete your own posts!' });
        }

        await Post.findByIdAndDelete(req.params.id);

        res.status(204).json({
            status: 'success',
            data: null // 204 means "No Content", so we send nothing back on a successful delete
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};