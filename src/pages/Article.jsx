
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Dumbbell,
} from "lucide-react";
import "./Article.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";

function createSlug(title = "") {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Article() {
  const { slug } = useParams();

  const [articles, setArticles] = useState([]);
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // LOAD ARTICLES FROM MONGODB
  useEffect(() => {
    const loadArticles = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await fetch(`${API_URL}/knowledge/public`);

        if (!response.ok) {
          throw new Error("Unable to load articles.");
        }

        const data = await response.json();

        const publishedArticles = (data.articles || []).filter(
          (item) =>
            item.status === "Published" &&
            item.title &&
            item.content
        );

        setArticles(publishedArticles);

        const foundArticle = publishedArticles.find(
          (item) =>
            item._id === slug ||
            createSlug(item.title) === slug
        );

        setArticle(foundArticle || null);
      } catch (err) {
        console.error("Article loading error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadArticles();
  }, [slug]);

  // LOADING STATE
  if (loading) {
    return (
      <main className="article-page">
        <p>Loading article...</p>
      </main>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <main className="article-page">
        <h1>Unable to load article</h1>
        <p>Please try again in a moment.</p>
        <Link to="/knowledge">Back to Knowledge Hub</Link>
      </main>
    );
  }

  // ARTICLE NOT FOUND
  if (!article) {
    return (
      <main className="article-page">
        <h1>Article not found</h1>
        <Link to="/knowledge">Return to Knowledge Hub</Link>
      </main>
    );
  }

  const relatedArticles = articles
    .filter((item) => item._id !== article._id)
    .slice(0, 3);

  const wordCount = article.content.trim().split(/\s+/).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const articleDate = article.createdAt
    ? new Date(article.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Fitness Insights";

  return (
    <main className="article-page">

      {/* NAVIGATION */}
      <nav className="article-nav">
        <Link to="/" className="article-brand">
          VISHAL<span>.</span>
        </Link>

        <Link to="/knowledge" className="article-back">
          <ArrowLeft size={16} /> Knowledge Hub
        </Link>
      </nav>

      {/* ARTICLE */}
      <article className="article-container">

        <span className="article-category">
          {article.category}
        </span>

        <h1>{article.title}</h1>

        <p className="article-subtitle">
          {article.description}
        </p>

        <div className="article-meta">
          <span>
            <Dumbbell size={16} /> Vishal — Personal Trainer
          </span>

          <span>
            <Clock size={16} /> {readTime} min read
          </span>

          <span>{articleDate}</span>
        </div>

        {/* COVER IMAGE */}
        {article.image ? (
          <div className="article-cover">
            <img
              src={article.image}
              alt={article.title}
              style={{
                width: "100%",
                height: "100%",
                maxHeight: "450px",
                objectFit: "cover",
                borderRadius: "12px",
              }}
            />
          </div>
        ) : (
          <div className="article-cover">
            <span>THE KNOWLEDGE HUB</span>
          </div>
        )}

        {/* ARTICLE CONTENT */}
        <div className="article-body">
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.9 }}>
            {article.content}
          </p>
        </div>

        {/* COACHING CTA */}
        <div className="article-cta">
          <span>READY TO TAKE THE NEXT STEP?</span>

          <h2>Let's work towards your goals.</h2>

          <Link to="/register">
            EXPLORE COACHING <ArrowUpRight size={17} />
          </Link>
        </div>

        {/* RELATED ARTICLES */}
        {relatedArticles.length > 0 && (
          <div className="related-articles">
            <span className="article-category">
              KEEP LEARNING
            </span>

            <h2>Explore More Insights.</h2>

            <div className="related-grid">
              {relatedArticles.map((relatedArticle) => (
                <Link
                  key={relatedArticle._id}
                  to={`/article/${relatedArticle._id}`}
                >
                  <span>{relatedArticle.category}</span>

                  <h3>{relatedArticle.title}</h3>

                  <p>{relatedArticle.description}</p>

                  <strong>
                    READ ARTICLE <ArrowUpRight size={14} />
                  </strong>
                </Link>
              ))}
            </div>
          </div>
        )}

        <Link to="/knowledge" className="article-return">
          <ArrowLeft size={16} /> Back to Knowledge Hub
        </Link>

      </article>
    </main>
  );
}

export default Article;
