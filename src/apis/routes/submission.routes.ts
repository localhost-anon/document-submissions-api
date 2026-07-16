import { Router } from 'express';
import { createSubmission } from '../controllers';
import { validateBody } from '../middlewares/validate-body';
import { CreateSubmissionDto } from '../dtos/create-submission.dto';

const router = Router();
router.post('/submissions', validateBody(CreateSubmissionDto), createSubmission);

export default router;