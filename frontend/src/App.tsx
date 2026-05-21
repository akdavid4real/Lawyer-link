import { FormEvent, ReactElement, useEffect, useState } from "react";
import { Navigate, Route, Routes, Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "./api";
import type { Appointment, AuthResponse, AvailabilityRule, AvailableSlot, ChatMessage, ContactInquiry, LawyerProfile, Specialty } from "./types";
import { MessagesSquare, TrendingUp, Shield, Handshake, Mail, Phone, MapPin } from "lucide-react";
import { ProcessSection } from "./ProcessSection";
import { AboutPage } from "./AboutPage";
import { FAQsPage, ProcessPage, ProjectsPage, ServicesPage, TestimonialsPage } from "./PublicPages";

function useAuthState() {
  const [auth, setAuth] = useState<AuthResponse | null>(() => {
    const raw = localStorage.getItem("lawyer-link-auth");
    return raw ? JSON.parse(raw) : null;
  });

  const saveAuth = (value: AuthResponse | null) => {
    setAuth(value);
    if (value) {
      localStorage.setItem("lawyer-link-auth", JSON.stringify(value));
      localStorage.setItem("lawyer-link-token", value.token);
    } else {
      localStorage.removeItem("lawyer-link-auth");
      localStorage.removeItem("lawyer-link-token");
    }
  };

  return { auth, saveAuth };
}

function App() {
  const { auth, saveAuth } = useAuthState();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">Robert</Link>
        <nav className="nav-links">
          <Link to="/about">About</Link>
          <Link to="/services">Services</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/process">Process</Link>
          <Link to="/testimonials">Testimonials</Link>
          <Link to="/faqs">FAQs</Link>
          {auth ? <Link to="/dashboard">Dashboard</Link> : <Link to="/auth">Sign in</Link>}
          {auth ? <Link to="/settings">Settings</Link> : null}
          {auth ? <a href="#" onClick={(e) => { e.preventDefault(); saveAuth(null); }}>Logout</a> : null}
        </nav>
        <button className="quote-btn">
          Get a free quote
          <span className="arrow-circle">â†—</span>
        </button>
      </header>
      <Routes>
        <Route path="/" element={<Marketplace />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/process" element={<ProcessPage />} />
        <Route path="/testimonials" element={<TestimonialsPage />} />
        <Route path="/faqs" element={<FAQsPage />} />
        <Route path="/lawyers/:lawyerId" element={<LawyerDetailPage auth={auth} />} />
        <Route path="/auth" element={<AuthPage onAuth={saveAuth} />} />
        <Route path="/verify-email" element={<VerifyEmailPage onAuth={saveAuth} />} />
        <Route path="/dashboard" element={<ProtectedRoute auth={auth}><Dashboard auth={auth!} /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute auth={auth}><SettingsPage auth={auth!} onAuth={saveAuth} /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function ProtectedRoute({ auth, children }: { auth: AuthResponse | null; children: ReactElement }) {
  if (!auth) {
    return <Navigate to="/auth" replace />;
  }
  return children;
}

function Marketplace() {
  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <div className="hero-left">
            <div className="sra-badge">
              <span>âš–ï¸</span> SRA REGULATED: 9876660
            </div>
            <h1>Your Legal Solutions <span>Partner</span></h1>
          </div>
          <div className="hero-center">
            {/* Scales of justice background SVG */}
            <svg className="scales-bg" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <line x1="100" y1="20" x2="100" y2="180" stroke="white" strokeWidth="2"/>
              <line x1="40" y1="60" x2="160" y2="60" stroke="white" strokeWidth="2"/>
              <circle cx="100" cy="20" r="8" stroke="white" strokeWidth="2"/>
              <path d="M40 60 L20 110 Q20 130 40 130 Q60 130 60 110 Z" stroke="white" strokeWidth="1.5"/>
              <path d="M160 60 L140 110 Q140 130 160 130 Q180 130 180 110 Z" stroke="white" strokeWidth="1.5"/>
              <rect x="80" y="170" width="40" height="10" rx="3" stroke="white" strokeWidth="2"/>
            </svg>
            <img src="/images/hero_lawyer.png" alt="Lawyer" className="lawyer-img" />
          </div>
          <div className="hero-right">
            <div className="review-card">
              <div className="review-header">
                <div className="social-icons">
                  <div className="circle google">G</div>
                  <div className="circle facebook">f</div>
                </div>
                <div className="rating-info">
                  <div className="stars">â˜…â˜…â˜…â˜…â˜… <span className="rating-score">4.9</span></div>
                  <div className="review-count">2k+ Reviews</div>
                </div>
              </div>
              <p className="review-text">Strategic legal guidance for your personal and business needs.</p>
            </div>
            <button className="start-case-btn">
              Start your case
              <span className="arrow-circle">â†—</span>
            </button>
          </div>
        </div>
        
        <div className="hero-stats">
          <div className="stat-item">
            <div className="stat-icon">
              <svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div className="stat-text">
              <h3>10+</h3>
              <p>Years of Experience</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">
              <svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <div className="stat-text">
              <h3>95%</h3>
              <p>Success rate</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">
              <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            </div>
            <div className="stat-text">
              <h3>250+</h3>
              <p>Cases completed</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
            </div>
            <div className="stat-text">
              <h3>100%</h3>
              <p>SRA Regulated</p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="about-left">
          <div className="section-label">ABOUT ME</div>
          <h2>Built On Integrity, Driven By Justice</h2>
        </div>
        <div className="about-right">
          <p>We are a client-focused law practice dedicated to protecting your rights and delivering clear, results-driven legal solutions.</p>
          <p>With experience across a wide range of legal matters, we combine strategic thinking with precise execution to guide clients through complex situations with confidence. Our approach is grounded in professionalism, discretion, and a deep commitment to achieving the best possible outcomesâ€”because your case deserves more than advice, it deserves advocacy.</p>
          <button className="gold-btn">
            Get a free quote
            <span className="arrow-circle">â†—</span>
          </button>
        </div>
      </section>

      <section className="services-section">
        <div className="services-header">
          <div>
            <div className="section-label">MY SERVICES</div>
            <h2>Trusted<br/><span>Expertise</span></h2>
          </div>
          <div className="services-nav">
            <p>I deliver trusted legal services with proven experience and a results-driven focus.</p>
            <button className="nav-arrow">&lt;</button>
            <button className="nav-arrow active">&gt;</button>
          </div>
        </div>
        
        <div className="services-grid">
          <div className="service-card">
            <div className="service-tag">CORPORATE</div>
            <h3>Corporate &amp;<br/>Business Law</h3>
            <img src="/images/service_corporate.png" alt="Corporate & Business Law" className="service-image" />
            <div className="service-footer">
              <p>Legal support for startups, SMEs, and established businesses. From company formation to contracts...</p>
              <button className="service-arrow">â†—</button>
            </div>
          </div>
          
          <div className="service-card dark">
            <div className="service-tag">LITIGATION</div>
            <h3>Civil<br/>Litigation</h3>
            <img src="/images/service_litigation.png" alt="Civil Litigation" className="service-image" />
            <div className="service-footer">
              <p>Strong representation in civil disputes, ensuring your rights and interests are protected at every stage, negotiation...</p>
              <button className="service-arrow">â†—</button>
            </div>
          </div>

          <div className="service-card">
            <div className="service-tag">DEFENSE</div>
            <h3>Criminal<br/>Defense</h3>
            <img src="/images/service_defense.png" alt="Criminal Defense" className="service-image" />
            <div className="service-footer">
              <p>Dedicated legal defense for individuals facing criminal charges. We focus on protecting your rights...</p>
              <button className="service-arrow">â†—</button>
            </div>
          </div>

          <div className="service-card">
            <div className="service-tag">FAMILY</div>
            <h3>Family &amp;<br/>Divorce</h3>
            <img src="/images/service_family.png" alt="Family & Divorce" className="service-image" />
            <div className="service-footer">
              <p>Compassionate confidential legal advice for divorce, child custody, maintenance, and...</p>
              <button className="service-arrow">â†—</button>
            </div>
          </div>
        </div>
      </section>

      {/* LEGAL WORKS */}
      <section className="works-section">
        <div className="works-header">
          <div>
            <div className="section-label">THE WORKS I AM PROUD OF</div>
            <h2>Some Of My<br/>Legal Works</h2>
          </div>
          <div className="works-right">
            <p>Explore a selection of cases and legal matters we've successfully handled across different practice areas.</p>
            <button className="gold-btn">See All Works <span className="arrow-circle">â†—</span></button>
          </div>
        </div>
        <div className="works-table">
          <div className="works-table-header">
            <span>Titles</span><span>Categories</span><span>Date</span><span></span>
          </div>
          <div className="works-row">
            <h3>Corporate Advisory</h3>
            <span className="works-tag">CORPORATE LAW</span>
            <span className="works-date">NOV 2025</span>
            <button className="row-arrow">â†—</button>
          </div>
          <div className="works-row">
            <h3>Property Dispute</h3>
            <span className="works-tag">REAL ESTATE LAW</span>
            <span className="works-date">SEP 2025</span>
            <button className="row-arrow">â†—</button>
          </div>
          <div className="works-row highlighted">
            <h3>Criminal Defense</h3>
            <span className="works-tag">CRIMINAL LAW</span>
            <span className="works-date">JUL 2025</span>
            <button className="row-arrow">â†—</button>
          </div>
          <div className="works-row">
            <h3>Family Settlement</h3>
            <span className="works-tag">FAMILY LAW</span>
            <span className="works-date">MAY 2025</span>
            <button className="row-arrow">â†—</button>
          </div>
          <div className="works-row">
            <h3>Contract Review</h3>
            <span className="works-tag">BUSINESS LAW</span>
            <span className="works-date">MAR 2025</span>
            <button className="row-arrow">â†—</button>
          </div>
        </div>
      </section>

      <ProcessSection />

      {/* PROCESS */}
      <section className="process-section" hidden>
        {/* Golden curve SVG spanning entire section */}
        <svg className="process-curve" viewBox="0 0 1000 600" fill="none" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style={{position:'absolute',top:0,left:0,width:'100%',height:'100%',zIndex:0,pointerEvents:'none'}}>
          <path d="M -50 420 C 0 420, 60 380, 120 360 C 200 330, 210 320, 268 320 C 350 320, 420 220, 500 220 C 580 220, 650 120, 732 120 C 830 120, 900 40, 960 40 C 1000 40, 1020 0, 1050 0" stroke="#C8A450" strokeWidth="3" fill="none"/>
          
          {/* Node 1 - Above Card 01 */}
          <circle cx="120" cy="360" r="10" fill="#1a3040" stroke="rgba(255,255,255,0.15)" strokeWidth="5"/>
          <circle cx="120" cy="360" r="4" fill="#C8A450"/>
          
          {/* Node 2 - Large White (Between Card 01 & 02) */}
          <circle cx="268" cy="320" r="14" fill="#FFFFFF" stroke="rgba(255,255,255,0.15)" strokeWidth="6"/>
          <circle cx="268" cy="320" r="5" fill="#C8A450"/>
          
          {/* Node 3 - Between Card 02 & 03 */}
          <circle cx="500" cy="220" r="10" fill="#1a3040" stroke="rgba(255,255,255,0.15)" strokeWidth="5"/>
          <circle cx="500" cy="220" r="4" fill="#C8A450"/>
          
          {/* Node 4 - Between Card 03 & 04 */}
          <circle cx="732" cy="120" r="10" fill="#1a3040" stroke="rgba(255,255,255,0.15)" strokeWidth="5"/>
          <circle cx="732" cy="120" r="4" fill="#C8A450"/>
          
          {/* Node 5 - Right of Card 04 */}
          <circle cx="960" cy="40" r="10" fill="#1a3040" stroke="rgba(255,255,255,0.15)" strokeWidth="5"/>
          <circle cx="960" cy="40" r="4" fill="#C8A450"/>
        </svg>

        <div className="process-top">
          <div className="section-label" style={{color: '#fff', borderColor: 'rgba(255,255,255,0.3)', width: 'fit-content'}}>PROCESS</div>
          <h2>Simple Legal <br/><span>Process</span></h2>
          <p className="process-desc">I follow a clear, structured approach to ensure each case is handled with precision, transparency, and care. From the initial consultation to final resolution, my process is designed to protect your interests and deliver confident legal outcomes.</p>
          <button className="gold-btn">Get A Free Quote <span className="arrow-circle">â†—</span></button>
        </div>
        <div className="process-steps" style={{zIndex: 1}}>
          <div className="step-card">
            <div className="step-number">01.</div>
            <div className="step-icon"><MessagesSquare size={16} /></div>
            <h3>Initial<br/>Consultation</h3>
          </div>
          <div className="step-card dark-card">
            <div className="step-number">02.</div>
            <div className="step-icon"><TrendingUp size={16} /></div>
            <h3>Strategy<br/>Development</h3>
            <p>Our team drafts a bespoke legal roadmap tailored to your specific industry or personal needs.</p>
          </div>
          <div className="step-card">
            <div className="step-number">03.</div>
            <div className="step-icon"><Shield size={16} /></div>
            <h3>Execution &amp;<br/>Advocacy</h3>
          </div>
          <div className="step-card">
            <div className="step-number">04.</div>
            <div className="step-icon"><Handshake size={16} /></div>
            <h3>Case<br/>Resolution</h3>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials-section">
        <div className="testimonials-header">
          <div>
            <div className="section-label">TESTIMONIALS</div>
            <h2>See What Our<br/>Clients Are Saying</h2>
          </div>
          <div className="testimonial-nav">
            <button className="nav-arrow">&lt;</button>
            <button className="nav-arrow active">&gt;</button>
          </div>
        </div>
        <div className="testimonial-content">
          <img src="/images/testimonial_person.png" alt="Rick David" className="testimonial-photo" />
          <div className="testimonial-card">
            <div className="quote-mark">"</div>
            <div className="testimonial-person">
              <div className="g-icon">G</div>
              <strong>Rick David</strong>
            </div>
            <div className="testimonial-stars">â˜…â˜…â˜…â˜…â˜…</div>
            <blockquote>From The Very First Consultation, I Experienced A High Level Of Professionalism And Clarity. Every Step Was Explained Clearly, And The Legal Strategy Was Handled With Precision And Care. I Felt Confident Knowing My Case Was In Experienced Hands.</blockquote>
            <cite>â€” Corporate Client</cite>
          </div>
        </div>
        <div className="testimonial-counter"><strong>1</strong><span>/36</span></div>
      </section>

      {/* FAQ */}
      <FAQSection />

      {/* CONTACT */}
      <section className="contact-section">
        <div className="section-label">CONTACT</div>
        <div className="contact-layout">
          <div className="contact-left">
            <h2>Let's Discuss Your Legal Matter</h2>
            <p style={{color: '#555', lineHeight: 1.7, fontSize: 15}}>Whether you need advice on a business matter, personal legal issue, or are unsure of your legal standing â€” we're here to help.</p>
            <div className="contact-info">
              <div className="contact-info-item">
                <div className="contact-info-icon"><Mail size={18} color="#C8A450" /></div>
                <span>robert@lawyerlink.com</span>
              </div>
              <div className="contact-info-item">
                <div className="contact-info-icon"><Phone size={18} color="#C8A450" /></div>
                <span>+44 7700 900123</span>
              </div>
              <div className="contact-info-item">
                <div className="contact-info-icon"><MapPin size={18} color="#C8A450" /></div>
                <span>London, United Kingdom</span>
              </div>
            </div>
            <button className="gold-btn" style={{marginTop: '2rem'}}>Book A Consultation <span className="arrow-circle">â†—</span></button>
          </div>
          <img src="/images/contact_lawyer.png" alt="Contact" className="contact-photo" />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <p>Â© 2025 Robert Legal. All rights reserved.</p>
        <p>Designed with precision. Built for justice.</p>
      </footer>
    </main>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number>(1);
  const faqs = [
    { q: "Do You Offer An Initial Consultation?", a: "Yes, we offer a free initial consultation to understand your case and advise you on the best course of action." },
    { q: "How Are Legal Fees Calculated?", a: "Fees depend on the nature, complexity, and duration of the case. We explain all costs clearly before starting any work." },
    { q: "Will My Information Remain Confidential?", a: "Absolutely. All client information is treated with the strictest confidentiality as required by law." },
    { q: "How Long Will My Case Take?", a: "Timelines vary depending on the complexity and type of case. We keep you informed every step of the way." },
    { q: "Do You Handle Cases Outside Your City?", a: "Yes, we handle cases across the UK and can connect you with local partners internationally." },
    { q: "How Can I Get Started?", a: "Simply reach out through our contact form or phone, and we'll schedule your initial consultation." },
  ];

  return (
    <section className="faq-section">
      <div className="faq-layout">
        <div className="faq-left">
          <div className="section-label">FAQ</div>
          <h2>Answers To<br/><span>Questions.</span></h2>
          <p>Our FAQ section is designed to answer common questions about our legal services, fees, confidentiality, and consultation process. We believe in transparency.</p>
          <button className="gold-btn">Get a free quote <span className="arrow-circle">â†—</span></button>
        </div>
        <div className="faq-list">
          {faqs.map((faq, i) => (
            <div key={i} className={`faq-item${openIndex === i ? " open" : ""}`}>
              <button className="faq-question" onClick={() => setOpenIndex(openIndex === i ? -1 : i)}>
                {faq.q}
                <span className="faq-toggle">{openIndex === i ? "âˆ§" : "âˆ¨"}</span>
              </button>
              <div className="faq-answer">{faq.a}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LawyerDetailPage({ auth }: { auth: AuthResponse | null }) {
  const { lawyerId } = useParams();
  const [lawyer, setLawyer] = useState<LawyerProfile | null>(null);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!lawyerId) {
      return;
    }
    setLoading(true);
    setError("");
    Promise.all([api.getLawyer(Number(lawyerId)), api.getLawyerSlots(Number(lawyerId), 14, 60)])
      .then(([profile, availableSlots]) => {
        setLawyer(profile);
        setSlots(availableSlots);
      })
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Unable to load lawyer"))
      .finally(() => setLoading(false));
  }, [lawyerId]);

  async function handleBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!auth) {
      navigate("/auth");
      return;
    }
    if (auth.role !== "CLIENT" || !lawyer) {
      setMessage("Only client accounts can book consultations.");
      return;
    }
    const formData = new FormData(event.currentTarget);
    const appointment = await api.bookAppointment({
      lawyerProfileId: lawyer.id,
      scheduledAt: formData.get("scheduledAt"),
      durationMinutes: 60,
      notes: formData.get("notes")
    });
    const payment = await api.initializePayment(appointment.id);
    if (payment.live) {
      window.location.href = payment.authorizationUrl;
      return;
    }
    await api.verifyPayment(payment.reference);
    setMessage(`Consultation booked and marked paid. Reference: ${payment.reference}`);
  }

  return (
    <main className="page">
      {loading ? <p>Loading lawyer profile...</p> : null}
      {!loading && error ? <p className="error">{error}</p> : null}
      {!loading && lawyer ? (
        <section className="detail-layout">
          <article className="card">
            <p className="eyebrow">{lawyer.approvalStatus}</p>
            <h1>{lawyer.user.fullName}</h1>
            <p>{lawyer.city}, {lawyer.state}</p>
            <p>{lawyer.yearsOfExperience} years experience</p>
            <p>{lawyer.languages}</p>
            <p>{lawyer.bio}</p>
            <p className="price">NGN {lawyer.consultationFee.toLocaleString()}</p>
            <p>{lawyer.specialties.map((item) => item.name).join(", ")}</p>
          </article>
          <section className="card">
            <h2>Book a consultation</h2>
            <form className="form-stack" onSubmit={handleBook}>
              <select name="scheduledAt" required>
                <option value="">Choose an available slot</option>
                {slots.map((slot) => <option key={slot.startsAt} value={slot.startsAt}>{formatDate(slot.startsAt)}</option>)}
              </select>
              <textarea name="notes" placeholder="Briefly describe your legal issue" />
              <button type="submit">Book and pay</button>
            </form>
            {message ? <p className={message.includes("Only") ? "error" : "success"}>{message}</p> : null}
          </section>
        </section>
      ) : null}
    </main>
  );
}

function AuthPage({ onAuth }: { onAuth: (value: AuthResponse) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    try {
      const result = isLogin
        ? await api.login(payload)
        : await api.register({
            ...payload,
            role: payload.role || "CLIENT"
          });
      onAuth(result);
      navigate("/dashboard");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unable to continue");
    }
  }

  return (
    <main className="page auth-layout">
      <section className="card auth-card">
        <p className="eyebrow">{isLogin ? "Welcome back" : "Create your account"}</p>
        <h1>{isLogin ? "Sign in" : "Join Lawyer Link"}</h1>
        <form onSubmit={handleSubmit} className="form-stack">
          {!isLogin ? <input name="fullName" placeholder="Full name" required /> : null}
          {!isLogin ? (
            <select name="role" defaultValue="CLIENT">
              <option value="CLIENT">Client</option>
              <option value="LAWYER">Lawyer</option>
            </select>
          ) : null}
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Password" required />
          {error ? <p className="error">{error}</p> : null}
          <button type="submit">{isLogin ? "Login" : "Create account"}</button>
        </form>
        <button className="ghost" onClick={() => setIsLogin((current) => !current)}>
          {isLogin ? "Need an account?" : "Already have an account?"}
        </button>
      </section>
    </main>
  );
}

function VerifyEmailPage({ onAuth }: { onAuth: (value: AuthResponse) => void }) {
  const [params] = useSearchParams();
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      setMessage("Verification link is missing a token.");
      return;
    }
    api.verifyEmail(token)
      .then((auth) => {
        onAuth(auth);
        setMessage("Email verified. Your account is now updated.");
      })
      .catch((error) => setMessage(error instanceof Error ? error.message : "Unable to verify email"));
  }, [params, onAuth]);

  return (
    <main className="page auth-layout">
      <section className="card auth-card">
        <p className="eyebrow">Account security</p>
        <h1>Email verification</h1>
        <p>{message}</p>
        <Link className="ghost" to="/settings">Go to settings</Link>
      </section>
    </main>
  );
}

function SettingsPage({ auth, onAuth }: { auth: AuthResponse; onAuth: (value: AuthResponse) => void }) {
  const [message, setMessage] = useState("");

  async function handleSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const updated = await api.updateAccountSettings({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      phone: formData.get("phone")
    });
    onAuth(updated);
    setMessage("Account settings saved.");
  }

  async function handlePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await api.changePassword({
      currentPassword: formData.get("currentPassword"),
      newPassword: formData.get("newPassword")
    });
    event.currentTarget.reset();
    setMessage("Password updated.");
  }

  async function resendVerification() {
    await api.resendVerification();
    setMessage("Verification email sent.");
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Settings</p>
          <h1>Account settings</h1>
          <p>Manage profile details, password, and email verification.</p>
        </div>
        <div className="dashboard-user-card">
          <strong>{auth.emailVerified ? "Email verified" : "Email not verified"}</strong>
          <span>{auth.email}</span>
        </div>
      </section>
      <section className="dashboard-layout">
        <section className="dashboard-panel dashboard-panel-primary">
          <div className="dashboard-panel-header"><div><p className="eyebrow">Profile</p><h2>Basic details</h2></div></div>
          <form className="dashboard-form" onSubmit={handleSettings}>
            <label>Full name<input name="fullName" defaultValue={auth.fullName} required /></label>
            <label>Email<input name="email" type="email" defaultValue={auth.email} required /></label>
            <label>Phone<input name="phone" defaultValue={auth.phone ?? ""} /></label>
            <button type="submit">Save settings</button>
          </form>
          {!auth.emailVerified ? <button className="ghost" onClick={resendVerification}>Resend verification email</button> : null}
        </section>
        <section className="dashboard-panel">
          <div className="dashboard-panel-header"><div><p className="eyebrow">Security</p><h2>Password</h2></div></div>
          <form className="dashboard-form" onSubmit={handlePassword}>
            <label>Current password<input name="currentPassword" type="password" required /></label>
            <label>New password<input name="newPassword" type="password" minLength={8} required /></label>
            <button type="submit">Update password</button>
          </form>
          {message ? <p className={message.includes("incorrect") || message.includes("Unable") ? "error" : "success"}>{message}</p> : null}
        </section>
      </section>
    </main>
  );
}

