
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Dumbbell,
  Utensils,
  LogOut,
  CalendarDays,
  Clock,
  UserRound,
  RefreshCw,
  TrendingUp,
  Scale,
  Activity,
} from "lucide-react";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";

function ClientDashboard() {
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [plans, setPlans] = useState([]);
  const [progressRecords, setProgressRecords] = useState([]);
  const [progressError, setProgressError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("Workout");

  const logout = () => {
    localStorage.removeItem("vishalClientToken");
    localStorage.removeItem("vishalClient");
    navigate("/client-login");
  };

  const loadDashboard = async () => {
    const token = localStorage.getItem("vishalClientToken");

    if (!token) {
      navigate("/client-login");
      return;
    }

    setLoading(true);
    setError("");
    setProgressError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [
        profileResponse,
        plansResponse,
        progressResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/client-auth/me`, { headers }),
        fetch(`${API_URL}/client-workout-plans/my-plans`, { headers }),
        fetch(`${API_URL}/progress/my-progress`, { headers }),
      ]);

      const profileData = await profileResponse.json();
      const plansData = await plansResponse.json();
      const progressData = await progressResponse.json();

      if (
        profileResponse.status === 401 ||
        plansResponse.status === 401 ||
        progressResponse.status === 401
      ) {
        logout();
        return;
      }

      if (!profileResponse.ok || !profileData.success) {
        throw new Error(
          profileData.message || "Unable to load your profile."
        );
      }

      if (!plansResponse.ok || !plansData.success) {
        throw new Error(
          plansData.message || "Unable to load your plans."
        );
      }

      setClient(profileData.client);
      setPlans(plansData.plans || []);

      if (progressResponse.ok && progressData.success) {
        setProgressRecords(progressData.records || []);
      } else {
        setProgressError(
          progressData.message || "Unable to load progress records."
        );
      }

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const filteredPlans = plans.filter(
    (plan) => plan.category === activeTab
  );

  if (loading) {
    return (
      <div style={styles.center}>
        <RefreshCw size={25} />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <main style={styles.page}>

      {/* HEADER */}

      <header style={styles.header}>
  <button
    type="button"
    style={styles.backButton}
    onClick={() => navigate("/")}
  >
    ← Back to Website
  </button>

  <div style={styles.logo}>VISHAL.</div>

  <button style={styles.logout} onClick={logout}>
    <LogOut size={16} />
    Logout
  </button>
</header>

      <section style={styles.container}>

        {/* WELCOME */}

        <div style={styles.welcome}>
          <p style={styles.eyebrow}>
            YOUR PERSONAL TRAINING SPACE
          </p>

          <h1>
            Welcome back{client?.fullName ? `, ${client.fullName}` : ""}.
          </h1>

          <p style={styles.subtitle}>
            Your training journey, plans and nutrition guidance in one place.
          </p>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
            <button onClick={loadDashboard} style={styles.retry}>
              Try again
            </button>
          </div>
        )}

        {/* CLIENT PROFILE */}

        <div style={styles.profileCard}>
          <div style={styles.avatar}>
            <UserRound size={25} />
          </div>

          <div>
            <h3>{client?.fullName || "Client"}</h3>
            <p>{client?.email || ""}</p>
            <span style={styles.status}>ACTIVE CLIENT</span>
          </div>
        </div>

        {/* PROGRESS TRACKING */}

        <section style={styles.progressSection}>

          <div style={styles.sectionHeader}>
            <div>
              <p style={styles.eyebrow}>
                YOUR FITNESS JOURNEY
              </p>
              <h2>Progress tracking</h2>
            </div>

            <span style={styles.planCount}>
              {progressRecords.length} Records
            </span>
          </div>

          {progressError && (
            <div style={styles.error}>
              {progressError}
            </div>
          )}

          {progressRecords.length === 0 ? (

            <div style={styles.empty}>
              <TrendingUp size={30} />

              <h3>Your progress starts here</h3>

              <p>
                Your trainer hasn't added any progress records yet.
                Your measurements will appear here when they are recorded.
              </p>
            </div>

          ) : (

            <>
              <div style={styles.progressSummary}>

                <div style={styles.measurementCard}>
                  <Scale size={21} />
                  <span>Latest weight</span>

                  <strong>
                    {progressRecords[0].weight} kg
                  </strong>
                </div>

                <div style={styles.measurementCard}>
                  <Activity size={21} />
                  <span>Body fat</span>

                  <strong>
                    {progressRecords[0].bodyFat != null
                      ? `${progressRecords[0].bodyFat}%`
                      : "Not recorded"}
                  </strong>
                </div>

              </div>

              <div style={styles.progressList}>

                {progressRecords.map((record) => (

                  <article
                    key={record._id}
                    style={styles.progressCard}
                  >

                    <div style={styles.progressTop}>
                      <div>
                        <span style={styles.category}>
                          PROGRESS RECORD
                        </span>

                        <h3>
                          {new Date(record.date).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </h3>
                      </div>

                      <strong style={styles.weightValue}>
                        {record.weight} kg
                      </strong>
                    </div>

                    <div style={styles.measurementGrid}>
                      {[
                        ["Body fat", record.bodyFat, "%"],
                        ["Chest", record.chest, " cm"],
                        ["Waist", record.waist, " cm"],
                        ["Hips", record.hips, " cm"],
                        ["Arms", record.arms, " cm"],
                        ["Thighs", record.thighs, " cm"],
                      ].map(([label, value, unit]) => (
                        value != null && (
                          <div
                            key={label}
                            style={styles.measurementItem}
                          >
                            <span>{label}</span>
                            <strong>{value}{unit}</strong>
                          </div>
                        )
                      ))}
                    </div>

                    {record.notes && (
                      <p style={styles.progressNotes}>
                        Trainer's note: {record.notes}
                      </p>
                    )}

                  </article>

                ))}

              </div>
            </>

          )}

        </section>

        {/* TRAINING PLANS HEADER */}

        <div style={styles.sectionHeader}>
          <div>
            <p style={styles.eyebrow}>YOUR PROGRAMS</p>
            <h2>Training plans</h2>
          </div>

          <span style={styles.planCount}>
            {plans.length} Plans
          </span>
        </div>

        {/* WORKOUT AND NUTRITION TABS */}

        <div style={styles.tabs}>

          <button
            style={
              activeTab === "Workout"
                ? styles.activeTab
                : styles.tab
            }
            onClick={() => setActiveTab("Workout")}
          >
            <Dumbbell size={17} />
            Workout
          </button>

          <button
            style={
              activeTab === "Diet"
                ? styles.activeTab
                : styles.tab
            }
            onClick={() => setActiveTab("Diet")}
          >
            <Utensils size={17} />
            Nutrition
          </button>

        </div>

        {/* PLAN CONTENT */}

        {filteredPlans.length === 0 ? (

          <div style={styles.empty}>
            {activeTab === "Workout" ? (
              <Dumbbell size={30} />
            ) : (
              <Utensils size={30} />
            )}

            <h3>
              No {activeTab.toLowerCase()} plans yet
            </h3>

            <p>
              Vishal hasn't assigned any {activeTab.toLowerCase()} plans
              to your account yet.
            </p>
          </div>

        ) : (

          <div style={styles.planList}>

            {filteredPlans.map((plan) => (

              <article key={plan._id} style={styles.planCard}>

                <div style={styles.planTop}>
                  <div>
                    <span style={styles.category}>
                      {plan.category.toUpperCase()}
                    </span>

                    <h3>{plan.name}</h3>

                    <p style={styles.description}>
                      {plan.description || "Your personal training program."}
                    </p>
                  </div>

                  {plan.category === "Workout" ? (
                    <Dumbbell size={24} color="#a47d54" />
                  ) : (
                    <Utensils size={24} color="#a47d54" />
                  )}
                </div>

                <div style={styles.planMeta}>
                  <span>
                    <Clock size={14} />
                    {plan.duration}
                  </span>

                  <span>
                    <CalendarDays size={14} />
                    {plan.level}
                  </span>
                </div>

                <div style={styles.schedule}>

                  {plan.schedule?.map((day, index) => (

                    <div
                      key={`${day.day}-${index}`}
                      style={styles.day}
                    >
                      <h4>{day.day}</h4>

                      {day.title && (
                        <p style={styles.dayTitle}>
                          {day.title}
                        </p>
                      )}

                      {plan.category === "Workout" &&
                        day.exercises?.map((exercise) => (

                          <div
                            key={exercise._id}
                            style={styles.exercise}
                          >
                            <strong>{exercise.name}</strong>

                            <p>
                              {exercise.sets && `${exercise.sets} sets`}
                              {exercise.reps && ` · ${exercise.reps} reps`}
                              {exercise.duration && ` · ${exercise.duration}`}
                            </p>

                            {exercise.rest && (
                              <small>
                                Rest: {exercise.rest}
                              </small>
                            )}

                            {exercise.instructions && (
                              <p style={styles.instructions}>
                                {exercise.instructions}
                              </p>
                            )}
                          </div>

                        ))}

                      {plan.category === "Diet" &&
                        day.meals?.map((meal, mealIndex) => (

                          <div
                            key={mealIndex}
                            style={styles.meal}
                          >
                            {meal}
                          </div>

                        ))}

                      {day.notes && (
                        <p style={styles.notes}>
                          Trainer's note: {day.notes}
                        </p>
                      )}

                    </div>

                  ))}

                </div>

              </article>

            ))}

          </div>

        )}

        <p style={styles.footer}>
          PERSONAL TRAINING · VISHAL
        </p>

      </section>
    </main>
  );
}

const styles = {
 backButton: {
  border: "none",
  background: "transparent",
  color: "#a47d54",
  fontSize: "12px",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "'DM Sans', sans-serif",
  padding: "8px 0",
  whiteSpace: "nowrap",
},

  page: {
    minHeight: "100vh",
    background: "#f7f5f0",
    fontFamily: "'DM Sans', sans-serif",
    color: "#25231f",
  },

  header: {
  minHeight: "75px",
  padding: "12px 6%",
  boxSizing: "border-box",
  background: "#fff",
  borderBottom: "1px solid #eee9e1",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
},

  logo: {
    fontFamily: "'Playfair Display', serif",
    fontSize: "25px",
    letterSpacing: "4px",
    
  },

  logout: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "transparent",
    border: "1px solid #e5e0d8",
    padding: "10px 15px",
    borderRadius: "6px",
    cursor: "pointer",
    color: "#555",
    whiteSpace: "nowrap",
fontSize: "12px",
  },

 container: {
  width: "100%",
  maxWidth: "1050px",
  boxSizing: "border-box",
  margin: "0 auto",
  padding: "35px 18px",
  overflowX: "hidden",
},

  welcome: {
    marginBottom: "30px",
  },

  eyebrow: {
    fontSize: "10px",
    letterSpacing: "2px",
    fontWeight: 700,
    color: "#a47d54",
  },

 welcomeHeading: {
  fontSize: "32px",
  lineHeight: 1.3,
  overflowWrap: "anywhere",
},
  subtitle: {
    color: "#77736d",
    fontSize: "14px",
    lineHeight: 1.7,
  },

profileCard: {
  display: "flex",
  alignItems: "center",
  gap: "16px",
  background: "#fff",
  padding: "22px",
  borderRadius: "12px",
  marginBottom: "45px",
  minWidth: 0,
  boxSizing: "border-box",
},
  avatar: {
    width: "52px",
    height: "52px",
    borderRadius: "50%",
    background: "#f5efe5",
    color: "#a47d54",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  status: {
    display: "inline-block",
    fontSize: "9px",
    letterSpacing: "1px",
    color: "#39805b",
    marginTop: "6px",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    marginBottom: "20px",
  },

  planCount: {
    fontSize: "12px",
    color: "#777",
  },

  progressSection: {
    width: "100%",
    boxSizing: "border-box",
    marginBottom: "55px",
  },

  progressSummary: {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "15px",
  marginBottom: "20px",
},
  measurementCard: {
    background: "#fff",
    border: "1px solid #eee9e1",
    borderRadius: "10px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "9px",
    color: "#a47d54",
  },

  progressList: {
    display: "grid",
    gap: "15px",
  },

  progressCard: {
    background: "#fff",
    border: "1px solid #eee9e1",
    borderRadius: "12px",
    padding: "22px",
  },

  progressTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },

  weightValue: {
    fontSize: "23px",
    color: "#a47d54",
  },

measurementGrid: {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "12px",
  marginTop: "18px",
},

  measurementItem: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    background: "#faf9f6",
    padding: "12px",
    borderRadius: "7px",
    fontSize: "12px",
  },

  progressNotes: {
    marginTop: "15px",
    paddingTop: "12px",
    borderTop: "1px solid #eee9e1",
    color: "#a47d54",
    fontSize: "13px",
    lineHeight: 1.6,
  },

tabs: {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "10px",
  marginBottom: "24px",
},

  tab: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 18px",
    border: "1px solid #e5e0d8",
    borderRadius: "7px",
    background: "#fff",
    color: "#777",
    cursor: "pointer",
    justifyContent: "center",
fontSize: "13px",
minWidth: 0,
  },

  activeTab: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 18px",
    border: "1px solid #a47d54",
    borderRadius: "7px",
    background: "#a47d54",
    color: "#fff",
    cursor: "pointer",
    justifyContent: "center",
fontSize: "13px",
minWidth: 0,
  },

  empty: {
    textAlign: "center",
    background: "#fff",
    padding: "55px 20px",
    borderRadius: "12px",
    color: "#a47d54",
    boxSizing: "border-box",
lineHeight: 1.7,
  },

  planList: {
    display: "grid",
    gap: "22px",
  },

  planCard: {
  background: "#fff",
  padding: "22px",
  borderRadius: "12px",
  border: "1px solid #eee9e1",
  boxSizing: "border-box",
  minWidth: 0,
  overflow: "hidden",
},

  planTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: "15px",
  },

  category: {
    fontSize: "9px",
    letterSpacing: "1.5px",
    color: "#a47d54",
    fontWeight: 700,
  },

  description: {
    color: "#777",
    fontSize: "13px",
    lineHeight: 1.6,
  },

  planMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: "18px",
    padding: "15px 0",
    marginTop: "15px",
    borderTop: "1px solid #eee9e1",
    borderBottom: "1px solid #eee9e1",
    color: "#777",
    fontSize: "12px",
  },

  schedule: {
    display: "grid",
    gap: "14px",
    marginTop: "20px",
  },

  day: {
  background: "#faf9f6",
  padding: "15px",
  borderRadius: "8px",
  minWidth: 0,
  boxSizing: "border-box",
  overflowWrap: "anywhere",
},

  dayTitle: {
    fontSize: "13px",
    color: "#777",
  },

  exercise: {
    padding: "12px 0",
    borderBottom: "1px solid #eee9e1",
    fontSize: "13px",
  },

  meal: {
    padding: "11px",
    marginTop: "8px",
    background: "#fff",
    borderRadius: "6px",
    fontSize: "13px",
  },

  instructions: {
    color: "#777",
    lineHeight: 1.6,
  },

  notes: {
    color: "#a47d54",
    fontSize: "12px",
    lineHeight: 1.6,
    marginTop: "12px",
  },

  error: {
    padding: "15px",
    background: "#fff0f0",
    color: "#b54747",
    borderRadius: "8px",
    marginBottom: "20px",
  },

  retry: {
    marginLeft: "12px",
    cursor: "pointer",
  },

  center: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    background: "#f7f5f0",
    color: "#a47d54",
  },

  footer: {
    textAlign: "center",
    fontSize: "10px",
    letterSpacing: "2px",
    color: "#999",
    marginTop: "55px",
  },

};

export default ClientDashboard;
