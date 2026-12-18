import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';

const normalizeOrigin = (origin) => String(origin || '').trim().replace(/\/+$/, '');

const DEFAULT_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];

const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(normalizeOrigin)
  .filter((origin) => origin && origin !== '*');

const allowedOrigins = Array.from(
  new Set([
    ...configuredOrigins,
    ...(nodeEnv !== 'production' ? DEFAULT_DEV_ORIGINS : []),
  ])
);

const DEV_LOCAL_ORIGIN_REGEX =
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i;

/**
 * Validates whether a request Origin is allowed for CORS / Socket.io.
 */
export const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const normalized = normalizeOrigin(origin);
  if (allowedOrigins.includes(normalized)) return true;
  if (nodeEnv !== 'production' && DEV_LOCAL_ORIGIN_REGEX.test(normalized)) return true;
  return false;
};

/**
 * Centralized environment configuration with safe defaults for local development.
 */
const env = {
  port: Number(process.env.PORT) || 8000,
  nodeEnv,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/imovies',
  jwtSecret: process.env.JWT_SECRET || 'imovies_dev_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  allowedOrigins,
  razorpayKeyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
  razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@imovies.com',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin@1234',
};

export const hasRazorpayCredentials = () =>
  Boolean(
    env.razorpayKeyId &&
      env.razorpayKeySecret &&
      !env.razorpayKeyId.includes('placeholder') &&
      !env.razorpayKeySecret.includes('placeholder')
  );

export default env;
