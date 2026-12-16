
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Plus, RefreshCw, Search, Pause, Play, Pencil, Trash2, X, ExternalLink,
} from "lucide-react";
import {
  getMonitors,
  createMonitor,
  updateMonitor,
  toggleMonitor,
  deleteMonitor,
} from "../api/monitors";
import styles from "./Monitors.module.css";

type Monitor = {
  _id: string;
  name: string;
  url: string;
  intervalMinutes: number;
  expectedStatus: number;
  timeoutMs: number;
  state: "unknown" | "operational" | "degraded" | "down";
  isPaused: boolean;
  lastCheckedAt?: string;
  lastResponseTimeMs?: number;
};

type MonitorForm = {
  name: string;
  url: string;
  intervalMinutes: number;
  expectedStatus: number;
  timeoutMs: number;
};

const emptyForm: MonitorForm = {
  name: "",
  url: "",
  intervalMinutes: 1,
  expectedStatus: 200,
  timeoutMs: 10000,
};

function formatDate(value?: string) {
  if (!value) return "Never";
  return new Date(value).toLocaleString();
}

export default function Monitors() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Monitor | null>(null);
  const [form, setForm] = useState<MonitorForm>(emptyForm);

  const loadMonitors = useCallback(async () => {
    try {
      setError("");
      const data = await getMonitors();
      setMonitors(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not load monitors.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMonitors();
  }, [loadMonitors]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(monitor: Monitor) {
    setEditing(monitor);
    setForm({
      name: monitor.name,
      url: monitor.url,
      intervalMinutes: monitor.intervalMinutes,
      expectedStatus: monitor.expectedStatus,
      timeoutMs: monitor.timeoutMs,
    });
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editing) {
        await updateMonitor(editing._id, form);
      } else {
        await createMonitor(form);
      }

      setModalOpen(false);
      setEditing(null);
      setForm(emptyForm);
      await loadMonitors();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not save monitor.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(monitor: Monitor) {
    try {
      await toggleMonitor(monitor._id);
      await loadMonitors();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not update monitor.");
    }
  }

  async function handleDelete(monitor: Monitor) {
    if (!window.confirm(`Delete "${monitor.name}"? This cannot be undone.`)) return;

    try {
      await deleteMonitor(monitor._id);
      await loadMonitors();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not delete monitor.");
    }
  }

  const filtered = monitors.filter((monitor) =>
    `${monitor.name} ${monitor.url}`.toLowerCase().includes(search.toLowerCase())
  );

  // const counts = {
  //   total: monitors.length,
  //   operational: monitors.filter((m) => m.state === "operational" && !m.isPaused).length,
  //   degraded: monitors.filter((m) => m.state === "degraded" && !m.isPaused).length,
  //   down: monitors.filter((m) => m.state === "down" && !m.isPaused).length,
  // };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeading}>
        <div>
          <h1>Monitors</h1>
        </div>

        <div className={styles.headingActions}>
          <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={loadMonitors}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button className={`${styles.button} ${styles.buttonPrimary}`} onClick={openCreate}>
            <Plus size={16} /> Add monitor
          </button>
        </div>
      </div>

      {/* <div className={styles.monitorSummary}>
        <div><span>Total monitors</span><strong>{counts.total}</strong></div>
        <div><span>Operational</span><strong>{counts.operational}</strong></div>
        <div><span>Degraded</span><strong>{counts.degraded}</strong></div>
        <div><span>Down</span><strong>{counts.down}</strong></div>
      </div> */}

      {error && <div className={styles.inlineError}>{error}</div>}

      <div className={styles.monitorToolbar}>
        <div className={styles.searchField}>
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search monitors..."
          />
        </div>
        <span className={styles.mutedText}>{filtered.length} monitors</span>
      </div>

      <div className={styles.monitorTableWrap}>
        {loading ? (
          <div className={styles.tableMessage}>Loading monitors...</div>
        ) : filtered.length === 0 ? (
          <div className={`${styles.tableMessage} ${styles.emptyState}`}>
            <strong>{search ? "No matching monitors" : "No monitors yet"}</strong>

            {/* {!search && (
              <button className={`${styles.button} ${styles.buttonPrimary}`} onClick={openCreate}>
                <Plus size={15} /> Add your first monitor
              </button>
            )} */}
          </div>
        ) : (
          <table className={styles.monitorTable}>
            <thead>
              <tr>
                <th>MONITOR</th>
                <th>STATUS</th>
                <th>INTERVAL</th>
                <th>RESPONSE</th>
                <th>LAST CHECKED</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((monitor) => (
                <tr key={monitor._id}>
                  <td>
                    <div className={styles.monitorName}>{monitor.name}</div>
                    <a
                      className={styles.monitorUrl}
                      href={monitor.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {monitor.url} <ExternalLink size={11} />
                    </a>
                  </td>
                  <td>
                    <span className={`${styles.statusIndicator} ${styles[monitor.isPaused ? "paused" : monitor.state]}`}>
                      <i />
                      {monitor.isPaused
                        ? "Paused"
                        : monitor.state.charAt(0).toUpperCase() + monitor.state.slice(1)}
                    </span>
                  </td>
                  <td>{monitor.intervalMinutes} min</td>
                  <td>
                    {monitor.lastResponseTimeMs != null
                      ? `${monitor.lastResponseTimeMs} ms`
                      : "—"}
                  </td>
                  <td>{formatDate(monitor.lastCheckedAt)}</td>
                  <td>
                    <div className={styles.monitorActions}>
                      <button title="Edit" onClick={() => openEdit(monitor)}>
                        <Pencil size={15} />
                      </button>
                      <button
                        title={monitor.isPaused ? "Resume" : "Pause"}
                        onClick={() => handleToggle(monitor)}
                      >
                        {monitor.isPaused ? <Play size={15} /> : <Pause size={15} />}
                      </button>
                      <button
                        className={styles.dangerAction}
                        title="Delete"
                        onClick={() => handleDelete(monitor)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <form className={styles.monitorModal} onSubmit={handleSubmit}>
            <div className={styles.modalHeading}>
              <div>
                <h2>{editing ? "Edit monitor" : "Add monitor"}</h2>
                <p>Configure the endpoint and its check settings.</p>
              </div>
              <button
                type="button"
                className={styles.iconButton}
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <label>
              Monitor name
              <input
                required
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Production API"
              />
            </label>

            <label>
              URL
              <input
                required
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://api.example.com/health"
              />
            </label>

            <div className={styles.formGrid}>
              <label>
                Check interval
                <select
                  value={form.intervalMinutes}
                  onChange={(e) => setForm({ ...form, intervalMinutes: Number(e.target.value) })}
                >
                  <option value={1}>Every minute</option>
                  <option value={5}>Every 5 minutes</option>
                  <option value={15}>Every 15 minutes</option>
                </select>
              </label>
              <label>
                Expected status
                <input
                  type="number"
                  min={100}
                  max={599}
                  value={form.expectedStatus}
                  onChange={(e) => setForm({ ...form, expectedStatus: Number(e.target.value) })}
                />
              </label>
            </div>

            <label>
              Timeout (milliseconds)
              <input
                type="number"
                min={1000}
                max={30000}
                value={form.timeoutMs}
                onChange={(e) => setForm({ ...form, timeoutMs: Number(e.target.value) })}
              />
            </label>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={`${styles.button} ${styles.buttonSecondary}`}
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`${styles.button} ${styles.buttonPrimary}`}
                disabled={saving}
              >
                {saving ? "Saving..." : editing ? "Save changes" : "Create monitor"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}