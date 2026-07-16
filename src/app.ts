import express, { type Express } from 'express';
import routes from './apis/routes';

export const createApp = () => {
    const app: Express = express();

    app.use(express.json());

    app.use(routes);

    return app;
};