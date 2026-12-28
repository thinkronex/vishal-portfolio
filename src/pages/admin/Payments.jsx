
import { useState, useEffect, useCallback } from "react";
import {
  IndianRupee,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  Eye,
  RefreshCw,
  Check,
  Ban,
  RotateCcw,
} from "lucide-react";

import "./Payments.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api/clients";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("vishalAdminToken");

      if (!token) {
        throw new Error("Admin login session not found. Please log in again.");
      }

      const response = await fetch(`${API_URL}/payments`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load payments.");
      }

      setPayments(data.payments || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const updatePayment = async (payment, status) => {
    let transactionId = payment.transactionId || "";

    if (status === "Paid") {
      const enteredId = window.prompt(
        "Enter the UPI transaction ID / UTR number (optional):",
        transactionId
      );

      if (enteredId === null) return;

      transactionId = enteredId.trim();
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark ${payment.fullName}'s payment as ${status}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(payment._id);

      const token = localStorage.getItem("vishalAdminToken");

      const response = await fetch(
        `${API_URL}/${payment._id}/payment`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            transactionId,
            paymentMethod: payment.paymentMethod || "UPI",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Payment update failed.");
      }

      await fetchPayments();
      window.alert(data.message);
    } catch (err) {
      window.alert(err.message || "Unable to update payment.");
    } finally {
      setUpdatingId(null);
    }
  };

  const viewPayment = (payment) => {
    window.alert(
      `CLIENT PAYMENT DETAILS\n\n` +
      `Name: ${payment.fullName}\n` +
      `Phone: ${payment.phone}\n` +
      `Email: ${payment.email}\n` +
      `Package: ${payment.packageName}\n` +
      `Amount: ₹${payment.packagePrice}\n` +
      `Method: ${payment.paymentMethod || "UPI"}\n` +
      `Transaction ID: ${payment.transactionId || "Not provided"}\n` +
      `Payment Status: ${payment.paymentStatus}\n` +
      `Registration Status: ${payment.registrationStatus}`
    );
  };

  const filteredPayments = payments.filter((payment) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (payment.fullName || "").toLowerCase().includes(searchText) ||
      (payment.phone || "").includes(searchText) ||
      (payment.email || "").toLowerCase().includes(searchText) ||
      (payment._id || "").toLowerCase().includes(searchText) ||
      (payment.transactionId || "").toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" || payment.paymentStatus === filter;

    return matchesSearch && matchesFilter;
  });

  const totalRevenue = payments
    .filter((payment) => payment.paymentStatus === "Paid")
    .reduce((total, payment) => total + Number(payment.packagePrice || 0), 0);

  const pendingCount = payments.filter(
    (payment) => payment.paymentStatus === "Pending"
  ).length;

  const paidCount = payments.filter(
    (payment) => payment.paymentStatus === "Paid"
  ).length;

  const failedCount = payments.filter(
    (payment) => payment.paymentStatus === "Failed"
  ).length;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="payments-page">

      <div className="payments-header">
        <div>
          <span className="dashboard-eyebrow">
            FINANCIAL MANAGEMENT
          </span>
          <h1>Payments</h1>
          <p>Track transactions and manage payment verification.</p>
        </div>

        <div className="payments-header-tag">
          PAYMENT CENTER
        </div>
      </div>

      {error && (
        <div className="payments-preview-notice">
          <span>ERROR</span>
          {error}
          <button onClick={fetchPayments}>Try Again</button>
        </div>
      )}

      <div className="payments-stats">

        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <IndianRupee size={21} />
          </div>
          <span>Total Revenue</span>
          <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
          <p>Verified payments only</p>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <Clock size={21} />
          </div>
          <span>Pending Verification</span>
          <h2>{String(pendingCount).padStart(2, "0")}</h2>
          <p>Awaiting review</p>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <CheckCircle size={21} />
          </div>
          <span>Successful Payments</span>
          <h2>{String(paidCount).padStart(2, "0")}</h2>
          <p>Verified transactions</p>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <XCircle size={21} />
          </div>
          <span>Failed Payments</span>
          <h2>{String(failedCount).padStart(2, "0")}</h2>
          <p>Failed or rejected</p>
        </div>

      </div>

      <section className="payments-table-panel">

        <div className="payments-table-heading">
          <div>
            <h2>All Transactions</h2>
            <p>Review and verify client payment submissions.</p>
          </div>

          <button
            className="payment-view-button"
            onClick={fetchPayments}
            title="Refresh payments"
            disabled={loading}
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="payments-toolbar">

          <div className="payments-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, phone, payment ID or UTR..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="payments-filter">
            <Filter size={16} />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>

        </div>

        <div className="payments-table-wrapper">
          <table className="payments-table">

            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>PACKAGE</th>
                <th>AMOUNT</th>
                <th>DATE</th>
                <th>METHOD</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7" className="payments-empty">
                    Loading payment records...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="payments-empty">
                    No matching payment records found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment._id}>

                    <td>
                      <div className="payment-identity">
                        <strong>{payment.fullName}</strong>
                        <span>{payment._id.slice(-8).toUpperCase()}</span>
                        <small>
                          UTR: {payment.transactionId || "Not provided"}
                        </small>
                      </div>
                    </td>

                    <td>{payment.packageName}</td>

                    <td className="payment-amount">
                      ₹{Number(payment.packagePrice || 0).toLocaleString("en-IN")}
                    </td>

                    <td>{formatDate(payment.createdAt)}</td>

                    <td>
                      <span className="payment-method">
                        {payment.paymentMethod || "UPI"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`payment-status ${
                          payment.paymentStatus.toLowerCase()
                        }`}
                      >
                        {payment.paymentStatus}
                      </span>
                    </td>

                    <td>
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        flexWrap: "wrap"
                      }}>

                        <button
                          className="payment-view-button"
                          title="View payment"
                          onClick={() => viewPayment(payment)}
                        >
                          <Eye size={17} />
                        </button>

                        {payment.paymentStatus !== "Paid" && (
                          <button
                            className="payment-view-button"
                            title="Mark as Paid"
                            disabled={updatingId === payment._id}
                            onClick={() => updatePayment(payment, "Paid")}
                          >
                            <Check size={17} />
                          </button>
                        )}

                        {payment.paymentStatus !== "Failed" && (
                          <button
                            className="payment-view-button"
                            title="Mark as Failed"
                            disabled={updatingId === payment._id}
                            onClick={() => updatePayment(payment, "Failed")}
                          >
                            <Ban size={17} />
                          </button>
                        )}

                        {payment.paymentStatus !== "Pending" && (
                          <button
                            className="payment-view-button"
                            title="Reset to Pending"
                            disabled={updatingId === payment._id}
                            onClick={() => updatePayment(payment, "Pending")}
                          >
                            <RotateCcw size={17} />
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        <div className="payments-table-footer">
          Showing {filteredPayments.length} of {payments.length} real payment records
        </div>

      </section>

    </main>
  );
}

export default Payments;
