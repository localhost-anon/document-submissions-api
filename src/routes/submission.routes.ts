import { Router } from 'express';
import { createSubmission } from '../controllers';

const router = Router();
router.post('/submissions', createSubmission);

export default router;