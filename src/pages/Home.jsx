
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Dumbbell,
  Menu,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";

function Home() {
  // GALLERY STATES
  const [transformations, setTransformations] = useState([]);
  const [certificationImages, setCertificationImages] = useState([]);
  const [achievementImages, setAchievementImages] = useState([]);

  const [showAllTransformations, setShowAllTransformations] = useState(false);
  const [showAllCertifications, setShowAllCertifications] = useState(false);
  const [showAllAchievements, setShowAllAchievements] = useState(false);

  // LOAD GALLERY FROM MONGODB
  useEffect(() => {
    const loadGalleryImages = async () => {
      try {
        const [mediaResponse, transformationResponse] = await Promise.all([
          fetch(`${API_URL}/media/public`),
          fetch(`${API_URL}/transformations/public`),
        ]);

        if (!mediaResponse.ok || !transformationResponse.ok) {
          throw new Error("Unable to load public gallery.");
        }

        const mediaData = await mediaResponse.json();
        const transformationData = await transformationResponse.json();

        const images = mediaData.images || [];

        setAchievementImages(
          images.filter(
            (image) =>
              image.category?.toLowerCase() === "achievements" && image.url
          )
        );

        setCertificationImages(
          images.filter(
            (image) =>
              image.category?.toLowerCase() === "certifications" && image.url
          )
        );

        setTransformations(
  (transformationData.records || [])
    .filter((record) => {
      if (
        record.status !== "Published" ||
        record.permission !== true
      ) {
        return false;
      }

      const type = record.type || "Comparison";

      if (type === "Single") {
        return Boolean(record.singleImageId?.url);
      }

      return Boolean(
        record.beforeImageId?.url &&
        record.afterImageId?.url
      );
    })
    .map((record) => ({
      ...record,
      id: record._id,
      type: record.type || "Comparison",
      singleImage: record.singleImageId,
      beforeImage: record.beforeImageId,
      afterImage: record.afterImageId,
    }))
);
      } catch (error) {
        console.error("Error loading gallery images:", error);
        setTransformations([]);
        setCertificationImages([]);
        setAchievementImages([]);
      }
    };

    loadGalleryImages();
  }, []);

  // KNOWLEDGE HUB ARTICLES FROM MONGODB
  const [homeArticles, setHomeArticles] = useState([]);

  useEffect(() => {
    const loadArticles = async () => {
      try {
        const response = await fetch(`${API_URL}/knowledge/public`);

        if (!response.ok) {
          throw new Error("Unable to load Knowledge Hub articles.");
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
          }));

        setHomeArticles(publishedArticles.slice(0, 3));
      } catch (error) {
        console.error("Error loading Knowledge Hub articles:", error);
        setHomeArticles([]);
      }
    };

    loadArticles();
  }, []);

  // MOBILE NAVIGATION
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // NAVBAR SCROLL BEHAVIOUR
  const [showNavbar, setShowNavbar] = useState(true);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (menuOpen) {
        setShowNavbar(true);
      } else if (currentScrollY < 80) {
        setShowNavbar(true);
      } else if (currentScrollY < lastScrollY) {
        setShowNavbar(true);
      } else {
        setShowNavbar(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [menuOpen]);

  // REUSABLE EXPLORE MORE BUTTON
  const ExploreButton = ({ expanded, onClick }) => (
    <div className="transformation-explore">
      <button
        className="transformation-explore-button"
        type="button"
        onClick={onClick}
      >
        {expanded ? "SHOW LESS" : "EXPLORE MORE"}
        <ArrowUpRight
          size={17}
          style={{
            transform: expanded ? "rotate(-90deg)" : "rotate(0deg)",
            transition: "transform 0.3s ease",
          }}
        />
      </button>
    </div>
  );

  return (
    <main className="home-page">

      {/* NAVIGATION */}
      <nav
        className={`navbar ${
          showNavbar || menuOpen ? "navbar-visible" : "navbar-hidden"
        } ${menuOpen ? "menu-open" : ""}`}
      >
        <a href="#home" className="brand" onClick={closeMenu}>
          VISHAL<span>.</span>
        </a>

        <div className="nav-links">
          <a href="#home">HOME</a>
          <a href="#about">ABOUT</a>
          <a href="#achievements">ACHIEVEMENTS</a>
          <a href="#transformations">TRANSFORMATIONS</a>
          <a href="#coaching">COACHING</a>
          <a href="#knowledge">KNOWLEDGE</a>

          <Link to="/client-login" className="nav-client-login">
            LOGIN
            <span>Login to see your progress</span>
          </Link>

          <a href="#contact" className="nav-cta">
            LET'S TALK ↗
          </a>
        </div>

        <button
          className="mobile-menu-button"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="mobile-nav-menu"
              id="mobile-navigation"
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <a href="#home" onClick={closeMenu}>HOME</a>
              <a href="#about" onClick={closeMenu}>ABOUT</a>
              <a href="#achievements" onClick={closeMenu}>ACHIEVEMENTS</a>
              <a href="#certifications" onClick={closeMenu}>CERTIFICATIONS</a>
              <a href="#transformations" onClick={closeMenu}>TRANSFORMATIONS</a>
              <a href="#coaching" onClick={closeMenu}>COACHING</a>
              <a href="#knowledge" onClick={closeMenu}>KNOWLEDGE</a>

              <div className="mobile-login-wrapper">
                <Link
                  to="/client-login"
                  className="mobile-client-login"
                  onClick={closeMenu}
                >
                  <span className="mobile-login-title">LOGIN ↗</span>
                  <span className="mobile-login-subtitle">
                    Login to see your progress
                  </span>
                </Link>
              </div>

              <a
                href="#contact"
                className="mobile-nav-cta"
                onClick={closeMenu}
              >
                LET'S TALK <ArrowUpRight size={17} />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* HOME / HERO */}
      <section id="home" className="hero-section">
        <div className="hero-overlay"></div>

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="eyebrow">
            <Dumbbell size={16} /> PERSONAL TRAINER
          </span>

          <h1>
            BUILD YOUR
            <br />
            <span>STRONGER</span>
            <br />
            SELF.
          </h1>

          <p>
            Transform your body. Build discipline.
            Become the strongest version of yourself.
          </p>

          <a href="#about" className="hero-button">
            EXPLORE MORE <ArrowUpRight size={18} />
          </a>
        </motion.div>
      </section>

      {/* ABOUT */}
      <section id="about" className="about-section">
        <div className="about-layout">
          <motion.div
            className="about-image"
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <img src="/vishal.webp.png" alt="Vishal - Personal Trainer" />
          </motion.div>

          <motion.div
            className="about-content"
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <span className="eyebrow">ABOUT THE TRAINER</span>
            <h2>Meet Vishal.</h2>

            <p>
              A dedicated fitness coach passionate about helping
              people become stronger, healthier and more confident.
            </p>

            <p>
              With a focus on personalised training, proper technique
              and sustainable fitness habits, Vishal believes that
              real transformation comes from consistency, discipline
              and the right guidance.
            </p>

            <p>
              His mission is simple: to help every individual unlock
              their potential and build a stronger version of themselves.
            </p>

            <div className="about-instagram-links">
              <a
                href="https://www.instagram.com/vish_nayaka/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>PERSONAL INSTAGRAM</span>
                <strong>@vish_nayaka</strong>
                <ArrowUpRight size={17} />
              </a>

              <a
                href="https://www.instagram.com/vishalpersonaltraning_vpt/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>TRAINING INSTAGRAM</span>
                <strong>@vishalpersonaltraning_vpt</strong>
                <ArrowUpRight size={17} />
              </a>
            </div>

            <a href="#coaching" className="hero-button">
              TRAIN WITH ME <ArrowUpRight size={18} />
            </a>
          </motion.div>
        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section id="achievements" className="achievements-section">
        <div className="achievement-header">
          <span className="eyebrow">THE JOURNEY</span>
          <h2>Driven by <span>Excellence.</span></h2>
          <p className="section-description">
            A journey shaped by discipline, dedication and the pursuit of excellence.
          </p>
        </div>

        {achievementImages.length > 0 ? (
          <>
            <div className="achievement-grid">
              {(showAllAchievements
                ? achievementImages
                : achievementImages.slice(0, 3)
              ).map((image, index) => (
                <motion.article
                  className="achievement-card"
                  key={image._id || image.url}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="achievement-image">
                    <img
                      src={image.url}
                      alt={image.name || "Vishal's achievement"}
                      loading="lazy"
                    />
                    <span>
                      {String(index + 1).padStart(2, "0")} / ACHIEVEMENT
                    </span>
                  </div>

                  <div className="achievement-info">
                    <span className="achievement-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>
                      {(image.name || "Achievement")
                        .replace(/\.[^/.]+$/, "")
                        .replace(/[-_]/g, " ")}
                    </h3>
                    <p>
                      Highlights from Vishal's fitness and professional journey.
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>

            {achievementImages.length > 3 && (
              <ExploreButton
                expanded={showAllAchievements}
                onClick={() => setShowAllAchievements(!showAllAchievements)}
              />
            )}
          </>
        ) : (
          <div className="transformation-empty">
            <h3>Achievements Coming Soon.</h3>
            <p>
              Vishal's professional milestones and achievements will be showcased here.
            </p>
          </div>
        )}

        <p className="gallery-note">
          Verified achievements and milestones will be displayed here.
        </p>
      </section>

      {/* CERTIFICATIONS */}
      <section id="certifications" className="certifications-section">
        <div className="certification-header">
          <span className="eyebrow">CREDENTIALS & EXPERTISE</span>
          <h2>Knowledge backed by <span>Learning.</span></h2>
          <p className="section-description">
            A commitment to continuous learning and professional development.
          </p>
        </div>

        {certificationImages.length > 0 ? (
          <>
            <div className="certification-grid">
              {(showAllCertifications
                ? certificationImages
                : certificationImages.slice(0, 3)
              ).map((image, index) => (
                <motion.article
                  className="certification-card"
                  key={image._id || image.url}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="certificate-visual">
                    <img
                      src={image.url}
                      alt={image.name || "Vishal's certification"}
                      loading="lazy"
                    />
                  </div>

                  <div className="certification-info">
                    <span>
                      {String(index + 1).padStart(2, "0")} / CERTIFICATION
                    </span>
                    <h3>
                      {(image.name || "Professional Certification")
                        .replace(/\.[^/.]+$/, "")
                        .replace(/[-_]/g, " ")}
                    </h3>
                    <p>
                      Professional learning and fitness credentials.
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>

            {certificationImages.length > 3 && (
              <ExploreButton
                expanded={showAllCertifications}
                onClick={() => setShowAllCertifications(!showAllCertifications)}
              />
            )}
          </>
        ) : (
          <div className="transformation-empty">
            <h3>Certifications Coming Soon.</h3>
            <p>
              Verified qualifications and certificates will be showcased here.
            </p>
          </div>
        )}

        <p className="gallery-note">
          Original certificate images and verified details are displayed here.
        </p>
      </section>

      {/* TRANSFORMATIONS */}
      <section id="transformations" className="transformations-section">
        <div className="transformation-header">
          <span className="eyebrow">REAL PEOPLE. REAL PROGRESS.</span>
          <h2>
            Every Journey Has a <span>Story.</span>
          </h2>
          <p className="section-description">
            Progress takes patience, consistency and the right guidance.
          </p>
        </div>

        {transformations.length > 0 ? (
          <>
            <div className="transformation-grid">
              {(showAllTransformations
                ? transformations
                : transformations.slice(0, 3)
              ).map((transformation, index) => (
                <motion.article
                  className="transformation-card"
                  key={transformation.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <div
                   className={`transformation-image ${
  transformation.type === "Single" ? "transformation-image-single" : ""
}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        transformation.type === "Single" ? "1fr" : "1fr 1fr",
                      gap: "0px",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    {transformation.type === "Single" ? (
                      <div style={{ position: "relative", minWidth: 0 }}>
                        <img
                          src={transformation.singleImage.url}
                          alt={`${transformation.clientName} transformation`}
                          loading="lazy"
                         style={{
  width: "100%",
  height: "auto",
  minHeight: "0",
  objectFit: "contain",
  background: "#f1eee9",
  display: "block",
}}
                        />
                        <span
                          style={{
                            position: "absolute",
                            bottom: "12px",
                            left: "10px",
                            background: "rgba(0,0,0,0.75)",
                            color: "#fff",
                            padding: "7px 11px",
                            fontSize: "11px",
                            letterSpacing: "1px",
                          }}
                        >
                          TRANSFORMATION
                        </span>
                      </div>
                    ) : (
                      <>
                        <div style={{ position: "relative", minWidth: 0 }}>
                          <img
                            src={transformation.beforeImage.url}
                            alt={`${transformation.clientName} before transformation`}
                            loading="lazy"
                            style={{
                              width: "100%",
                              height: "100%",
                              minHeight: "230px",
                              objectFit: "contain",
                              background: "#f1eee9",
                              display: "block",
                            }}
                          />
                          <span
                            style={{
                              position: "absolute",
                              bottom: "12px",
                              left: "10px",
                              background: "rgba(0,0,0,0.75)",
                              color: "#fff",
                              padding: "7px 11px",
                              fontSize: "11px",
                              letterSpacing: "1px",
                            }}
                          >
                            BEFORE
                          </span>
                        </div>

                        <div style={{ position: "relative", minWidth: 0 }}>
                          <img
                            src={transformation.afterImage.url}
                            alt={`${transformation.clientName} after transformation`}
                            loading="lazy"
                            style={{
                              width: "100%",
                              height: "100%",
                              minHeight: "230px",
                              objectFit: "contain",
                              background: "#f1eee9",
                              display: "block",
                            }}
                          />
                          <span
                            style={{
                              position: "absolute",
                              bottom: "12px",
                              left: "10px",
                              background: "rgba(0,0,0,0.75)",
                              color: "#fff",
                              padding: "7px 11px",
                              fontSize: "11px",
                              letterSpacing: "1px",
                            }}
                          >
                            AFTER
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="transformation-info">
                    <span>
                      CLIENT JOURNEY {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3>{transformation.clientName}</h3>

                    {transformation.duration && (
                      <p
                        style={{
                          fontWeight: 600,
                          marginBottom: "10px",
                        }}
                      >
                        Duration: {transformation.duration}
                      </p>
                    )}

                    <p>
                      {transformation.description ||
                        "Every transformation begins with consistency, dedication and the right guidance."}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>

            {transformations.length > 3 && (
              <ExploreButton
                expanded={showAllTransformations}
                onClick={() =>
                  setShowAllTransformations(!showAllTransformations)
                }
              />
            )}
          </>
        ) : (
          <div className="transformation-empty">
            <h3>Every Transformation Starts Somewhere.</h3>
            <p>
              Inspiring client journeys will be showcased here.
              Stay tuned!
            </p>
          </div>
        )}

        <p className="gallery-note">
          Client photographs are published only with their permission.
        </p>
      </section>

      {/* COACHING & PACKAGES */}
      <section id="coaching" className="coaching-section">
        <div className="coaching-header">
          <span className="eyebrow">TRAIN WITH VISHAL</span>
          <h2>Invest in Your <span>Potential.</span></h2>
          <p className="section-description">
            Thoughtfully designed coaching to help you move closer to your goals.
          </p>
        </div>

        {/* ONLINE COACHING */}
        <div id="packages" className="package-heading">
          <span className="eyebrow">TRAIN FROM ANYWHERE</span>
          <h3>Online Coaching</h3>
          <p>Expert guidance, wherever your journey takes you. All plans are for 4 weeks.</p>
        </div>

        <div className="package-grid">
          <motion.article className="package-card" whileHover={{ y: -8 }}>
            <span className="package-index">01 / ONLINE</span>
            <h4>Workout Only Plan</h4>
            <p className="package-subtitle">Build your training foundation.</p>
            <div className="package-price">₹999 <small>/ 4 weeks</small></div>
            <div className="package-divider"></div>
            <ul>
              <li>Health Screening</li>
              <li>General Workout Plan</li>
              <li>Monthly Workout Review</li>
            </ul>
            <a href="/register?type=online&package=Workout%20Only%20Plan%20-%20₹999">
              GET STARTED <ArrowUpRight size={16} />
            </a>
          </motion.article>

          <motion.article className="package-card" whileHover={{ y: -8 }}>
            <span className="package-index">02 / ONLINE</span>
            <h4>Workout & Nutritional Guidance</h4>
            <p className="package-subtitle">Training with nutritional support.</p>
            <div className="package-price">₹1,499 <small>/ 4 weeks</small></div>
            <div className="package-divider"></div>
            <ul>
              <li>Personalised Workout Routine</li>
              <li>Health Screening</li>
              <li>Nutritional Support</li>
              <li>Bi-Weekly Check-ins</li>
              <li>WhatsApp Support at Given Time</li>
            </ul>
            <a href="/register?type=online&package=Workout%20%26%20Nutritional%20Guidance%20-%20₹1%2C499">
              GET STARTED <ArrowUpRight size={16} />
            </a>
          </motion.article>

          <motion.article className="package-card popular-package" whileHover={{ y: -8 }}>
            <span className="popular-label">MOST POPULAR</span>
            <span className="package-index">03 / ONLINE</span>
            <h4>Personal Coaching</h4>
            <p className="package-subtitle">A more personalised approach.</p>
            <div className="package-price">₹2,499 <small>/ 4 weeks</small></div>
            <div className="package-divider"></div>
            <ul>
              <li>Weekly Custom Workout Routine</li>
              <li>Weekly Diet Guidance</li>
              <li>Twice-Weekly Exercise Form Analysis</li>
              <li>Body and Workout Assessment</li>
              <li>Daily Support</li>
            </ul>
            <a href="/register?type=online&package=Personal%20Coaching%20-%20₹2%2C499">
              GET STARTED <ArrowUpRight size={16} />
            </a>
          </motion.article>

          <motion.article className="package-card" whileHover={{ y: -8 }}>
            <span className="package-index">04 / ONLINE</span>
            <h4>VIP 1-on-1 Live</h4>
            <p className="package-subtitle">Closer guidance and live sessions.</p>
            <div className="package-price">₹3,499 <small>/ 4 weeks</small></div>
            <div className="package-divider"></div>
            <ul>
              <li>3 Live 1-on-1 Sessions / Week</li>
              <li>Supplementation Guidance</li>
              <li>Nutritional and Diet Plan</li>
              <li>More Frequent Monitoring</li>
              <li>Monthly Detailed Progress Report</li>
            </ul>
            <a href="/register?type=online&package=VIP%201-on-1%20Live%20-%20₹3%2C499">
              GET STARTED <ArrowUpRight size={16} />
            </a>
          </motion.article>
        </div>

        {/* IN-GYM TRAINING */}
        <div className="package-heading gym-package-heading">
          <span className="eyebrow">PERSONAL TRAINING IN MYSORE</span>
          <h3>In-Gym Personal Training</h3>
          <p>One-to-one training at EQUINOX Gym, RS Naidu Nagar, Mysore.</p>
        </div>

        <div className="gym-package-grid">
          <motion.article className="gym-package-card" whileHover={{ y: -6 }}>
            <span>01 MONTH</span>
            <h4>One Month</h4>
            <div className="package-price">₹5,999</div>
            <p>Personal Training</p>
            <a href="/register?type=gym&package=1%20Month%20-%20₹5%2C999">
              ENQUIRE NOW <ArrowUpRight size={16} />
            </a>
          </motion.article>

          <motion.article className="gym-package-card" whileHover={{ y: -6 }}>
            <span>03 MONTHS</span>
            <h4>Three Months</h4>
            <div className="package-price">₹14,999</div>
            <p>Personal Training</p>
            <a href="/register?type=gym&package=3%20Months%20-%20₹14%2C999">
              ENQUIRE NOW <ArrowUpRight size={16} />
            </a>
          </motion.article>

          <motion.article className="gym-package-card" whileHover={{ y: -6 }}>
            <span>06 MONTHS</span>
            <h4>Six Months</h4>
            <div className="package-price">₹30,999</div>
            <p>Personal Training</p>
            <a href="/register?type=gym&package=6%20Months%20-%20₹30%2C999">
              ENQUIRE NOW <ArrowUpRight size={16} />
            </a>
          </motion.article>
        </div>
      </section>

      {/* KNOWLEDGE HUB */}
      <section id="knowledge" className="knowledge-section">
        <div className="knowledge-header">
          <span className="eyebrow">THE KNOWLEDGE HUB</span>
          <h2>Knowledge That <span>Moves You.</span></h2>
          <p className="section-description">
            Explore fitness, nutrition and lifestyle insights to support your journey.
          </p>
        </div>

        <div className="knowledge-grid">
          {homeArticles.length > 0 ? (
            homeArticles.map((article, index) => (
              <motion.article
                className="knowledge-card"
                key={article.id}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <div className={`knowledge-image knowledge-image-${["one", "two", "three"][index % 3]}`}>
                  {article.image ? (
                    <img
                      src={article.image}
                      alt={article.title}
                      loading="lazy"
                    />
                  ) : (
                    <span>{String(index + 1).padStart(2, "0")}</span>
                  )}
                </div>

                <div className="knowledge-content">
                  <span className="knowledge-category">
                    {article.category}
                  </span>

                  <h3>{article.title}</h3>
                  <p>{article.description}</p>

                  <Link to="/knowledge">
                    EXPLORE ARTICLE <ArrowUpRight size={16} />
                  </Link>
                </div>
              </motion.article>
            ))
          ) : (
            <div className="knowledge-empty-home">
              <h3>Fresh Knowledge Coming Soon</h3>
              <p>
                Vishal is preparing valuable fitness and nutrition insights for you.
              </p>
            </div>
          )}
        </div>

        {homeArticles.length > 0 && (
          <div className="knowledge-view-all">
            <Link to="/knowledge">
              EXPLORE ALL ARTICLES <ArrowUpRight size={16} />
            </Link>
          </div>
        )}
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact-section">
        <div className="contact-content">
          <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>

          <h2>
            Ready to Become<br />
            Your <span>Strongest Self?</span>
          </h2>

          <p>
            Every transformation starts with a decision.
            Take the first step towards your fitness goals
            with personalised guidance from Vishal.
          </p>

          <div className="contact-buttons">
            <a
              href="https://wa.me/917899002941?text=Hi%20Vishal!%20I%27m%20interested%20in%20your%20personal%20fitness%20coaching."
              target="_blank"
              rel="noreferrer"
              className="contact-primary"
            >
              LET'S TALK ON WHATSAPP <ArrowUpRight size={18} />
            </a>

            <a href="#packages" className="contact-secondary">
              VIEW COACHING PLANS
            </a>
          </div>

          <div className="contact-location">
            <span>BASED IN</span>
            <p>RS Naidu Nagar, Mysore · Karnataka, India</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#home" className="brand">
              VISHAL<span>.</span>
            </a>
            <p>Personal Trainer · Co-owner, EQUINOX Gym</p>
            <p>RS Naidu Nagar, Mysore, Karnataka</p>
          </div>

          <div className="footer-column">
            <h4>EXPLORE</h4>
            <a href="#about">About</a>
            <a href="#achievements">Achievements</a>
            <a href="#transformations">Transformations</a>
          </div>

          <div className="footer-column">
            <h4>DISCOVER</h4>
            <a href="#coaching">Coaching</a>
            <a href="#packages">Packages & Fees</a>
            <a href="#knowledge">Knowledge Hub</a>
          </div>

          <div className="footer-column">
            <h4>CONNECT</h4>
            <a
              href="https://wa.me/917899002941"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp ↗
            </a>
            <a href="#contact">Contact</a>
          </div>

          <div className="footer-column">
            <h4>INSTAGRAM</h4>
            <a
              href="https://www.instagram.com/vish_nayaka/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Personal ↗
            </a>
            <a
              href="https://www.instagram.com/vishalpersonaltraning_vpt/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Training ↗
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Vishal. All rights reserved.</p>
          <p>Designed & developed by <strong>Thinkronex.</strong></p>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>

    </main>
  );
}

export default Home;
