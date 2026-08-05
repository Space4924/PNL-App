import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getPrices, upsertPrice, deletePrice, syncPricesFromApi } from "../controllers/pricesController.js";

const router = Router();
router.use(requireAuth);

router.get("/", getPrices);
router.put("/", upsertPrice); // body: { prefix, price } — manual entry
router.delete("/:prefix", deletePrice);
router.post("/sync", syncPricesFromApi); // scaffolded for your future market-data API

export default router;
