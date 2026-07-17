import { Router } from 'express';
import { getHealth, getReadiness } from '../controllers';

const router = Router();

router.get('/health', getHealth);
router.get('/health/ready', getReadiness);

export default router;