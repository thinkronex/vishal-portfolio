
import { useState, useEffect } from "react";
import {
  Users,
  Search,
  Download,
  Eye,
  MessageCircle,
  Filter,
  ArrowUpRight,
  RefreshCw,
  KeyRound,
  Copy,
  Check,
  Trash2,
  Plus,
  X,
  UserPlus,
  Save,
} from "lucide-react";

import "./Clients.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api/clients";

const packages = [
  {
    name: "1 Month - Gym Membership",
    price: 999,
    label: "Gym Membership - No Personal Training",
  },
  {
    name: "1 Month - ₹5,999",
    price: 5999,
    label: "Personal Training - 1 Month",
  },
  {
    name: "3 Months - ₹14,999",
    price: 14999,
    label: "Personal Training - 3 Months",
  },
  {
    name: "6 Months - ₹30,999",
    price: 30999,
    label: "Personal Training - 6 Months",
  },
];

const initialForm = {
  fullName: "",
  phone: "",
  email: "",
  age: "",
  gender: "Male",
  packageName: packages[0].name,
  packagePrice: packages[0].price,
  paymentMethod: "Cash",
  paymentStatus: "Paid",
  transactionId: "",
};

const readResponse = async (response) => {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      text || `Server returned an invalid response (${response.status})`
    );
  }
};

function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [generatingId, setGeneratingId] = useState("");
  const [invitationLinks, setInvitationLinks] = useState({});
  const [copiedId, setCopiedId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  // OFFLINE CLIENT FORM
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [isSaving, setIsSaving] = useState(false);

  const getToken = () => localStorage.getItem("vishalAdminToken");

  // FETCH CLIENTS
  const fetchClients = async () => {
    setIsLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Admin login session not found. Please log in again.");
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load clients.");
      }

      setClients(Array.isArray(data.clients) ? data.clients : []);
    } catch (err) {
      console.error("Fetch clients error:", err);
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // UPDATE FORM
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    if (name === "packageName") {
      const selectedPackage = packages.find(
        (item) => item.name === value
      );

      setForm((previous) => ({
        ...previous,
        packageName: value,
        packagePrice: selectedPackage.price,
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD OFFLINE CLIENT
  const handleAddClient = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    setIsSaving(true);

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Admin login session not found. Please log in again.");
      }

      const response = await fetch(`${API_URL}/offline`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          age: Number(form.age),
          packagePrice: Number(form.packagePrice),
        }),
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to add offline client.");
      }

      setClients((previous) => [data.client, ...previous]);
      setForm(initialForm);
      setShowAddForm(false);

      alert("Offline gym client added successfully!");
    } catch (err) {
      console.error("Add offline client error:", err);
      alert(err.message || "Unable to add offline client.");
    } finally {
      setIsSaving(false);
    }
  };

  // GENERATE PASSWORD INVITATION
  const handleGenerateInvitation = async (client) => {
    const confirmed = window.confirm(
      `Generate a new password setup invitation for ${client.fullName}?\n\nAny previous invitation for this client will stop working.`
    );

    if (!confirmed) return;

    setGeneratingId(client._id);

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Admin login session not found.");
      }

      const response = await fetch(
        `${API_URL}/${client._id}/password-invitation`,
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to generate invitation.");
      }

      setInvitationLinks((previous) => ({
        ...previous,
        [client._id]: data.invitation.setupUrl,
      }));

      alert(
        `Invitation generated for ${client.fullName}.\n\nThe link expires in 24 hours. Share it privately with the client.`
      );
    } catch (err) {
      console.error("Invitation error:", err);
      alert(err.message || "Unable to generate invitation.");
    } finally {
      setGeneratingId("");
    }
  };

  // COPY INVITATION LINK
  const handleCopyInvitation = async (clientId) => {
    const link = invitationLinks[clientId];

    if (!link) return;

    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(clientId);
      setTimeout(() => setCopiedId(""), 2000);
    } catch {
      window.prompt("Copy this invitation link:", link);
    }
  };

  // DELETE CLIENT
  const handleDeleteClient = async (client) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${client.fullName}?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(client._id);

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Admin login session not found.");
      }

      const response = await fetch(`${API_URL}/${client._id}`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete client.");
      }

      setClients((previous) =>
        previous.filter((item) => item._id !== client._id)
      );

      setInvitationLinks((previous) => {
        const updated = { ...previous };
        delete updated[client._id];
        return updated;
      });

      alert(`${client.fullName} has been deleted successfully.`);
    } catch (err) {
      console.error("Delete client error:", err);
      alert(err.message || "Unable to delete client.");
    } finally {
      setDeletingId("");
    }
  };

  // FILTER CLIENTS
  const filteredClients = clients.filter((client) => {
    const name = client.fullName || "";
    const phone = client.phone || "";
    const email = client.email || "";
    const id = client._id || "";

    const searchValue = search.toLowerCase();

    const matchesSearch =
      name.toLowerCase().includes(searchValue) ||
      phone.includes(search) ||
      email.toLowerCase().includes(searchValue) ||
      id.toLowerCase().includes(searchValue);

    const clientType =
  client.packageType === "Online Coaching"
    ? "Online"
    : client.packageType === "Gym Membership"
    ? "Gym Membership"
    : "Personal Training";
   const matchesFilter =
  filter === "All" ||
  (filter === "Online" && client.packageType === "Online Coaching") ||
  (filter === "Gym Membership" && client.packageType === "Gym Membership") ||
  (filter === "Personal Training" &&
    client.packageType === "In-Gym Personal Training");

    return matchesSearch && matchesFilter;
  });

  // STATISTICS
  const totalClients = clients.length;

  const onlineClients = clients.filter(
    (client) => client.packageType === "Online Coaching"
  ).length;

  const gymClients = clients.filter(
  (client) =>
    client.packageType === "In-Gym Personal Training" ||
    client.packageType === "Gym Membership"
).length;

