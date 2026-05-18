import { FormEvent, ReactElement, useEffect, useState } from "react";
import { Navigate, Route, Routes, Link, useNavigate, useParams } from "react-router-dom";
import { api } from "./api";
import type { Appointment, AuthResponse, AvailabilityRule, ChatMessage, LawyerProfile, Specialty } from "./types";
import { MessagesSquare, TrendingUp, Shield, Handshake, Mail, Phone, MapPin } from "lucide-react";
import { ProcessSection } from "./ProcessSection";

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
          <Link to="/">About</Link>
          <Link to="/">Services</Link>
          <Link to="/">Projects</Link>
          <Link to="/">Process</Link>
          <Link to="/">Testimonials</Link>
          <Link to="/">FAQs</Link>
          {auth ? <Link to="/dashboard">Dashboard</Link> : <Link to="/auth">Sign in</Link>}
          {auth ? <a href="#" onClick={(e) => { e.preventDefault(); saveAuth(null); }}>Logout</a> : null}
        </nav>
        <button className="quote-btn">
          Get a free quote
          <span className="arrow-circle">↗</span>
        </button>
      </header>
      <Routes>
        <Route path="/" element={<Marketplace />} />
        <Route path="/lawyers/:lawyerId" element={<LawyerDetailPage auth={auth} />} />
        <Route path="/auth" element={<AuthPage onAuth={saveAuth} />} />
        <Route path="/dashboard" element={<ProtectedRoute auth={auth}><Dashboard auth={auth!} /></ProtectedRoute>} />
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
              <span>⚖️</span> SRA REGULATED: 9876660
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
                  <div className="stars">★★★★★ <span className="rating-score">4.9</span></div>
                  <div className="review-count">2k+ Reviews</div>
                </div>
              </div>
              <p className="review-text">Strategic legal guidance for your personal and business needs.</p>
            </div>
            <button className="start-case-btn">
              Start your case
              <span className="arrow-circle">↗</span>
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
          <p>With experience across a wide range of legal matters, we combine strategic thinking with precise execution to guide clients through complex situations with confidence. Our approach is grounded in professionalism, discretion, and a deep commitment to achieving the best possible outcomes—because your case deserves more than advice, it deserves advocacy.</p>
          <button className="gold-btn">
            Get a free quote
            <span className="arrow-circle">↗</span>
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
              <button className="service-arrow">↗</button>
            </div>
          </div>
          
          <div className="service-card dark">
            <div className="service-tag">LITIGATION</div>
            <h3>Civil<br/>Litigation</h3>
            <img src="/images/service_litigation.png" alt="Civil Litigation" className="service-image" />
            <div className="service-footer">
              <p>Strong representation in civil disputes, ensuring your rights and interests are protected at every stage, negotiation...</p>
              <button className="service-arrow">↗</button>
            </div>
          </div>

          <div className="service-card">
            <div className="service-tag">DEFENSE</div>
            <h3>Criminal<br/>Defense</h3>
            <img src="/images/service_defense.png" alt="Criminal Defense" className="service-image" />
            <div className="service-footer">
              <p>Dedicated legal defense for individuals facing criminal charges. We focus on protecting your rights...</p>
              <button className="service-arrow">↗</button>
            </div>
          </div>

          <div className="service-card">
            <div className="service-tag">FAMILY</div>
            <h3>Family &amp;<br/>Divorce</h3>
            <img src="/images/service_family.png" alt="Family & Divorce" className="service-image" />
            <div className="service-footer">
              <p>Compassionate confidential legal advice for divorce, child custody, maintenance, and...</p>
              <button className="service-arrow">↗</button>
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
            <button className="gold-btn">See All Works <span className="arrow-circle">↗</span></button>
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
            <button className="row-arrow">↗</button>
          </div>
          <div className="works-row">
            <h3>Property Dispute</h3>
            <span className="works-tag">REAL ESTATE LAW</span>
            <span className="works-date">SEP 2025</span>
            <button className="row-arrow">↗</button>
          </div>
          <div className="works-row highlighted">
            <h3>Criminal Defense</h3>
            <span className="works-tag">CRIMINAL LAW</span>
            <span className="works-date">JUL 2025</span>
            <button className="row-arrow">↗</button>
          </div>
          <div className="works-row">
            <h3>Family Settlement</h3>
            <span className="works-tag">FAMILY LAW</span>
            <span className="works-date">MAY 2025</span>
            <button className="row-arrow">↗</button>
          </div>
          <div className="works-row">
            <h3>Contract Review</h3>
            <span className="works-tag">BUSINESS LAW</span>
            <span className="works-date">MAR 2025</span>
            <button className="row-arrow">↗</button>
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
          <button className="gold-btn">Get A Free Quote <span className="arrow-circle">↗</span></button>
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
            <div className="testimonial-stars">★★★★★</div>
            <blockquote>From The Very First Consultation, I Experienced A High Level Of Professionalism And Clarity. Every Step Was Explained Clearly, And The Legal Strategy Was Handled With Precision And Care. I Felt Confident Knowing My Case Was In Experienced Hands.</blockquote>
            <cite>— Corporate Client</cite>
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
            <p style={{color: '#555', lineHeight: 1.7, fontSize: 15}}>Whether you need advice on a business matter, personal legal issue, or are unsure of your legal standing — we're here to help.</p>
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
            <button className="gold-btn" style={{marginTop: '2rem'}}>Book A Consultation <span className="arrow-circle">↗</span></button>
          </div>
          <img src="/images/contact_lawyer.png" alt="Contact" className="contact-photo" />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <p>© 2025 Robert Legal. All rights reserved.</p>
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
          <button className="gold-btn">Get a free quote <span className="arrow-circle">↗</span></button>
        </div>
        <div className="faq-list">
          {faqs.map((faq, i) => (
            <div key={i} className={`faq-item${openIndex === i ? " open" : ""}`}>
              <button className="faq-question" onClick={() => setOpenIndex(openIndex === i ? -1 : i)}>
                {faq.q}
                <span className="faq-toggle">{openIndex === i ? "∧" : "∨"}</span>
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
    api.getLawyer(Number(lawyerId))
      .then(setLawyer)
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
      durationMinutes: Number(formData.get("durationMinutes")),
      notes: formData.get("notes")
    });
    const payment = await api.initializePayment(appointment.id);
    await api.verifyPayment(payment.reference);
    setMessage(`Consultation booked. Payment reference: ${payment.reference}`);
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
              <input name="scheduledAt" type="datetime-local" required />
              <input name="durationMinutes" type="number" min="15" defaultValue="60" required />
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

function Dashboard({ auth }: { auth: AuthResponse }) {
  if (auth.role === "ADMIN") {
    return <AdminDashboard />;
  }
  if (auth.role === "LAWYER") {
    return <LawyerDashboard auth={auth} />;
  }
  return <ClientDashboard />;
}

function ClientDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [message, setMessage] = useState("");
  const [activeAppointmentId, setActiveAppointmentId] = useState<number | null>(null);

  useEffect(() => {
    api.myAppointments().then(setAppointments).catch(() => undefined);
    api.listLawyers().then(setLawyers).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!activeAppointmentId && appointments.length > 0) {
      setActiveAppointmentId(appointments[0].id);
    }
  }, [appointments, activeAppointmentId]);

  async function handleBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const appointment = await api.bookAppointment({
      lawyerProfileId: Number(formData.get("lawyerProfileId")),
      scheduledAt: formData.get("scheduledAt"),
      durationMinutes: Number(formData.get("durationMinutes")),
      notes: formData.get("notes")
    });
    const payment = await api.initializePayment(appointment.id);
    await api.verifyPayment(payment.reference);
    setMessage(`Appointment booked and marked paid. Reference: ${payment.reference}`);
    const updated = await api.myAppointments();
    setAppointments(updated);
  }

  return (
    <main className="page dashboard-grid">
      <section className="card">
        <h2>Book a consultation</h2>
        <form className="form-stack" onSubmit={handleBook}>
          <select name="lawyerProfileId" required>
            <option value="">Choose lawyer</option>
            {lawyers.map((lawyer) => (
              <option key={lawyer.id} value={lawyer.id}>{lawyer.user.fullName} - NGN {lawyer.consultationFee}</option>
            ))}
          </select>
          <input name="scheduledAt" type="datetime-local" required />
          <input name="durationMinutes" type="number" min="15" defaultValue="60" required />
          <textarea name="notes" placeholder="What do you need help with?" />
          <button type="submit">Book and pay</button>
        </form>
        {message ? <p className="success">{message}</p> : null}
      </section>
      <section className="card">
        <h2>My appointments</h2>
        {appointments.length === 0 ? <p>No appointments yet.</p> : appointments.map((appointment) => (
          <button key={appointment.id} className={`list-item list-button${activeAppointmentId === appointment.id ? " is-active" : ""}`} onClick={() => setActiveAppointmentId(appointment.id)}>
            <strong>{appointment.lawyerProfile.user.fullName}</strong>
            <span>{new Date(appointment.scheduledAt).toLocaleString()}</span>
            <span>{appointment.status} / {appointment.paymentStatus}</span>
          </button>
        ))}
      </section>
      <AppointmentChatCard appointmentId={activeAppointmentId} />
    </main>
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
    api.myAppointments().then(setAppointments).catch(() => undefined);
    api.getOwnLawyerProfile().then(setProfile).catch(() => undefined);
    api.getAvailability().then(setAvailability).catch(() => undefined);
  }, []);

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

  return (
    <main className="page dashboard-grid">
      <section className="card">
        <h2>{auth.status === "PENDING_APPROVAL" ? "Pending admin approval" : "Lawyer profile"}</h2>
        <form className="form-stack" key={profile?.id ?? "new"} onSubmit={handleProfileSave}>
          <textarea name="bio" placeholder="Professional summary" defaultValue={profile?.bio ?? ""} required />
          <input name="city" placeholder="City" defaultValue={profile?.city ?? ""} required />
          <input name="state" placeholder="State" defaultValue={profile?.state ?? ""} required />
          <input name="yearsOfExperience" type="number" min="0" placeholder="Years of experience" defaultValue={profile?.yearsOfExperience ?? 0} required />
          <input name="languages" placeholder="Languages" defaultValue={profile?.languages ?? ""} required />
          <input name="consultationFee" type="number" min="0" placeholder="Consultation fee" defaultValue={profile?.consultationFee ?? 0} required />
          <select
            name="specialtyIds"
            multiple
            required
            defaultValue={profile?.specialties.map((item) => String(item.id)) ?? []}
          >
            {specialties.map((specialty) => (
              <option key={specialty.id} value={specialty.id}>{specialty.name}</option>
            ))}
          </select>
          <button type="submit">Save profile</button>
        </form>
      </section>
      <section className="card">
        <h2>Availability</h2>
        <form className="form-stack" onSubmit={handleAvailability}>
          <select name="dayOfWeek" defaultValue="MONDAY">
            <option>MONDAY</option>
            <option>TUESDAY</option>
            <option>WEDNESDAY</option>
            <option>THURSDAY</option>
            <option>FRIDAY</option>
          </select>
          <input name="startTime" type="time" required />
          <input name="endTime" type="time" required />
          <input name="slotDurationMinutes" type="number" min="15" defaultValue="60" required />
          <button type="submit">Add availability</button>
        </form>
        {availability.length > 0 ? (
          <div className="stack-gap">
            {availability.map((rule) => (
              <div key={rule.id} className="pill-row">
                <strong>{rule.dayOfWeek}</strong>
                <span>{rule.startTime} - {rule.endTime}</span>
                <span>{rule.slotDurationMinutes} min slots</span>
              </div>
            ))}
          </div>
        ) : null}
        {message ? <p className="success">{message}</p> : null}
      </section>
      <section className="card">
        <h2>Upcoming appointments</h2>
        {appointments.length === 0 ? <p>No confirmed consultations yet.</p> : appointments.map((appointment) => (
          <button key={appointment.id} className={`list-item list-button${activeAppointmentId === appointment.id ? " is-active" : ""}`} onClick={() => setActiveAppointmentId(appointment.id)}>
            <strong>Client #{appointment.clientId}</strong>
            <span>{new Date(appointment.scheduledAt).toLocaleString()}</span>
            <span>{appointment.status}</span>
          </button>
        ))}
      </section>
      <AppointmentChatCard appointmentId={activeAppointmentId} />
    </main>
  );
}

