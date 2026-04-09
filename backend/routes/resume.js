const express = require('express');
const router = express.Router();
const { uploadResume, deleteResume } = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');

router.post('/upload', protect, uploadResume);
router.delete('/', protect, deleteResume);

module.exports = router;