const personalTrainingClients = clients.filter(
  (client) => client.packageType === "In-Gym Personal Training"
).length;

const membershipOnlyClients = clients.filter(
  (client) => client.packageType === "Gym Membership"
).length;

  // VIEW CLIENT DETAILS
  const handleViewClient = (client) => {
    alert(
      "CLIENT DETAILS\n\n" +
        "Name: " + client.fullName + "\n" +
        "Phone: " + client.phone + "\n" +
        "Email: " + client.email + "\n" +
        "Age: " + client.age + "\n" +
        "Gender: " + client.gender + "\n" +
        "Package: " + client.packageName + "\n" +
        "Fee: ₹" + client.packagePrice + "\n" +
        "Registration: " + client.registrationStatus + "\n" +
        "Payment: " + client.paymentStatus
    );
  };

  // WHATSAPP CONTACT
  const handleWhatsApp = (phone) => {
    let number = String(phone || "").replace(/\D/g, "");

    if (number.length === 10) {
      number = "91" + number;
    }

    if (!number) {
      alert("Client phone number is unavailable.");
      return;
    }

    window.open(
      "https://wa.me/" + number,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // EXPORT CLIENTS
  const handleExport = () => {
    if (clients.length === 0) {
      alert("There are no clients to export.");
      return;
    }

    const headers = [
      "Name",
      "Phone",
      "Email",
      "Age",
      "Gender",
      "Package",
      "Package Type",
      "Package Price",
      "Registration Status",
      "Payment Status",
    ];

    const rows = clients.map((client) => [
      client.fullName,
      client.phone,
      client.email,
      client.age,
      client.gender,
      client.packageName,
      client.packageType,
      client.packagePrice,
      client.registrationStatus,
      client.paymentStatus,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            '"' + String(value ?? "").replace(/"/g, '""') + '"'
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "vishal-clients.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <main className="clients-page">

      {/* HEADER */}
      <div className="clients-header">
        <div>
          <span className="dashboard-eyebrow">
            CLIENT MANAGEMENT
          </span>

          <h1>Clients</h1>

          <p>
            Manage your coaching clients and their memberships.
          </p>
        </div>

        <div className="clients-header-actions">
          <button
            className="export-button"
            onClick={fetchClients}
            disabled={isLoading}
          >
            <RefreshCw size={16} />
            REFRESH
          </button>

          <button
            className="add-client-button"
            onClick={() => setShowAddForm(true)}
          >
            <Plus size={17} />
            ADD CLIENT
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      
<div className="clients-stats">

  <div className="client-stat-card">
    <div>
      <span>Total Clients</span>
      <h2>{totalClients.toString().padStart(2, "0")}</h2>
    </div>
    <Users size={23} />
  </div>

  <div className="client-stat-card">
    <div>
      <span>Online Coaching</span>
      <h2>{onlineClients.toString().padStart(2, "0")}</h2>
    </div>
    <ArrowUpRight size={23} />
  </div>

  <div className="client-stat-card">
    <div>
      <span>Gym Membership</span>
      <h2>{membershipOnlyClients.toString().padStart(2, "0")}</h2>
    </div>
    <Users size={23} />
  </div>

  <div className="client-stat-card">
    <div>
      <span>Personal Training</span>
      <h2>{personalTrainingClients.toString().padStart(2, "0")}</h2>
    </div>
    <Users size={23} />
  </div>

</div>


      {/* CLIENT TABLE */}
      <section className="clients-table-panel">

        <div className="clients-table-heading">
          <div>
            <h2>All Clients</h2>
            <p>View and manage registered members.</p>
          </div>

          <button
            className="export-button"
            onClick={handleExport}
          >
            <Download size={16} />
            EXPORT
          </button>
        </div>

        <div className="clients-toolbar">

          <div className="clients-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by name, phone or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="clients-filter">
            <Filter size={16} />

            <select
  value={filter}
  onChange={(e) => setFilter(e.target.value)}
>
  <option value="All">All Types</option>
  <option value="Online">Online Coaching</option>
  <option value="Gym Membership">Gym Membership</option>
  <option value="Personal Training">Personal Training</option>
</select>
          </div>

        </div>

        <div className="clients-table-wrapper">

          <table className="clients-table">

            <thead>
              <tr>
                <th>CLIENT</th>
                <th>PACKAGE</th>
                <th>TYPE</th>
                <th>STATUS</th>
                <th>PAYMENT</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {isLoading ? (
                <tr>
                  <td colSpan="6" className="clients-empty">
                    Loading registered clients...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="clients-empty">
                    {error}
                  </td>
                </tr>
              ) : filteredClients.length === 0 ? (
                <tr>
                  <td colSpan="6" className="clients-empty">
                    No matching clients found.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => {
                  const clientType =
                    client.packageType === "Online Coaching"
                      ? "Online"
                      : "In-Gym";

                  const registrationStatus =
                    client.registrationStatus || "Pending";

                  const paymentStatus =
                    client.paymentStatus || "Pending";

                  const canInvite =
                    registrationStatus === "Approved" &&
                    paymentStatus === "Paid";

                  return (
                    <tr key={client._id}>

                      <td>
                        <div className="client-identity">
                          <div className="client-avatar">
                            {(client.fullName || "C")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>{client.fullName}</strong>
                            <span>{client.phone}</span>
                            <small>
                              ID: {String(client._id || "")
                                .slice(-6)
                                .toUpperCase()}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div>
                          <strong>{client.packageName}</strong>
                          <small>
                            ₹{Number(
                              client.packagePrice || 0
                            ).toLocaleString("en-IN")}
                          </small>
                        </div>
                      </td>

                      <td>
                        <span className="client-type">
                          {clientType}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            "client-status " +
                            registrationStatus.toLowerCase()
                          }
                        >
                          {registrationStatus}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            "client-payment " +
                            paymentStatus.toLowerCase()
                          }
                        >
                          {paymentStatus}
                        </span>
                      </td>

                      <td>
                        <div className="client-actions">

                          <button
                            title="View client"
                            onClick={() => handleViewClient(client)}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            title="Contact on WhatsApp"
                            onClick={() => handleWhatsApp(client.phone)}
                          >
                            <MessageCircle size={17} />
                          </button>

                          <button
                            title="Delete client"
                            className="delete-client-button"
                            onClick={() => handleDeleteClient(client)}
                            disabled={deletingId === client._id}
                          >
                            <Trash2 size={17} />
                          </button>

                          {canInvite && (
                            <>
                              <button
                                title="Generate password invitation"
                                onClick={() =>
                                  handleGenerateInvitation(client)
                                }
                                disabled={generatingId === client._id}
                              >
                                <KeyRound size={17} />
                              </button>

                              {invitationLinks[client._id] && (
                                <button
                                  title="Copy password invitation"
                                  onClick={() =>
                                    handleCopyInvitation(client._id)
                                  }
                                >
                                  {copiedId === client._id ? (
                                    <Check size={17} />
                                  ) : (
                                    <Copy size={17} />
                                  )}
                                </button>
                              )}
                            </>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

        <div className="clients-table-footer">
          Showing {filteredClients.length} of {totalClients} registered clients
        </div>

      </section>

      {/* ADD OFFLINE CLIENT MODAL */}
      {showAddForm && (
        <div
          className="offline-client-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) {
              setShowAddForm(false);
            }
          }}
        >
          <section className="offline-client-modal">

            <div className="offline-modal-header">
              <div>
                <span>CLIENT MANAGEMENT</span>
                <h2>Add Offline Client</h2>
                <p>Register a member who joined at the gym.</p>
              </div>

              <button
                type="button"
                className="offline-modal-close"
                onClick={() => setShowAddForm(false)}
                disabled={isSaving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddClient}>

              <div className="offline-form-section">
                <h3>
                  <UserPlus size={17} />
                  Personal Information
                </h3>

                <div className="offline-form-grid">

                  <label className="offline-form-field">
                    Full Name *
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Enter client's full name"
                      value={form.fullName}
                      onChange={handleFormChange}
                      required
                    />
                  </label>

                  <label className="offline-form-field">
                    Phone Number *
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Enter phone number"
                      value={form.phone}
                      onChange={handleFormChange}
                      required
                    />
                  </label>

                  <label className="offline-form-field">
                    Email Address *
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter email address"
                      value={form.email}
                      onChange={handleFormChange}
                      required
                    />
                  </label>

                  <label className="offline-form-field">
                    Age *
                    <input
                      type="number"
                      name="age"
                      placeholder="Enter age"
                      min="16"
                      max="100"
                      value={form.age}
                      onChange={handleFormChange}
                      required
                    />
                  </label>

                  <label className="offline-form-field">
                    Gender *
                    <select
                      name="gender"
                      value={form.gender}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>

                </div>
              </div>

              <div className="offline-form-section">
                <h3>Membership Information</h3>

                <div className="offline-form-grid">

                  <label className="offline-form-field">
                    Gym Package *
                    <select
                      name="packageName"
                      value={form.packageName}
                      onChange={handleFormChange}
                      required
                    >
                      {packages.map((item) => (
  <option key={item.name} value={item.name}>
    {item.label} — ₹{item.price.toLocaleString("en-IN")}
  </option>
))}
                    </select>
                  </label>

                  <div className="offline-package-price">
                    <span>Membership Fee</span>
                    <strong>
                      ₹{Number(form.packagePrice).toLocaleString("en-IN")}
                    </strong>
                  </div>

                </div>
              </div>

              <div className="offline-form-section">
                <h3>Payment Information</h3>

                <div className="offline-form-grid">

                  <label className="offline-form-field">
                    Payment Method *
                    <select
                      name="paymentMethod"
                      value={form.paymentMethod}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                    </select>
                  </label>

                  <label className="offline-form-field">
                    Payment Status *
                    <select
                      name="paymentStatus"
                      value={form.paymentStatus}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </label>

                  <label className="offline-form-field offline-full-width">
                    Transaction ID
                    <input
                      type="text"
                      name="transactionId"
                      placeholder="Optional - enter UPI transaction ID"
                      value={form.transactionId}
                      onChange={handleFormChange}
                    />
                  </label>

                </div>
              </div>

              <div className="offline-form-note">
                <KeyRound size={16} />
                A password invitation can be generated after adding the client
                if their payment is marked Paid.
              </div>

              <div className="offline-form-actions">

                <button
                  type="button"
                  className="offline-cancel-button"
                  onClick={() => setShowAddForm(false)}
                  disabled={isSaving}
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  className="offline-save-button"
                  disabled={isSaving}
                >
                  <Save size={17} />
                  {isSaving ? "SAVING..." : "SAVE CLIENT"}
                </button>

              </div>

            </form>
          </section>
        </div>
      )}

    </main>
  );
}

export default Clients;
