import { useEffect, useMemo, useState } from "react";
import api from "../utils/api.js";
import Spinner from "../components/Spinner.jsx";

const Transactions = () => {
  const [drugs, setDrugs] = useState([]);
  const [selectedDrug, setSelectedDrug] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    drug_id: "",
    transaction_type: "inbound",
    quantity: 0,
    supplier: "",
    location: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const drugsRes = await api.get("/drugs");
      setDrugs(drugsRes.data);
      const defaultDrug = drugsRes.data[0]?._id || "";
      setSelectedDrug(defaultDrug);
      if (defaultDrug) {
        const txRes = await api.get(`/transactions/${defaultDrug}`);
        setTransactions(txRes.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const loadByDrug = async () => {
      if (!selectedDrug) {
        setTransactions([]);
        return;
      }
      const response = await api.get(`/transactions/${selectedDrug}`);
      setTransactions(response.data);
    };
    loadByDrug();
  }, [selectedDrug]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity)
      };
      const response = await api.post("/transactions", payload);
      setTransactions((prev) => [response.data, ...prev]);
      setForm({
        drug_id: "",
        transaction_type: "inbound",
        quantity: 0,
        supplier: "",
        location: ""
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to log transaction");
    } finally {
      setSaving(false);
    }
  };

  const supplierLog = useMemo(() => {
    const map = {};
    transactions.forEach((tx) => {
      map[tx.supplier] = (map[tx.supplier] || 0) + tx.quantity;
    });
    return Object.entries(map).map(([supplier, quantity]) => ({ supplier, quantity }));
  }, [transactions]);

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="space-y-6">
      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-600">{error}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Log Transaction</h2>
          <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
            <select
              name="drug_id"
              value={form.drug_id}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              required
            >
              <option value="">Select drug</option>
              {drugs.map((drug) => (
                <option key={drug._id} value={drug._id}>
                  {drug.drug_name} ({drug.batch_number})
                </option>
              ))}
            </select>
            <select
              name="transaction_type"
              value={form.transaction_type}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="inbound">Inbound</option>
              <option value="outbound">Outbound</option>
            </select>
            <input
              name="quantity"
              type="number"
              value={form.quantity}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              min="1"
              required
            />
            <input
              name="supplier"
              type="text"
              value={form.supplier}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              placeholder="Supplier"
              required
            />
            <input
              name="location"
              type="text"
              value={form.location}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              placeholder="Location"
              required
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2 text-white"
              disabled={saving}
            >
              {saving ? "Saving..." : "Add Transaction"}
            </button>
          </form>
          {saving && <Spinner />}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Transaction Timeline</h2>
            <select
              value={selectedDrug}
              onChange={(event) => setSelectedDrug(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {drugs.map((drug) => (
                <option key={drug._id} value={drug._id}>
                  {drug.drug_name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            {transactions.map((tx) => (
              <div key={tx._id} className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{tx.transaction_type.toUpperCase()}</p>
                  <p>{new Date(tx.timestamp).toLocaleString()}</p>
                </div>
                <p>Quantity: {tx.quantity}</p>
                <p>Supplier: {tx.supplier}</p>
                <p>Location: {tx.location}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">QR: {tx.qr_code}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Supplier Log</h2>
            <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {supplierLog.map((item) => (
                <div key={item.supplier} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700">
                  <span>{item.supplier}</span>
                  <span>{item.quantity} units</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
