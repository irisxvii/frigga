import { useCallback, useEffect, useState } from "react";
import { RefreshCw, CheckCircle2, Clock3 } from "lucide-react";
import { getIncidents } from "../api/analytics";
import styles from "./Incidents.module.css";

type Incident = {
  _id: string;
  monitor?: {
    _id: string;
    name: string;
    url: string;
  } | null;
  startedAt: string;
  resolvedAt?: string | null;
  durationMs?: number | null;
  lastError?: string | null;
  isActive: boolean;
};

type IncidentData = {
  incidents: Incident[];
  totalIncidents: number;
  activeIncidents: number;
  resolvedIncidents: number;
  totalDowntimeMs: number;
};

function formatDuration(ms?: number | null) {
  if (ms == null || ms < 0) return "—";

  const seconds = Math.floor(ms / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${remainingSeconds}s`;
}

function getDuration(incident: Incident) {
  if (incident.isActive) {
    return Date.now() - new Date(incident.startedAt).getTime();
  }

  return incident.durationMs;
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Incidents() {
  const [data, setData] = useState<IncidentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadIncidents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const result = await getIncidents();
      setData(result);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Could not load incidents."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const incidents = [...(data?.incidents ?? [])].sort(
    (a, b) =>
      new Date(b.startedAt).getTime() -
      new Date(a.startedAt).getTime()
  );

  return (
    <div className={styles.page}>
      <div className={styles.pageHeading}>
        <div>
          <h1>Incident History<span> ({incidents.length})</span></h1>
          </div>

        <button
          className={styles.refreshButton}
          onClick={() => loadIncidents(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={14}
            className={refreshing ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      <section className={styles.section}>

        {loading ? (
          <div className={styles.message}>Loading incidents...</div>
        ) : error ? (
          <div className={styles.messageError}>
            {error}
            <button onClick={() => loadIncidents()}>Try again</button>
          </div>
        ) : incidents.length === 0 ? (
          <div className={styles.emptyState}>
            <CheckCircle2 size={22} />
            <strong>No incidents recorded</strong>
            <span>Your monitors haven't reported any downtime.</span>
          </div>
        ) : (
          <div className={styles.incidentList}>
            {incidents.map((incident) => (
              <div className={styles.incidentRow} key={incident._id}>
                <div className={styles.incidentDetails}>
                  <div className={styles.monitorHeading}>
                    <strong>
                      {incident.monitor?.name ?? "Unknown monitor"}
                    </strong>
                  </div>

                  <span className={styles.monitorUrl}>
                    {incident.monitor?.url ?? "Monitor unavailable"}
                  </span>

                  {incident.lastError && (
                    <p className={styles.errorDetail}>
                      {incident.lastError}
                    </p>
                  )}
                </div>

                <div className={styles.incidentTiming}>
                  <div className={styles.started}>
                    <span>Started</span>
                    <strong>{formatDate(incident.startedAt)}</strong>
                  </div>

                  {incident.resolvedAt && (
                    <div className={styles.resolvedAt}>
                      <span>Resolved</span>
                      <strong>{formatDate(incident.resolvedAt)}</strong>
                    </div>
                  )}

                  <div
                    className={`${styles.duration} ${
                      incident.isActive ? styles.activeDuration : ""
                    }`}
                  >
                    <Clock3 size={13} />
                    {formatDuration(getDuration(incident))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && incidents.length > 0 && (
          <p className={styles.footnote}>
            Showing up to 100 most recent incidents.
          </p>
        )}
      </section>
    </div>
  );
}