function AdminDashboard() {
  const [summary, setSummary] = useState({ pendingLawyers: 0, totalAppointments: 0, totalPayments: 0 });
  const [pendingLawyers, setPendingLawyers] = useState<LawyerProfile[]>([]);

  async function load() {
    const [dashboard, lawyers] = await Promise.all([api.adminDashboard(), api.pendingLawyers()]);
    setSummary(dashboard);
    setPendingLawyers(lawyers);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function approve(id: number) {
    await api.approveLawyer(id);
    await load();
  }

  return (
    <main className="page dashboard-grid">
      <section className="card">
        <h2>Platform overview</h2>
        <div className="stats">
          <div><strong>{summary.pendingLawyers}</strong><span>Pending lawyers</span></div>
          <div><strong>{summary.totalAppointments}</strong><span>Appointments</span></div>
          <div><strong>{summary.totalPayments}</strong><span>Payments</span></div>
        </div>
      </section>
      <section className="card">
        <h2>Pending lawyer approvals</h2>
        {pendingLawyers.length === 0 ? <p>No pending approvals.</p> : pendingLawyers.map((lawyer) => (
          <div className="list-item" key={lawyer.id}>
            <strong>{lawyer.user.fullName}</strong>
            <span>{lawyer.user.email}</span>
            <button onClick={() => approve(lawyer.id)}>Approve</button>
          </div>
        ))}
      </section>
    </main>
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
    if (!appointmentId) {
      return;
    }
    const formData = new FormData(event.currentTarget);
    const body = String(formData.get("body") ?? "").trim();
    if (!body) {
      return;
    }
    const message = await api.sendChatMessage({ appointmentId, body });
    setMessages((current) => [...current, message]);
    event.currentTarget.reset();
  }

  return (
    <section className="card">
      <h2>Appointment chat</h2>
      {!appointmentId ? <p>Select an appointment to view messages.</p> : null}
      {appointmentId && error ? <p className="error">{error}</p> : null}
      {appointmentId && !error ? (
        <>
          <div className="chat-list">
            {messages.length === 0 ? <p>No messages yet.</p> : messages.map((message) => (
              <div key={message.id} className="chat-bubble">
                <strong>{message.sender.fullName}</strong>
                <p>{message.body}</p>
                <span>{new Date(message.sentAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <form className="form-stack" onSubmit={handleSend}>
            <textarea name="body" placeholder="Send a message about this appointment" required />
            <button type="submit">Send message</button>
          </form>
        </>
      ) : null}
    </section>
  );
}

export default App;
