import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  Gavel,
  Handshake,
  Home,
  MessagesSquare,
  Scale,
  Shield,
  TrendingUp,
} from "lucide-react";

const services = [
  {
    tag: "CORPORATE",
    title: "Corporate & Business Law",
    text: "CAC setup, contracts, compliance, commercial agreements, and ongoing advisory for startups, SMEs, and established Nigerian businesses.",
    image: "/images/service_corporate.png",
  },
  {
    tag: "LITIGATION",
    title: "Civil Litigation",
    text: "Clear representation for claims, disputes, negotiations, filings, and court-facing legal strategy.",
    image: "/images/service_litigation.png",
  },
  {
    tag: "DEFENSE",
    title: "Criminal Defense",
    text: "Rights-focused support for investigations, bail, trial preparation, defense strategy, and appeals.",
    image: "/images/service_defense.png",
  },
  {
    tag: "FAMILY",
    title: "Family & Divorce",
    text: "Confidential guidance for divorce, custody, maintenance, settlement, and sensitive family matters across Nigerian family-law realities.",
    image: "/images/service_family.png",
  },
];

const projects = [
  ["Corporate Advisory", "CORPORATE LAW", "NOV 2025"],
  ["Property Dispute", "REAL ESTATE LAW", "SEP 2025"],
  ["Criminal Defense", "CRIMINAL LAW", "JUL 2025"],
  ["Family Settlement", "FAMILY LAW", "MAY 2025"],
  ["Contract Review", "BUSINESS LAW", "MAR 2025"],
];

const processSteps = [
  {
    title: "Initial Consultation",
    text: "We listen carefully, understand the facts, and identify the legal issue that needs attention before it becomes more expensive.",
    icon: MessagesSquare,
  },
  {
    title: "Strategy Development",
    text: "Your matter gets a clear legal roadmap with next steps, risks, timelines, and likely options.",
    icon: TrendingUp,
  },
  {
    title: "Execution & Advocacy",
    text: "We prepare documents, negotiate, represent, and move the legal work forward with discipline.",
    icon: Shield,
  },
  {
    title: "Case Resolution",
    text: "The goal is a practical outcome that protects your position and closes the matter properly.",
    icon: Handshake,
  },
];

const testimonials = [
  {
    name: "Chioma A.",
    role: "Lagos Founder",
    quote:
      "From the first consultation, every step was explained clearly. The strategy was practical, fast, and tailored to the kind of business issue we were facing.",
  },
  {
    name: "Tunde O.",
    role: "Abuja Property Client",
    quote:
      "The process felt calm and professional. I understood my options and never felt left in the dark about the next legal step.",
  },
  {
    name: "Ebi F.",
    role: "Port Harcourt SME Owner",
    quote:
      "Contracts and negotiations were handled quickly, with clear advice that protected the business before the dispute got worse.",
  },
];

const faqs = [
  ["Do you offer an initial consultation?", "Yes. The first consultation helps us understand your matter and recommend the next practical step."],
  ["How are legal fees calculated?", "Fees depend on the type, urgency, complexity, and expected duration of the work. Costs are shown clearly before work begins."],
  ["Will my information remain confidential?", "Yes. Client information is handled with strict confidentiality and professional care."],
  ["How long will my case take?", "Timelines vary by matter. We explain expected timelines after reviewing the facts and available documents."],
  ["Do you handle cases outside your city?", "Yes. Many matters can begin remotely, and location-specific work can be coordinated across major Nigerian cities."],
  ["How can I get started?", "Use the consultation button, sign in, or send your first details through the contact section."],
];

function PageHero({ label, title, text }: { label: string; title: string; text: string }) {
  return (
    <section className="public-page-hero">
      <div>
        <div className="section-label">{label}</div>
        <h1>{title}</h1>
        <p>{text}</p>
        <Link to="/auth" className="gold-btn">
          Book A Consultation
          <span className="arrow-circle">&#8599;</span>
        </Link>
      </div>
      <div className="public-page-hero-mark">
        <Scale size={38} />
        <span>Lawyer Link</span>
      </div>
    </section>
  );
}

export function ServicesPage() {
  return (
    <main className="public-page">
      <PageHero
        label="SERVICES"
        title="Trusted Nigerian legal expertise for personal and business matters."
        text="Choose the service area that matches your issue, then book a consultation to discuss the fastest route forward."
      />
      <section className="public-page-section">
        <div className="service-page-grid">
          {services.map((service) => (
            <article className="service-page-card" key={service.title}>
              <img src={service.image} alt={service.title} />
              <div className="service-tag">{service.tag}</div>
              <h2>{service.title}</h2>
              <p>{service.text}</p>
              <Link to="/auth">Start here <ArrowUpRight size={16} /></Link>
            </article>
          ))}
        </div>
      </section>
      <PageFooter />
    </main>
  );
}

export function ProjectsPage() {
  return (
    <main className="public-page">
      <PageHero
        label="PROJECTS"
        title="Selected legal works and case categories."
        text="A snapshot of the kinds of matters handled across corporate, property, family, criminal, and contract work in the Lawyer Link marketplace story."
      />
      <section className="public-page-section">
        <div className="project-page-list">
          {projects.map(([title, category, date], index) => (
            <article className={index === 2 ? "project-page-row highlighted" : "project-page-row"} key={title}>
              <h2>{title}</h2>
              <span>{category}</span>
              <strong>{date}</strong>
              <ArrowUpRight size={20} />
            </article>
          ))}
        </div>
      </section>
      <PageFooter />
    </main>
  );
}

export function ProcessPage() {
  return (
    <main className="public-page">
      <PageHero
        label="PROCESS"
        title="A clear legal process from first conversation to resolution."
        text="Each matter follows a structured path so clients know what is happening, why it matters, and what comes next."
      />
      <section className="public-page-section">
        <div className="process-page-grid">
          {processSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article className="process-page-card" key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}.</span>
                <Icon size={24} />
                <h2>{step.title}</h2>
                <p>{step.text}</p>
              </article>
            );
          })}
        </div>
      </section>
      <PageFooter />
    </main>
  );
}

export function TestimonialsPage() {
  return (
    <main className="public-page">
      <PageHero
        label="TESTIMONIALS"
        title="What clients say about the legal support."
        text="Clients value clear explanations, careful preparation, and steady communication throughout their matters on the platform."
      />
      <section className="public-page-section">
        <div className="testimonial-page-grid">
          {testimonials.map((item) => (
            <article className="testimonial-page-card" key={item.name}>
              <div className="testimonial-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
              <blockquote>{item.quote}</blockquote>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </article>
          ))}
        </div>
      </section>
      <PageFooter />
    </main>
  );
}

export function FAQsPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <main className="public-page">
      <PageHero
        label="FAQS"
        title="Answers before you book a consultation."
        text="These are the common questions Nigerian clients ask before starting a legal matter."
      />
      <section className="public-page-section faq-page-section">
        {faqs.map(([question, answer], index) => (
          <article className={openIndex === index ? "faq-page-item open" : "faq-page-item"} key={question}>
            <button onClick={() => setOpenIndex(openIndex === index ? -1 : index)}>
              {question}
              <span>{openIndex === index ? "^" : "v"}</span>
            </button>
            {openIndex === index ? <p>{answer}</p> : null}
          </article>
        ))}
      </section>
      <PageFooter />
    </main>
  );
}

function PageFooter() {
  return (
    <footer className="site-footer">
      <p>&copy; 2025 Lawyer Link. All rights reserved.</p>
      <p>Designed with precision. Built for justice.</p>
    </footer>
  );
}
