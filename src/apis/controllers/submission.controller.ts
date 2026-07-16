import type { Request, Response } from 'express';

export const createSubmission = (req: Request, res: Response) => {
  res.status(201).json(req.body);
};