import Alert from "../models/Alert.js";

const getAlerts = async (req, res) => {
  try {
    const limit = Number(req.query.limit || 10);
    const alerts = await Alert.find()
      .sort({ created_at: -1 })
      .limit(limit);
    return res.json(alerts);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const markAlertRead = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }
    alert.is_read = true;
    await alert.save();
    return res.json(alert);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export { getAlerts, markAlertRead };
