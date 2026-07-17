import { Router } from "express";
import { roleValidator } from "../middlewares/role-validator";
import { subscribeToEvents } from "../controllers";

const router = Router();

router.get("/events", roleValidator, subscribeToEvents);

export default router;
