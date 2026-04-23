import { useEffect, useMemo, useState } from "react";
import api from "../utils/api.js";
import Spinner from "../components/Spinner.jsx";

const Inventory = () => {
  const [drugs, setDrugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [supplier, setSupplier] = useState("");
  const [form, setForm] = useState({
    drug_name: "",
    batch_number: "",
    category: "",
    supplier: "",
    quantity: 0,
    threshold: 0,
    expiry_date: "",
    location: "",
    price: 0
  });

  const loadDrugs = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/drugs", {
        params: { search, category, supplier }
      });
      setDrugs(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrugs();
  }, [search, category, supplier]);

  const categories = useMemo(
    () => [...new Set(drugs.map((drug) => drug.category))],
    [drugs]
  );

  const suppliers = useMemo(
    () => [...new Set(drugs.map((drug) => drug.supplier))],
    [drugs]
  );

  const updateQuantity = async (drugId, quantity) => {
    setUpdating(true);
    try {
      const response = await api.put(`/drugs/${drugId}`, { quantity });
      setDrugs((prev) => prev.map((drug) => (drug._id === drugId ? response.data : drug)));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update stock");
    } finally {
      setUpdating(false);
    }
  };

  const handleFormChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const addDrug = async (event) => {
    event.preventDefault();
    setUpdating(true);
    setError("");
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity),
        threshold: Number(form.threshold),
        price: Number(form.price)
      };
      const response = await api.post("/drugs", payload);
      setDrugs((prev) => [response.data, ...prev]);
      setForm({
        drug_name: "",
        batch_number: "",
        category: "",
        supplier: "",
        quantity: 0,
        threshold: 0,
        expiry_date: "",
        location: "",
        price: 0
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add drug");
    } finally {
      setUpdating(false);
    }
  };

  const deleteDrug = async (drugId) => {
    setUpdating(true);
    setError("");
    try {
      await api.delete(`/drugs/${drugId}`);
      setDrugs((prev) => prev.filter((drug) => drug._id !== drugId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete drug");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={addDrug}
        className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 md:grid-cols-4"
      >
        <input
          name="drug_name"
          value={form.drug_name}
          onChange={handleFormChange}
          placeholder="Drug name"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <input
          name="batch_number"
          value={form.batch_number}
          onChange={handleFormChange}
          placeholder="Batch number"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <input
          name="category"
          value={form.category}
          onChange={handleFormChange}
          placeholder="Category"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <input
          name="supplier"
          value={form.supplier}
          onChange={handleFormChange}
          placeholder="Supplier"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <input
          name="quantity"
          type="number"
          min="0"
          value={form.quantity}
          onChange={handleFormChange}
          placeholder="Quantity"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <input
          name="threshold"
          type="number"
          min="0"
          value={form.threshold}
          onChange={handleFormChange}
          placeholder="Threshold"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <input
          name="expiry_date"
          type="date"
          value={form.expiry_date}
          onChange={handleFormChange}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <input
          name="location"
          value={form.location}
          onChange={handleFormChange}
          placeholder="Location"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={handleFormChange}
          placeholder="Price"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          required
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-white md:col-span-3"
          disabled={updating}
        >
          Add Drug
        </button>
      </form>

      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 md:flex-row md:items-center">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search drugs..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 md:w-1/3"
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 md:w-1/4"
        >
          <option value="">All Categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          value={supplier}
          onChange={(event) => setSupplier(event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 md:w-1/4"
        >
          <option value="">All Suppliers</option>
          {suppliers.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={loadDrugs}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-600">{error}</div>}
      {loading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Drug</th>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Threshold</th>
                <th className="px-4 py-3">Expiry</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {drugs.map((drug) => (
                <tr key={drug._id} className="border-t border-slate-200 dark:border-slate-700">
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">{drug.drug_name}</td>
                  <td className="px-4 py-3">{drug.batch_number}</td>
                  <td className="px-4 py-3">{drug.category}</td>
                  <td className="px-4 py-3">{drug.supplier}</td>
                  <td className="px-4 py-3">{drug.location}</td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min="0"
                      defaultValue={drug.quantity}
                      className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      onBlur={(event) => {
                        const value = Number(event.target.value);
                        if (!Number.isNaN(value) && value !== drug.quantity) {
                          updateQuantity(drug._id, value);
                        }
                      }}
                    />
                  </td>
                  <td className="px-4 py-3">{drug.threshold}</td>
                  <td className="px-4 py-3">{drug.expiry_date?.slice(0, 10)}</td>
                  <td className="px-4 py-3">${drug.price}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => deleteDrug(drug._id)}
                      className="rounded-lg border border-rose-200 px-3 py-1 text-xs text-rose-600 dark:border-rose-900 dark:text-rose-200"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {updating && <Spinner />}
        </div>
      )}
    </div>
  );
};

export default Inventory;
