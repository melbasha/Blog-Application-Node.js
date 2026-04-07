const multer = require('multer');
const ImageKit = require('imagekit');

// 1. Initialize ImageKit with your secrets
const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

// 2. Configure Multer to hold files in memory
const multerStorage = multer.memoryStorage();

// 3. Create a filter to ensure users only upload images (no PDFs, etc.)
const multerFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image')) {
        cb(null, true);
    } else {
        cb(new Error('Not an image! Please upload only images.'), false);
    }
};

const upload = multer({
    storage: multerStorage,
    fileFilter: multerFilter
});

// 4. Middleware to catch the file(s) from the request
// .array('images', 5) means we expect a field named 'images' with up to 5 files
exports.uploadPostImages = upload.array('images', 5);

// 5. Middleware to upload those files to ImageKit
exports.uploadToImageKit = async (req, res, next) => {
    // If no files were uploaded, just move to the next function
    if (!req.files || req.files.length === 0) return next();

    try {
        // We need to upload all files, so we map over them and create an array of upload promises
        const uploadPromises = req.files.map(file => {
            return imagekit.upload({
                file: file.buffer, // The actual file data from Multer
                fileName: `post-${Date.now()}-${file.originalname}`, // Give it a unique name
                folder: '/blog_posts' // Keeps your ImageKit dashboard organized
            });
        });

        // Wait for all images to finish uploading
        const uploadResults = await Promise.all(uploadPromises);

        // Extract just the URLs from the ImageKit response
        const imageUrls = uploadResults.map(result => result.url);

        // Attach the new URLs to the req.body so the PostController can save them to MongoDB!
        req.body.images = imageUrls;

        next();
    } catch (error) {
        return res.status(500).json({ message: 'Error uploading images', error: error.message });
    }
};