function Dashboard({ auth }: { auth: AuthResponse }) {
  if (auth.role === "ADMIN") {
    return <AdminDashboard auth={auth} />;
  }
  if (auth.role === "LAWYER") {
    return <LawyerDashboard auth={auth} />;
  }
  return <ClientDashboard auth={auth} />;
}

function DashboardShell({ auth, title, subtitle, children }: { auth: AuthResponse; title: string; subtitle: string; children: ReactElement | ReactElement[] }) {
  return (
    <main className="dashboard-shell">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">{auth.role} dashboard</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <div className="dashboard-user-card">
          <strong>{auth.fullName}</strong>
          <span>{auth.email}</span>
          <small>{auth.status}</small>
        </div>
      </section>
      {children}
    </main>
  );
}

function ClientDashboard({ auth }: { auth: AuthResponse }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [message, setMessage] = useState("");
  const [activeAppointmentId, setActiveAppointmentId] = useState<number | null>(null);

  useEffect(() => {
    loadAppointments().catch(() => undefined);
    api.listLawyers().then(setLawyers).catch(() => undefined);
  }, []);

  async function loadAppointments() {
    const updated = await api.myAppointments();
    setAppointments(updated);
    return updated;
  }

  async function loadSlots(lawyerProfileId: number) {
    if (!lawyerProfileId) {
      setSlots([]);
      return;
    }
    setSlots(await api.getLawyerSlots(lawyerProfileId, 14, 60));
  }

  useEffect(() => {
    if (!activeAppointmentId && appointments.length > 0) {
      setActiveAppointmentId(appointments[0].id);
    }
  }, [appointments, activeAppointmentId]);

  async function handleBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const formData = new FormData(event.currentTarget);
      const appointment = await api.bookAppointment({
        lawyerProfileId: Number(formData.get("lawyerProfileId")),
        scheduledAt: formData.get("scheduledAt"),
        durationMinutes: 60,
        notes: formData.get("notes")
      });
      const payment = await api.initializePayment(appointment.id);
      if (payment.live) {
        window.location.href = payment.authorizationUrl;
        return;
      }
      await api.verifyPayment(payment.reference);
      setMessage(`Appointment booked and marked paid. Reference: ${payment.reference}`);
      await loadAppointments();
      setActiveAppointmentId(appointment.id);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to book appointment");
    }
  }

  const confirmed = appointments.filter((item) => item.status === "CONFIRMED").length;
  const pending = appointments.filter((item) => item.status === "PENDING_PAYMENT").length;
  const paid = appointments.filter((item) => item.paymentStatus === "PAID").length;

  async function cancelAppointment(appointmentId: number) {
    await api.cancelAppointment(appointmentId);
    setMessage("Appointment cancelled.");
    await loadAppointments();
  }

  return (
    <DashboardShell auth={auth} title="Manage your consultations" subtitle="Book lawyers, track payments, and keep appointment chat in one place.">
      <section className="dashboard-metrics">
        <DashboardMetric label="Appointments" value={appointments.length} detail="Total bookings" />
        <DashboardMetric label="Confirmed" value={confirmed} detail="Ready for consultation" />
        <DashboardMetric label="Pending payment" value={pending} detail="Awaiting confirmation" />
        <DashboardMetric label="Paid" value={paid} detail="Payment completed" />
      </section>

      <section className="dashboard-layout">
        <section className="dashboard-panel dashboard-panel-primary">
          <div className="dashboard-panel-header">
            <div>
              <p className="eyebrow">New booking</p>
              <h2>Book a consultation</h2>
            </div>
            <span>{lawyers.length} lawyers available</span>
          </div>
          <form className="dashboard-form" onSubmit={handleBook}>
            <label>Lawyer<select name="lawyerProfileId" required onChange={(event) => loadSlots(Number(event.currentTarget.value))}><option value="">Choose lawyer</option>{lawyers.map((lawyer) => <option key={lawyer.id} value={lawyer.id}>{lawyer.user.fullName} - NGN {formatCurrency(lawyer.consultationFee)}</option>)}</select></label>
            <label>Available slot<select name="scheduledAt" required><option value="">Choose slot</option>{slots.map((slot) => <option key={slot.startsAt} value={slot.startsAt}>{formatDate(slot.startsAt)}</option>)}</select></label>
            <label>Notes<textarea name="notes" placeholder="Briefly describe what you need help with." /></label>
            <button type="submit">Book and pay</button>
          </form>
          {message ? <p className={message.includes("Unable") || message.includes("must") ? "error" : "success"}>{message}</p> : null}
        </section>

        <AppointmentListCard appointments={appointments} activeAppointmentId={activeAppointmentId} onSelect={setActiveAppointmentId} emptyText="No appointments yet." viewer="client" onCancel={cancelAppointment} />
        <AppointmentChatCard appointmentId={activeAppointmentId} />
      </section>
    </DashboardShell>
  );
}

