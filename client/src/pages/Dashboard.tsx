
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { getOverview, getResponseTimes, getUptime } from "../api/analytics";
import ResponseChart from "../components/charts/ResponseChart";

export default function Dashboard() {
  const [overview, setOverview] = useState<any>(null);
  const [responseData, setResponseData] = useState<any[]>([]);
  const [uptime, setUptime] = useState<any>(null);
  const [period, setPeriod] = useState<"24h" | "7d">("24h");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [overviewData, response, uptimeData] = await Promise.all([
        getOverview(),
        getResponseTimes(period),
        getUptime(period),
      ]);

      setOverview(overviewData);
      setResponseData(response.points ?? []);
      setUptime(uptimeData);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [period]);

  const metrics = [
    { label: "Total monitors", value: overview?.totalMonitors ?? "—" },
    { label: "Operational", value: overview?.operational ?? "—" },
    { label: "Degraded", value: overview?.degraded ?? "—" },
    { label: "Down", value: overview?.down ?? "—" },
    {
      label: "Average response",
      value: overview?.averageResponseTimeMs != null
        ? `${Math.round(overview.averageResponseTimeMs)} ms`
        : "—",
    },
    {
      label: "Uptime",
      value: uptime?.uptimePercentage != null
        ? `${uptime.uptimePercentage.toFixed(2)}%`
        : "—",
    },
  ];

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Overview</h1>
        </div>

        <button className="secondary-button" onClick={loadDashboard}>
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="metrics-grid">
        {metrics.map((metric) => (
          <div className="metric" key={metric.label}>
            <span>{metric.label}</span>
            <strong>
              {loading ? "..." : metric.value}
            </strong>
          </div>
        ))}
      </div>

      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <h2>Response time</h2>
          </div>

          <div className="period-selector">
            <button
              className={period === "24h" ? "selected" : ""}
              onClick={() => setPeriod("24h")}
            >
              24 hours
            </button>
            <button
              className={period === "7d" ? "selected" : ""}
              onClick={() => setPeriod("7d")}
            >
              7 days
            </button>
          </div>
        </div>

        {loading ? (
          <div className="empty-chart">Loading response history...</div>
        ) : (
          <ResponseChart data={responseData} />
        )}
      </section>

      <section className="panel uptime-panel">
        <div className="panel-heading">
          <div>
            <h2>Uptime summary</h2>
          </div>
          <strong className="uptime-value">
            {uptime?.uptimePercentage != null
              ? `${uptime.uptimePercentage.toFixed(2)}%`
              : "No data"}
          </strong>
        </div>

        <div className="uptime-track">
          <div
            className="uptime-fill"
            style={{ width: `${uptime?.uptimePercentage ?? 0}%` }}
          />
        </div>

        <div className="uptime-footnote">
          {uptime?.successfulChecks ?? 0} successful checks
          <span>{uptime?.failedChecks ?? 0} failed checks</span>
        </div>
      </section>
    </section>
  );
}
