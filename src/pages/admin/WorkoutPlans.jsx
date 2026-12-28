
import { useEffect, useMemo, useState } from "react";
import {
  Dumbbell,
  Apple,
  Search,
  Plus,
  Users,
  CalendarDays,
  Clock,
  Edit,
  Trash2,
  X,
  Save,
  LoaderCircle,
  ClipboardList,
  ChevronDown,
} from "lucide-react";
import "./WorkoutPlans.css";

const API = "https://vishal-backend-ypnc.onrender.com/api";
const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const emptyDay = (day) => ({
  day,
  title: "",
  exercises: [],
  meals: [],
  notes: "",
});

const emptyForm = () => ({
  name: "",
  category: "Workout",
  duration: "4 Weeks",
  level: "Beginner",
  description: "",
  status: "Active",
  assignedClients: [],
  schedule: DAYS.map(emptyDay),
});

function WorkoutPlans() {
  const [plans, setPlans] = useState([]);
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [selectedDay, setSelectedDay] = useState("Monday");

  const token = localStorage.getItem("vishalAdminToken");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      if (!token) {
        throw new Error("Admin session not found. Please log in again.");
      }

      const [plansResponse, clientsResponse] = await Promise.all([
        fetch(`${API}/workout-plans`, { headers }),
        fetch(`${API}/clients`, { headers }),
      ]);

      const plansData = await plansResponse.json();
      const clientsData = await clientsResponse.json();

      if (!plansResponse.ok) {
        throw new Error(plansData.message || "Unable to load plans.");
      }

      if (!clientsResponse.ok) {
        throw new Error(clientsData.message || "Unable to load clients.");
      }

      setPlans(plansData.plans || []);
      setClients(Array.isArray(clientsData) ? clientsData : clientsData.clients || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      const matchesSearch = plan.name
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || plan.category === filter;

      return matchesSearch && matchesFilter;
    });
  }, [plans, search, filter]);

  const activeCount = plans.filter((p) => p.status === "Active").length;
  const workoutCount = plans.filter((p) => p.category === "Workout").length;
  const dietCount = plans.filter((p) => p.category === "Diet").length;

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const updateDay = (dayName, field, value) => {
    setForm((previous) => ({
      ...previous,
      schedule: previous.schedule.map((day) =>
        day.day === dayName ? { ...day, [field]: value } : day
      ),
    }));
  };

  const updateExercise = (dayName, exerciseIndex, field, value) => {
    setForm((previous) => ({
      ...previous,
      schedule: previous.schedule.map((day) =>
        day.day === dayName
          ? {
              ...day,
              exercises: day.exercises.map((exercise, index) =>
                index === exerciseIndex
                  ? { ...exercise, [field]: value }
                  : exercise
              ),
            }
          : day
      ),
    }));
  };

  const addExercise = () => {
    setForm((previous) => ({
      ...previous,
      schedule: previous.schedule.map((day) =>
        day.day === selectedDay
          ? {
              ...day,
              exercises: [
                ...day.exercises,
                {
                  name: "",
                  sets: "3",
                  reps: "12",
                  duration: "",
                  rest: "60 sec",
                  instructions: "",
                },
              ],
            }
          : day
      ),
    }));
  };

  const removeExercise = (index) => {
    setForm((previous) => ({
      ...previous,
      schedule: previous.schedule.map((day) =>
        day.day === selectedDay
          ? {
              ...day,
              exercises: day.exercises.filter((_, i) => i !== index),
            }
          : day
      ),
    }));
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setSelectedDay("Monday");
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const openEdit = (plan) => {
    setEditingId(plan._id);

    const schedule = DAYS.map((dayName) => {
      const existing = plan.schedule?.find((item) => item.day === dayName);
      return existing
        ? {
            ...emptyDay(dayName),
            ...existing,
            exercises: existing.exercises || [],
            meals: existing.meals || [],
          }
        : emptyDay(dayName);
    });

    setForm({
      name: plan.name || "",
      category: plan.category || "Workout",
      duration: plan.duration || "4 Weeks",
      level: plan.level || "Beginner",
      description: plan.description || "",
      status: plan.status || "Active",
      assignedClients: (plan.assignedClients || []).map((client) =>
        typeof client === "string" ? client : client._id
      ),
      schedule,
    });

    setSelectedDay("Monday");
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const savePlan = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (!form.name.trim()) {
        throw new Error("Please enter a plan name.");
      }

      const url = editingId
        ? `${API}/workout-plans/${editingId}`
        : `${API}/workout-plans`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers,
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save plan.");
      }

      setNotice(data.message || "Plan saved successfully.");
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save plan.");
    } finally {
      setSaving(false);
    }
  };

  const deletePlan = async (id) => {
    if (!window.confirm("Are you sure you want to delete this plan?")) return;

    try {
      const response = await fetch(`${API}/workout-plans/${id}`, {
        method: "DELETE",
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete plan.");
      }

      setNotice("Plan deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete plan.");
    }
  };

  const currentDay =
    form.schedule.find((day) => day.day === selectedDay) || emptyDay(selectedDay);

  return (
    <div className="workout-page">
      <div className="workout-header">
        <div>
          <p>TRAINING MANAGEMENT</p>
          <h1>Workout & Diet Plans</h1>
          <p>Create personalised plans and assign them to registered clients.</p>
        </div>

        <button className="create-plan-button" onClick={openCreate}>
          <Plus size={16} /> CREATE NEW PLAN
        </button>
      </div>

      {notice && <div className="workout-success">{notice}</div>}
      {error && !modalOpen && <div className="workout-error">{error}</div>}

      <div className="workout-stats">
        <div className="workout-stat-card">
          <ClipboardList size={20} />
          <span>Total Plans</span>
          <h2>{plans.length}</h2>
        </div>
        <div className="workout-stat-card">
          <Dumbbell size={20} />
          <span>Workout Plans</span>
          <h2>{workoutCount}</h2>
        </div>
        <div className="workout-stat-card">
          <Apple size={20} />
          <span>Diet Plans</span>
          <h2>{dietCount}</h2>
        </div>
        <div className="workout-stat-card">
          <Users size={20} />
          <span>Active Plans</span>
          <h2>{activeCount}</h2>
        </div>
      </div>

      <div className="workout-library">
        <div className="workout-library-heading">
          <h2>Plan Library</h2>
          <p>Manage your workout and nutrition programmes.</p>
        </div>

        <div className="workout-toolbar">
          <div className="workout-search">
            <Search size={16} />
            <input
              placeholder="Search plans..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="workout-filters">
            {["All", "Workout", "Diet"].map((item) => (
              <button
                key={item}
                className={filter === item ? "selected" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="workout-empty">
            <LoaderCircle className="spin" size={22} />
            <p>Loading plans...</p>
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="workout-empty">
            <ClipboardList size={30} />
            <p>No plans found. Create your first plan.</p>
          </div>
        ) : (
          <div className="workout-plan-grid">
            {filteredPlans.map((plan) => (
              <div className="workout-plan-card" key={plan._id}>
                <div className="plan-card-top">
                  <div className="plan-icon">
                    {plan.category === "Workout" ? (
                      <Dumbbell size={20} />
                    ) : (
                      <Apple size={20} />
                    )}
                  </div>
                  <span
                    className={`plan-status ${plan.status?.toLowerCase()}`}
                  >
                    {plan.status}
                  </span>
                </div>

                <span className="plan-category">{plan.category}</span>
                <h3>{plan.name}</h3>

                <p className="plan-description">{plan.description}</p>

                <div className="plan-details">
                  <span><Clock size={14} /> {plan.duration}</span>
                  <span><Users size={14} /> {plan.assignedClients?.length || 0} clients</span>
                  <span><CalendarDays size={14} /> {plan.level}</span>
                </div>

                <div className="plan-card-footer">
                  <span>{plan.schedule?.length || 0} schedule days</span>
                  <div className="plan-actions">
                    <button
                      title="Edit plan"
                      onClick={() => openEdit(plan)}
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      title="Delete plan"
                      onClick={() => deletePlan(plan._id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="workout-footer">
        Plans are stored securely in your fitness database.
      </div>

      {modalOpen && (
        <div className="workout-modal-overlay">
          <div className="workout-modal">
            <div className="workout-modal-header">
              <div>
                <span>PLAN MANAGEMENT</span>
                <h2>{editingId ? "Edit Plan" : "Create New Plan"}</h2>
              </div>
              <button
                type="button"
                className="workout-close"
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={savePlan}>
              <div className="workout-form-grid">
                <label>
                  Plan Name *
                  <input
                    required
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="e.g. Muscle Building Programme"
                  />
                </label>

                <label>
                  Category *
                  <select
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                  >
                    <option value="Workout">Workout</option>
                    <option value="Diet">Diet</option>
                  </select>
                </label>

                <label>
                  Duration *
                  <input
                    required
                    value={form.duration}
                    onChange={(e) => updateField("duration", e.target.value)}
                    placeholder="e.g. 4 Weeks"
                  />
                </label>

                <label>
                  Level
                  <select
                    value={form.level}
                    onChange={(e) => updateField("level", e.target.value)}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                    <option>All Levels</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(e) => updateField("status", e.target.value)}
                  >
                    <option>Active</option>
                    <option>Draft</option>
                  </select>
                </label>
              </div>

              <label className="workout-full-label">
                Description
                <textarea
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe the goal and details of this plan..."
                  rows="3"
                />
              </label>

              <div className="workout-section">
                <h3>Assign Registered Clients</h3>
                <p>Select the clients who should receive this plan.</p>

                <div className="workout-client-list">
                  {clients.length === 0 ? (
                    <p>No registered clients found.</p>
                  ) : (
                    clients.map((client) => (
                      <label key={client._id} className="workout-client-option">
                        <input
                          type="checkbox"
                          checked={form.assignedClients.includes(client._id)}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...form.assignedClients, client._id]
                              : form.assignedClients.filter(
                                  (id) => id !== client._id
                                );
                            updateField("assignedClients", next);
                          }}
                        />
                        <span>
                          <strong>{client.fullName}</strong>
                          <small>{client.phone} · {client.packageName || "Client"}</small>
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="workout-section">
                <h3>Weekly Schedule</h3>
                <p>
                  {form.category === "Workout"
                    ? "Add exercises, sets, repetitions and rest periods."
                    : "Add meals and nutrition notes for each day."}
                </p>

                <div className="workout-day-tabs">
                  {DAYS.map((day) => (
                    <button
                      type="button"
                      key={day}
                      className={selectedDay === day ? "selected" : ""}
                      onClick={() => setSelectedDay(day)}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>

                <label className="workout-full-label">
                  Day Title
                  <input
                    value={currentDay.title}
                    onChange={(e) =>
                      updateDay(selectedDay, "title", e.target.value)
                    }
                    placeholder="e.g. Chest & Triceps / Meal Plan"
                  />
                </label>

                {form.category === "Workout" ? (
                  <div className="workout-exercises">
                    {currentDay.exercises.map((exercise, index) => (
                      <div className="workout-exercise-card" key={index}>
                        <div className="workout-exercise-heading">
                          <strong>Exercise {index + 1}</strong>
                          <button
                            type="button"
                            onClick={() => removeExercise(index)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <label>
                          Exercise Name *
                          <input
                            value={exercise.name}
                            onChange={(e) =>
                              updateExercise(selectedDay, index, "name", e.target.value)
                            }
                            placeholder="e.g. Bench Press"
                          />
                        </label>

                        <div className="workout-form-grid">
                          {["sets", "reps", "duration", "rest"].map((field) => (
                            <label key={field}>
                              {field.charAt(0).toUpperCase() + field.slice(1)}
                              <input
                                value={exercise[field] || ""}
                                onChange={(e) =>
                                  updateExercise(selectedDay, index, field, e.target.value)
                                }
                                placeholder={
                                  field === "sets" ? "3" :
                                  field === "reps" ? "12" :
                                  field === "rest" ? "60 sec" : "Optional"
                                }
                              />
                            </label>
                          ))}
                        </div>

                        <label>
                          Instructions
                          <textarea
                            rows="2"
                            value={exercise.instructions || ""}
                            onChange={(e) =>
                              updateExercise(selectedDay, index, "instructions", e.target.value)
                            }
                            placeholder="Form, technique or coaching instructions..."
                          />
                        </label>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="workout-add-item"
                      onClick={addExercise}
                    >
                      <Plus size={15} /> Add Exercise
                    </button>
                  </div>
                ) : (
                  <div className="workout-diet-editor">
                    <label>
                      Meals (one meal per line)
                      <textarea
                        rows="6"
                        value={currentDay.meals.join("\n")}
                        onChange={(e) =>
                          updateDay(
                            selectedDay,
                            "meals",
                            e.target.value.split("\n").filter((meal) => meal.trim())
                          )
                        }
                        placeholder={"Breakfast: Oats and eggs\nLunch: Rice and chicken\nDinner: Roti and paneer"}
                      />
                    </label>
                  </div>
                )}

                <label className="workout-full-label">
                  Day Notes
                  <textarea
                    rows="2"
                    value={currentDay.notes}
                    onChange={(e) =>
                      updateDay(selectedDay, "notes", e.target.value)
                    }
                    placeholder="Additional instructions or rest-day notes..."
                  />
                </label>
              </div>

              {error && <div className="workout-error">{error}</div>}

              <div className="workout-modal-actions">
                <button
                  type="button"
                  className="workout-cancel-button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="workout-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <><LoaderCircle size={16} /> Saving...</>
                  ) : (
                    <><Save size={16} /> {editingId ? "Update Plan" : "Save Plan"}</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkoutPlans;
