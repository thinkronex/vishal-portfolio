
import { useEffect, useMemo, useState, useCallback } from "react";

import {
  TrendingUp,
  Users,
  Scale,
  Target,
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  X,
  CalendarDays,
  Activity,
  Save,
  ClipboardList,
  ArrowUpRight,
  RefreshCw
} from "lucide-react";

import "./Progress.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";

const emptyForm = {
  clientId: "",
  date: new Date().toISOString().split("T")[0],
  weight: "",
  bodyFat: "",
  chest: "",
  waist: "",
  hips: "",
  arms: "",
  thighs: "",
  notes: ""
};

function Progress() {
  const [clients, setClients] = useState([]);
  const [progress, setProgress] = useState([]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getToken = () => localStorage.getItem("vishalAdminToken");

  // ==========================================
  // API REQUEST HELPER
  // ==========================================

  const apiRequest = async (endpoint, options = {}) => {
    const token = getToken();

    if (!token) {
      throw new Error("Admin login expired. Please log in again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  };

  // ==========================================
  // LOAD CLIENTS AND PROGRESS
  // ==========================================

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [clientData, progressData] = await Promise.all([
        apiRequest("/clients"),
        apiRequest("/progress")
      ]);

      const clientList = Array.isArray(clientData)
        ? clientData
        : clientData.clients || clientData.records || [];

      const progressList = Array.isArray(progressData)
        ? progressData
        : progressData.records || progressData.progress || [];

      setClients(clientList);
      setProgress(progressList);
    } catch (error) {
      console.error("Progress loading error:", error);
      setError(error.message || "Unable to load progress data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ==========================================
  // CLIENT HELPERS
  // ==========================================

  const getClientId = (record) => {
    if (!record) return "";

    const client = record.clientId;

    return typeof client === "object"
      ? String(client?._id || "")
      : String(client || "");
  };

  const getClient = (clientId) => {
    return clients.find(
      (client) => String(client._id) === String(clientId)
    );
  };

  const getClientName = (clientId) => {
    return getClient(clientId)?.fullName || "Unknown Client";
  };

  // ==========================================
  // FILTER PROGRESS
  // ==========================================

  const filteredProgress = useMemo(() => {
    return [...progress]
      .filter((record) => {
        const clientId = getClientId(record);
        const client = getClient(clientId);

        const name = client?.fullName || "";
        const email = client?.email || "";

        const searchText = search.toLowerCase();

        return (
          name.toLowerCase().includes(searchText) ||
          email.toLowerCase().includes(searchText)
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [progress, clients, search]);

  // ==========================================
  // CLIENT SUMMARY
  // ==========================================

  const latestRecords = useMemo(() => {
    return clients.map((client) => {
      const records = progress
        .filter(
          (item) => getClientId(item) === String(client._id)
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      return {
        client,
        latest: records[0],
        oldest: records[records.length - 1]
      };
    });
  }, [clients, progress]);

  const trackedClients = new Set(
    progress.map((item) => getClientId(item))
  ).size;

  const getWeightChange = (clientId) => {
    const records = progress
      .filter((item) => getClientId(item) === String(clientId))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (records.length < 2) return null;

    return (
      Number(records[records.length - 1].weight) -
      Number(records[0].weight)
    );
  };

  const goalImprovements = latestRecords.filter(
    ({ latest, oldest }) =>
      latest &&
      oldest &&
      latest._id !== oldest._id &&
      Number(latest.weight) !== Number(oldest.weight)
  ).length;

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const openAddForm = () => {
    setEditingId(null);

    setForm({
      ...emptyForm,
      clientId: clients[0]?._id || "",
      date: new Date().toISOString().split("T")[0]
    });

    setShowForm(true);
  };

  const openEditForm = (record) => {
    setEditingId(record._id);

    setForm({
      ...emptyForm,
      clientId: getClientId(record),
      date: record.date
        ? new Date(record.date).toISOString().split("T")[0]
        : emptyForm.date,
      weight: record.weight ?? "",
      bodyFat: record.bodyFat ?? "",
      chest: record.chest ?? "",
      waist: record.waist ?? "",
      hips: record.hips ?? "",
      arms: record.arms ?? "",
      thighs: record.thighs ?? "",
      notes: record.notes || ""
    });

    setSelectedRecord(null);
    setShowForm(true);
  };

  // ==========================================
  // SAVE PROGRESS
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.clientId || !form.date || form.weight === "") {
      alert("Please select a client, date and enter their weight.");
      return;
    }

    setSaving(true);

    const payload = {
      clientId: form.clientId,
      date: form.date,
      weight: Number(form.weight),
      bodyFat: form.bodyFat === "" ? null : Number(form.bodyFat),
      chest: form.chest === "" ? null : Number(form.chest),
      waist: form.waist === "" ? null : Number(form.waist),
      hips: form.hips === "" ? null : Number(form.hips),
      arms: form.arms === "" ? null : Number(form.arms),
      thighs: form.thighs === "" ? null : Number(form.thighs),
      notes: form.notes
    };

    try {
      if (editingId) {
        await apiRequest(`/progress/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload)
        });

        alert("Progress updated successfully!");
      } else {
        await apiRequest("/progress", {
          method: "POST",
          body: JSON.stringify(payload)
        });

        alert("Progress added successfully!");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadData();
    } catch (error) {
      console.error("Saving progress error:", error);
      alert(error.message || "Unable to save progress.");
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE PROGRESS
  // ==========================================

  const deleteRecord = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this progress record?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/progress/${id}`, {
        method: "DELETE"
      });

      setSelectedRecord(null);

      alert("Progress deleted successfully!");

      await loadData();
    } catch (error) {
      console.error("Delete progress error:", error);
      alert(error.message || "Unable to delete progress.");
    }
  };

  // ==========================================
  // DATE FORMATTING
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <main className="progress-page">
        <div className="progress-empty">
          <RefreshCw size={28} />
          <strong>Loading client progress...</strong>
        </div>
      </main>
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <main className="progress-page">

      {/* HEADER */}

      <div className="progress-header">
        <div>
          <span className="dashboard-eyebrow">
            FITNESS PERFORMANCE
          </span>

          <h1>Client Progress</h1>

          <p>
            Track measurements, monitor improvements and review fitness journeys.
          </p>
        </div>

        <button
          className="progress-add-button"
          onClick={openAddForm}
          disabled={clients.length === 0}
        >
          <Plus size={18} />
          ADD PROGRESS
        </button>
      </div>

      {/* DATABASE NOTICE */}

      <div className="progress-preview-notice">
        <span>MONGODB CONNECTED</span>
        Progress records and registered client profiles are loaded from the backend.
      </div>

      {/* ERROR */}

      {error && (
        <div className="progress-preview-notice">
          <span>ERROR</span>
          {error}
          <button onClick={loadData}>RETRY</button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="progress-stats">

        <div className="progress-stat-card">
          <Users size={23} />
          <span>Tracked Clients</span>
          <h2>{String(trackedClients).padStart(2, "0")}</h2>
        </div>

        <div className="progress-stat-card">
          <TrendingUp size={23} />
          <span>Progress Records</span>
          <h2>{String(progress.length).padStart(2, "0")}</h2>
        </div>

        <div className="progress-stat-card">
          <Target size={23} />
          <span>Clients Improving</span>
          <h2>{String(goalImprovements).padStart(2, "0")}</h2>
        </div>

        <div className="progress-stat-card">
          <Activity size={23} />
          <span>Progress Photos</span>
          <h2>00</h2>
        </div>

      </div>

      {/* CLIENT OVERVIEW */}

      <section className="progress-panel">

        <div className="progress-panel-heading">
          <div>
            <h2>Client Overview</h2>
            <p>Latest recorded weight and overall progress.</p>
          </div>
        </div>

        <div className="progress-client-grid">

          {latestRecords.map(({ client, latest }) => {
            const change = getWeightChange(client._id);

            return (
              <div
                className="progress-client-card"
                key={client._id}
              >
                <div className="progress-client-card-top">
                  <div className="progress-avatar">
                    {client.fullName?.charAt(0) || "?"}
                  </div>

                  <span className="progress-client-goal">
                    {client.packageName || "Fitness"}
                  </span>
                </div>

                <h3>{client.fullName}</h3>

                <div className="progress-weight-summary">

                  <div>
                    <span>Current Weight</span>

                    <strong>
                      {latest ? `${latest.weight} kg` : "--"}
                    </strong>
                  </div>

                  <div>
                    <span>Weight Change</span>

                    <strong
                      className={
                        change === null
                          ? ""
                          : change > 0
                          ? "weight-increase"
                          : change < 0
                          ? "weight-decrease"
                          : ""
                      }
                    >
                      {change === null
                        ? "--"
                        : `${change > 0 ? "+" : ""}${change.toFixed(1)} kg`}
                    </strong>
                  </div>

                </div>

                <div className="progress-client-card-footer">

                  <span>
                    {latest
                      ? `Updated ${formatDate(latest.date)}`
                      : "No updates yet"}
                  </span>

                  <button
                    onClick={() => {
                      if (latest) {
                        setSelectedRecord(latest);
                      } else {
                        setForm({
                          ...emptyForm,
                          clientId: String(client._id)
                        });

                        setEditingId(null);
                        setShowForm(true);
                      }
                    }}
                    title="View client progress"
                  >
                    <ArrowUpRight size={17} />
                  </button>

                </div>
              </div>
            );
          })}

          {clients.length === 0 && (
            <div className="progress-empty">
              <Users size={28} />
              <strong>No registered clients found</strong>
              <span>Approved and pending client profiles will appear here.</span>
            </div>
          )}

        </div>
      </section>

      {/* PROGRESS HISTORY */}

      <section className="progress-panel">

        <div className="progress-panel-heading">
          <div>
            <h2>Progress History</h2>
            <p>Review and manage all client measurement records.</p>
          </div>
        </div>

        <div className="progress-toolbar">

          <div className="progress-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search clients or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

        </div>

        <div className="progress-table-wrapper">

          <table className="progress-table">

            <thead>
              <tr>
                <th>CLIENT</th>
                <th>DATE</th>
                <th>WEIGHT</th>
                <th>BODY FAT</th>
                <th>WAIST</th>
                <th>PACKAGE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredProgress.map((record) => {
                const clientId = getClientId(record);
                const client = getClient(clientId);

                return (
                  <tr key={record._id}>

                    <td>
                      <div className="progress-client">
                        <div className="progress-avatar">
                          {client?.fullName?.charAt(0) || "?"}
                        </div>

                        <strong>
                          {client?.fullName || "Unknown Client"}
                        </strong>
                      </div>
                    </td>

                    <td>{formatDate(record.date)}</td>

                    <td className="current-weight">
                      {record.weight} kg
                    </td>

                    <td>
                      {record.bodyFat != null
                        ? `${record.bodyFat}%`
                        : "--"}
                    </td>

                    <td>
                      {record.waist != null
                        ? `${record.waist} cm`
                        : "--"}
                    </td>

                    <td>
                      {client?.packageName || "--"}
                    </td>

                    <td>
                      <div className="progress-actions">

                        <button
                          title="View record"
                          onClick={() => setSelectedRecord(record)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit record"
                          onClick={() => openEditForm(record)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          title="Delete record"
                          onClick={() => deleteRecord(record._id)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })}

              {filteredProgress.length === 0 && (
                <tr>
                  <td colSpan="7" className="progress-empty">

                    <ClipboardList size={28} />

                    <strong>No progress records yet</strong>

                    <span>
                      Add a client's first progress update to get started.
                    </span>

                    {clients.length > 0 && (
                      <button onClick={openAddForm}>
                        ADD FIRST UPDATE
                      </button>
                    )}

                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>

        <div className="progress-footer">
          Showing {filteredProgress.length} of {progress.length} progress records
        </div>

      </section>

      {/* FEATURE CARDS */}

      <div className="progress-feature-grid">

        <div className="progress-feature-card">
          <div className="progress-feature-icon">
            <Scale size={22} />
          </div>

          <h3>Body Measurements</h3>

          <p>
            Track weight, body fat and body measurements over time.
          </p>
        </div>

        <div className="progress-feature-card">
          <div className="progress-feature-icon">
            <Activity size={22} />
          </div>

          <h3>Fitness Analytics</h3>

          <p>
            Compare previous check-ins and identify improvements.
          </p>
        </div>

        <div className="progress-feature-card">
          <div className="progress-feature-icon">
            <CalendarDays size={22} />
          </div>

          <h3>Progress History</h3>

          <p>
            Maintain a dated record of every client check-in.
          </p>
        </div>

      </div>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div
          className="progress-modal-overlay"
          onClick={() => !saving && setShowForm(false)}
        >

          <div
            className="progress-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="progress-modal-header">

              <div>
                <span className="dashboard-eyebrow">
                  CLIENT MANAGEMENT
                </span>

                <h2>
                  {editingId ? "Edit Progress" : "Add Progress Update"}
                </h2>

                <p>
                  Enter the client's latest fitness measurements.
                </p>
              </div>

              <button
                className="progress-modal-close"
                onClick={() => setShowForm(false)}
                type="button"
                disabled={saving}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="progress-form-grid">

                <label className="progress-form-full">
                  Client *

                  <select
                    name="clientId"
                    value={form.clientId}
                    onChange={updateField}
                    required
                    disabled={Boolean(editingId)}
                  >
                    <option value="">Select a client</option>

                    {clients.map((client) => (
                      <option
                        key={client._id}
                        value={client._id}
                      >
                        {client.fullName} — {client.email}
                      </option>
                    ))}

                  </select>
                </label>

                <label>
                  Check-in Date *

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  Weight (kg) *

                  <input
                    type="number"
                    name="weight"
                    value={form.weight}
                    onChange={updateField}
                    placeholder="e.g. 72"
                    min="1"
                    max="500"
                    step="0.1"
                    required
                  />
                </label>

                <label>
                  Body Fat (%)

                  <input
                    type="number"
                    name="bodyFat"
                    value={form.bodyFat}
                    onChange={updateField}
                    placeholder="e.g. 18"
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </label>

                <div className="progress-form-divider">
                  BODY MEASUREMENTS (CM)
                </div>

                <label>
                  Chest

                  <input
                    type="number"
                    name="chest"
                    value={form.chest}
                    onChange={updateField}
                    placeholder="e.g. 98"
                    min="0"
                    step="0.1"
                  />
                </label>

                <label>
                  Waist

                  <input
                    type="number"
                    name="waist"
                    value={form.waist}
                    onChange={updateField}
                    placeholder="e.g. 82"
                    min="0"
                    step="0.1"
                  />
                </label>

                <label>
                  Hips

                  <input
                    type="number"
                    name="hips"
                    value={form.hips}
                    onChange={updateField}
                    placeholder="e.g. 95"
                    min="0"
                    step="0.1"
                  />
                </label>

                <label>
                  Arms

                  <input
                    type="number"
                    name="arms"
                    value={form.arms}
                    onChange={updateField}
                    placeholder="e.g. 34"
                    min="0"
                    step="0.1"
                  />
                </label>

                <label>
                  Thighs

                  <input
                    type="number"
                    name="thighs"
                    value={form.thighs}
                    onChange={updateField}
                    placeholder="e.g. 55"
                    min="0"
                    step="0.1"
                  />
                </label>

                <label className="progress-form-full">
                  Trainer Notes

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={updateField}
                    placeholder="Write observations, improvements or next goals..."
                    rows="4"
                  />
                </label>

              </div>

              <div className="progress-modal-actions">

                <button
                  type="button"
                  className="progress-cancel-button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="progress-save-button"
                  disabled={saving}
                >
                  <Save size={16} />

                  {saving
                    ? "SAVING..."
                    : editingId
                    ? "SAVE CHANGES"
                    : "SAVE PROGRESS"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* VIEW RECORD MODAL */}

      {selectedRecord && (
        <div
          className="progress-modal-overlay"
          onClick={() => setSelectedRecord(null)}
        >

          <div
            className="progress-modal progress-view-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="progress-modal-header">

              <div>
                <span className="dashboard-eyebrow">
                  PROGRESS DETAILS
                </span>

                <h2>
                  {getClientName(getClientId(selectedRecord))}
                </h2>

                <p>{formatDate(selectedRecord.date)}</p>
              </div>

              <button
                className="progress-modal-close"
                onClick={() => setSelectedRecord(null)}
              >
                <X size={20} />
              </button>

            </div>

            <div className="progress-detail-grid">

              <div>
                <span>Weight</span>
                <strong>{selectedRecord.weight} kg</strong>
              </div>

              <div>
                <span>Body Fat</span>
                <strong>
                  {selectedRecord.bodyFat != null
                    ? `${selectedRecord.bodyFat}%`
                    : "--"}
                </strong>
              </div>

              <div>
                <span>Chest</span>
                <strong>
                  {selectedRecord.chest != null
                    ? `${selectedRecord.chest} cm`
                    : "--"}
                </strong>
              </div>

              <div>
                <span>Waist</span>
                <strong>
                  {selectedRecord.waist != null
                    ? `${selectedRecord.waist} cm`
                    : "--"}
                </strong>
              </div>

              <div>
                <span>Hips</span>
                <strong>
                  {selectedRecord.hips != null
                    ? `${selectedRecord.hips} cm`
                    : "--"}
                </strong>
              </div>

              <div>
                <span>Arms</span>
                <strong>
                  {selectedRecord.arms != null
                    ? `${selectedRecord.arms} cm`
                    : "--"}
                </strong>
              </div>

              <div>
                <span>Thighs</span>
                <strong>
                  {selectedRecord.thighs != null
                    ? `${selectedRecord.thighs} cm`
                    : "--"}
                </strong>
              </div>

            </div>

            <div className="progress-detail-notes">
              <span>TRAINER NOTES</span>

              <p>
                {selectedRecord.notes ||
                  "No notes added for this check-in."}
              </p>
            </div>

            <div className="progress-modal-actions">

              <button
                className="progress-cancel-button"
                onClick={() => setSelectedRecord(null)}
              >
                CLOSE
              </button>

              <button
                className="progress-save-button"
                onClick={() => openEditForm(selectedRecord)}
              >
                <Edit size={16} />
                EDIT RECORD
              </button>

            </div>

          </div>
        </div>
      )}

    </main>
  );
}

export default Progress;
