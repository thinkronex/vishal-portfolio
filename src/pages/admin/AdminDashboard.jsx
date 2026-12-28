import { useLocation, Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";

import Clients from "./Clients";
import Payments from "./Payments";
import WorkoutPlans from "./WorkoutPlans";
import Progress from "./Progress";
import ProgressPhotos from "./ProgressPhotos";
import MediaLibrary from "./MediaLibrary";
import KnowledgeHub from "./KnowledgeHub";
import SettingsPage from "./Settings";

import {
  LayoutDashboard,
  Users,
  CreditCard,
  Dumbbell,
  TrendingUp,
  Image,
  Images,
  BookOpen,
  Settings,
  Search,
  ArrowUpRight,
  Menu,
  X,
  LogOut,
  RefreshCw,
  IndianRupee,
  CalendarDays,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import "./AdminDashboard.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTopbarVisible, setIsTopbarVisible] = useState(true);

  const [clients, setClients] = useState([]);
  const [dashboardSearch, setDashboardSearch] = useState("");
  const [payments, setPayments] = useState([]);
  const [plans, setPlans] = useState([]);
  const [media, setMedia] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardError, setDashboardError] = useState("");

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  // Close menu after changing pages.
  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname, closeMobileMenu]);

  // Close menu with Escape and prevent background scrolling.
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isMobileMenuOpen, closeMobileMenu]);

  const handleLogout = () => {
    localStorage.removeItem("vishalAdminToken");
    localStorage.removeItem("vishalAdmin");
    navigate("/admin", { replace: true });
  };

  const isClientsPage = location.pathname === "/admin/clients";
  const isPaymentsPage = location.pathname === "/admin/payments";
  const isWorkoutPage = location.pathname === "/admin/workout";
  const isProgressPage = location.pathname === "/admin/progress";
  const isProgressPhotosPage =
    location.pathname === "/admin/progress-photos";
  const isMediaPage = location.pathname === "/admin/media";
  const isKnowledgePage = location.pathname === "/admin/knowledge";
  const isSettingsPage = location.pathname === "/admin/settings";

  const isOtherPage =
    isClientsPage ||
    isPaymentsPage ||
    isWorkoutPage ||
    isProgressPage ||
    isProgressPhotosPage ||
    isMediaPage ||
    isKnowledgePage ||
    isSettingsPage;

   // Detect scrolling and hide/show the topbar.