function LawyerDashboard({ auth }: { auth: AuthResponse }) {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [availability, setAvailability] = useState<AvailabilityRule[]>([]);
  const [profile, setProfile] = useState<LawyerProfile | null>(null);
  const [message, setMessage] = useState("");
  const [activeAppointmentId, setActiveAppointmentId] = useState<number | null>(null);

  useEffect(() => {
    api.listSpecialties().then(setSpecialties).catch(() => undefined);
    loadAppointments().catch(() => undefined);
    api.getOwnLawyerProfile().then(setProfile).catch(() => undefined);
    api.getAvailability().then(setAvailability).catch(() => undefined);
  }, []);

  async function loadAppointments() {
    const updated = await api.myAppointments();
    setAppointments(updated);
    return updated;
  }

  useEffect(() => {
    if (!activeAppointmentId && appointments.length > 0) {
      setActiveAppointmentId(appointments[0].id);
    }
  }, [appointments, activeAppointmentId]);

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const specialtyIds = formData.getAll("specialtyIds").map((item) => Number(item));
    const savedProfile = await api.updateProfile({
      bio: formData.get("bio"),
      city: formData.get("city"),
      state: formData.get("state"),
      yearsOfExperience: Number(formData.get("yearsOfExperience")),
      languages: formData.get("languages"),
      consultationFee: Number(formData.get("consultationFee")),
      specialtyIds
    });
    setProfile(savedProfile);
    setMessage("Profile saved. Admin approval still controls public visibility.");
  }

  async function handleAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await api.addAvailability({
      dayOfWeek: formData.get("dayOfWeek"),
      startTime: formData.get("startTime"),
      endTime: formData.get("endTime"),
      slotDurationMinutes: Number(formData.get("slotDurationMinutes"))
    });
    setAvailability(await api.getAvailability());
    setMessage("Availability rule added.");
  }

  async function refreshAvailability() {
    setAvailability(await api.getAvailability());
  }

  async function toggleAvailability(availabilityId: number) {
    await api.toggleAvailability(availabilityId);
    await refreshAvailability();
  }

  async function deleteAvailability(availabilityId: number) {
    await api.deleteAvailability(availabilityId);
    await refreshAvailability();
  }

  async function completeAppointment(appointmentId: number) {
    await api.completeAppointment(appointmentId);
    setMessage("Appointment marked completed.");
    await loadAppointments();
  }

  async function cancelAppointment(appointmentId: number) {
    await api.cancelAppointment(appointmentId);
    setMessage("Appointment cancelled.");
    await loadAppointments();
  }

  return (
    <DashboardShell auth={auth} title="Run your legal practice" subtitle="Keep your public profile, availability, appointments, and client chat organized.">
      <section className="dashboard-metrics">
        <DashboardMetric label="Appointments" value={appointments.length} detail="Client bookings" />
        <DashboardMetric label="Availability" value={availability.length} detail="Active rules" />
        <DashboardMetric label="Experience" value={profile?.yearsOfExperience ?? 0} detail="Years listed" />
        <DashboardMetric label="Profile" value={profile?.approvalStatus ?? "PENDING"} detail="Public visibility" />
      </section>

      <section className="dashboard-layout lawyer-dashboard-layout">
        <section className="dashboard-panel dashboard-panel-primary">
          <div className="dashboard-panel-header">
            <div>
              <p className="eyebrow">Profile</p>
              <h2>Public lawyer profile</h2>
            </div>
            <span>{profile?.approvalStatus ?? "PENDING"}</span>
          </div>
          <form className="dashboard-form" key={profile?.id ?? "new"} onSubmit={handleProfileSave}>
            <label>Professional summary<textarea name="bio" placeholder="Professional summary" defaultValue={profile?.bio ?? ""} required /></label>
            <div className="dashboard-form-grid">
              <label>City<input name="city" placeholder="City" defaultValue={profile?.city ?? ""} required /></label>
              <label>State<input name="state" placeholder="State" defaultValue={profile?.state ?? ""} required /></label>
            </div>
            <div className="dashboard-form-grid">
              <label>Years<input name="yearsOfExperience" type="number" min="0" defaultValue={profile?.yearsOfExperience ?? 0} required /></label>
              <label>Fee<input name="consultationFee" type="number" min="0" defaultValue={profile?.consultationFee ?? 0} required /></label>
            </div>
            <label>Languages<input name="languages" placeholder="Languages" defaultValue={profile?.languages ?? ""} required /></label>
            <label>Specialties<select name="specialtyIds" multiple required defaultValue={profile?.specialties.map((item) => String(item.id)) ?? []}>{specialties.map((specialty) => <option key={specialty.id} value={specialty.id}>{specialty.name}</option>)}</select></label>
            <button type="submit">Save profile</button>
          </form>
          {message ? <p className="success">{message}</p> : null}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-header"><div><p className="eyebrow">Schedule</p><h2>Availability</h2></div></div>
          <form className="dashboard-form" onSubmit={handleAvailability}>
            <label>Day<select name="dayOfWeek" defaultValue="MONDAY"><option>MONDAY</option><option>TUESDAY</option><option>WEDNESDAY</option><option>THURSDAY</option><option>FRIDAY</option></select></label>
            <div className="dashboard-form-grid">
              <label>Start<input name="startTime" type="time" required /></label>
              <label>End<input name="endTime" type="time" required /></label>
            </div>
            <label>Slot duration<input name="slotDurationMinutes" type="number" min="15" defaultValue="60" required /></label>
            <button type="submit">Add availability</button>
          </form>
          <div className="dashboard-pill-list">{availability.length === 0 ? <p>No availability added.</p> : availability.map((rule) => <span key={rule.id}><strong>{rule.dayOfWeek}</strong>{rule.startTime} - {rule.endTime} {rule.active ? "Active" : "Paused"}<button onClick={() => toggleAvailability(rule.id)}>{rule.active ? "Pause" : "Resume"}</button><button onClick={() => deleteAvailability(rule.id)}>Delete</button></span>)}</div>
        </section>

        <AppointmentListCard appointments={appointments} activeAppointmentId={activeAppointmentId} onSelect={setActiveAppointmentId} emptyText="No consultations yet." viewer="lawyer" onComplete={completeAppointment} onCancel={cancelAppointment} />
        <AppointmentChatCard appointmentId={activeAppointmentId} />
      </section>
    </DashboardShell>
  );
}

