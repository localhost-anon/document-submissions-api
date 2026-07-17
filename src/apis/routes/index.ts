import { Router } from 'express';
import healthRoutes from './health.routes';
import submissionRoutes from './submission.routes';
import eventsRoutes from './events.routes';

const router = Router();
router.use(healthRoutes);
router.use(submissionRoutes);
router.use(eventsRoutes);

export default router;