
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Menu,
  X,
  Dumbbell,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);

  const lastScrollY = useRef(0);

  const navLinks = [
    "Home",
    "About",
    "Coaching",
    "Results",
    "Contact",
  ];

  const whatsappLink =
    "https://wa.me/917899002941?text=" +
    encodeURIComponent(
      "Hi Vishal! I'm interested in your personal fitness coaching. I'd like to know more."
    );

  // Navbar scroll animation
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 80) {
        setShowNavbar(true);
      } else if (currentScrollY < lastScrollY.current) {
        setShowNavbar(true);
      } else if (!menuOpen) {
        setShowNavbar(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [menuOpen]);

  return (
    <main>
      {/* NAVBAR */}
      <motion.nav
        className="navbar"
        initial={{ y: 0 }}
        animate={{
          y: showNavbar || menuOpen ? 0 : "-110%",
        }}
        transition={{
          duration: 0.35,
          ease: "easeInOut",
        }}
      >
        <a href="#home" className="logo">
          VISHAL<span>.</span>
        </a>

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>
          {navLinks.map((link) => (
            <a
              href={`#${link.toLowerCase()}`}
              key={link}
              onClick={(e) => {
                e.preventDefault();

                document
                  .getElementById(link.toLowerCase())
                  ?.scrollIntoView({
                    behavior: "smooth",
                  });

                setMenuOpen(false);
              }}
            >
              {link}
            </a>
          ))}
        </div>

        <a href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="nav-cta"
        >
          WORK WITH ME <ArrowUpRight size={15} />
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </motion.nav>

      {/* HERO */}
      
{/* HERO */}
<section className="hero" id="home">
  <div className="hero-content">

    <motion.p
      className="eyebrow"
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <Dumbbell size={15} />
      PERSONAL TRAINING · FITNESS COACHING
    </motion.p>

    <motion.h1
      initial={{ opacity: 0, y: 45 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.15 }}
    >
      YOUR POTENTIAL.
      <br />
      <span>UNLEASHED.</span>
    </motion.h1>

    <motion.p
      className="hero-description"
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.35 }}
    >
      I'm Vishal. I believe fitness is more than
      building muscle — it's about building confidence,
      discipline and a stronger version of yourself.
      Let's make that happen.
    </motion.p>

    <motion.div
      className="hero-actions"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.55 }}
    >
      <a href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="hero-button"
      >
        START YOUR JOURNEY
        <ArrowUpRight size={17} />
      </a>

      <a href="#about" className="hero-secondary">
        DISCOVER MY STORY
        <ArrowUpRight size={16} />
      </a>
    </motion.div>

  </div>

  <div className="hero-bottom">
    <span>STRENGTH · DISCIPLINE · TRANSFORMATION</span>
    <span>SCROLL TO EXPLORE ↓</span>
  </div>
