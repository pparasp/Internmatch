const config = require('../config');

let logger;

if (config.useAws) {
  // ── AWS DYNAMODB MODE ────────────────────────────────────────
  try {
    const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
    const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
    const { v4: uuidv4 } = require('uuid');

    const ddbClient = new DynamoDBClient({
      region: config.aws.region,
      credentials: {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
      },
    });
    const ddb = DynamoDBDocumentClient.from(ddbClient);

    logger = {
      name: 'dynamodb',

      async log({ level, message, userId, meta = {} }) {
        try {
          await ddb.send(new PutCommand({
            TableName: config.aws.dynamoLogsTable,
            Item: {
              id: uuidv4(),
              level,
              message,
              userId: userId || 'system',
              meta: JSON.stringify(meta),
              timestamp: new Date().toISOString(),
              ttl: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days
            },
          }));
        } catch (err) {
          console.error('DynamoDB log error:', err.message);
        }
      },

      info: (msg, userId, meta) => logger.log({ level: 'info', message: msg, userId, meta }),
      warn: (msg, userId, meta) => logger.log({ level: 'warn', message: msg, userId, meta }),
      error: (msg, userId, meta) => logger.log({ level: 'error', message: msg, userId, meta }),
    };

    console.log('📊 Logger: AWS DynamoDB');
  } catch (err) {
    console.error('❌ Failed to initialize DynamoDB logger:', err.message);
    process.exit(1);
  }
} else {
  // ── LOCAL MONGODB MODE ───────────────────────────────────────
  // Log model is defined in models/Log.js - lazy-require to avoid circular deps
  logger = {
    name: 'mongodb',

    async log({ level, message, userId, meta = {} }) {
      try {
        const Log = require('../models/Log');
        await Log.create({
          level,
          message,
          userId: userId || null,
          meta,
          timestamp: new Date(),
        });
      } catch (err) {
        // Fallback to console if DB not ready
        console[level === 'error' ? 'error' : 'log'](`[${level.toUpperCase()}] ${message}`, meta);
      }
    },

    info: (msg, userId, meta) => logger.log({ level: 'info', message: msg, userId, meta }),
    warn: (msg, userId, meta) => logger.log({ level: 'warn', message: msg, userId, meta }),
    error: (msg, userId, meta) => logger.log({ level: 'error', message: msg, userId, meta }),
  };

  console.log('📊 Logger: MongoDB');
}

module.exports = logger;
