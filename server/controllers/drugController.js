import Drug from "../models/Drug.js";
import Alert from "../models/Alert.js";
import Transaction from "../models/Transaction.js";
import mlClient from "../utils/mlClient.js";

const createAlertIfLowStock = async (drug) => {
  if (drug.quantity < drug.threshold) {
    await Alert.create({
      type: "LOW_STOCK",
      drug_id: drug._id,
      message: `${drug.drug_name} below threshold (${drug.quantity})`,
      severity: "high"
    });
  }
};

const getAvgDailySales = async (drugId) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const transactions = await Transaction.find({
    drug_id: drugId,
    transaction_type: "outbound",
    timestamp: { $gte: since }
  });
  const total = transactions.reduce((sum, tx) => sum + tx.quantity, 0);
  return Math.max(1, total / 30);
};

const createExpiryRiskAlert = async (drug) => {
  try {
    const avgDailySales = await getAvgDailySales(drug._id);
    const response = await mlClient.post("/predict/expiry-risk", {
      expiry_date: drug.expiry_date.toISOString().slice(0, 10),
      current_stock: drug.quantity,
      avg_daily_sales: avgDailySales
    });
    if (response.data?.risk_level === "HIGH") {
      await Alert.create({
        type: "EXPIRY_RISK",
        drug_id: drug._id,
        message: `${drug.drug_name} expiry risk is HIGH`,
        severity: "high"
      });
    }
  } catch {
    return null;
  }
};

const createDrug = async (req, res) => {
  try {
    const drug = await Drug.create(req.body);
    await createAlertIfLowStock(drug);
    await createExpiryRiskAlert(drug);
    return res.status(201).json(drug);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getDrugs = async (req, res) => {
  try {
    const { search, category, supplier } = req.query;
    const query = {};
    if (search) {
      query.drug_name = { $regex: search, $options: "i" };
    }
    if (category) {
      query.category = category;
    }
    if (supplier) {
      query.supplier = supplier;
    }
    const drugs = await Drug.find(query).sort({ created_at: -1 });
    return res.json(drugs);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateDrug = async (req, res) => {
  try {
    const drug = await Drug.findById(req.params.id);
    if (!drug) {
      return res.status(404).json({ message: "Drug not found" });
    }
    Object.assign(drug, req.body);
    await drug.save();
    await createAlertIfLowStock(drug);
    await createExpiryRiskAlert(drug);
    return res.json(drug);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteDrug = async (req, res) => {
  try {
    const drug = await Drug.findById(req.params.id);
    if (!drug) {
      return res.status(404).json({ message: "Drug not found" });
    }
    await drug.deleteOne();
    return res.json({ message: "Drug deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export { createDrug, getDrugs, updateDrug, deleteDrug };
