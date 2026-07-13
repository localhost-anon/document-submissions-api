import express, { type Express, type Request, type Response } from 'express';

export const createApp = () => {
    const app: Express = express();

    app.use(express.json());

    app.get('/health', (req: Request, res: Response) => {
        res.json({
            status: 'ok',
        });
    });

    return app;
};