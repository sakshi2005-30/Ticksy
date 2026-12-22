import { Router } from "express";
import {
  createSession,
  deleteSession,
  getSessions,
} from "../controllers/sessionController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/", getSessions);
router.post("/", createSession);
router.delete("/:id", deleteSession);

export default router;
