import express, { type Express } from 'express';
import routes from './apis/routes';
import { errorHandler } from './apis/middlewares/error-handler';
import { requestContext } from './apis/middlewares/request-context';

export const createApp = () => {
    const app: Express = express();

    app.use(requestContext);

    app.use(express.json());

    app.use(routes);

    app.use(errorHandler);

    return app;
};