</section>


      {/* ABOUT */}
      <section className="about-section" id="about">
        <motion.div
          className="about-image"
          initial={{ opacity: 0, x: -50, scale: 0.96 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <img
            src="/vishal.webp.png"
            alt="Vishal, personal fitness trainer"
          />

          <div className="image-caption">
            <span>01 / THE PHILOSOPHY</span>
          </div>
        </motion.div>

        <motion.div
          className="about-content"
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="section-label">MEET YOUR TRAINER</p>

          <h2>
            More than just
            <br />
            <span>physical strength.</span>
          </h2>

          <p className="about-description">
            I believe fitness is about becoming the strongest
            version of yourself, physically and mentally.
            Every journey is different, and every transformation
            begins with a decision to start.
          </p>

          <p className="about-description">
            Through structured training, consistency and
            the right guidance, I help individuals move
            closer to their fitness goals.
          </p>

          <a href="#coaching" className="text-link">
            DISCOVER MY APPROACH <ArrowUpRight size={17} />
          </a>
        </motion.div>
      </section>

      {/* COACHING */}
      <section className="coaching-section" id="coaching">
        <div className="coaching-heading">
          <div>
            <p className="section-label">WHAT I OFFER</p>
            <h2>
              Training with
              <br />
              <span>purpose.</span>
            </h2>
          </div>

          <p className="coaching-intro">
            Thoughtful coaching designed around your
            goals, your lifestyle and your potential.
          </p>
        </div>

        <div className="program-grid">
          {[
            {
              number: "01",
              title: "Personal Training",
              description:
                "Individual guidance, structured workouts and dedicated coaching.",
              image:
                "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=900",
            },
            {
              number: "02",
              title: "Muscle Building",
              description:
                "Build strength and develop muscle with purposeful training.",
              image:
                "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900",
            },
            {
              number: "03",
              title: "Weight Management",
              description:
                "Create sustainable habits and work towards your fitness goals.",
              image:
                "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900",
            },
          ].map((program) => (
            <motion.div
              className="program-card"
              key={program.number}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="program-image">
                <img
                  src={program.image}
                  alt={program.title}
                />
                <span>{program.number}</span>
              </div>

              <div className="program-info">
                <h3>{program.title}</h3>
                <p>{program.description}</p>

                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ENQUIRE NOW <ArrowUpRight size={16} />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* RESULTS */}
      <section className="results-section" id="results">
        <div className="results-heading">
          <p className="section-label">
            REAL PEOPLE. REAL PROGRESS.
          </p>

          <h2>
            Every journey has
            <br />
            <span>a story.</span>
          </h2>

          <p>
            Progress is personal. Every small step brings
            you closer to a stronger version of yourself.
          </p>
        </div>

        <div className="results-grid">
          <motion.div
            className="result-card result-large"
            whileHover={{ y: -5 }}
          >
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000"
              alt="Fitness training environment"
            />

            <div className="result-overlay">
              <span>01 / STRENGTH</span>
              <h3>Stronger Every Day</h3>
            </div>
          </motion.div>

          <motion.div
            className="result-card"
            whileHover={{ y: -5 }}
          >
            <img
              src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=900"
              alt="Strength training"
            />

            <div className="result-overlay">
              <span>02 / DISCIPLINE</span>
              <h3>Built Through Consistency</h3>
            </div>
          </motion.div>

          <motion.div
            className="result-card"
            whileHover={{ y: -5 }}
          >
            <img
              src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900"
              alt="Fitness workout"
            />

            <div className="result-overlay">
              <span>03 / PROGRESS</span>
              <h3>One Step at a Time</h3>
            </div>
          </motion.div>
        </div>

        <p className="results-note">
          DEMO GALLERY · REPLACE WITH VERIFIED CLIENT TRANSFORMATIONS
        </p>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials-section">
        <div className="testimonial-heading">
          <p className="section-label">WORDS THAT MATTER</p>

          <h2>
            The journey is yours.
            <br />
            <span>The impact speaks.</span>
          </h2>
        </div>

        <div className="testimonial-grid">
          {[
            {
              quote:
                "The right guidance and consistency can make a real difference. Every workout is a step forward.",
              name: "CLIENT REVIEW 01",
              type: "PERSONAL TRAINING",
            },
            {
              quote:
                "Fitness has taught me patience, discipline and the value of showing up for myself.",
              name: "CLIENT REVIEW 02",
              type: "FITNESS JOURNEY",
            },
            {
              quote:
                "A structured approach and a positive mindset make the journey much more meaningful.",
              name: "CLIENT REVIEW 03",
              type: "COACHING EXPERIENCE",
            },
          ].map((item, index) => (
            <motion.div
              className="testimonial-card"
              key={item.name}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
            >
              <div className="quote-mark">“</div>

              <p className="quote-text">{item.quote}</p>

              <div className="testimonial-divider" />

              <h4>{item.name}</h4>
              <span>{item.type}</span>
            </motion.div>
          ))}
        </div>

        <p className="testimonial-note">
          DEMO CONTENT · REPLACE WITH REAL CLIENT TESTIMONIALS
        </p>
      </section>

      {/* CONTACT */}
      <section className="contact-section" id="contact">
        <div className="contact-content">
          <p className="section-label">
            YOUR NEXT CHAPTER STARTS HERE
          </p>

          <h2>
            Ready to become
            <br />
            <span>your strongest self?</span>
          </h2>

          <p>
            Every transformation begins with a decision.
            Take the first step towards your fitness goals.
          </p>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-button"
          >
            LET'S CONNECT <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="contact-decoration">V.</div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="footer-logo">
          VISHAL <span>PERSONAL TRAINING.</span>
        </a>

        <p>STRENGTH · DISCIPLINE · TRANSFORMATION</p>

        <a href="#home" className="back-top">
          BACK TO TOP ↑
        </a>

        <div className="footer-bottom">
          <span>© 2026 VISHAL. DEMO WEBSITE.</span>
          <span>DESIGNED BY THINKRONEX</span>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-contact"
      >
        <span>LET'S TALK</span>
        <ArrowUpRight size={18} />
      </a>
    </main>
  );
}

export default App;
