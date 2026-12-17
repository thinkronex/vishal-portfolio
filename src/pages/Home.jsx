
import { motion } from "framer-motion";
import { ArrowUpRight, Dumbbell } from "lucide-react";

function Home() {
  return (
    <main className="home-page">

      {/* NAVIGATION */}
      <nav className="navbar">
        <a href="#home" className="brand">
          VISHAL<span>.</span>
        </a>

        <div className="nav-links">
          <a href="#home">HOME</a>
          <a href="#about">ABOUT</a>
          <a href="#achievements">ACHIEVEMENTS</a>
          <a href="#transformations">TRANSFORMATIONS</a>
          <a href="#coaching">COACHING</a>
          <a href="#knowledge">KNOWLEDGE</a>
          <a href="#contact" className="nav-cta">LET'S TALK ↗</a>
        </div>
      </nav>

      {/* HOME / HERO */}
      <section id="home" className="hero-section">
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
            <img
              src="/vishal.webp.png"
              alt="Vishal - Personal Trainer"
            />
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
              Personal Trainer and Co-owner of EQUINOX Gym,
              RS Naidu Nagar, Mysore.
            </p>

            <p>
              His full introduction and fitness journey
              will be added using his personal information.
            </p>

            <a href="#coaching" className="hero-button">
              TRAIN WITH ME <ArrowUpRight size={18} />
            </a>
          </motion.div>

        </div>
      </section>

      {/* ACHIEVEMENTS */}
      
      {/* ACHIEVEMENTS */}
      <section id="achievements" className="achievements-section">
        <div className="achievement-header">
          <span className="eyebrow">THE JOURNEY</span>
          <h2>Driven by <span>Excellence.</span></h2>
          <p className="section-description">
            A journey shaped by discipline, dedication and the pursuit of excellence.
          </p>
        </div>

        <div className="achievement-grid">

          <motion.article
            className="achievement-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="achievement-image achievement-image-one">
              <span>01 / PROFESSIONAL JOURNEY</span>
            </div>
            <div className="achievement-info">
              <span className="achievement-number">01</span>
              <h3>Professional Growth</h3>
              <p>Highlights from Vishal's professional journey and milestones.</p>
            </div>
          </motion.article>

          <motion.article
            className="achievement-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="achievement-image achievement-image-two">
              <span>02 / FITNESS JOURNEY</span>
            </div>
            <div className="achievement-info">
              <span className="achievement-number">02</span>
              <h3>Fitness Achievements</h3>
              <p>A showcase of personal milestones, dedication and progress.</p>
            </div>
          </motion.article>

          <motion.article
            className="achievement-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="achievement-image achievement-image-three">
              <span>03 / RECOGNITION</span>
            </div>
            <div className="achievement-info">
              <span className="achievement-number">03</span>
              <h3>Recognition & Awards</h3>
              <p>Professional recognition, awards and accomplishments.</p>
            </div>
          </motion.article>

        </div>

        <p className="gallery-note">
          Achievement photographs and verified milestones will be added soon.
        </p>
      </section>


      {/* CERTIFICATIONS */}
      
      {/* CERTIFICATIONS */}
      <section id="certifications" className="certifications-section">
        <div className="certification-header">
          <span className="eyebrow">CREDENTIALS & EXPERTISE</span>
          <h2>Knowledge backed by <span>Learning.</span></h2>
          <p className="section-description">
            A commitment to continuous learning and professional development.
          </p>
        </div>

        <div className="certification-grid">

          <motion.article
            className="certification-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="certificate-visual">
              <span className="certificate-symbol">✦</span>
              <span className="certificate-label">CERTIFICATE 01</span>
              <span className="certificate-placeholder-text">
                Professional Certification
              </span>
            </div>
            <div className="certification-info">
              <span>01 / QUALIFICATION</span>
              <h3>Professional Training</h3>
              <p>Vishal's verified qualification details will be displayed here.</p>
            </div>
          </motion.article>

          <motion.article
            className="certification-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="certificate-visual">
              <span className="certificate-symbol">✦</span>
              <span className="certificate-label">CERTIFICATE 02</span>
              <span className="certificate-placeholder-text">
                Fitness Education
              </span>
            </div>
            <div className="certification-info">
              <span>02 / EDUCATION</span>
              <h3>Fitness Education</h3>
              <p>Relevant fitness education and learning credentials.</p>
            </div>
          </motion.article>

          <motion.article
            className="certification-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="certificate-visual">
              <span className="certificate-symbol">✦</span>
              <span className="certificate-label">CERTIFICATE 03</span>
              <span className="certificate-placeholder-text">
                Additional Credentials
              </span>
            </div>
            <div className="certification-info">
              <span>03 / DEVELOPMENT</span>
              <h3>Additional Credentials</h3>
              <p>Additional verified certifications and achievements.</p>
            </div>
          </motion.article>

        </div>

        <p className="gallery-note">
          Original certificate images and verified details will be added later.
        </p>
      </section>


      {/* TRANSFORMATIONS */}
      
      {/* TRANSFORMATIONS */}
      <section id="transformations" className="transformations-section">
        <div className="transformation-header">
          <span className="eyebrow">REAL PEOPLE. REAL PROGRESS.</span>
          <h2>Every Journey Has a <span>Story.</span></h2>
          <p className="section-description">
            Progress takes patience, consistency and the right guidance.
          </p>
        </div>

        <div className="transformation-grid">

          <motion.article
            className="transformation-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="transformation-image transformation-image-one">
              <span>TRANSFORMATION 01</span>
            </div>
            <div className="transformation-info">
              <span>CLIENT JOURNEY</span>
              <h3>A Journey of Progress</h3>
              <p>Real client progress photographs and stories will be showcased here.</p>
            </div>
          </motion.article>

          <motion.article
            className="transformation-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="transformation-image transformation-image-two">
              <span>TRANSFORMATION 02</span>
            </div>
            <div className="transformation-info">
              <span>CLIENT JOURNEY</span>
              <h3>Built Through Consistency</h3>
              <p>A space to celebrate dedication and individual fitness journeys.</p>
            </div>
          </motion.article>

          <motion.article
            className="transformation-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="transformation-image transformation-image-three">
              <span>TRANSFORMATION 03</span>
            </div>
            <div className="transformation-info">
              <span>CLIENT JOURNEY</span>
              <h3>Stronger Every Day</h3>
              <p>Authentic client stories and milestones will appear here.</p>
            </div>
          </motion.article>

        </div>

        <p className="gallery-note">
          Real client photographs will be published only with their permission.
        </p>
      </section>


      {/* COACHING & PACKAGES */}
      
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

          <motion.article
            className="knowledge-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="knowledge-image knowledge-image-one">
              <span>01</span>
            </div>
            <div className="knowledge-content">
              <span className="knowledge-category">TRAINING</span>
              <h3>Building Strength the Right Way</h3>
              <p>
                Discover the fundamentals of strength training,
                proper technique and progressive improvement.
              </p>
              <a href="#contact">EXPLORE ARTICLE <ArrowUpRight size={16} /></a>
            </div>
          </motion.article>

          <motion.article
            className="knowledge-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="knowledge-image knowledge-image-two">
              <span>02</span>
            </div>
            <div className="knowledge-content">
              <span className="knowledge-category">NUTRITION</span>
              <h3>Fuel Your Body. Fuel Your Goals.</h3>
              <p>
                Understand balanced nutrition and how
                healthy eating supports your fitness goals.
              </p>
              <a href="#contact">EXPLORE ARTICLE <ArrowUpRight size={16} /></a>
            </div>
          </motion.article>

          <motion.article
            className="knowledge-card"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="knowledge-image knowledge-image-three">
              <span>03</span>
            </div>
            <div className="knowledge-content">
              <span className="knowledge-category">MINDSET & LIFESTYLE</span>
              <h3>Consistency Over Motivation</h3>
              <p>
                Build sustainable habits and stay committed
                even when motivation fades.
              </p>
              <a href="#contact">EXPLORE ARTICLE <ArrowUpRight size={16} /></a>
            </div>
          </motion.article>

        </div>

        <p className="gallery-note">
          Sample article previews. Original fitness articles by Vishal will be added later.
        </p>
      </section>

      {/* CONTACT */}
     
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
              rel="noreferrer"
            >
              WhatsApp ↗
            </a>
            <a href="#contact">Contact</a>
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
