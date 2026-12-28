import "./Article.css";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Clock, Dumbbell } from "lucide-react";

const articles = {
  "building-strength": {
    category: "TRAINING",
    title: "Building Strength the Right Way",
    subtitle: "Understand the foundations of strength training and build a stronger body through consistency.",
    readTime: "5 min read",
    sections: [
      {
        heading: "Start with the fundamentals",
        text: "Strength training is about developing your ability to produce force. Start with movements you can perform safely and with good technique."
      },
      {
        heading: "Focus on proper technique",
        text: "Learn the correct movement patterns before increasing resistance. Controlled repetitions and a suitable range of motion help you train effectively."
      },
      {
        heading: "Progress gradually",
        text: "Gradually increase repetitions, resistance or training difficulty as your ability improves. Progress should be consistent rather than rushed."
      },
      {
        heading: "Stay consistent",
        text: "A sustainable training routine, sufficient recovery and patience are important parts of long-term strength development."
      }
    ]
  },

  "balanced-nutrition": {
    category: "NUTRITION",
    title: "Fuel Your Body. Fuel Your Goals.",
    subtitle: "Explore how balanced nutrition supports training, recovery and everyday wellbeing.",
    readTime: "4 min read",
    sections: [
      {
        heading: "Build balanced meals",
        text: "Include a variety of protein sources, carbohydrates, healthy fats, fruits and vegetables in your daily meals."
      },
      {
        heading: "Understand protein",
        text: "Protein provides amino acids that support muscle repair and growth. Include suitable protein sources throughout your day."
      },
      {
        heading: "Don't ignore hydration",
        text: "Drink enough water throughout the day and pay attention to fluid needs during and after exercise."
      },
      {
        heading: "Choose consistency over restriction",
        text: "Sustainable eating habits are generally more useful than extreme diets. Choose an approach that fits your lifestyle and needs."
      }
    ]
  },

  "consistency": {
    category: "MINDSET & LIFESTYLE",
    title: "Consistency Over Motivation",
    subtitle: "Discover why small, repeatable habits can make a meaningful difference in your fitness journey.",
    readTime: "4 min read",
    sections: [
      {
        heading: "Build a routine",
        text: "Set realistic training days and times. A repeatable schedule makes it easier to stay committed."
      },
      {
        heading: "Start with achievable goals",
        text: "Break larger goals into smaller steps. Celebrate improvements in strength, technique and consistency."
      },
      {
        heading: "Respect recovery",
        text: "Rest, sleep and recovery are essential parts of a sustainable fitness routine."
      },
      {
        heading: "Be patient",
        text: "Fitness progress takes time. Focus on the habits you can maintain instead of expecting overnight results."
      }
    ]
  }
};

function Article() {
  const { slug } = useParams();
  const article = articles[slug];

  if (!article) {
    return (
      <main className="article-page">
        <h1>Article not found</h1>
        <Link to="/">Return to website</Link>
      </main>
    );
  }

  return (
    <main className="article-page">
      <nav className="article-nav">
        <Link to="/" className="article-brand">
          VISHAL<span>.</span>
        </Link>
        <Link to="/#knowledge" className="article-back">
          <ArrowLeft size={16} /> Knowledge Hub
        </Link>
      </nav>

      <article className="article-container">
        <span className="article-category">{article.category}</span>

        <h1>{article.title}</h1>

        <p className="article-subtitle">{article.subtitle}</p>

        <div className="article-meta">
          <span><Dumbbell size={16} /> Vishal — Personal Trainer</span>
          <span><Clock size={16} /> {article.readTime}</span>
        </div>

        <div className="article-cover">
          <span>THE KNOWLEDGE HUB</span>
        </div>

        <div className="article-body">
          {article.sections.map((section, index) => (
            <section key={index}>
              <h2>{section.heading}</h2>
              <p>{section.text}</p>
            </section>
          ))}
        </div>

        <div className="article-cta">
          <span>READY TO TAKE THE NEXT STEP?</span>
          <h2>Let's work towards your goals.</h2>
          <Link to="/register">
            EXPLORE COACHING <ArrowUpRight size={17} />
          </Link>
        </div>

        <Link to="/#knowledge" className="article-return">

<div className="related-articles">
  <span className="article-category">KEEP LEARNING</span>
  <h2>Explore More Insights.</h2>

  
<div className="related-grid">
  {Object.entries(articles)
    .filter(([articleSlug]) => articleSlug !== slug)
    .map(([articleSlug, relatedArticle]) => (
      <Link key={articleSlug} to={`/article/${articleSlug}`}>
        <span>{relatedArticle.category}</span>
        <h3>{relatedArticle.title}</h3>
        <p>{relatedArticle.subtitle}</p>
        <strong>READ ARTICLE ↗</strong>
      </Link>
    ))}
</div>

</div>

          <ArrowLeft size={16} /> Back to Knowledge Hub
        </Link>
      </article>
    </main>
  );
}

export default Article;