useEffect(() => {
  let lastScrollY = window.scrollY;

  const handleScroll = (event) => {
    const target = event.target;

    const currentScrollY =
      target === document || target === document.documentElement
        ? window.scrollY
        : target?.scrollTop ?? window.scrollY;

    if (isMobileMenuOpen) {
      setIsTopbarVisible(true);
      lastScrollY = currentScrollY;
      return;
    }

    if (currentScrollY < 50) {
      setIsTopbarVisible(true);
    } else if (currentScrollY > lastScrollY + 5) {
      setIsTopbarVisible(false);
    } else if (currentScrollY < lastScrollY - 5) {
      setIsTopbarVisible(true);
    }

    lastScrollY = currentScrollY;
  };

  document.addEventListener("scroll", handleScroll, true);
  window.addEventListener("scroll", handleScroll, { passive: true });

  return () => {
    document.removeEventListener("scroll", handleScroll, true);
    window.removeEventListener("scroll", handleScroll);
  };
}, [isMobileMenuOpen]);

  // LOAD DASHBOARD DATA
  const loadDashboardData = useCallback(async (showRefresh = false) => {
    const token = localStorage.getItem("vishalAdminToken");

    if (!token) {
      setDashboardError("Admin login required. Please log in again.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setDashboardError("");

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const requests = [
      { name: "Clients", url: `${API_URL}/clients` },
      { name: "Payments", url: `${API_URL}/clients/payments` },
      { name: "Workout plans", url: `${API_URL}/workout-plans` },
      { name: "Media library", url: `${API_URL}/media` },
    ];

    try {
      const results = await Promise.allSettled(
        requests.map(async (request) => {
          const response = await fetch(request.url, {
            method: "GET",
            headers,
          });

          const responseText = await response.text();
          let data = {};

          try {
            data = responseText ? JSON.parse(responseText) : {};
          } catch {
            throw new Error(
              `${request.name}: ${responseText.slice(0, 150)}`
            );
          }

          if (!response.ok) {
            throw new Error(
              `${request.name}: ${
                data.message || `Request failed (${response.status})`
              }`
            );
          }

          return { name: request.name, data };
        })
      );

      const failedRequests = results.filter(
        (result) => result.status === "rejected"
      );

      results.forEach((result) => {
        if (result.status !== "fulfilled") return;

        const { name, data } = result.value;

        if (name === "Clients") {
          setClients(Array.isArray(data.clients) ? data.clients : []);
        }

        if (name === "Payments") {
          setPayments(Array.isArray(data.payments) ? data.payments : []);
        }

        if (name === "Workout plans") {
          setPlans(Array.isArray(data.plans) ? data.plans : []);
        }

        if (name === "Media library") {
          setMedia(Array.isArray(data.images) ? data.images : []);
        }
      });

      if (failedRequests.length > 0) {
        const errorMessages = failedRequests.map(
          (result) =>
            result.reason?.message || "Unknown request error"
        );

        console.error("Dashboard request errors:", errorMessages);
        setDashboardError(errorMessages.join(" | "));
      }
    } catch (error) {
      console.error("Dashboard loading error:", error);
      setDashboardError(
        error.message || "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // LOAD ONLY ON OVERVIEW PAGE
  useEffect(() => {
    if (!isOtherPage) {
      loadDashboardData();
    }
  }, [isOtherPage, location.pathname, loadDashboardData]);

  // DASHBOARD CALCULATIONS
  const approvedClients = clients.filter(
    (client) => client.registrationStatus === "Approved"
  ).length;

  const pendingPayments = payments.filter(
    (payment) => payment.paymentStatus === "Pending"
  ).length;

  const totalRevenue = payments
    .filter((payment) => payment.paymentStatus === "Paid")
    .reduce(
      (total, payment) =>
        total + (Number(payment.packagePrice) || 0),
      0
    );

  const activePlans = plans.filter(
    (plan) => plan.status === "Active"
  ).length;

  const onlineClients = clients.filter(
    (client) => client.packageType === "Online Coaching"
  ).length;

  const inGymClients = clients.filter(
    (client) => client.packageType === "In-Gym Personal Training"
  ).length;

  const recentRegistrations = [...clients]
  .filter((client) => {
    const search = dashboardSearch.trim().toLowerCase();

    if (!search) return true;

    return [
      client.fullName,
      client.email,
      client.phone,
      client.packageName,
      client.packageType,
      client.registrationStatus,
    ].some((value) =>
      String(value || "").toLowerCase().includes(search)
    );
  })
  .sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  )
  .slice(0, 5);

  const recentPayments = [...payments]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const navLinkProps = {
    onClick: closeMobileMenu,
  };

  return (
    <main className="dashboard-page">
      {/* MOBILE SIDEBAR BACKDROP */}
      {isMobileMenuOpen && (
        <button
          type="button"
          className="dashboard-sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
        />
      )}

      {/* SIDEBAR */}
      <aside
        id="admin-sidebar"
        className={`dashboard-sidebar ${
          isMobileMenuOpen ? "mobile-open" : ""
        }`}
        aria-label="Admin navigation"
      >
        <div className="dashboard-logo">
          <Dumbbell size={25} />
          <span>
            VISHAL<span>.</span>
          </span>

          <button
            type="button"
            className="mobile-sidebar-close"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
          >
            <X size={22} />
          </button>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="dashboard-nav">
          <Link
            to="/admin/dashboard"
            className={!isOtherPage ? "active" : ""}
            {...navLinkProps}
          >
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </Link>

          <Link
            to="/admin/clients"
            className={isClientsPage ? "active" : ""}
            {...navLinkProps}
          >
            <Users size={19} />
            <span>Clients</span>
          </Link>

          <Link
            to="/admin/payments"
            className={isPaymentsPage ? "active" : ""}
            {...navLinkProps}
          >
            <CreditCard size={19} />
            <span>Payments</span>
          </Link>

          <Link
            to="/admin/workout"
            className={isWorkoutPage ? "active" : ""}
            {...navLinkProps}
          >
            <Dumbbell size={19} />
            <span>Workout &amp; Diet</span>
          </Link>

          <Link
            to="/admin/progress"
            className={isProgressPage ? "active" : ""}
            {...navLinkProps}
          >
            <TrendingUp size={19} />
            <span>Progress</span>
          </Link>

          <Link
            to="/admin/progress-photos"
            className={isProgressPhotosPage ? "active" : ""}
            {...navLinkProps}
          >
            <Images size={19} />
            <span>Progress Photos</span>
          </Link>

          <Link
            to="/admin/media"
            className={isMediaPage ? "active" : ""}
            {...navLinkProps}
          >
            <Image size={19} />
            <span>Media Library</span>
          </Link>

          <Link
            to="/admin/knowledge"
            className={isKnowledgePage ? "active" : ""}
            {...navLinkProps}
          >
            <BookOpen size={19} />
            <span>Knowledge Hub</span>
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <Link
            to="/admin/settings"
            className={isSettingsPage ? "active" : ""}
            {...navLinkProps}
          >
            <Settings size={19} />
            <span>Settings</span>
          </Link>

          <a href="/" onClick={closeMobileMenu}>
            <ArrowUpRight size={19} />
            <span>View Website</span>
          </a>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>

        <div className="dashboard-profile">
          <div className="profile-avatar">V</div>
          <div>
            <strong>Vishal</strong>
            <span>Owner Admin</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="dashboard-main">
        {/* TOPBAR */}
        <header
  className={`dashboard-topbar ${
    isTopbarVisible ? "topbar-visible" : "topbar-hidden"
  }`}
>
          <button
            type="button"
            className="mobile-menu"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-label={
              isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="admin-sidebar"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className="dashboard-search">
            <Search size={18} />
          <input
  type="search"
  placeholder="Search clients by name, email, phone..."
  aria-label="Search clients"
  value={dashboardSearch}
  onChange={(e) => setDashboardSearch(e.target.value)}
/>
          </div>

          <div className="dashboard-top-actions">
            

            <div className="top-profile">V</div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="dashboard-content">
          {isClientsPage ? (
            <Clients />
          ) : isPaymentsPage ? (
            <Payments />
          ) : isWorkoutPage ? (
            <WorkoutPlans />
          ) : isProgressPage ? (
            <Progress />
          ) : isProgressPhotosPage ? (
            <ProgressPhotos />
          ) : isMediaPage ? (
            <MediaLibrary />
          ) : isKnowledgePage ? (
            <KnowledgeHub />
          ) : isSettingsPage ? (
            <SettingsPage />
          ) : (
            <>
              {/* WELCOME */}
              <div className="dashboard-welcome">
                <div>
                  <span className="dashboard-eyebrow">
                    YOUR FITNESS BUSINESS
                  </span>

                  <h1>Good to see you, Vishal.</h1>

                  <p>
                    Here's what's happening with your coaching platform.
                  </p>
                </div>

                <div className="dashboard-welcome-actions">
                  <div className="dashboard-date">
                    <CalendarDays size={15} />
                    ADMIN DASHBOARD
                  </div>

                  <button
                    type="button"
                    className="dashboard-refresh"
                    onClick={() => loadDashboardData(true)}
                    disabled={loading || refreshing}
                  >
                    <RefreshCw
                      size={15}
                      className={refreshing ? "refresh-spinning" : ""}
                    />
                    {refreshing ? "Refreshing" : "Refresh"}
                  </button>
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {dashboardError && (
                <div className="dashboard-error">
                  <AlertCircle size={18} />
                  <span>{dashboardError}</span>

                  <button
                    type="button"
                    onClick={() => loadDashboardData(true)}
                  >
                    Try again
                  </button>
                </div>
              )}

              {/* MAIN STATISTICS */}
              <div className="dashboard-stats">
                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Total Clients</span>
                    <Users size={20} />
                  </div>
                  <h2>{loading ? "..." : clients.length}</h2>
                  <p>All registered clients</p>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Approved Clients</span>
                    <CheckCircle size={20} />
                  </div>
                  <h2>{loading ? "..." : approvedClients}</h2>
                  <p>Approved registrations</p>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Pending Payments</span>
                    <CreditCard size={20} />
                  </div>
                  <h2>{loading ? "..." : pendingPayments}</h2>
                  <p>Awaiting verification</p>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Total Revenue</span>
                    <IndianRupee size={20} />
                  </div>
                  <h2 className="revenue-value">
                    {loading ? "..." : formatCurrency(totalRevenue)}
                  </h2>
                  <p>From paid client packages</p>
                </div>
              </div>

              {/* SECONDARY STATISTICS */}
              <div className="dashboard-secondary-stats">
                <div>
                  <Dumbbell size={19} />
                  <span>Active Plans</span>
                  <strong>{loading ? "..." : activePlans}</strong>
                </div>

                <div>
                  <Image size={19} />
                  <span>Website Images</span>
                  <strong>{loading ? "..." : media.length}</strong>
                </div>

                <div>
                  <Users size={19} />
                  <span>Online Clients</span>
                  <strong>{loading ? "..." : onlineClients}</strong>
                </div>

                <div>
                  <Dumbbell size={19} />
                  <span>In-Gym Clients</span>
                  <strong>{loading ? "..." : inGymClients}</strong>
                </div>
              </div>

              {/* OVERVIEW GRID */}
              <div className="dashboard-overview-grid">
                {/* RECENT REGISTRATIONS */}
                <div className="dashboard-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="dashboard-eyebrow">
                        CLIENT ACTIVITY
                      </span>
                      <h2>Recent Registrations</h2>
                    </div>

                    <Link to="/admin/clients">
                      VIEW ALL <ArrowUpRight size={15} />
                    </Link>
                  </div>

                  {loading ? (
                    <div className="dashboard-loading">
                      Loading registrations...
                    </div>
                  ) : recentRegistrations.length === 0 ? (
                    <div className="empty-dashboard">
                      <Users size={30} />
                      <h3>
  {dashboardSearch.trim()
    ? "No matching clients found"
    : "No registrations yet"}
</h3>
<p>
  {dashboardSearch.trim()
    ? "Try another name, email, or phone number."
    : "New client registrations will appear here."}
</p>
                    </div>
                  ) : (
                    <div className="dashboard-activity-list">
                      {recentRegistrations.map((client) => (
                        <div
                          className="dashboard-activity-item"
                          key={client._id}
                        >
                          <div className="activity-avatar">
                            {(client.fullName || "C")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="activity-details">
                            <strong>
                              {client.fullName || "Unnamed Client"}
                            </strong>
                            <span>
                              {client.packageName || "Package not specified"}
                            </span>
                            <small>{formatDate(client.createdAt)}</small>
                          </div>

                          <span
                            className={`activity-status ${
                              (client.registrationStatus || "Pending")
                                .toLowerCase()
                                .replace(/\s+/g, "-")
                            }`}
                          >
                            {client.registrationStatus || "Pending"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* RECENT PAYMENTS */}
                <div className="dashboard-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="dashboard-eyebrow">
                        PAYMENT ACTIVITY
                      </span>
                      <h2>Recent Payments</h2>
                    </div>

                    <Link to="/admin/payments">
                      VIEW ALL <ArrowUpRight size={15} />
                    </Link>
                  </div>

                  {loading ? (
                    <div className="dashboard-loading">
                      Loading payments...
                    </div>
                  ) : recentPayments.length === 0 ? (
                    <div className="empty-dashboard">
                      <CreditCard size={30} />
                      <h3>No payments yet</h3>
                      <p>Payment activity will appear here.</p>
                    </div>
                  ) : (
                    <div className="dashboard-activity-list">
                      {recentPayments.map((payment) => (
                        <div
                          className="dashboard-activity-item"
                          key={payment._id}
                        >
                          <div className="activity-payment-icon">
                            <IndianRupee size={17} />
                          </div>

                          <div className="activity-details">
                            <strong>
                              {payment.fullName || "Client"}
                            </strong>
                            <span>
                              {payment.packageName || "Package payment"}
                            </span>
                            <small>{formatDate(payment.createdAt)}</small>
                          </div>

                          <div className="payment-activity-right">
                            <strong>
                              {formatCurrency(payment.packagePrice)}
                            </strong>

                            <span
                              className={`activity-status ${
                                (payment.paymentStatus || "Pending")
                                  .toLowerCase()
                                  .replace(/\s+/g, "-")
                              }`}
                            >
                              {payment.paymentStatus || "Pending"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* QUICK ACTIONS */}
              <div className="quick-actions-section">
                <span className="dashboard-eyebrow">QUICK ACCESS</span>
                <h2>Manage Your Platform</h2>

                <div className="quick-actions-grid">
                  <Link to="/admin/clients">
                    <Users size={22} />
                    <span>Manage Clients</span>
                    <ArrowUpRight size={16} />
                  </Link>

                  <Link to="/admin/progress-photos">
                    <Images size={22} />
                    <span>Manage Transformations</span>
                    <ArrowUpRight size={16} />
                  </Link>

                  <Link to="/admin/knowledge">
                    <BookOpen size={22} />
                    <span>Manage Articles</span>
                    <ArrowUpRight size={16} />
                  </Link>

                  <Link to="/admin/workout">
                    <Dumbbell size={22} />
                    <span>Create Plans</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;