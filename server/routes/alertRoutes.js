import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getAlerts, markAlertRead } from "../controllers/alertController.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getAlerts);
router.patch("/:id/read", markAlertRead);

export default router;
