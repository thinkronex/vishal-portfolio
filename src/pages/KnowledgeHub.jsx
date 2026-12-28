
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, X } from "lucide-react";
import "./KnowledgeHub.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";

function KnowledgeHub() {
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedArticle, setSelectedArticle] = useState(null);

  const categories = [
    "All",
    "Fitness",
    "Nutrition",
    "Workout",
    "Lifestyle",
    "Recovery",
  ];

  // LOAD PUBLISHED ARTICLES FROM MONGODB
  useEffect(() => {
    const loadArticles = async () => {
      try {
        const response = await fetch(`${API_URL}/knowledge/public`);

        if (!response.ok) {
          throw new Error("Unable to load published articles.");
        }

        const data = await response.json();

        const publishedArticles = (data.articles || [])
          .filter(
            (article) =>
              article.status === "Published" &&
              article.title &&
              article.content
          )
          .map((article) => ({
            ...article,
            id: article._id,
            image: article.image || "",
          }));

        setArticles(publishedArticles);
      } catch (error) {
        console.error("Could not load articles:", error);
        setArticles([]);
      }
    };

    loadArticles();
  }, []);

  // SEARCH AND CATEGORY FILTER
  const filteredArticles = articles.filter((article) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      article.title?.toLowerCase().includes(searchText) ||
      article.description?.toLowerCase().includes(searchText) ||
      article.content?.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" || article.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="knowledge-page">

      {/* HERO */}
      <section className="knowledge-hero">
        <span className="knowledge-eyebrow">
          VISHAL'S KNOWLEDGE HUB
        </span>

        <h1>
          Knowledge Builds.
          <br />
          <span>Strength Transforms.</span>
        </h1>

        <p>
          Explore practical fitness advice, nutrition insights, workout
          guidance and lessons to help you become stronger every day.
        </p>
      </section>

      {/* ARTICLES */}
      <section className="knowledge-container">

        {/* SEARCH AND FILTERS */}
        <div className="knowledge-toolbar">
          <input
            className="knowledge-search"
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="knowledge-filters">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={`knowledge-filter ${
                  category === item ? "active" : ""
                }`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* ARTICLE GRID */}
        <div className="knowledge-grid">
          {filteredArticles.length > 0 ? (
            filteredArticles.map((article) => (
              <article
                className="knowledge-card"
                key={article.id || article.title}
              >

                {/* ARTICLE IMAGE */}
                {article.image && (
                  <div className="knowledge-public-image">
                    <img
                      src={article.image}
                      alt={article.title}
                      loading="lazy"
                      style={{
                        width: "100%",
                        height: "220px",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                )}

                <div className="knowledge-card-content">
                  <span className="knowledge-category">
                    {article.category}
                  </span>

                  <h2>{article.title}</h2>

                  <p>{article.description}</p>

                  <div className="knowledge-card-footer">
                    <span>
                      {article.date
                        ? article.date
                        : article.createdAt
                          ? new Date(article.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Fitness Insights"}
                    </span>

                    <Link
  to={`/article/${article.id}`}
  className="knowledge-read-button"
>
  Read Article <ArrowUpRight size={15} />
</Link>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="knowledge-empty">
              <BookOpen size={35} />

              <h3>No articles found</h3>

              <p>
                {articles.length === 0
                  ? "New fitness insights will appear here soon."
                  : "Try another search or category."}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* FULL ARTICLE MODAL */}
      {selectedArticle && (
        <div
          className="knowledge-modal-overlay"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="knowledge-article-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              type="button"
              className="knowledge-modal-close"
              onClick={() => setSelectedArticle(null)}
              aria-label="Close article"
            >
              <X size={22} />
            </button>

            <span className="knowledge-category">
              {selectedArticle.category}
            </span>

            <h2>{selectedArticle.title}</h2>

            <p className="knowledge-modal-date">
              {selectedArticle.date ||
                (selectedArticle.createdAt
                  ? new Date(
                      selectedArticle.createdAt
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "Fitness Insights")}
            </p>

            {/* FULL ARTICLE IMAGE */}
            {selectedArticle.image && (
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                loading="lazy"
                style={{
                  width: "100%",
                  maxHeight: "400px",
                  objectFit: "cover",
                  borderRadius: "12px",
                  marginBottom: "24px",
                }}
              />
            )}

            {selectedArticle.description && (
              <p className="knowledge-modal-description">
                {selectedArticle.description}
              </p>
            )}

            <div
              className="knowledge-article-content"
              style={{ whiteSpace: "pre-wrap" }}
            >
              {selectedArticle.content}
            </div>

          </div>
        </div>
      )}

    </main>
  );
}

export default KnowledgeHub;
