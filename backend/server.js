import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { env, validateEnv, isCloudinaryConfigured } from './src/config/env.js';
import { connectDB, getDBStatus } from './src/config/db.js';
import authRoutes from './src/routes/auth.routes.js';
import postRoutes from './src/routes/post.routes.js';
import userRoutes from './src/routes/user.routes.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js';

validateEnv();

const app = express();

// Trust the first proxy hop on hosts like Render so rate limiting reads the client IP.
if (env.isProduction) {
  app.set('trust proxy', 1);
}

// Security headers (crossOriginResourcePolicy loosened so browsers can display hosted images cleanly).
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS allowlist derived from CLIENT_URL (supports comma-separated origins).
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, health checks, Postman) with no Origin header.
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (env.clientOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

if (!env.isProduction) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('tiny'));
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Health check endpoint used by Render / uptime monitors.
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    environment: env.nodeEnv,
    database: getDBStatus(),
    cloudinaryConfigured: isCloudinaryConfigured(),
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`[server] Running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
      console.log(`[server] Allowed CORS origins: ${env.clientOrigins.join(', ')}`);
      if (!isCloudinaryConfigured()) {
        console.warn(
          '[server] Cloudinary is not configured — text posts work, image uploads will return 503.'
        );
      }
    });
  } catch (err) {
    console.error('[server] Failed to start:', err.message);
    process.exit(1);
  }
};

startServer();
