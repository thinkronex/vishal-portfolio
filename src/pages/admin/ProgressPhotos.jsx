
import { useEffect, useState } from "react";
import {
  ImagePlus,
  Plus,
  Search,
  Trash2,
  Edit,
  X,
  Eye,
  Save,
  Images,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";

import "./ProgressPhotos.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";

const emptyForm = {
  clientName: "",
  type: "Comparison",
  singleImageId: "",
  beforeImageId: "",
  afterImageId: "",
  duration: "",
  description: "",
  status: "Draft",
  permission: false,
};

function getToken() {
  return localStorage.getItem("vishalAdminToken");
}

// UPLOAD IMAGE TO CLOUDINARY THROUGH BACKEND
const uploadTransformationImage = async (file) => {
  const token = getToken();

  if (!token) {
    throw new Error("Admin session expired. Please log in again.");
  }

  const uploadData = new FormData();
  uploadData.append("image", file);
  uploadData.append("category", "Transformations");

  const response = await fetch(`${API_URL}/media/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: uploadData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Image upload failed.");
  }

  return data.image;
};

function ProgressPhotos() {
  const [media, setMedia] = useState([]);
  const [records, setRecords] = useState([]);

  const [singleFile, setSingleFile] = useState(null);
  const [beforeFile, setBeforeFile] = useState(null);
  const [afterFile, setAfterFile] = useState(null);

  const [form, setForm] = useState({ ...emptyForm });

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [preview, setPreview] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // LOAD MEDIA AND TRANSFORMATIONS
  const loadData = async () => {
    try {
      const token = getToken();

      if (!token) {
        throw new Error("Admin login required. Please log in again.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [mediaResponse, transformationResponse] =
        await Promise.all([
          fetch(`${API_URL}/media`, { headers }),
          fetch(`${API_URL}/transformations`, { headers }),
        ]);

      const mediaData = await mediaResponse.json();
      const transformationData =
        await transformationResponse.json();

      if (!mediaResponse.ok) {
        throw new Error(
          mediaData.message || "Unable to load Media Library."
        );
      }

      if (!transformationResponse.ok) {
        throw new Error(
          transformationData.message ||
            "Unable to load transformations."
        );
      }

      setMedia(
        (mediaData.images || []).map((image) => ({
          ...image,
          id: image._id,
        }))
      );

      setRecords(transformationData.records || []);
    } catch (error) {
      console.error("Transformation loading error:", error);
      alert(error.message || "Unable to load transformations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // GET IMAGE DETAILS
  const getImage = (id) => {
    if (!id) return null;

    if (typeof id === "object") {
      return id;
    }

    return media.find((image) => image.id === id) || null;
  };

  // RESET SELECTED FILES
  const resetFiles = () => {
    setSingleFile(null);
    setBeforeFile(null);
    setAfterFile(null);
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setForm({ ...emptyForm });
    resetFiles();
    setEditingId(null);
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (record) => {
    setForm({
      clientName: record.clientName || "",
      type: record.type || "Comparison",
      singleImageId:
        record.singleImageId?._id ||
        record.singleImageId ||
        "",
      beforeImageId:
        record.beforeImageId?._id ||
        record.beforeImageId ||
        "",
      afterImageId:
        record.afterImageId?._id ||
        record.afterImageId ||
        "",
      duration: record.duration || "",
      description: record.description || "",
      status: record.status || "Draft",
      permission: Boolean(record.permission),
    });

    resetFiles();
    setEditingId(record._id);
    setShowForm(true);
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    resetFiles();
  };

  // CHANGE TRANSFORMATION TYPE
  const changeType = (type) => {
    setForm((previous) => ({
      ...previous,
      type,
      singleImageId: "",
      beforeImageId: "",
      afterImageId: "",
    }));

    resetFiles();
  };

  // ADD OR UPDATE TRANSFORMATION
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.clientName.trim()) {
      alert("Please enter the client name.");
      return;
    }

    if (
      form.type === "Single" &&
      !singleFile &&
      !form.singleImageId
    ) {
      alert("Please choose a transformation photo.");
      return;
    }

    if (
      form.type === "Comparison" &&
      ((!beforeFile && !form.beforeImageId) ||
        (!afterFile && !form.afterImageId))
    ) {
      alert("Please choose both Before and After photos.");
      return;
    }

    if (
      form.status === "Published" &&
      !form.permission
    ) {
      alert("Client permission is required before publishing.");
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    setSaving(true);

    try {
      let singleImageId = form.singleImageId;
      let beforeImageId = form.beforeImageId;
      let afterImageId = form.afterImageId;

      // UPLOAD SINGLE PHOTO
      if (form.type === "Single" && singleFile) {
        const uploadedImage =
          await uploadTransformationImage(singleFile);

        singleImageId = uploadedImage._id;
      }

      // UPLOAD BEFORE AND AFTER PHOTOS
      if (form.type === "Comparison") {
        if (beforeFile) {
          const uploadedBefore =
            await uploadTransformationImage(beforeFile);

          beforeImageId = uploadedBefore._id;
        }

        if (afterFile) {
          const uploadedAfter =
            await uploadTransformationImage(afterFile);

          afterImageId = uploadedAfter._id;
        }
      }

      if (
        form.type === "Comparison" &&
        beforeImageId === afterImageId
      ) {
        throw new Error(
          "Before and After photos must be different."
        );
      }

      const payload = {
        clientName: form.clientName.trim(),
        type: form.type,

        singleImageId:
          form.type === "Single" ? singleImageId : null,

        beforeImageId:
          form.type === "Comparison" ? beforeImageId : null,

        afterImageId:
          form.type === "Comparison" ? afterImageId : null,

        duration: form.duration.trim(),
        description: form.description.trim(),
        status: form.status,
        permission: form.permission,
      };

      const response = await fetch(
        editingId
          ? `${API_URL}/transformations/${editingId}`
          : `${API_URL}/transformations`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save transformation."
        );
      }

      await loadData();
      closeForm();

      alert(
        editingId
          ? "Transformation updated successfully!"
          : "Transformation added successfully!"
      );
    } catch (error) {
      console.error("Transformation save error:", error);
      alert(error.message || "Unable to save transformation.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE TRANSFORMATION
  const deleteRecord = async (id) => {
    if (!window.confirm("Delete this transformation?")) {
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/transformations/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete transformation."
        );
      }

      if (preview?._id === id) {
        setPreview(null);
      }

      await loadData();

      alert("Transformation deleted successfully!");
    } catch (error) {
      console.error("Delete transformation error:", error);
      alert(error.message || "Unable to delete transformation.");
    }
  };

  // PUBLISH OR UNPUBLISH
  const toggleStatus = async (record) => {
    const nextStatus =
      record.status === "Published" ? "Draft" : "Published";

    if (nextStatus === "Published" && !record.permission) {
      alert("Client permission is required before publishing.");
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/transformations/${record._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: nextStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update publication status."
        );
      }

      await loadData();
    } catch (error) {
      console.error("Status update error:", error);
      alert(error.message || "Unable to update status.");
    }
  };

  // FILTER TRANSFORMATIONS
  const filteredRecords = records.filter((record) => {
    const matchesSearch = (record.clientName || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || record.status === filter;

    return matchesSearch && matchesFilter;
  });

  const publishedCount = records.filter(
    (record) => record.status === "Published"
  ).length;

  const draftCount = records.filter(
    (record) => record.status !== "Published"
  ).length;

  // SELECTED FILE PREVIEW COMPONENT
  const renderFilePreview = (file, label) => {
    if (!file) return null;

    return (
      <div className="progress-file-preview">
        <img
          src={URL.createObjectURL(file)}
          alt={`${label} preview`}
        />
        <span>{file.name}</span>
      </div>
    );
  };

  return (
    <div className="progress-photos-page">
      {/* HEADER */}
      <div className="progress-photos-header">
        <div>
          <span className="admin-eyebrow">
            CLIENT TRANSFORMATIONS
          </span>

          <h1>Progress Photos</h1>

          <p>
            Manage single-photo stories and before-and-after
            transformations displayed on your public website.
          </p>
        </div>

        <button
          className="progress-photos-add"
          type="button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Transformation
        </button>
      </div>

      {/* NOTICE */}
      <div className="progress-photos-notice">
        <Images size={22} />

        <div>
          <strong>Direct Photo Upload</strong>

          <p>
            Choose photos directly from your computer.
            Images are securely uploaded to Cloudinary and saved
            in your Media Library.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="progress-photos-stats">
        <div className="progress-photos-stat">
          <Images size={21} />
          <span>Total Transformations</span>
          <strong>{records.length}</strong>
        </div>

        <div className="progress-photos-stat">
          <CheckCircle size={21} />
          <span>Published</span>
          <strong>{publishedCount}</strong>
        </div>

        <div className="progress-photos-stat">
          <Clock size={21} />
          <span>Drafts</span>
          <strong>{draftCount}</strong>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="progress-photos-toolbar">
        <div className="progress-photos-search">
          <Search size={18} />

          <input
            placeholder="Search clients..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="progress-photos-filters">
          {["All", "Published", "Draft"].map((item) => (
            <button
              type="button"
              key={item}
              className={filter === item ? "selected" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* TRANSFORMATION GRID */}
      {loading ? (
        <div className="progress-photos-empty">
          <RefreshCw size={30} />
          <h3>Loading transformations...</h3>
        </div>
      ) : filteredRecords.length > 0 ? (
        <div className="progress-photos-grid">
          {filteredRecords.map((record) => {
            const type = record.type || "Comparison";
            const single = getImage(record.singleImageId);
            const before = getImage(record.beforeImageId);
            const after = getImage(record.afterImageId);

            return (
              <article
                className="progress-photos-card"
                key={record._id}
              >
                {type === "Single" ? (
                  <div className="progress-photos-single-image">
                    {single?.url ? (
                      <img
                        src={single.url}
                        alt={`${record.clientName} transformation`}
                      />
                    ) : (
                      <div className="progress-photo-missing">
                        Transformation image unavailable
                      </div>
                    )}

                    <span>SINGLE PHOTO</span>
                  </div>
                ) : (
                  <div className="progress-photos-comparison">
                    {before?.url ? (
                      <img
                        src={before.url}
                        alt="Before transformation"
                      />
                    ) : (
                      <div className="progress-photo-missing">
                        Before image unavailable
                      </div>
                    )}

                    {after?.url ? (
                      <img
                        src={after.url}
                        alt="After transformation"
                      />
                    ) : (
                      <div className="progress-photo-missing">
                        After image unavailable
                      </div>
                    )}

                    <span>BEFORE</span>
                    <span>AFTER</span>
                  </div>
                )}

                <div className="progress-photos-card-content">
                  <div className="progress-photos-card-top">
                    <div>
                      <h3>{record.clientName}</h3>
                      <p>
                        {record.duration || "Transformation journey"}
                      </p>
                    </div>

                    <span
                      className={`progress-photo-status ${
                        record.status === "Published"
                          ? "published"
                          : "draft"
                      }`}
                    >
                      {record.status || "Draft"}
                    </span>
                  </div>

                  {record.description && (
                    <p className="progress-photos-description">
                      {record.description}
                    </p>
                  )}

                  <div className="progress-photos-card-actions">
                    <button
                      type="button"
                      onClick={() => setPreview(record)}
                    >
                      <Eye size={16} /> View
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(record)}
                    >
                      <Edit size={16} /> Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleStatus(record)}
                    >
                      {record.status === "Published"
                        ? "Unpublish"
                        : "Publish"}
                    </button>

                    <button
                      type="button"
                      className="delete"
                      onClick={() => deleteRecord(record._id)}
                      aria-label="Delete transformation"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="progress-photos-empty">
          <ImagePlus size={36} />

          <h3>No transformations found</h3>

          <p>
            Add your first transformation by choosing photos
            directly from your computer.
          </p>

          <button type="button" onClick={openAddForm}>
            <Plus size={17} /> Add First Transformation
          </button>
        </div>
      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="progress-photos-overlay">
          <form
            className="progress-photos-modal"
            onSubmit={handleSubmit}
          >
            <div className="progress-photos-modal-header">
              <div>
                <span className="admin-eyebrow">
                  TRANSFORMATION DETAILS
                </span>

                <h2>
                  {editingId
                    ? "Edit Transformation"
                    : "Add Transformation"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            {/* TRANSFORMATION TYPE */}
            <div className="progress-photos-type-selector">
              <span>Choose Transformation Type *</span>

              <div className="progress-photos-type-options">
                <button
                  type="button"
                  className={form.type === "Single" ? "active" : ""}
                  onClick={() => changeType("Single")}
                  disabled={saving}
                >
                  <ImagePlus size={22} />
                  <strong>Single Photo</strong>
                  <small>Upload one transformation photo</small>
                </button>

                <button
                  type="button"
                  className={form.type === "Comparison" ? "active" : ""}
                  onClick={() => changeType("Comparison")}
                  disabled={saving}
                >
                  <Images size={22} />
                  <strong>Before & After</strong>
                  <small>Compare two transformation photos</small>
                </button>
              </div>
            </div>

            {/* CLIENT NAME */}
            <label>
              Client name or display name *
              <input
                value={form.clientName}
                onChange={(event) =>
                  setForm({
                    ...form,
                    clientName: event.target.value,
                  })
                }
                placeholder="Example: Client A"
                required
              />
            </label>

            {/* SINGLE PHOTO UPLOAD */}
            {form.type === "Single" && (
              <label className="progress-file-upload">
                Transformation photo *

                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    setSingleFile(event.target.files?.[0] || null)
                  }
                  required={!form.singleImageId && !singleFile}
                  disabled={saving}
                />

                {renderFilePreview(singleFile, "Transformation")}

                {!singleFile && form.singleImageId && (
                  <div className="progress-file-current">
                    Current photo is saved. Choose a new file to replace it.
                  </div>
                )}
              </label>
            )}

            {/* BEFORE AND AFTER UPLOAD */}
            {form.type === "Comparison" && (
              <>
                <label className="progress-file-upload">
                  Before photo *

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      setBeforeFile(event.target.files?.[0] || null)
                    }
                    required={!form.beforeImageId && !beforeFile}
                    disabled={saving}
                  />

                  {renderFilePreview(beforeFile, "Before")}

                  {!beforeFile && form.beforeImageId && (
                    <div className="progress-file-current">
                      Current Before photo is saved. Choose a new file to replace it.
                    </div>
                  )}
                </label>

                <label className="progress-file-upload">
                  After photo *

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      setAfterFile(event.target.files?.[0] || null)
                    }
                    required={!form.afterImageId && !afterFile}
                    disabled={saving}
                  />

                  {renderFilePreview(afterFile, "After")}

                  {!afterFile && form.afterImageId && (
                    <div className="progress-file-current">
                      Current After photo is saved. Choose a new file to replace it.
                    </div>
                  )}
                </label>
              </>
            )}

            {/* DURATION */}
            <label>
              Transformation duration
              <input
                value={form.duration}
                onChange={(event) =>
                  setForm({
                    ...form,
                    duration: event.target.value,
                  })
                }
                placeholder="Example: 12 weeks"
              />
            </label>

            {/* DESCRIPTION */}
            <label>
              Story or description
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm({
                    ...form,
                    description: event.target.value,
                  })
                }
                placeholder="Write a short transformation story..."
                rows={4}
              />
            </label>

            {/* PUBLICATION STATUS */}
            <label>
              Publication status
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({
                    ...form,
                    status: event.target.value,
                  })
                }
              >
                <option value="Draft">Save as Draft</option>
                <option value="Published">Publish on Website</option>
              </select>
            </label>

            {/* CLIENT PERMISSION */}
            <label className="progress-photos-permission">
              <input
                type="checkbox"
                checked={form.permission}
                onChange={(event) =>
                  setForm({
                    ...form,
                    permission: event.target.checked,
                  })
                }
              />

              I confirm that the client has given permission to publish these photos.
            </label>

            {/* FORM ACTIONS */}
            <div className="progress-photos-modal-actions">
              <button
                type="button"
                className="cancel"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save"
                disabled={saving}
              >
                <Save size={17} />

                {saving
                  ? "Uploading and Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Save Transformation"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PREVIEW */}
      {preview && (
        <div
          className="progress-photos-overlay"
          onClick={() => setPreview(null)}
        >
          <div
            className="progress-photos-preview"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="progress-photos-preview-close"
              type="button"
              onClick={() => setPreview(null)}
            >
              <X size={22} />
            </button>

            <h2>{preview.clientName}</h2>

            <p>
              {preview.duration || "Transformation journey"}
            </p>

            <div className="progress-photos-preview-grid">
              {(preview.type || "Comparison") === "Single" ? (
                getImage(preview.singleImageId)?.url && (
                  <div>
                    <img
                      src={getImage(preview.singleImageId).url}
                      alt="Transformation"
                    />
                    <strong>TRANSFORMATION</strong>
                  </div>
                )
              ) : (
                <>
                  {getImage(preview.beforeImageId)?.url && (
                    <div>
                      <img
                        src={getImage(preview.beforeImageId).url}
                        alt="Before"
                      />
                      <strong>BEFORE</strong>
                    </div>
                  )}

                  {getImage(preview.afterImageId)?.url && (
                    <div>
                      <img
                        src={getImage(preview.afterImageId).url}
                        alt="After"
                      />
                      <strong>AFTER</strong>
                    </div>
                  )}
                </>
              )}
            </div>

            <p>{preview.description}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProgressPhotos;
