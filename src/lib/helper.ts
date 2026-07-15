import { Server } from "node:http";
import { AppDataSource } from "../config/dataSource";

export const setupGracefulShutdown = (server: Server) => {
  const shutdown = async (signal: string) => {
    console.log(`${signal} received, shutting down gracefully...`);
    server.close(async () => {              // stop taking new connections, let in-flight finish
      try {
        await AppDataSource.destroy();       // close the pool (reverse of startup)
        console.log('Shutdown complete');
        process.exit(0);
      } catch (err) {
        console.error('Error during shutdown:', err);
        process.exit(1);
      }
    });
    server.on('error', (err) => {
      console.error('Server error:', err);
      process.exit(1);
    });
    setTimeout(() => {                        // safety net: force-exit if drain hangs
      console.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000).unref();
  };

  ['SIGTERM', 'SIGINT'].forEach((sig) => process.on(sig, () => shutdown(sig)));
}