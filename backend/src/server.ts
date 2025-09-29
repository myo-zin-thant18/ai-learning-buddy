import app from './app.js';
import 'dotenv/config';
import pino from 'pino';

const logger = pino(
  process.env.LOG_PRETTY === 'true'
    ? {
        level: process.env.LOG_LEVEL || 'info',
        transport: { target: 'pino-pretty' },
      }
    : {
        level: process.env.LOG_LEVEL || 'info',
      }
);

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, (): void => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📡 Health check available at http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', (): void => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close((): void => {
    logger.info('Process terminated');
  });
});

process.on('SIGINT', (): void => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close((): void => {
    logger.info('Process terminated');
  });
});

export default server;
