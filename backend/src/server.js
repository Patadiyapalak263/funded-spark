import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, validateEnv } from './config/env.js';

async function startServer() {
  validateEnv();

  try {
    await connectDB(env.mongodbUri);
    console.log(`MongoDB connected (${env.mongodbUri})`);
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(`Funded Spark API running on http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Closing HTTP server and MongoDB connection...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
