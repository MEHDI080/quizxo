import app from './app';
import { config, validateEnv } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import redisClient from './config/redis';

async function startServer() {
  try {
    validateEnv();
    console.log('✅ Environment variables validated');

    await connectDatabase();

    const server = app.listen(config.port, () => {
      console.log(`🚀 Server running on port ${config.port}`);
      console.log(`📝 Environment: ${config.nodeEnv}`);
      console.log(`🌐 API: http://localhost:${config.port}/api`);
    });

    const gracefulShutdown = async (signal: string) => {
      console.log(`\n${signal} received. Starting graceful shutdown...`);
      
      server.close(async () => {
        console.log('HTTP server closed');
        
        await disconnectDatabase();
        await redisClient.quit();
        
        console.log('✅ Graceful shutdown completed');
        process.exit(0);
      });

      setTimeout(() => {
        console.error('⚠️ Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
