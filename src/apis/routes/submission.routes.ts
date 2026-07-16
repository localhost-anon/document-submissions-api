import { Router } from "express";
import {
  createSubmission,
  getSubmissionById,
  updateSubmissionStatus,
  searchSubmissions,
} from "../controllers";
import { validateBody } from "../middlewares/validate-body";
import { CreateSubmissionDto } from "../dtos/create-submission.dto";
import { UpdateStatusDto } from "../dtos/update-status.dto";
import { roleValidator } from "../middlewares/role-validator";

const router = Router();

router.post(
  "/submissions",
  validateBody(CreateSubmissionDto),
  createSubmission,
);
router.get("/submissions/:id", getSubmissionById);
router.patch(
  "/submissions/:id/status",
  roleValidator,
  validateBody(UpdateStatusDto),
  updateSubmissionStatus,
);
router.get("/search", searchSubmissions);
export default router;
