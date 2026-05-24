import { Link } from "react-router-dom";
import { Award, Briefcase, CheckCircle2, Scale, Shield, Target, Users } from "lucide-react";

const values = [
  {
    title: "Integrity",
    text: "Clear guidance, honest expectations, and ethical representation from the first conversation.",
    icon: Shield,
  },
  {
    title: "Precision",
    text: "Every matter is reviewed carefully so the strategy fits the facts, deadlines, and risks involved.",
    icon: Target,
  },
  {
    title: "Client Focus",
    text: "We listen first, explain options plainly, and keep clients informed as the matter progresses.",
    icon: Users,
  },
];

const highlights = [
  "Corporate and commercial advisory",
  "Civil disputes and litigation strategy",
  "Family, property, and personal legal support",
  "Confidential consultation and case planning",
];

export function AboutPage() {
  return (
    <main className="about-page-content">
      <section className="about-page-hero">
        <div className="about-page-hero-copy">
          <div className="section-label">ABOUT LAWYER LINK</div>
          <h1>Practical legal guidance with calm, focused advocacy.</h1>
          <p>
            We help individuals and businesses make clear legal decisions, protect their interests, and move through
            complex matters with confidence.
          </p>
          <div className="about-page-actions">
            <Link to="/auth" className="gold-btn">
              Book A Consultation
              <span className="arrow-circle">&#8599;</span>
            </Link>
            <Link to="/" className="about-secondary-link">Back to home</Link>
          </div>
        </div>
        <div className="about-page-hero-card">
          <Scale size={34} />
          <strong>Built on integrity, driven by justice.</strong>
          <span>Strategic support across business, family, property, and dispute matters.</span>
        </div>
      </section>

      <section className="about-page-section about-page-intro">
        <div>
          <div className="section-label">OUR MISSION</div>
          <h2>Make strong legal support easier to understand and easier to access.</h2>
        </div>
        <div className="about-page-copy">
          <p>
            Legal problems can feel heavy when the process is unclear. Our role is to simplify the next step: explain
            your position, identify your options, and build a plan that fits the matter in front of you.
          </p>
          <p>
            Whether you need advice for a business decision, family issue, property concern, or dispute, the work is
            handled with discretion, preparation, and respect for the outcome you are trying to protect.
          </p>
        </div>
      </section>

      <section className="about-page-metrics">
        <div>
          <strong>10+</strong>
          <span>Years of experience</span>
        </div>
        <div>
          <strong>250+</strong>
          <span>Matters handled</span>
        </div>
        <div>
          <strong>95%</strong>
          <span>Client success focus</span>
        </div>
      </section>

      <section className="about-page-section">
        <div className="about-page-section-heading">
          <div className="section-label">CORE VALUES</div>
          <h2>The principles behind the work.</h2>
        </div>
        <div className="about-values-grid">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <article className="about-value-card" key={value.title}>
                <Icon size={26} />
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="about-founder-section">
        <div className="about-founder-image">
          <img src="/images/hero_lawyer.png" alt="Lawyer Link founder" />
        </div>
        <div className="about-founder-copy">
          <div className="section-label">THE FOUNDER</div>
          <h2>Meet the Lawyer Link team</h2>
          <p>
            The Lawyer Link team brings a steady, detail-led approach to legal work. The practice is built around
            simple client communication, careful case preparation, and a professional standard that does not depend on
            the size of the matter.
          </p>
          <div className="about-check-list">
            <span><Award size={18} /> Top rated attorney recognition</span>
            <span><Briefcase size={18} /> Business and dispute advisory</span>
            <span><CheckCircle2 size={18} /> Clear consultation process</span>
          </div>
        </div>
      </section>

      <section className="about-page-section about-support-section">
        <div>
          <div className="section-label">HOW WE HELP</div>
          <h2>Support for the moments where legal clarity matters.</h2>
        </div>
        <div className="about-support-list">
          {highlights.map((item) => (
            <span key={item}><CheckCircle2 size={18} /> {item}</span>
          ))}
        </div>
      </section>

      <section className="about-final-cta">
        <h2>Ready to discuss your legal matter?</h2>
        <p>Start with a consultation so we can understand the issue and recommend the next practical step.</p>
        <Link to="/auth" className="gold-btn">
          Book A Consultation
          <span className="arrow-circle">&#8599;</span>
        </Link>
      </section>

      <footer className="site-footer">
        <p>&copy; 2025 Lawyer Link. All rights reserved.</p>
        <p>Designed with precision. Built for justice.</p>
      </footer>
    </main>
  );
}
