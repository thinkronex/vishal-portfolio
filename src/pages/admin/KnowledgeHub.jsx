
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
} from "lucide-react";
import "./KnowledgeHub.css";

const STORAGE_KEY = "vishalArticles";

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

function getSavedArticles() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(saved)
      ? saved.map((article) => ({
          ...article,
          status: article.status || "Published",
          image: article.image || "",
        }))
      : [];
  } catch {
    return [];
  }
}

function KnowledgeHub() {
  const [articles, setArticles] = useState(getSavedArticles);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(articles)
      );

      window.dispatchEvent(
        new Event("vishalArticlesUpdated")
      );
    } catch {
      alert(
        "Browser storage is full. Please use a smaller image."
      );
    }
  }, [articles]);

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

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Please choose an image smaller than 1 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        image: reader.result,
      }));
    };

    reader.onerror = () => {
      alert("Unable to read this image. Please try again.");
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSubmit = (e, status) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      alert("Please enter an article title and description.");
      return;
    }

    const existingArticle = articles.find(
      (article) => article.id === editingId
    );

    const articleData = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      content: form.content.trim(),
      status,
      date:
        existingArticle?.date ||
        new Date().toLocaleDateString(),
      updatedAt: new Date().toISOString(),
    };

    if (editingId !== null) {
      setArticles((prev) =>
        prev.map((article) =>
          article.id === editingId
            ? { ...article, ...articleData }
            : article
        )
      );
    } else {
      setArticles((prev) => [
        {
          id: Date.now(),
          ...articleData,
        },
        ...prev,
      ]);
    }

    resetForm();
  };

  const handleEdit = (article) => {
    setForm({
      ...emptyForm,
      ...article,
    });

    setEditingId(article.id);
    setShowForm(true);
    setShowPreview(false);
  };

  const handleDelete = (id) => {
    if (
      window.confirm(
        "Are you sure you want to permanently delete this article?"
      )
    ) {
      setArticles((prev) =>
        prev.filter((article) => article.id !== id)
      );
    }
  };

  const togglePublish = (article) => {
    const nextStatus =
      article.status === "Published"
        ? "Draft"
        : "Published";

    setArticles((prev) =>
      prev.map((item) =>
        item.id === article.id
          ? { ...item, status: nextStatus }
          : item
      )
    );
  };

  const filteredArticles = articles.filter((article) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (article.title || "").toLowerCase().includes(searchText) ||
      (article.description || "")
        .toLowerCase()
        .includes(searchText);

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
          <p>
            Create, manage and publish fitness knowledge.
          </p>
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

      {filteredArticles.length > 0 ? (
        <div className="knowledge-grid">
          {filteredArticles.map((article) => (
            <article
              className="knowledge-card"
              key={article.id}
            >
              {article.image ? (
                <div className="knowledge-card-image">
                  <img
                    src={article.image}
                    alt={article.title}
                  />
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
                    setForm({
                      ...emptyForm,
                      ...article,
                    });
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

      {showForm && (
        <div
          className="knowledge-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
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
                <h2>
                  {editingId ? "Edit Article" : "Create Article"}
                </h2>
              </div>

              <button
                type="button"
                onClick={resetForm}
              >
                <X size={20} />
              </button>
            </div>

            <form>
              <label>Article Cover Image</label>

              <label className="knowledge-upload-area">
                {form.image ? (
                  <img
                    src={form.image}
                    alt="Article cover preview"
                  />
                ) : (
                  <>
                    <ImagePlus size={30} />
                    <strong>Upload cover image</strong>
                    <span>Choose a photo from your phone</span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  hidden
                />
              </label>

              {form.image && (
                <button
                  type="button"
                  className="knowledge-remove-image"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      image: "",
                    }))
                  }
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
                  <option
                    key={category}
                    value={category}
                  >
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
              />

              <div className="knowledge-modal-actions">
                <button
                  type="button"
                  className="knowledge-cancel-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="knowledge-draft-button"
                  onClick={(e) =>
                    handleSubmit(e, "Draft")
                  }
                >
                  <FileEdit size={16} />
                  Save Draft
                </button>

                <button
                  type="button"
                  className="knowledge-add-button"
                  onClick={(e) =>
                    handleSubmit(e, "Published")
                  }
                >
                  <Upload size={16} />
                  Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
