import { useEffect, useState } from "react";
import {
  ImagePlus,
  Upload,
  Search,
  Trash2,
  Image,
  FolderOpen,
  Save,
  X,
  RefreshCw,
  CloudUpload,
} from "lucide-react";

import "./MediaLibrary.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";
const STORAGE_KEY = "vishalMediaLibrary";
const MIGRATED_KEY = "vishalMigratedMedia";

const categories = [
  "All",
  "Achievements",
  "Certifications",
];

// Keep these categories for existing images and migration.
const existingCategories = [
  "Achievements",
  "Certifications",
  "Transformations",
  "Knowledge",
];

function getToken() {
  return localStorage.getItem("vishalAdminToken");
}

function getLegacyImages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function getMigratedIds() {
  try {
    return JSON.parse(localStorage.getItem(MIGRATED_KEY) || "[]");
  } catch {
    return [];
  }
}

function MediaLibrary() {
  const [images, setImages] = useState([]);
  const [legacyCount, setLegacyCount] = useState(0);

  const [category, setCategory] = useState("All");
  const [uploadCategory, setUploadCategory] =
    useState("Achievements");
  const [search, setSearch] = useState("");

  const [hasChanges, setHasChanges] = useState(false);
  const [deletedIds, setDeletedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [migrating, setMigrating] = useState(false);

  // LOAD IMAGES FROM MONGODB
  const loadImages = async () => {
    try {
      const token = getToken();

      if (!token) {
        alert("Admin login required. Please log in again.");
        return;
      }

      const response = await fetch(`${API_URL}/media`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load images.");
      }

      setImages(
        (data.images || []).map((image) => ({
          ...image,
          id: image._id,
        }))
      );

      const oldImages = getLegacyImages();
      const migratedIds = getMigratedIds();

      setLegacyCount(
        oldImages.filter(
          (image) => !migratedIds.includes(image.id)
        ).length
      );
    } catch (error) {
      console.error("Media loading error:", error);
      alert(error.message || "Unable to load Media Library.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadImages();
  }, []);

  // UPLOAD IMAGES TO CLOUDINARY
  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    const imageFiles = files.filter((file) =>
      file.type.startsWith("image/")
    );

    if (!imageFiles.length) {
      alert("Please select valid image files.");
      return;
    }

    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    setUploading(true);

    try {
      for (const file of imageFiles) {
        const formData = new FormData();

        formData.append("image", file);
        formData.append("category", uploadCategory);

        const response = await fetch(`${API_URL}/media/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || `Upload failed: ${file.name}`);
        }
      }

      await loadImages();

      alert("Images uploaded successfully to Cloudinary!");
    } catch (error) {
      console.error("Upload error:", error);
      alert(error.message || "Unable to upload images.");
      await loadImages();
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // MIGRATE OLD BROWSER IMAGES
  const migrateOldImages = async () => {
    const oldImages = getLegacyImages();
    const migratedIds = getMigratedIds();

    const pendingImages = oldImages.filter(
      (image) => !migratedIds.includes(image.id)
    );

    if (!pendingImages.length) {
      alert("There are no old images left to migrate.");
      return;
    }

    if (
      !window.confirm(
        `Migrate ${pendingImages.length} old images to Cloudinary? Your original browser copies will be preserved.`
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
      for (const image of pendingImages) {
        try {
          const blob = await fetch(image.url).then((res) => {
            if (!res.ok) {
              throw new Error("Unable to read old image.");
            }
            return res.blob();
          });

          const file = new File(
            [blob],
            image.name || "old-image.jpg",
            { type: blob.type || "image/jpeg" }
          );

          const formData = new FormData();

          formData.append("image", file);
          formData.append(
            "category",
existingCategories.includes(image.category)
              ? image.category
              : "Transformations"
          );

          const response = await fetch(`${API_URL}/media/upload`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Migration failed.");
          }

          successfulIds.push(image.id);

          // Save progress after every successful image.
          localStorage.setItem(
            MIGRATED_KEY,
            JSON.stringify(successfulIds)
          );
        } catch (error) {
          console.error(`Migration failed for ${image.name}:`, error);
          failedCount++;
        }
      }

      await loadImages();

      if (failedCount === 0) {
        alert("All old images migrated successfully!");
      } else {
        alert(
          `${successfulIds.length - migratedIds.length} images migrated. ${failedCount} failed. You can retry the remaining images.`
        );
      }
    } catch (error) {
      console.error("Migration error:", error);
      alert("Migration could not be completed.");
    } finally {
      setMigrating(false);
    }
  };

  // CHANGE IMAGE CATEGORY
  const changeCategory = (id, newCategory) => {
    setImages((previous) =>
      previous.map((image) =>
        image.id === id
          ? { ...image, category: newCategory }
          : image
      )
    );

    setHasChanges(true);
  };

  // DELETE IMAGE
  const deleteImage = (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this image? This will also remove it from Cloudinary."
      )
    ) {
      return;
    }

    setImages((previous) =>
      previous.filter((image) => image.id !== id)
    );

    setDeletedIds((previous) => [...previous, id]);
    setHasChanges(true);
  };

  // SAVE CATEGORY CHANGES AND DELETIONS
  const saveChanges = async () => {
    const token = getToken();

    if (!token) {
      alert("Admin login required.");
      return;
    }

    setSaving(true);

    try {
      const originalImages = await fetch(`${API_URL}/media`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).then((response) => response.json());

      if (!originalImages.success) {
        throw new Error("Unable to verify current images.");
      }

      const originalMap = new Map(
        originalImages.images.map((image) => [
          image._id,
          image.category,
        ])
      );

      for (const image of images) {
        if (originalMap.get(image.id) !== image.category) {
          const response = await fetch(
            `${API_URL}/media/${image.id}/category`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                category: image.category,
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Category update failed.");
          }
        }
      }

      for (const id of deletedIds) {
        const response = await fetch(`${API_URL}/media/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Image deletion failed.");
        }
      }

      setDeletedIds([]);
      setHasChanges(false);

      await loadImages();

      window.dispatchEvent(new Event("vishalMediaUpdated"));

      alert("Media Library changes saved successfully!");
    } catch (error) {
      console.error("Save error:", error);
      alert(error.message || "Unable to save changes.");
      await loadImages();
    } finally {
      setSaving(false);
    }
  };

  // DISCARD UNSAVED CHANGES
  const cancelChanges = () => {
    if (!window.confirm("Discard all unsaved changes?")) {
      return;
    }

    setDeletedIds([]);
    setHasChanges(false);
    loadImages();
  };

  // FILTER IMAGES
  const filteredImages = images.filter((image) => {
    const matchesCategory =
      category === "All" || image.category === category;

    const matchesSearch = image.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch && image.url;
  });

  return (
    <div className="media-page">
      {/* HEADER */}
      <div className="media-header">
        <div>
          <span className="admin-eyebrow">
            CONTENT MANAGEMENT
          </span>

          <h1>Media Library</h1>

          <p>
            Manage the photos displayed across Vishal's website.
          </p>
        </div>

        <label className="media-upload-button">
          {uploading ? (
            <RefreshCw size={18} />
          ) : (
            <Upload size={18} />
          )}

          {uploading ? "Uploading..." : "Upload Images"}

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            hidden
            disabled={uploading}
          />
        </label>
      </div>

      {/* NOTICE */}
      <div className="media-notice">
        <Image size={21} />

        <div>
          <strong>Cloud Media Manager</strong>

          <p>
            Images are now stored securely in Cloudinary, with
            their information saved in MongoDB.
          </p>
        </div>
      </div>

      {/* OLD IMAGE MIGRATION */}
      {legacyCount > 0 && (
        <div className="media-notice">
          <CloudUpload size={22} />

          <div>
            <strong>{legacyCount} older images found</strong>

            <p>
              These images are still safely stored in your browser.
              Migrate them to Cloudinary to use them with the new system.
            </p>

            <button
              onClick={migrateOldImages}
              disabled={migrating}
              style={{
                marginTop: "12px",
                padding: "10px 16px",
                border: "none",
                borderRadius: "8px",
                cursor: migrating ? "wait" : "pointer",
              }}
            >
              {migrating ? "Migrating..." : "Migrate Old Images"}
            </button>
          </div>
        </div>
      )}

      {/* STATISTICS */}
      <div className="media-stats">
        <div className="media-stat-card">
          <Image size={21} />
          <span>Total Images</span>
          <strong>{images.length}</strong>
        </div>

        <div className="media-stat-card">
          <FolderOpen size={21} />
          <span>Categories</span>
          <strong>{categories.length - 1}</strong>
        </div>
      </div>

      {/* UPLOAD CATEGORY */}
      <div className="media-upload-category">
        <label htmlFor="upload-category">
          Upload category
        </label>

        <select
  id="upload-category"
  value={uploadCategory}
  onChange={(event) =>
    setUploadCategory(event.target.value)
  }
>
  {categories.slice(1).map((item) => (
    <option key={item} value={item}>
      {item}
    </option>
  ))}
</select>

      </div>

      {/* SEARCH AND FILTERS */}
      <div className="media-toolbar">
        <div className="media-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search images..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="media-filters">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "selected" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* SAVE BAR */}
      {hasChanges && (
        <div className="media-save-bar">
          <div>
            <strong>Unsaved changes</strong>

            <p>
              Save your changes to update the website gallery.
            </p>
          </div>

          <div className="media-save-actions">
            <button
              className="media-cancel-button"
              onClick={cancelChanges}
              disabled={saving}
            >
              <X size={17} />
              Discard
            </button>

            <button
              className="media-save-button"
              onClick={saveChanges}
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* IMAGE GRID */}
      {loading ? (
        <div className="media-empty">
          <RefreshCw size={28} />
          <h3>Loading your media library...</h3>
        </div>
      ) : filteredImages.length > 0 ? (
        <div className="media-grid">
          {filteredImages.map((image) => (
            <article className="media-card" key={image.id}>
              <div className="media-image">
                <img src={image.url} alt={image.name} />

                <button
                  className="media-delete"
                  onClick={() => deleteImage(image.id)}
                  title="Delete image"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="media-card-info">
                <strong title={image.name}>
                  {image.name}
                </strong>

               <select
  value={image.category}
  onChange={(event) =>
    changeCategory(image.id, event.target.value)
  }
>
  {!categories.slice(1).includes(image.category) && (
    <option value={image.category} disabled>
      {image.category} (existing)
    </option>
  )}

  {categories.slice(1).map((item) => (
    <option key={item} value={item}>
      {item}
    </option>
  ))}
</select>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="media-empty">
          <div className="media-empty-icon">
            {search || category !== "All" ? (
              <Search size={30} />
            ) : (
              <ImagePlus size={34} />
            )}
          </div>

          <h3>
            {search || category !== "All"
              ? "No images found"
              : "Your media library is empty"}
          </h3>

          <p>
            {search || category !== "All"
              ? "Try another search or category."
              : "Upload your first images to start building your gallery."}
          </p>
        </div>
      )}
    </div>
  );
}

export default MediaLibrary;