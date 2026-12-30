import dotenv from 'dotenv';

dotenv.config();

const parseClientUrls = (raw) => {
  if (!raw) return ['http://localhost:5173'];
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/funded-spark',
  jwtSecret: process.env.JWT_SECRET || 'funded-spark-dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: parseClientUrls(process.env.CLIENT_URL),
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,
};

export function validateEnv() {
  if (env.nodeEnv === 'production') {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters in production.');
    }
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is required in production.');
    }
  }
}
