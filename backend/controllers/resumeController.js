const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const { upload, getFileUrl } = require('../utils/storage');
const config = require('../config');
const logger = require('../utils/logger');

// Simple resume text parser
const parseResume = async (filePath) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) return null;
    const pdfParse = require('pdf-parse');
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    const text = data.text.toLowerCase();

    // Skill extraction heuristic
    const commonSkills = [
      'javascript', 'python', 'java', 'react', 'node.js', 'sql', 'mongodb',
      'aws', 'docker', 'git', 'typescript', 'vue', 'angular', 'graphql',
      'machine learning', 'data analysis', 'figma', 'excel', 'tableau',
      'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin', 'go', 'rust',
    ];
    const extractedSkills = commonSkills.filter((s) => text.includes(s));

    return { extractedSkills, wordCount: data.numpages, text: data.text.substring(0, 500) };
  } catch {
    return null;
  }
};

// @POST /api/resume/upload
const uploadResume = [
  upload.single('resume'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
      }

      const fileUrl = config.useAws
        ? req.file.location  // S3 URL
        : getFileUrl(req, req.file);

      // Parse resume if local PDF
      let parsedData = null;
      if (!config.useAws && req.file.mimetype === 'application/pdf') {
        parsedData = await parseResume(req.file.path);
      }

      const user = await User.findByIdAndUpdate(
        req.user._id,
        {
          'resume.filename': req.file.originalname,
          'resume.url': fileUrl,
          'resume.uploadedAt': new Date(),
          'resume.parsed': !!parsedData,
          'resume.parsedData': parsedData,
          ...(parsedData?.extractedSkills?.length && {
            $addToSet: { 'profile.skills': { $each: parsedData.extractedSkills } },
          }),
        },
        { new: true }
      );

      await logger.info('Resume uploaded', req.user._id, { filename: req.file.originalname });

      res.json({
        success: true,
        message: 'Resume uploaded successfully',
        data: {
          url: fileUrl,
          filename: req.file.originalname,
          parsedSkills: parsedData?.extractedSkills || [],
        },
        user: user.toSafeObject(),
      });
    } catch (err) {
      next(err);
    }
  },
];

// @DELETE /api/resume
const deleteResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    // Delete local file if in local mode
    if (!config.useAws && user.resume?.filename) {
      const filePath = path.join(__dirname, '..', config.storage.uploadDir, user.resume.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    user.resume = {};
    await user.save();

    res.json({ success: true, message: 'Resume deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadResume, deleteResume };
