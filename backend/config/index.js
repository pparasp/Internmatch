require('dotenv').config();

const config = {
  app: {
    port: process.env.PORT || 5000,
    env: process.env.NODE_ENV || 'development',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  },

  // THE MASTER SWITCH
  useAws: process.env.USE_AWS === 'true',

  db: {
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/internmatch',
  },

  auth: {
    jwtSecret: process.env.JWT_SECRET || 'fallback_dev_secret_do_not_use_in_prod',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  storage: {
    uploadDir: process.env.UPLOAD_DIR || 'uploads',
  },

  aws: {
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    s3Bucket: process.env.AWS_S3_BUCKET,
    cognitoUserPoolId: process.env.AWS_COGNITO_USER_POOL_ID,
    cognitoClientId: process.env.AWS_COGNITO_CLIENT_ID,
    sesFromEmail: process.env.AWS_SES_FROM_EMAIL,
    dynamoLogsTable: process.env.AWS_DYNAMODB_LOGS_TABLE || 'internmatch-logs',
  },
};

// Validate AWS config if AWS mode is enabled
if (config.useAws) {
  const requiredAws = ['AWS_REGION', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'];
  const missing = requiredAws.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`❌ AWS mode enabled but missing env vars: ${missing.join(', ')}`);
    process.exit(1);
  }
  console.log('☁️  Running in AWS mode');
} else {
  console.log('💻 Running in LOCAL mode (no AWS required)');
}

module.exports = config;
