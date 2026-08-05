import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getTrades } from "../controllers/tradesController.js";

const router = Router();
router.use(requireAuth);

router.get("/", getTrades);

export default router;
