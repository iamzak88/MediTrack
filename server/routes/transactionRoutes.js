import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { createTransaction, getTransactionsByDrug, getRecentTransactions } from "../controllers/transactionController.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", roleMiddleware("admin", "pharmacist", "distributor"), createTransaction);
router.get("/recent", getRecentTransactions);
router.get("/:drugId", getTransactionsByDrug);

export default router;
