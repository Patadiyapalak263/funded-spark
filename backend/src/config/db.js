import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDbStatus() {
  const code = mongoose.connection.readyState;
  return {
    code,
    state: READY_STATE_LABELS[code] || 'unknown',
    name: mongoose.connection.name || null,
    host: mongoose.connection.host || null,
  };
}

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MongoDB connection URI is required.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
