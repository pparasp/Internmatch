const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

const config = require('./config');
const connectDB = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const internshipRoutes = require('./routes/internships');
const applicationRoutes = require('./routes/applications');
const resumeRoutes = require('./routes/resume');

const app = express();
const server = http.createServer(app);

// ── Socket.IO (real-time notifications) ─────────────────────
const io = new Server(server, {
  cors: { origin: config.app.clientUrl, methods: ['GET', 'POST'] },
});

const connectedUsers = new Map();

io.on('connection', (socket) => {
  socket.on('authenticate', (userId) => {
    connectedUsers.set(userId, socket.id);
    socket.join(`user:${userId}`);
  });

  socket.on('disconnect', () => {
    for (const [userId, socketId] of connectedUsers) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        break;
      }
    }
  });
});

// Export io for use in controllers
app.set('io', io);

// ── Security Middleware ──────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.app.clientUrl, credentials: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api/', limiter);

// Auth routes get stricter limits
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ── General Middleware ───────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
if (config.app.env !== 'test') app.use(morgan('dev'));

// ── Static Files (local mode only) ──────────────────────────
if (!config.useAws) {
  app.use('/uploads', express.static(path.join(__dirname, config.storage.uploadDir)));
}

// ── Health Check ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: config.useAws ? 'aws' : 'local',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// ── API Routes ───────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/resume', resumeRoutes);

// ── 404 & Error Handler ──────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────
const start = async () => {
  await connectDB();

  server.listen(config.app.port, () => {
    console.log(`\n🚀 InternMatch API running on port ${config.app.port}`);
    console.log(`   Mode:    ${config.useAws ? '☁️  AWS' : '💻 Local'}`);
    console.log(`   Env:     ${config.app.env}`);
    console.log(`   Health:  http://localhost:${config.app.port}/health\n`);
  });
};

start().catch((err) => {
  console.error('❌ Server failed to start:', err);
  process.exit(1);
});

module.exports = { app, server };
