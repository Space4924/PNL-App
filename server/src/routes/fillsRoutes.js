import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import {
  uploadFills,
  listFills,
  clearFills,
  syncFromSheet,
  createFill,
  updateFill,
  deleteFill,
} from "../controllers/fillsController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const router = Router();
router.use(requireAuth);

router.post("/upload", upload.single("file"), uploadFills);
router.post("/sync-sheet", syncFromSheet);
router.get("/", listFills);
router.post("/", createFill);       // manual single-fill entry
router.put("/:id", updateFill);     // edit a manual (or imported) fill
router.delete("/:id", deleteFill);  // delete one fill
router.delete("/", clearFills);     // clear everything

export default router;
