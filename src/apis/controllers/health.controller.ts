import type { Request, Response } from 'express';
import { AppDataSource } from '../../config/dataSource';
import { getLogger } from '../../lib/request-context';

export const getHealth = (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
  });
};

export const getReadiness = async (_req: Request, res: Response) => {
  try {
    await AppDataSource.query('SELECT 1');
    res.json({ status: 'ready' });
  } catch (err) {
    getLogger().error({ err }, 'readiness check failed');
    res.status(503).json({ status: 'not_ready' });
  }
};