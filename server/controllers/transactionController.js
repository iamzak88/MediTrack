import Transaction from "../models/Transaction.js";
import Drug from "../models/Drug.js";
import Alert from "../models/Alert.js";
import mlClient from "../utils/mlClient.js";

const createAnomalyAlert = async (drug, history) => {
  try {
    const response = await mlClient.post("/detect/anomaly", {
      drug_name: drug.drug_name,
      sales_history: history
    });
    if (response.data?.is_anomaly) {
      await Alert.create({
        type: "ANOMALY_DETECTED",
        drug_id: drug._id,
        message: `${drug.drug_name} sales anomaly detected`,
        severity: "medium"
      });
    }
  } catch {
    return null;
  }
};

const createTransaction = async (req, res) => {
  try {
    const { drug_id, transaction_type, quantity, supplier, location } = req.body;
    const drug = await Drug.findById(drug_id);
    if (!drug) {
      return res.status(404).json({ message: "Drug not found" });
    }
    const updatedQuantity =
      transaction_type === "inbound"
        ? drug.quantity + quantity
        : drug.quantity - quantity;
    drug.quantity = Math.max(updatedQuantity, 0);
    await drug.save();
    const transaction = await Transaction.create({
      drug_id,
      transaction_type,
      quantity,
      supplier,
      location,
      qr_code: `${drug.batch_number}-${Date.now()}`,
      performed_by: req.user._id
    });
    const recent = await Transaction.find({ drug_id })
      .sort({ timestamp: -1 })
      .limit(14);
    const history = recent
      .map((tx) => ({
        date: tx.timestamp.toISOString().slice(0, 10),
        quantity_sold: tx.quantity
      }))
      .reverse();
    if (history.length >= 2) {
      await createAnomalyAlert(drug, history);
    }
    return res.status(201).json(transaction);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getTransactionsByDrug = async (req, res) => {
  try {
    const transactions = await Transaction.find({ drug_id: req.params.drugId })
      .populate("performed_by", "name role")
      .sort({ timestamp: -1 });
    return res.json(transactions);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getRecentTransactions = async (req, res) => {
  try {
    const limit = Number(req.query.limit || 10);
    const transactions = await Transaction.find()
      .populate("drug_id", "drug_name batch_number")
      .populate("performed_by", "name role")
      .sort({ timestamp: -1 })
      .limit(limit);
    return res.json(transactions);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export { createTransaction, getTransactionsByDrug, getRecentTransactions };
