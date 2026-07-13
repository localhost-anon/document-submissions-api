import 'reflect-metadata';
import { createApp } from './app';
import { env } from './config/env';

const app = createApp();
app.listen(env.port, () => {
    console.log(`Server is running on port ${env.port}`);
}).on('error', (error) => {
    console.error('Error starting the server:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});