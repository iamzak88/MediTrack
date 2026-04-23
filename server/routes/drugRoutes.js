import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { createDrug, getDrugs, updateDrug, deleteDrug } from "../controllers/drugController.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", roleMiddleware("admin", "pharmacist"), createDrug);
router.get("/", getDrugs);
router.put("/:id", roleMiddleware("admin", "pharmacist"), updateDrug);
router.delete("/:id", roleMiddleware("admin"), deleteDrug);

export default router;
