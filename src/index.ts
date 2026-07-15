import 'reflect-metadata';
import { createApp } from './app';
import { env } from './config/env';
import { AppDataSource } from './config/dataSource';
import { setupGracefulShutdown } from './lib/helper';

async function bootstrap() {
    await AppDataSource.initialize();
    console.log('Database connection established');

    const app = createApp();
    const server = app.listen(env.port, () => {
        console.log(`Server is running on port ${env.port}`);
    });

    process.on('unhandledRejection', (reason) => {
        console.error('Unhandled promise rejection:', reason);
    });

    process.on('uncaughtException', (reason) => {
        console.error('Uncaught exception:', reason);
        process.exit(1);
    });

    setupGracefulShutdown(server);
    return server;
}

bootstrap().catch((error) => {
    console.error('Error during bootstrap:', error);
    process.exit(1);
});