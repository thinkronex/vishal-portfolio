
import { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Search,
  FileText,
  Eye,
  Edit,
  Trash2,
  X,
  ImagePlus,
  Upload,
  Globe,
  FileEdit,
  CheckCircle,
  RefreshCw,
  CloudUpload,
} from "lucide-react";
import "./KnowledgeHub.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";
const STORAGE_KEY = "vishalArticles";
const MIGRATED_KEY = "vishalMigratedArticles";

const categories = [
  "Fitness",
  "Nutrition",
  "Workout",
  "Lifestyle",
  "Recovery",
];

const emptyForm = {
  title: "",
  category: "Fitness",
  description: "",
  content: "",
  image: "",
  status: "Draft",
};

function getToken() {
  return localStorage.getItem("vishalAdminToken");
}

function getLegacyArticles() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function getMigratedIds() {
  try {
    return JSON.parse(
      localStorage.getItem(MIGRATED_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

function KnowledgeHub() {
  const [articles, setArticles] = useState([]);
  const [legacyCount, setLegacyCount] = useState(0);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [migrating, setMigrating] = useState(false);

  // LOAD ARTICLES FROM MONGODB
  const loadArticles = async () => {
    try {
      const token = getToken();

      if (!token) {
        throw new Error("Admin login required. Please log in again.");
      }

      const response = await fetch(`${API_URL}/knowledge`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load articles.");
      }

      setArticles(
        (data.articles || []).map((article) => ({
          ...article,
          id: article._id,
          date: new Date(article.createdAt).toLocaleDateString(),
        }))
      );

      const oldArticles = getLegacyArticles();
      const migratedIds = getMigratedIds();

      setLegacyCount(
        oldArticles.filter(
          (article) => !migratedIds.includes(String(article.id))
        ).length
      );
    } catch (error) {
      console.error("Knowledge Hub loading error:", error);
      alert(error.message || "Unable to load Knowledge Hub.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const publishedCount = articles.filter(
    (article) => article.status === "Published"
  ).length;

  const draftCount = articles.filter(
    (article) => article.status === "Draft"
  ).length;

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setShowPreview(false);
  };

  // UPLOAD COVER IMAGE TO CLOUDINARY
  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("Please choose an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();

      formData.append("image", file);
      formData.append("category", "Knowledge");

      const response = await fetch(`${API_URL}/media/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      setForm((previous) => ({
        ...previous,
        image: data.image.url,
      }));

      alert("Cover image uploaded successfully!");
    } catch (error) {
      console.error("Cover image upload error:", error);
      alert(error.message || "Unable to upload cover image.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // CREATE OR UPDATE ARTICLE
  const handleSubmit = async (event, status) => {
    event.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      alert("Please enter an article title and description.");
      return;
    }

    if (!form.content.trim()) {
      alert("Please enter the article content.");
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    setSaving(true);

    try {
      const articleData = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        content: form.content.trim(),
        image: form.image || "",
        status,
      };

      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing
          ? `${API_URL}/knowledge/${editingId}`
          : `${API_URL}/knowledge`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(articleData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save article.");
      }

      await loadArticles();
      resetForm();

      alert(
        isEditing
          ? "Article updated successfully!"
          : status === "Published"
          ? "Article published successfully!"
          : "Draft saved successfully!"
      );
    } catch (error) {
      console.error("Article save error:", error);
      alert(error.message || "Unable to save article.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT ARTICLE
  const handleEdit = (article) => {
    setForm({
      ...emptyForm,
      ...article,
    });

    setEditingId(article.id);
    setShowForm(true);
    setShowPreview(false);
  };

  // DELETE ARTICLE
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete this article?"
      )
    ) {
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/knowledge/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete article.");
      }

      await loadArticles();

      alert("Article deleted successfully!");
    } catch (error) {
      console.error("Article delete error:", error);
      alert(error.message || "Unable to delete article.");
    }
  };

  // PUBLISH / UNPUBLISH
  const togglePublish = async (article) => {
    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    const nextStatus =
      article.status === "Published" ? "Draft" : "Published";

    try {
      const response = await fetch(
        `${API_URL}/knowledge/${article.id}`,
        {
          method: "PUT",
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
        throw new Error(data.message || "Unable to update article.");
      }

      await loadArticles();
    } catch (error) {
      console.error("Publish error:", error);
      alert(error.message || "Unable to update article.");
    }
  };

  // MIGRATE OLD LOCAL ARTICLES TO MONGODB
  const migrateOldArticles = async () => {
    const oldArticles = getLegacyArticles();
    const migratedIds = getMigratedIds();

    const pendingArticles = oldArticles.filter(
      (article) => !migratedIds.includes(String(article.id))
    );

    if (!pendingArticles.length) {
      alert("There are no old articles left to migrate.");
      return;
    }

    if (
      !window.confirm(
        `Migrate ${pendingArticles.length} old articles to MongoDB? Your original browser copies will be preserved.`
      )
    ) {
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    setMigrating(true);

    const successfulIds = [...migratedIds];
    let failedCount = 0;

    try {
      for (const oldArticle of pendingArticles) {
        try {
          let imageUrl = oldArticle.image || "";

          // Upload old browser-stored images to Cloudinary.
          if (imageUrl && imageUrl.startsWith("data:")) {
            const blob = await fetch(imageUrl).then((res) => res.blob());

            const file = new File(
              [blob],
              "legacy-article-cover.jpg",
              { type: blob.type || "image/jpeg" }
            );

            const imageForm = new FormData();
            imageForm.append("image", file);
            imageForm.append("category", "Knowledge");

            const imageResponse = await fetch(
              `${API_URL}/media/upload`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${token}`,
                },
                body: imageForm,
              }
            );

            const imageData = await imageResponse.json();

            if (!imageResponse.ok) {
              throw new Error(
                imageData.message || "Old cover image upload failed."
              );
            }

            imageUrl = imageData.image.url;
          }

          const articleData = {
            title: oldArticle.title || "Untitled Article",
            category: categories.includes(oldArticle.category)
              ? oldArticle.category
              : "Fitness",
            description: oldArticle.description || "",
            content: oldArticle.content || "Content not available.",
            image: imageUrl,
            status:
              oldArticle.status === "Draft" ? "Draft" : "Published",
          };

          if (!articleData.description.trim()) {
            articleData.description = "Migrated article.";
          }

         console.log("SENDING ARTICLE TO BACKEND:", articleData);

const response = await fetch(`${API_URL}/knowledge`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify(articleData),
});

console.log("MIGRATION RESPONSE STATUS:", response.status);

const data = await response.json();

console.log("MIGRATION RESPONSE DATA:", data);

if (!response.ok) {
  throw new Error(data.message || "Article migration failed.");
}
          successfulIds.push(String(oldArticle.id));

          // Save progress after each successful article.
          localStorage.setItem(
            MIGRATED_KEY,
            JSON.stringify(successfulIds)
          );
        } catch (error) {
          console.error(
            "Article migration failed:",
            oldArticle.title,
            error
          );

          failedCount++;
        }
      }

      await loadArticles();

      if (failedCount === 0) {
        alert("All old articles migrated successfully!");
      } else {
        alert(
          `${successfulIds.length - migratedIds.length} articles migrated. ${failedCount} failed. You can retry the remaining articles.`
        );
      }
    } catch (error) {
      console.error("Migration error:", error);
      alert("Article migration could not be completed.");
    } finally {
      setMigrating(false);
    }
  };

  // FILTER ARTICLES
  const filteredArticles = articles.filter((article) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (article.title || "").toLowerCase().includes(searchText) ||
      (article.description || "").toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" || article.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="knowledge-page">
      <div className="knowledge-header">
        <div>
          <span className="knowledge-eyebrow">
            CONTENT MANAGEMENT
          </span>
          <h1>Knowledge Hub</h1>
          <p>Create, manage and publish fitness knowledge.</p>
        </div>

        <button
          className="knowledge-add-button"
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Create Article
        </button>
      </div>

      {/* OLD ARTICLE MIGRATION */}
      {legacyCount > 0 && (
        <div className="knowledge-notice">
          <CloudUpload size={22} />
          <div>
            <strong>{legacyCount} older articles found</strong>
            <p>
              These articles are still saved in this browser.
              Migrate them to MongoDB to share them across devices.
            </p>
            <button
              type="button"
              onClick={migrateOldArticles}
              disabled={migrating}
              style={{ marginTop: "12px", padding: "10px 16px" }}
            >
              {migrating ? "Migrating..." : "Migrate Old Articles"}
            </button>
          </div>
        </div>
      )}

      <div className="knowledge-stats">
        <div className="knowledge-stat-card">
          <BookOpen size={22} />
          <span>Total Articles</span>
          <strong>{articles.length}</strong>
        </div>

        <div className="knowledge-stat-card">
          <CheckCircle size={22} />
          <span>Published</span>
          <strong>{publishedCount}</strong>
        </div>

        <div className="knowledge-stat-card">
          <FileEdit size={22} />
          <span>Drafts</span>
          <strong>{draftCount}</strong>
        </div>
      </div>

      <div className="knowledge-toolbar">
        <div className="knowledge-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="knowledge-filters">
          {["All", "Published", "Draft"].map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="knowledge-empty">
          <RefreshCw size={28} />
          <h3>Loading your articles...</h3>
        </div>
      ) : filteredArticles.length > 0 ? (
        <div className="knowledge-grid">
          {filteredArticles.map((article) => (
            <article className="knowledge-card" key={article.id}>
              {article.image ? (
                <div className="knowledge-card-image">
                  <img src={article.image} alt={article.title} />
                </div>
              ) : (
                <div className="knowledge-card-icon">
                  <FileText size={25} />
                </div>
              )}

              <div className="knowledge-card-content">
                <div className="knowledge-card-meta">
                  <span className="knowledge-category">
                    {article.category}
                  </span>

                  <span
                    className={`knowledge-status ${
                      article.status === "Published"
                        ? "published"
                        : "draft"
                    }`}
                  >
                    {article.status}
                  </span>
                </div>

                <h3>{article.title}</h3>
                <p>{article.description}</p>

                <span className="knowledge-date">
                  Created {article.date}
                </span>
              </div>

              <div className="knowledge-card-actions">
                <button
                  onClick={() => {
                    setForm({ ...emptyForm, ...article });
                    setShowPreview(true);
                  }}
                  title="Preview article"
                >
                  <Eye size={17} />
                </button>

                <button
                  onClick={() => handleEdit(article)}
                  title="Edit article"
                >
                  <Edit size={17} />
                </button>

                <button
                  onClick={() => togglePublish(article)}
                  title={
                    article.status === "Published"
                      ? "Unpublish"
                      : "Publish"
                  }
                >
                  {article.status === "Published" ? (
                    <FileEdit size={17} />
                  ) : (
                    <Globe size={17} />
                  )}
                </button>

                <button
                  onClick={() => handleDelete(article.id)}
                  title="Delete article"
                  className="knowledge-delete"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="knowledge-empty">
          <div className="knowledge-empty-icon">
            <BookOpen size={30} />
          </div>

          <h3>
            {search
              ? "No articles found"
              : "No articles in this section"}
          </h3>

          <p>
            Start sharing valuable fitness knowledge with your audience.
          </p>

          {!search && (
            <button
              className="knowledge-add-button"
              onClick={() => {
                setForm(emptyForm);
                setEditingId(null);
                setShowForm(true);
              }}
            >
              <Plus size={17} />
              Create First Article
            </button>
          )}
        </div>
      )}

      {/* ARTICLE FORM */}
      {showForm && (
        <div
          className="knowledge-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving && !uploading) {
              resetForm();
            }
          }}
        >
          <div className="knowledge-modal">
            <div className="knowledge-modal-header">
              <div>
                <span className="knowledge-eyebrow">
                  ARTICLE EDITOR
                </span>
                <h2>{editingId ? "Edit Article" : "Create Article"}</h2>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving || uploading}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={(e) => e.preventDefault()}>
              <label>Article Cover Image</label>

              <label className="knowledge-upload-area">
                {form.image ? (
                  <img src={form.image} alt="Article cover preview" />
                ) : (
                  <>
                    {uploading ? (
                      <RefreshCw size={30} />
                    ) : (
                      <ImagePlus size={30} />
                    )}
                    <strong>
                      {uploading
                        ? "Uploading image..."
                        : "Upload cover image"}
                    </strong>
                    <span>Choose a photo from your phone</span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  hidden
                  disabled={uploading || saving}
                />
              </label>

              {form.image && (
                <button
                  type="button"
                  className="knowledge-remove-image"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, image: "" }))
                  }
                  disabled={saving}
                >
                  <X size={15} />
                  Remove Image
                </button>
              )}

              <label>Article Title</label>
              <input
                type="text"
                placeholder="Enter article title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                required
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category: e.target.value,
                  }))
                }
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <label>Short Description</label>
              <textarea
                rows="3"
                placeholder="Write a short introduction..."
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                required
              />

              <label>Article Content</label>
              <textarea
                rows="8"
                placeholder="Write your full article here..."
                value={form.content}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    content: e.target.value,
                  }))
                }
                required
              />

              <div className="knowledge-modal-actions">
                <button
                  type="button"
                  className="knowledge-cancel-button"
                  onClick={resetForm}
                  disabled={saving || uploading}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="knowledge-draft-button"
                  onClick={(e) => handleSubmit(e, "Draft")}
                  disabled={saving || uploading}
                >
                  <FileEdit size={16} />
                  {saving ? "Saving..." : "Save Draft"}
                </button>

                <button
                  type="button"
                  className="knowledge-add-button"
                  onClick={(e) => handleSubmit(e, "Published")}
                  disabled={saving || uploading}
                >
                  <Upload size={16} />
                  {saving ? "Saving..." : "Publish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ARTICLE PREVIEW */}
      {showPreview && (
        <div
          className="knowledge-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowPreview(false);
            }
          }}
        >
          <div className="knowledge-modal knowledge-preview-modal">
            <div className="knowledge-modal-header">
              <div>
                <span className="knowledge-eyebrow">
                  ARTICLE PREVIEW
                </span>
                <h2>{form.title || "Untitled Article"}</h2>
              </div>

              <button
                type="button"
                onClick={() => setShowPreview(false)}
              >
                <X size={20} />
              </button>
            </div>

            {form.image && (
              <img
                className="knowledge-preview-image"
                src={form.image}
                alt={form.title}
              />
            )}

            <span className="knowledge-category">
              {form.category}
            </span>

            <p className="knowledge-preview-description">
              {form.description}
            </p>

            <div className="knowledge-preview-content">
              {form.content || "No article content added yet."}
            </div>

            <button
              type="button"
              className="knowledge-add-button"
              onClick={() => setShowPreview(false)}
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default KnowledgeHub;
