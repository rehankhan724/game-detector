const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { verifyAccessToken } = require('../middleware/authMiddleware');

// POST /api/upload - Upload a single image
router.post('/', verifyAccessToken, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Return the Cloudinary URL and filename
    res.json({
      url: req.file.path, // Cloudinary URL
      filename: req.file.filename, // Cloudinary public_id
      originalName: req.file.originalname,
      size: req.file.size,
      format: req.file.format
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large. Maximum size is 5MB.' });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Too many files uploaded.' });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Unexpected file field.' });
    }
  } else if (error) {
    // Handle custom file filter errors
    if (error.message.includes('Invalid file type')) {
      return res.status(400).json({ error: error.message });
    }
  }
  
  console.error('Upload middleware error:', error);
  res.status(500).json({ error: 'Internal server error during upload' });
});

module.exports = router;
