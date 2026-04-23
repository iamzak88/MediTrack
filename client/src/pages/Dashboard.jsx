import { useEffect, useMemo, useState } from "react";
import { ComposedChart, Line, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import api from "../utils/api.js";
import mlApi from "../utils/mlApi.js";
import Spinner from "../components/Spinner.jsx";
import KpiCard from "../components/KpiCard.jsx";

const COLORS = {
  low: "#facc15",
  medium: "#fb923c",
  high: "#f87171"
};

const Dashboard = ({ onAlertsLoaded }) => {
  const [drugs, setDrugs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [selectedDrug, setSelectedDrug] = useState("");
  const [riskDistribution, setRiskDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forecastLoading, setForecastLoading] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      const [drugsRes, alertsRes, transactionsRes] = await Promise.all([
        api.get("/drugs"),
        api.get("/alerts?limit=10"),
        api.get("/transactions/recent?limit=10")
      ]);
      setDrugs(drugsRes.data);
      setAlerts(alertsRes.data);
      onAlertsLoaded(alertsRes.data);
      setTransactions(transactionsRes.data);
      const defaultDrug = drugsRes.data[0]?.drug_name || "";
      setSelectedDrug(defaultDrug);
      setLoading(false);
    };
    loadDashboard();
  }, [onAlertsLoaded]);

  useEffect(() => {
    const loadForecast = async () => {
      if (!selectedDrug) {
        setForecast([]);
        return;
      }
      setForecastLoading(true);
      try {
        const response = await mlApi.post("/predict/demand", {
          drug_name: selectedDrug,
          periods: 7
        });
        setForecast(response.data.forecast);
      } catch {
        setForecast([]);
      } finally {
        setForecastLoading(false);
      }
    };
    loadForecast();
  }, [selectedDrug]);

  useEffect(() => {
    const loadRiskDistribution = async () => {
      if (drugs.length === 0) {
        setRiskDistribution([]);
        return;
      }
      const results = await Promise.all(
        drugs.slice(0, 10).map(async (drug) => {
          const avgDailySales = Math.max(1, drug.quantity / 30);
          const response = await mlApi.post("/predict/expiry-risk", {
            expiry_date: drug.expiry_date.slice(0, 10),
            current_stock: drug.quantity,
            avg_daily_sales: avgDailySales
          });
          return response.data.risk_level;
        })
      );
      const counts = results.reduce(
        (acc, level) => {
          acc[level] = (acc[level] || 0) + 1;
          return acc;
        },
        { LOW: 0, MEDIUM: 0, HIGH: 0 }
      );
      setRiskDistribution([
        { name: "LOW", value: counts.LOW },
        { name: "MEDIUM", value: counts.MEDIUM },
        { name: "HIGH", value: counts.HIGH }
      ]);
    };
    loadRiskDistribution();
  }, [drugs]);

  const kpis = useMemo(() => {
    const lowStock = drugs.filter((drug) => drug.quantity < drug.threshold).length;
    const unreadAlerts = alerts.filter((alert) => !alert.is_read).length;
    const highRisk = riskDistribution.find((item) => item.name === "HIGH")?.value || 0;
    return {
      totalDrugs: drugs.length,
      lowStock,
      highRisk,
      unreadAlerts
    };
  }, [drugs, alerts, riskDistribution]);

  const topStock = useMemo(() => {
    return [...drugs]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10)
      .map((drug) => ({ name: drug.drug_name, quantity: drug.quantity }));
  }, [drugs]);

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <KpiCard label="Total Drugs in Inventory" value={kpis.totalDrugs} />
        <KpiCard label="Low Stock Count" value={kpis.lowStock} />
        <KpiCard label="High Expiry Risk Count" value={kpis.highRisk} />
        <KpiCard label="Unread Alerts Count" value={kpis.unreadAlerts} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Demand Forecast</h2>
            <select
              value={selectedDrug}
              onChange={(event) => setSelectedDrug(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {drugs.map((drug) => (
                <option key={drug._id} value={drug.drug_name}>
                  {drug.drug_name}
                </option>
              ))}
            </select>
          </div>
          {forecastLoading ? (
            <Spinner />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forecast}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area dataKey="upper_bound" stackId="1" stroke="none" fill="#3b82f620" />
                  <Area dataKey="lower_bound" stackId="1" stroke="none" fill="#ffffff00" />
                  <Line type="monotone" dataKey="predicted" stroke="#3b82f6" strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Top 10 Drugs by Stock</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStock}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantity" fill="#38bdf8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Expiry Risk Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} dataKey="value" nameKey="name" label>
                  {riskDistribution.map((entry) => (
                    <Cell key={entry.name} fill={COLORS[entry.name.toLowerCase()]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Recent Alerts</h2>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert._id}
                className={`rounded-lg border px-3 py-2 text-sm ${
                  alert.severity === "high"
                    ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200"
                    : alert.severity === "medium"
                    ? "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-200"
                    : "border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-200"
                }`}
              >
                {alert.message}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Supply Chain Activity</h2>
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            {transactions.map((item) => (
              <div key={item._id} className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700">
                <p className="font-semibold text-slate-800 dark:text-slate-100">{item.drug_id?.drug_name}</p>
                <p>{item.transaction_type} · {item.quantity} units</p>
                <p>{new Date(item.timestamp).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
