const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config');

let upload;

if (config.useAws) {
  // ── AWS S3 MODE ──────────────────────────────────────────────
  try {
    const { S3Client } = require('@aws-sdk/client-s3');
    const multerS3 = require('multer-s3');

    const s3 = new S3Client({
      region: config.aws.region,
      credentials: {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
      },
    });

    upload = multer({
      storage: multerS3({
        s3,
        bucket: config.aws.s3Bucket,
        metadata: (req, file, cb) => cb(null, { fieldName: file.fieldname }),
        key: (req, file, cb) => {
          const uniqueName = `resumes/${Date.now()}-${file.originalname}`;
          cb(null, uniqueName);
        },
      }),
      fileFilter: pdfFilter,
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    });

    console.log('📦 Storage: AWS S3');
  } catch (err) {
    console.error('❌ Failed to initialize S3 storage:', err.message);
    process.exit(1);
  }
} else {
  // ── LOCAL DISK MODE ──────────────────────────────────────────
  const uploadDir = path.join(__dirname, '..', config.storage.uploadDir);

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`📁 Created upload dir: ${uploadDir}`);
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  });

  upload = multer({
    storage,
    fileFilter: pdfFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  console.log('💾 Storage: Local Disk');
}

function pdfFilter(req, file, cb) {
  const allowed = ['application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and Word documents are allowed'), false);
  }
}

/**
 * Returns the public URL for a stored file.
 * Local: relative path. AWS: full S3 URL.
 */
function getFileUrl(req, fileOrKey) {
  if (config.useAws) {
    return fileOrKey; // multer-s3 sets file.location
  }
  const filename = typeof fileOrKey === 'string' ? fileOrKey : fileOrKey.filename;
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
}

module.exports = { upload, getFileUrl };
