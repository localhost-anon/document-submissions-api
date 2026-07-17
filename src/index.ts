import 'reflect-metadata';
import { createApp } from './app';
import { env } from './config/env';
import { AppDataSource } from './config/dataSource';
import { setupGracefulShutdown } from './lib/helper';
import { logger } from './lib/logger';

async function bootstrap() {
    await AppDataSource.initialize();
    logger.info('Database connection established');

    const app = createApp();
    const server = app.listen(env.port, () => {
        logger.info(`Server is running on port ${env.port}`);
    });

    process.on('unhandledRejection', (reason) => {
        logger.error({ reason }, 'unhandled promise rejection');
    });

    process.on('uncaughtException', (err) => {
        logger.fatal({ err }, 'uncaught exception');
        process.exit(1);
    });

    setupGracefulShutdown(server);
    return server;
}

bootstrap().catch((error) => {
    logger.fatal({ err: error }, 'error during bootstrap');
    process.exit(1);
});