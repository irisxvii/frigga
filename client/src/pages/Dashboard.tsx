
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  CircleHelp,
} from "lucide-react";

import {
  getOverview,
  getResponseTimes,
  getUptime,
} from "../api/analytics";

import ResponseChart from "../components/charts/ResponseChart";

type Period = "24h" | "7d";

type OverviewData = {
  totalMonitors: number;
  operational: number;
  degraded: number;
  down: number;
  unknown: number;
  paused?: number;
  averageResponseTimeMs: number | null;
};

type UptimeData = {
  uptimePercentage: number | null;
  successfulChecks: number;
  failedChecks: number;
};

export default function Dashboard() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [responseData, setResponseData] = useState<any[]>([]);
  const [uptime, setUptime] = useState<UptimeData | null>(null);

  const [period, setPeriod] = useState<Period>("24h");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const [overviewData, response, uptimeData] = await Promise.all([
        getOverview(),
        getResponseTimes(period),
        getUptime(period),
      ]);

      setOverview(overviewData);
      setResponseData(response.points ?? []);
      setUptime(uptimeData);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [period]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const status = useMemo(() => {
    if (!overview || overview.totalMonitors === 0) {
      return {
        title: "No monitors configured",
        description: "Add a monitor to start tracking service health.",
        color: "neutral",
        icon: Activity,
      };
    }

    if (overview.down > 0) {
      return {
        title: `${overview.down} service${overview.down > 1 ? "s" : ""} down`,
        description: "One or more monitored services are unreachable.",
        color: "danger",
        icon: XCircle,
      };
    }

    if (overview.degraded > 0) {
      return {
        title: "Some services are degraded",
        description: "One or more services are experiencing failures.",
        color: "warning",
        icon: AlertTriangle,
      };
    }

    if (overview.unknown > 0) {
      return {
        title: "Waiting for monitor checks",
        description: "Some services haven't completed a successful check yet.",
        color: "neutral",
        icon: CircleHelp,
      };
    }

    return {
      title: "All monitored services operational",
      description: "No current service disruptions detected.",
      color: "success",
      icon: CheckCircle2,
    };
  }, [overview]);

  const monitoredCount =
    (overview?.operational ?? 0) +
    (overview?.degraded ?? 0) +
    (overview?.down ?? 0) +
    (overview?.unknown ?? 0);

  const StatusIcon = status.icon;

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Overview</h1></div>

        <button
          className="secondary-button"
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={14}
            className={refreshing ? "refresh-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Overall system health */}
      <section className={`system-status status-${status.color}`}>
        <div className="system-status-icon">
          <StatusIcon size={21} />
        </div>

        <div className="system-status-content">
          <h2>{loading ? "Checking service health..." : status.title}</h2>
          <p>{loading ? "Fetching the latest monitoring data." : status.description}</p>
        </div>

        <div className="system-status-count">
          <strong>{loading ? "—" : monitoredCount}</strong>
          <span>monitored services</span>
        </div>
      </section>

      {/* Key metrics */}
      <section className="overview-metrics">
        <div className="overview-metric">
          <span>Total monitors</span>
          <strong>{loading ? "—" : overview?.totalMonitors ?? 0}</strong>
          <small>Configured endpoints</small>
        </div>

        <div className="overview-metric">
          <span>Uptime</span>
          <strong>
            {loading || uptime?.uptimePercentage == null
              ? "—"
              : `${uptime.uptimePercentage.toFixed(2)}%`}
          </strong>
          <small>Selected period</small>
        </div>

        <div className="overview-metric">
          <span>Average response</span>
          <strong>
            {loading || overview?.averageResponseTimeMs == null
              ? "—"
              : `${Math.round(overview.averageResponseTimeMs)} ms`}
          </strong>
          <small>Successful checks · last 24h</small>
        </div>
      </section>

      {/* Response time history */}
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
        ) : responseData.length === 0 ? (
          <div className="empty-chart">
            No response-time data available for this period.
          </div>
        ) : (
          <ResponseChart data={responseData} />
        )}
      </section>
      <section className="check-summary">
        <div>
          <span>Check activity</span>
          <small>{period === "24h" ? "Last 24 hours" : "Last 7 days"}</small>
        </div>

        <div className="check-counts">
          <span>
            <i className="check-success-dot" />
            {loading ? "—" : uptime?.successfulChecks ?? 0} successful
          </span>
          <span>
            <i className="check-failed-dot" />
            {loading ? "—" : uptime?.failedChecks ?? 0} failed
          </span>
        </div>
      </section>
    </div>
  );
}