import { Server } from "node:http";
import { AppDataSource } from "../config/dataSource";
import { logger } from "./logger";
import { notificationHub } from "./notification-hub";

export const setupGracefulShutdown = (server: Server) => {
  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully...`);
    notificationHub.closeAll();
    server.close(async () => {              // stop taking new connections, let in-flight finish
      try {
        await AppDataSource.destroy();       // close the pool (reverse of startup)
        logger.info('Shutdown complete');
        process.exit(0);
      } catch (err) {
        logger.error({ err }, 'error during shutdown');
        process.exit(1);
      }
    });
    setTimeout(() => {                        // safety net: force-exit if drain hangs
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000).unref();
  };

  server.on('error', (err) => {
    logger.error({ err }, 'server error');
    process.exit(1);
  });

  ['SIGTERM', 'SIGINT'].forEach((sig) => process.on(sig, () => shutdown(sig)));
}