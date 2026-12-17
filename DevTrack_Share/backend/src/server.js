import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env, validateRuntimeEnv } from './config/env.js';

const startServer = async () => {
  validateRuntimeEnv();
  await connectDatabase();
  console.log('Connected to MongoDB');

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`DevTrack API listening on http://localhost:${env.port}`);
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}. Closing HTTP server...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((err) => {
  console.error('Failed to start DevTrack server:', err.message);
  process.exit(1);
});
