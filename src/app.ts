import express, { type Express } from 'express';
import routes from './apis/routes';
import { errorHandler } from './apis/middlewares/error-handler';

export const createApp = () => {
    const app: Express = express();

    app.use(express.json());

    app.use(routes);

    app.use(errorHandler);

    return app;
};