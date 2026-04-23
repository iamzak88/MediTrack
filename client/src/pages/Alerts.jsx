import { useEffect, useState } from "react";
import api from "../utils/api.js";
import Spinner from "../components/Spinner.jsx";

const Alerts = ({ onAlertsLoaded }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAlerts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/alerts?limit=50");
      setAlerts(response.data);
      onAlertsLoaded(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load alerts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const markRead = async (alertId) => {
    await api.patch(`/alerts/${alertId}/read`);
    setAlerts((prev) =>
      prev.map((alert) => (alert._id === alertId ? { ...alert, is_read: true } : alert))
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Alerts</h1>
        <button
          type="button"
          onClick={loadAlerts}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Refresh
        </button>
      </div>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-600">{error}</div>}

      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert._id}
              className={`rounded-lg border px-4 py-3 ${
                alert.severity === "high"
                  ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200"
                  : alert.severity === "medium"
                  ? "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-200"
                  : "border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{alert.type}</p>
                  <p className="text-sm">{alert.message}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(alert.created_at).toLocaleString()}
                  </p>
                </div>
                {!alert.is_read && (
                  <button
                    type="button"
                    onClick={() => markRead(alert._id)}
                    className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-200"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Alerts;
