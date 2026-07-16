import { Router } from 'express';
import { createSubmission } from '../controllers';
import { validateBody } from '../middlewares/validate-body';
import { CreateSubmissionDto } from '../dtos/create-submission.dto';
import { getSubmissionById } from '../controllers/submission.controller';

const router = Router();

router.post('/submissions', validateBody(CreateSubmissionDto), createSubmission);
router.get('/submissions/:id', getSubmissionById);

export default router;