function AdminDashboard({ auth }: { auth: AuthResponse }) {
  const [summary, setSummary] = useState({
    pendingLawyers: 0,
    approvedLawyers: 0,
    totalClients: 0,
    totalAppointments: 0,
    confirmedAppointments: 0,
    completedAppointments: 0,
    totalPayments: 0,
    paidPayments: 0,
    openInquiries: 0
  });
  const [pendingLawyers, setPendingLawyers] = useState<LawyerProfile[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);

  async function load() {
    const [dashboard, lawyers, inquiryList] = await Promise.all([api.adminDashboard(), api.pendingLawyers(), api.listInquiries()]);
    setSummary(dashboard);
    setPendingLawyers(lawyers);
    setInquiries(inquiryList);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function approve(id: number) {
    await api.approveLawyer(id);
    await load();
  }

  async function reject(id: number) {
    await api.rejectLawyer(id);
    await load();
  }

  async function resolveInquiry(id: number) {
    await api.resolveInquiry(id);
    await load();
  }

  return (
    <DashboardShell auth={auth} title="Platform command center" subtitle="Review approvals, monitor appointments, and keep marketplace operations moving.">
      <section className="dashboard-metrics">
        <DashboardMetric label="Pending lawyers" value={summary.pendingLawyers} detail="Need review" />
        <DashboardMetric label="Approved lawyers" value={summary.approvedLawyers} detail="Visible marketplace profiles" />
        <DashboardMetric label="Clients" value={summary.totalClients} detail="Registered client accounts" />
        <DashboardMetric label="Paid payments" value={summary.paidPayments} detail="Completed transactions" />
        <DashboardMetric label="Open inquiries" value={summary.openInquiries} detail="Contact requests" />
      </section>

      <section className="dashboard-layout admin-dashboard-layout">
        <section className="dashboard-panel dashboard-panel-primary">
          <div className="dashboard-panel-header">
            <div><p className="eyebrow">Approvals</p><h2>Pending lawyer profiles</h2></div>
            <span>{pendingLawyers.length} pending</span>
          </div>
          <div className="admin-approval-list">
            {pendingLawyers.length === 0 ? <p>No pending approvals.</p> : pendingLawyers.map((lawyer) => (
              <article key={lawyer.id} className="admin-approval-row">
                <div><strong>{lawyer.user.fullName}</strong><span>{lawyer.user.email}</span><small>{lawyer.city || "No city"}, {lawyer.state || "No state"}</small></div>
                <div className="admin-approval-actions">
                  <button onClick={() => approve(lawyer.id)}>Approve</button>
                  <button className="button-muted" onClick={() => reject(lawyer.id)}>Reject</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-header"><div><p className="eyebrow">Operations</p><h2>Platform health</h2></div></div>
          <div className="dashboard-status-list">
            <span><strong>Lawyer onboarding</strong>{summary.pendingLawyers > 0 ? "Review required" : "Clear"}</span>
            <span><strong>Booking activity</strong>{summary.totalAppointments} total, {summary.confirmedAppointments} confirmed</span>
            <span><strong>Completed consultations</strong>{summary.completedAppointments} completed appointment records</span>
            <span><strong>Payment activity</strong>{summary.totalPayments} total, {summary.paidPayments} paid</span>
          </div>
        </section>
        <section className="dashboard-panel">
          <div className="dashboard-panel-header"><div><p className="eyebrow">Inbox</p><h2>Contact inquiries</h2></div><span>{inquiries.filter((item) => !item.resolved).length} open</span></div>
          <div className="dashboard-status-list">
            {inquiries.length === 0 ? <p>No inquiries yet.</p> : inquiries.slice(0, 6).map((inquiry) => (
              <span key={inquiry.id}>
                <strong>{inquiry.subject}</strong>
                {inquiry.fullName} - {inquiry.email}
                <small>{inquiry.message}</small>
                {!inquiry.resolved ? <button onClick={() => resolveInquiry(inquiry.id)}>Mark resolved</button> : <small>Resolved</small>}
              </span>
            ))}
          </div>
        </section>
      </section>
    </DashboardShell>
  );
}

function DashboardMetric({ label, value, detail }: { label: string; value: number | string; detail: string }) {
  return (
    <article className="dashboard-metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function AppointmentListCard({
  appointments,
  activeAppointmentId,
  onSelect,
  emptyText,
  viewer,
  onCancel,
  onComplete
}: {
  appointments: Appointment[];
  activeAppointmentId: number | null;
  onSelect: (id: number) => void;
  emptyText: string;
  viewer: "client" | "lawyer";
  onCancel?: (id: number) => void;
  onComplete?: (id: number) => void;
}) {
  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-header"><div><p className="eyebrow">Appointments</p><h2>{viewer === "client" ? "My consultations" : "Client consultations"}</h2></div><span>{appointments.length} total</span></div>
      <div className="dashboard-appointment-list">
        {appointments.length === 0 ? <p>{emptyText}</p> : appointments.map((appointment) => (
          <article key={appointment.id} className={activeAppointmentId === appointment.id ? "dashboard-appointment is-active" : "dashboard-appointment"}>
            <button className="dashboard-appointment-main" onClick={() => onSelect(appointment.id)}>
              <strong>{viewer === "client" ? appointment.lawyerProfile.user.fullName : `Client #${appointment.clientId}`}</strong>
              <span>{formatDate(appointment.scheduledAt)}</span>
              <small>{appointment.status} / {appointment.paymentStatus}</small>
            </button>
            <div className="dashboard-appointment-actions">
              {viewer === "lawyer" && appointment.status === "CONFIRMED" && onComplete ? <button onClick={() => onComplete(appointment.id)}>Complete</button> : null}
              {appointment.status !== "COMPLETED" && appointment.status !== "CANCELLED" && onCancel ? <button className="button-muted" onClick={() => onCancel(appointment.id)}>Cancel</button> : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function AppointmentChatCard({ appointmentId }: { appointmentId: number | null }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!appointmentId) {
      setMessages([]);
      return;
    }
    setError("");
    api.getChatMessages(appointmentId)
      .then(setMessages)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Unable to load chat"));
  }, [appointmentId]);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!appointmentId) return;
    const formData = new FormData(event.currentTarget);
    const body = String(formData.get("body") ?? "").trim();
    if (!body) return;
    const message = await api.sendChatMessage({ appointmentId, body });
    setMessages((current) => [...current, message]);
    event.currentTarget.reset();
  }

  return (
    <section className="dashboard-panel dashboard-chat-panel">
      <div className="dashboard-panel-header"><div><p className="eyebrow">Messages</p><h2>Appointment chat</h2></div></div>
      {!appointmentId ? <p>Select an appointment to view messages.</p> : null}
      {appointmentId && error ? <p className="error">{error}</p> : null}
      {appointmentId && !error ? (
        <>
          <div className="dashboard-chat-list">
            {messages.length === 0 ? <p>No messages yet.</p> : messages.map((message) => (
              <div key={message.id} className="dashboard-chat-bubble">
                <strong>{message.sender.fullName}</strong>
                <p>{message.body}</p>
                <span>{formatDate(message.sentAt)}</span>
              </div>
            ))}
          </div>
          <form className="dashboard-form" onSubmit={handleSend}>
            <textarea name="body" placeholder="Send a message about this appointment" required />
            <button type="submit">Send message</button>
          </form>
        </>
      ) : null}
    </section>
  );
}

function formatCurrency(value: number) {
  return Number(value || 0).toLocaleString();
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
export default App;
