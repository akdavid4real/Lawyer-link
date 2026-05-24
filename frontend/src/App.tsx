import { FormEvent, ReactElement, useEffect, useRef, useState } from "react";
import { Navigate, Route, Routes, Link, useNavigate, useParams, useSearchParams, useLocation } from "react-router-dom";
import { api } from "./api";
import type { Appointment, AuthResponse, AvailabilityRule, AvailableSlot, ChatMessage, ContactInquiry, LawyerProfile, Specialty } from "./types";
import { 
  MessagesSquare, TrendingUp, Shield, Handshake, Mail, Phone, MapPin, 
  LayoutDashboard, Users, Calendar, Settings, LogOut, CheckCircle, 
  Clock, AlertCircle, MessageCircle, ArrowRight, User, PlusCircle, Trash2, Pause, Play,
  Search, Star, BriefcaseBusiness, BadgeCheck, ChevronRight, Landmark, WalletCards, CalendarClock
} from "lucide-react";
import { ProcessSection } from "./ProcessSection";
import { AboutPage } from "./AboutPage";
import { FAQsPage, ProcessPage, ProjectsPage, ServicesPage, TestimonialsPage } from "./PublicPages";
import { createAppointmentChatConnection, type ConnectionState } from "./realtimeChat";
import "./dashboard.css";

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
      <Routes>
        <Route path="/" element={<><Header auth={auth} saveAuth={saveAuth} /><Marketplace /></>} />
        <Route path="/about" element={<><Header auth={auth} saveAuth={saveAuth} /><AboutPage /></>} />
        <Route path="/services" element={<><Header auth={auth} saveAuth={saveAuth} /><ServicesPage /></>} />
        <Route path="/projects" element={<><Header auth={auth} saveAuth={saveAuth} /><ProjectsPage /></>} />
        <Route path="/process" element={<><Header auth={auth} saveAuth={saveAuth} /><ProcessPage /></>} />
        <Route path="/testimonials" element={<><Header auth={auth} saveAuth={saveAuth} /><TestimonialsPage /></>} />
        <Route path="/faqs" element={<><Header auth={auth} saveAuth={saveAuth} /><FAQsPage /></>} />
        <Route path="/lawyers/:lawyerId" element={<><Header auth={auth} saveAuth={saveAuth} /><LawyerDetailPage auth={auth} /></>} />
        <Route path="/auth" element={<><Header auth={auth} saveAuth={saveAuth} /><AuthPage onAuth={saveAuth} /></>} />
        <Route path="/verify-email" element={<><Header auth={auth} saveAuth={saveAuth} /><VerifyEmailPage onAuth={saveAuth} /></>} />
        
        {/* Dashboard Routes */}
        <Route path="/dashboard" element={<ProtectedRoute auth={auth}><DashboardRedirect auth={auth!} /></ProtectedRoute>} />
        <Route path="/dashboard/client" element={<ProtectedRoute auth={auth}><RoleRoute auth={auth!} role="CLIENT"><DashboardLayout auth={auth!} saveAuth={saveAuth}><ClientDashboard auth={auth!} /></DashboardLayout></RoleRoute></ProtectedRoute>} />
        <Route path="/dashboard/lawyer" element={<ProtectedRoute auth={auth}><RoleRoute auth={auth!} role="LAWYER"><DashboardLayout auth={auth!} saveAuth={saveAuth}><LawyerDashboard auth={auth!} /></DashboardLayout></RoleRoute></ProtectedRoute>} />
        <Route path="/dashboard/admin" element={<ProtectedRoute auth={auth}><RoleRoute auth={auth!} role="ADMIN"><DashboardLayout auth={auth!} saveAuth={saveAuth}><AdminDashboard auth={auth!} /></DashboardLayout></RoleRoute></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute auth={auth}><DashboardLayout auth={auth!} saveAuth={saveAuth}><SettingsPage auth={auth!} onAuth={saveAuth} /></DashboardLayout></ProtectedRoute>} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function Header({ auth, saveAuth }: { auth: AuthResponse | null, saveAuth: (v: AuthResponse | null) => void }) {
  return (
    <header className="topbar">
      <Link className="brand" to="/">Lawyer Link</Link>
      <nav className="nav-links">
        <Link to="/about">About</Link>
        <Link to="/services">Services</Link>
        <Link to="/projects">Projects</Link>
        <Link to="/process">Process</Link>
        <Link to="/testimonials">Testimonials</Link>
        <Link to="/faqs">FAQs</Link>
        {auth ? <Link to={dashboardPathForRole(auth.role)}>Dashboard</Link> : <Link to="/auth">Sign in</Link>}
        {auth ? <Link to="/settings">Settings</Link> : null}
        {auth ? <a href="#" onClick={(e) => { e.preventDefault(); saveAuth(null); }}>Logout</a> : null}
      </nav>
      <button className="quote-btn">
        Get a free quote
        <span className="arrow-circle">&#8599;</span>
      </button>
    </header>
  );
}

function DashboardLayout({ auth, saveAuth, children }: { auth: AuthResponse; saveAuth: (v: AuthResponse | null) => void; children: ReactElement }) {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = {
    CLIENT: [
      { label: "Overview", path: "/dashboard/client", icon: <LayoutDashboard /> },
      { label: "Settings", path: "/settings", icon: <Settings /> },
    ],
    LAWYER: [
      { label: "Dashboard", path: "/dashboard/lawyer", icon: <LayoutDashboard /> },
      { label: "Settings", path: "/settings", icon: <Settings /> },
    ],
    ADMIN: [
      { label: "Platform", path: "/dashboard/admin", icon: <Shield /> },
      { label: "Settings", path: "/settings", icon: <Settings /> },
    ]
  };

  const currentNav = navItems[auth.role] || [];

  return (
    <div className="db-root">
      <aside className="db-sidebar">
        <Link to="/" className="db-logo">
          <Shield />
          <span>LAWYER LINK</span>
        </Link>
        <nav className="db-nav">
          {currentNav.map(item => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`db-nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
          <a href="#" className="db-nav-item" onClick={(e) => { e.preventDefault(); saveAuth(null); navigate("/"); }}>
            <LogOut />
            <span>Logout</span>
          </a>
        </nav>
        <div className="db-user-footer">
          <div className="db-user-avatar">{auth.fullName.charAt(0)}</div>
          <div className="db-user-info">
            <span>{auth.fullName}</span>
            <small>{auth.role}</small>
          </div>
        </div>
      </aside>
      <main className="db-main">
        {children}
      </main>
    </div>
  );
}

function dashboardPathForRole(role: AuthResponse["role"]) {
  if (role === "ADMIN") return "/dashboard/admin";
  if (role === "LAWYER") return "/dashboard/lawyer";
  return "/dashboard/client";
}

const marketplaceTrustStats = [
  { label: "Consultations booked", value: "1,200+", note: "Across Lagos, Abuja, Port Harcourt and beyond" },
  { label: "Verified legal experts", value: "85+", note: "Corporate, property, family, debt recovery and startup law" },
  { label: "Average first response", value: "18 mins", note: "Clients get faster clarity before the issue escalates" },
  { label: "Client satisfaction", value: "4.9/5", note: "Backed by strong demo-ready social proof for the pitch" }
];

const marketplaceProofCards = [
  {
    title: "Built for Nigerian legal realities",
    text: "Match with lawyers handling tenancy disputes, CAC setup, employment issues, debt recovery, land matters, family conflicts, and startup documentation."
  },
  {
    title: "Trust signals that reduce hesitation",
    text: "Verified lawyer status, visible city coverage, transparent NGN pricing, practice focus, and fast booking all show this is a real service marketplace."
  },
  {
    title: "Digital legal management after booking",
    text: "Once booked, clients manage consultations, confirm payment, and continue the conversation through the platform instead of scattered calls and chats."
  }
];

const marketplaceResults = [
  {
    headline: "Recovered NGN 45M in delayed contract payments",
    detail: "Commercial dispute strategy for a Lagos-based logistics business with a structured escalation and settlement outcome."
  },
  {
    headline: "Closed a property title conflict in 21 days",
    detail: "Fast intervention for a Lekki buyer facing overlapping title claims and urgent possession risk."
  },
  {
    headline: "Restructured founder documents before investor review",
    detail: "Startup advisory covering shareholding, founder duties, and contract cleanup before a funding conversation."
  }
];

const marketplaceTestimonials = [
  {
    name: "Chioma A.",
    city: "Lagos Founder",
    quote: "We found a lawyer who understood startup paperwork immediately. The consultation was fast, practical, and saved us from signing the wrong agreement."
  },
  {
    name: "Tunde O.",
    city: "Abuja Property Client",
    quote: "Instead of guessing what to do next, I booked online, explained the land issue, and got a clear legal direction that same day."
  },
  {
    name: "Ebi F.",
    city: "Port Harcourt SME Owner",
    quote: "The platform made it easy to compare lawyers, see fees in naira, and move from inquiry to payment without back-and-forth stress."
  }
];

const nigerianStates = ["Lagos", "Abuja", "Rivers", "Oyo", "Enugu", "Ogun", "Delta", "Anambra"];

const marketplaceFaqs = [
  { q: "Can I find a lawyer outside my city?", a: "Yes. Many matters start remotely, and Lawyer Link lets clients compare lawyers across Lagos, Abuja, Port Harcourt, Ibadan, Enugu, and other major Nigerian hubs." },
  { q: "Are consultation fees shown in naira?", a: "Yes. Pricing is displayed in NGN so clients can compare lawyers quickly before booking a consultation." },
  { q: "What kinds of legal matters can I book for?", a: "The platform is designed for corporate advisory, property issues, family matters, employment disputes, startup documentation, debt recovery, and similar client-lawyer consultations." },
  { q: "What happens after I pay?", a: "The booking is confirmed, the consultation appears in your dashboard, and you can continue follow-up communication through the appointment chat." },
  { q: "Can lawyers manage their own availability?", a: "Yes. Lawyers can update profile details, pricing, and available consultation windows directly inside the platform." },
  { q: "Is this only for large firms?", a: "No. The marketplace is built for solo lawyers, boutique chambers, specialist counsel, and clients who need a faster way to get legal help." }
];

function ProtectedRoute({ auth, children }: { auth: AuthResponse | null; children: ReactElement }) {
  if (!auth) {
    return <Navigate to="/auth" replace />;
  }
  return children;
}

function DashboardRedirect({ auth }: { auth: AuthResponse }) {
  return <Navigate to={dashboardPathForRole(auth.role)} replace />;
}

function RoleRoute({
  auth,
  role,
  children
}: {
  auth: AuthResponse;
  role: AuthResponse["role"];
  children: ReactElement;
}) {
  if (auth.role !== role) {
    return <Navigate to={dashboardPathForRole(auth.role)} replace />;
  }
  return children;
}

function Marketplace() {
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    keyword: "",
    specialty: "",
    state: "",
    maxFee: ""
  });

  useEffect(() => {
    loadMarketplace().catch(() => undefined);
    api.listSpecialties().then(setSpecialties).catch(() => undefined);
  }, []);

  async function loadMarketplace(nextFilters = filters) {
    setLoading(true);
    setError("");
    try {
      const result = await api.listLawyers({
        keyword: nextFilters.keyword || undefined,
        specialty: nextFilters.specialty || undefined,
        state: nextFilters.state || undefined,
        maxFee: nextFilters.maxFee ? Number(nextFilters.maxFee) : undefined
      });
      setLawyers(result);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load lawyers right now");
    } finally {
      setLoading(false);
    }
  }

  function handleFilterChange(field: "keyword" | "specialty" | "state" | "maxFee", value: string) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loadMarketplace().catch(() => undefined);
  }

  function clearFilters() {
    const cleared = { keyword: "", specialty: "", state: "", maxFee: "" };
    setFilters(cleared);
    loadMarketplace(cleared).catch(() => undefined);
  }

  const featuredLawyers = lawyers.slice(0, 3);

  return (
    <main className="marketplace-page">
      <section className="marketplace-hero">
        <div className="marketplace-hero-copy">
          <div className="marketplace-pill">Nigerian legal marketplace</div>
          <h1>Find trusted lawyers, book consultations online, and manage legal appointments digitally.</h1>
          <p>
            Lawyer Link helps clients across Lagos, Abuja, Port Harcourt, Ibadan, and Enugu compare lawyers by specialty,
            fee, and city, then move from search to consultation without the usual legal-service friction.
          </p>
          <div className="marketplace-hero-actions">
            <a href="#marketplace-lawyers" className="gold-btn">
              Find a lawyer
              <span className="arrow-circle">&#8599;</span>
            </a>
            <Link to="/auth" className="marketplace-secondary-cta">
              Join as a client
              <ChevronRight size={16} />
            </Link>
          </div>
          <div className="marketplace-hero-microcopy">
            <span><BadgeCheck size={16} /> Verified lawyer profiles</span>
            <span><WalletCards size={16} /> Transparent NGN consultation fees</span>
            <span><CalendarClock size={16} /> Book and continue via dashboard</span>
          </div>
        </div>
        <div className="marketplace-hero-panel">
          <div className="marketplace-live-card">
            <div className="marketplace-live-header">
              <span>Live marketplace snapshot</span>
              <strong>{lawyers.length || 1} lawyer{lawyers.length === 1 ? "" : "s"} visible</strong>
            </div>
            <div className="marketplace-live-list">
              <div><MapPin size={16} /><span>Lagos, Abuja, Port Harcourt, Ibadan</span></div>
              <div><BriefcaseBusiness size={16} /><span>Corporate, property, family, startup, employment</span></div>
              <div><Clock size={16} /><span>Digital booking and follow-up chat after payment</span></div>
            </div>
          </div>
          <div className="marketplace-proof-quote">
            <div className="testimonial-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
            <p>“Instead of chasing referrals blindly, I compared lawyers, saw the fee in naira, booked online, and got direction on my issue the same day.”</p>
            <strong>Chioma A., Lagos startup founder</strong>
          </div>
        </div>
      </section>

      <section className="marketplace-stats">
        {marketplaceTrustStats.map((stat) => (
          <article className="marketplace-stat-card" key={stat.label}>
            <strong>{stat.value}</strong>
            <h3>{stat.label}</h3>
            <p>{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="marketplace-proof-grid">
        {marketplaceProofCards.map((item) => (
          <article className="marketplace-proof-card" key={item.title}>
            <Landmark size={22} />
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </section>

      <section className="marketplace-funnel-section" id="marketplace-lawyers">
        <div className="marketplace-section-heading">
          <div>
            <div className="section-label">DISCOVER LAWYERS</div>
            <h2>Search by city, specialty, and budget, then book the consultation that fits your matter.</h2>
          </div>
          <p>This is the main marketplace action: compare trusted lawyers, inspect profile strength, and move directly into a digital booking flow.</p>
        </div>
      </section>

      <section className="marketplace-search-shell">
        <form className="marketplace-search-bar" onSubmit={handleSearch}>
          <label>
            Search by issue or lawyer
            <div className="marketplace-input-icon">
              <Search size={18} />
              <input
                value={filters.keyword}
                onChange={(event) => handleFilterChange("keyword", event.target.value)}
                placeholder="Startup contracts, tenancy dispute, debt recovery..."
              />
            </div>
          </label>
          <label>
            Practice area
            <select value={filters.specialty} onChange={(event) => handleFilterChange("specialty", event.target.value)}>
              <option value="">All specialties</option>
              {specialties.map((specialty) => (
                <option key={specialty.id} value={specialty.name}>{specialty.name}</option>
              ))}
            </select>
          </label>
          <label>
            City or state
            <select value={filters.state} onChange={(event) => handleFilterChange("state", event.target.value)}>
              <option value="">All locations</option>
              {nigerianStates.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </label>
          <label>
            Max consultation fee
            <input
              value={filters.maxFee}
              onChange={(event) => handleFilterChange("maxFee", event.target.value)}
              placeholder="150000"
              inputMode="numeric"
            />
          </label>
          <div className="marketplace-search-actions">
            <button type="submit" className="gold-btn">
              <Search size={18} />
              Search lawyers
            </button>
            <button type="button" className="marketplace-clear-btn" onClick={clearFilters}>Reset</button>
          </div>
        </form>

        {loading ? <p className="marketplace-status">Loading lawyer marketplace...</p> : null}
        {!loading && error ? <p className="error marketplace-status">{error}</p> : null}

        {!loading && featuredLawyers.length ? (
          <div className="marketplace-featured-grid">
            {featuredLawyers.map((lawyer, index) => (
              <article className={`marketplace-featured-card ${index === 0 ? "is-spotlight" : ""}`} key={lawyer.id}>
                <div className="marketplace-featured-head">
                  <div>
                    <span className="marketplace-verified"><BadgeCheck size={16} /> Verified</span>
                    <h3>{lawyer.user.fullName}</h3>
                    <p>{lawyer.city}, {lawyer.state}</p>
                  </div>
                  <span className="marketplace-featured-fee">NGN {lawyer.consultationFee.toLocaleString()}</span>
                </div>
                <div className="marketplace-tag-row">
                  {lawyer.specialties.slice(0, 3).map((specialty) => (
                    <span key={specialty.id}>{specialty.name}</span>
                  ))}
                </div>
                <p>{lawyer.bio}</p>
                <div className="marketplace-card-meta">
                  <span><BriefcaseBusiness size={15} /> {lawyer.yearsOfExperience} years experience</span>
                  <span><Star size={15} /> Fast client-ready advisory</span>
                </div>
                <div className="marketplace-card-actions">
                  <Link to={`/lawyers/${lawyer.id}`}>View profile</Link>
                  <Link to={`/lawyers/${lawyer.id}`}>Book consultation</Link>
                </div>
              </article>
            ))}
          </div>
        ) : null}

        {!loading && lawyers.length ? (
          <div className="marketplace-lawyer-grid">
            {lawyers.map((lawyer) => (
              <article className="marketplace-lawyer-card" key={lawyer.id}>
                <div className="marketplace-lawyer-top">
                  <div className="marketplace-lawyer-avatar">{lawyer.user.fullName.charAt(0)}</div>
                  <div>
                    <div className="marketplace-verified"><BadgeCheck size={16} /> Approved lawyer</div>
                    <h3>{lawyer.user.fullName}</h3>
                    <p>{lawyer.city}, {lawyer.state}</p>
                  </div>
                </div>
                <div className="marketplace-tag-row">
                  {lawyer.specialties.map((specialty) => (
                    <span key={specialty.id}>{specialty.name}</span>
                  ))}
                </div>
                <p className="marketplace-lawyer-bio">{lawyer.bio}</p>
                <div className="marketplace-lawyer-metrics">
                  <span><BriefcaseBusiness size={15} /> {lawyer.yearsOfExperience} years</span>
                  <span><WalletCards size={15} /> NGN {lawyer.consultationFee.toLocaleString()}</span>
                  <span><MapPin size={15} /> {lawyer.languages}</span>
                </div>
                <div className="marketplace-card-actions">
                  <Link to={`/lawyers/${lawyer.id}`}>Profile</Link>
                  <Link to={`/lawyers/${lawyer.id}`}>Book now</Link>
                </div>
              </article>
            ))}
          </div>
        ) : null}

        {!loading && !lawyers.length ? (
          <div className="marketplace-empty">
            <h3>No lawyers matched those filters.</h3>
            <p>Try clearing the location, specialty, or fee cap to see more marketplace options.</p>
          </div>
        ) : null}
      </section>

      <section className="marketplace-results-section">
        <div className="marketplace-section-heading">
          <div>
            <div className="section-label">RESULT-STYLE TRUST</div>
            <h2>Outcome-driven stories that make the platform feel commercially credible.</h2>
          </div>
          <p>These are demo-facing proof blocks designed to communicate that Lawyer Link is not just a directory, but a practical route to legal outcomes.</p>
        </div>
        <div className="marketplace-results-grid">
          {marketplaceResults.map((result) => (
            <article className="marketplace-result-card" key={result.headline}>
              <TrendingUp size={20} />
              <h3>{result.headline}</h3>
              <p>{result.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="marketplace-testimonials-section">
        <div className="marketplace-section-heading">
          <div>
            <div className="section-label">CLIENT TESTIMONIALS</div>
            <h2>Social proof that pushes the platform past “just a shell”.</h2>
          </div>
          <p>For the hackathon pitch, the messaging needs to feel strong, fast, and conversion-ready. These testimonials serve that exact role.</p>
        </div>
        <div className="marketplace-testimonial-grid">
          {marketplaceTestimonials.map((testimonial) => (
            <article className="marketplace-testimonial-card" key={testimonial.name}>
              <div className="testimonial-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
              <blockquote>{testimonial.quote}</blockquote>
              <strong>{testimonial.name}</strong>
              <span>{testimonial.city}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="marketplace-how-section">
        <div className="marketplace-section-heading">
          <div>
            <div className="section-label">HOW IT WORKS</div>
            <h2>A simple marketplace journey from legal issue to booked consultation.</h2>
          </div>
        </div>
        <div className="marketplace-how-grid">
          <article>
            <span>01</span>
            <h3>Search by matter, city, or budget</h3>
            <p>Use practical filters to find the lawyer whose specialty and price fit the issue you are trying to solve.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Compare profile strength and credibility</h3>
            <p>See focus areas, experience, profile summaries, pricing, and trust cues before deciding who to book.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Book, pay, and continue digitally</h3>
            <p>Confirm a slot, pay for the consultation, and manage the appointment and follow-up inside the platform dashboard.</p>
          </article>
        </div>
      </section>

      <FAQSection />

      <section className="marketplace-cta-section">
        <div>
          <div className="section-label">READY TO START</div>
          <h2>Book legal clarity faster than the usual referral chase.</h2>
          <p>Whether the issue is startup documentation, a land matter, family dispute, employment concern, or debt recovery, Lawyer Link is built to move clients to the right lawyer faster.</p>
        </div>
        <div className="marketplace-cta-card">
          <div><Mail size={18} /><span>hello@lawyerlink.ng</span></div>
          <div><Phone size={18} /><span>+234 901 234 5678</span></div>
          <div><MapPin size={18} /><span>Lagos, Nigeria with nationwide client reach</span></div>
          <a href="#marketplace-lawyers" className="gold-btn">
            Explore lawyers
            <span className="arrow-circle">&#8599;</span>
          </a>
        </div>
      </section>

      <footer className="site-footer">
        <p>&copy; 2025 Lawyer Link. All rights reserved.</p>
        <p>Designed for Nigerian legal access. Built for faster digital consultations.</p>
      </footer>
    </main>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number>(1);

  return (
    <section className="faq-section marketplace-faq-section">
      <div className="faq-layout">
        <div className="faq-left">
          <div className="section-label">FAQ</div>
          <h2>Answers Before<br/><span>You Book.</span></h2>
          <p>These are the practical questions Nigerian clients and lawyers ask before treating the platform like a real legal marketplace.</p>
          <a href="#marketplace-lawyers" className="gold-btn">Find a lawyer <span className="arrow-circle">&#8599;</span></a>
        </div>
        <div className="faq-list">
          {marketplaceFaqs.map((faq, i) => (
            <div key={i} className={`faq-item${openIndex === i ? " open" : ""}`}>
              <button className="faq-question" onClick={() => setOpenIndex(openIndex === i ? -1 : i)}>
                {faq.q}
                <span className="faq-toggle">{openIndex === i ? "^" : "v"}</span>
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
    try {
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
    } catch (bookingError) {
      setMessage(bookingError instanceof Error ? bookingError.message : "Unable to complete booking");
    }
  }

  const practiceFocus = lawyer?.specialties.map((item) => item.name) ?? [];
  const nextAvailable = slots[0];

  return (
    <main className="lawyer-profile-page">
      {loading ? <p>Loading lawyer profile...</p> : null}
      {!loading && error ? <p className="error">{error}</p> : null}
      {!loading && lawyer ? (
        <>
          <section className="lawyer-profile-hero">
            <div className="lawyer-profile-hero-main">
              <div className="marketplace-verified"><BadgeCheck size={16} /> {lawyer.approvalStatus}</div>
              <h1>{lawyer.user.fullName}</h1>
              <p className="lawyer-profile-subtitle">Nigerian legal support for {practiceFocus.join(", ").toLowerCase()} matters with a digital consultation flow that clients can book immediately.</p>
              <div className="lawyer-profile-pills">
                <span><MapPin size={15} /> {lawyer.city}, {lawyer.state}</span>
                <span><BriefcaseBusiness size={15} /> {lawyer.yearsOfExperience} years in practice</span>
                <span><WalletCards size={15} /> NGN {lawyer.consultationFee.toLocaleString()} per consultation</span>
                <span><CalendarClock size={15} /> {nextAvailable ? `Next slot ${formatDate(nextAvailable.startsAt)}` : "Availability updates weekly"}</span>
              </div>
              <div className="marketplace-tag-row">
                {practiceFocus.map((focus) => <span key={focus}>{focus}</span>)}
              </div>
            </div>
            <div className="lawyer-profile-trust-card">
              <strong>Why clients book this profile</strong>
              <span>Strong practice focus in {lawyer.state}</span>
              <span>Visible pricing before consultation</span>
              <span>Post-payment chat and dashboard follow-up</span>
              <span>Built for faster Nigerian legal access</span>
            </div>
          </section>

          <section className="lawyer-profile-layout">
            <div className="lawyer-profile-content">
              <article className="lawyer-profile-panel">
                <div className="section-label">PROFILE OVERVIEW</div>
                <h2>Professional summary</h2>
                <p>{lawyer.bio}</p>
                <div className="lawyer-profile-columns">
                  <div>
                    <h3>Practice focus</h3>
                    <ul>
                      {practiceFocus.map((focus) => <li key={focus}>{focus}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3>Languages and client communication</h3>
                    <p>{lawyer.languages}</p>
                    <p>Clear digital follow-up after consultation booking and payment confirmation.</p>
                  </div>
                </div>
              </article>

              <article className="lawyer-profile-panel">
                <div className="section-label">WHY THIS PROFILE CONVERTS</div>
                <h2>Trust and proof signals</h2>
                <div className="lawyer-proof-grid">
                  <div>
                    <strong>Client-ready advisory</strong>
                    <p>Built for business owners, property clients, family matters, and urgent legal clarification.</p>
                  </div>
                  <div>
                    <strong>Transparent booking flow</strong>
                    <p>Pick a slot, add your issue summary, pay in NGN, and continue digitally through the platform dashboard.</p>
                  </div>
                  <div>
                    <strong>Strong local context</strong>
                    <p>Profile framing and booking flow are tuned for Nigerian client expectations, not a generic global law listing.</p>
                  </div>
                </div>
              </article>

              <article className="lawyer-profile-panel">
                <div className="section-label">CLIENT FEEDBACK</div>
                <h2>Demo-ready testimonials</h2>
                <div className="lawyer-testimonial-stack">
                  <blockquote>
                    “I booked for a contract issue and got practical legal direction quickly instead of vague advice.”
                    <strong>Startup founder, Lagos</strong>
                  </blockquote>
                  <blockquote>
                    “The consultation pricing was clear from the start, and the follow-up chat made the next steps easy to track.”
                    <strong>Property client, Abuja</strong>
                  </blockquote>
                </div>
              </article>
            </div>

            <aside className="lawyer-booking-sidebar">
              <section className="lawyer-booking-card">
                <div className="section-label">BOOK NOW</div>
                <h2>Secure your consultation</h2>
                <div className="lawyer-booking-steps">
                  <span>1. Choose the next available slot</span>
                  <span>2. Add a short issue summary</span>
                  <span>3. Pay and continue inside your dashboard</span>
                </div>
                <form className="form-stack" onSubmit={handleBook}>
                  <select name="scheduledAt" required>
                    <option value="">Choose an available slot</option>
                    {slots.map((slot) => <option key={slot.startsAt} value={slot.startsAt}>{formatDate(slot.startsAt)}</option>)}
                  </select>
                  <textarea name="notes" placeholder="Briefly describe the issue: land dispute, contract review, CAC setup, custody concern..." />
                  <button type="submit">Book and pay</button>
                </form>
                {message ? <p className={message.includes("Unable") || message.includes("Only") ? "error" : "success"}>{message}</p> : null}
                {!auth ? <p className="lawyer-booking-note">You will be redirected to sign in before completing the booking.</p> : null}
              </section>

              <section className="lawyer-booking-card secondary">
                <h3>Quick booking facts</h3>
                <div className="lawyer-booking-facts">
                  <span><WalletCards size={15} /> Consultation fee: NGN {lawyer.consultationFee.toLocaleString()}</span>
                  <span><Calendar size={15} /> {slots.length} visible slot{slots.length === 1 ? "" : "s"} in the next 14 days</span>
                  <span><MessageCircle size={15} /> Chat opens after payment confirmation</span>
                </div>
              </section>
            </aside>
          </section>
        </>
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
      navigate(dashboardPathForRole(result.role));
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
    <>
      <header className="db-header">
        <div className="db-title-area">
          <h1>Account Settings</h1>
          <p>Manage your profile, security, and verification status.</p>
        </div>
      </header>
      
      <div className="db-content-grid">
        <section className="db-panel">
          <div className="db-panel-header">
            <h2>Personal Profile</h2>
          </div>
          <form className="db-form" onSubmit={handleSettings}>
            <div className="db-form-row">
              <label className="db-label">Full Name
                <input className="db-input" name="fullName" defaultValue={auth.fullName} required />
              </label>
              <label className="db-label">Phone
                <input className="db-input" name="phone" defaultValue={auth.phone ?? ""} />
              </label>
            </div>
            <label className="db-label">Email Address
              <input className="db-input" name="email" type="email" defaultValue={auth.email} required />
            </label>
            <button className="db-button db-button-primary" type="submit">Save Changes</button>
          </form>
          {!auth.emailVerified && (
            <div style={{marginTop: '1.5rem', padding: '1rem', background: '#fff9db', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
              <AlertCircle size={20} color="#f08c00" />
              <div style={{flex: 1}}>
                <strong style={{display: 'block', fontSize: '0.9rem'}}>Email not verified</strong>
                <span style={{fontSize: '0.85rem'}}>Please verify your email to ensure full account access.</span>
              </div>
              <button className="db-button db-button-outline" onClick={resendVerification} style={{padding: '0.5rem 1rem'}}>Resend Link</button>
            </div>
          )}
        </section>

        <section className="db-panel">
          <div className="db-panel-header">
            <h2>Security</h2>
          </div>
          <form className="db-form" onSubmit={handlePassword}>
            <label className="db-label">Current Password
              <input className="db-input" name="currentPassword" type="password" required />
            </label>
            <label className="db-label">New Password
              <input className="db-input" name="newPassword" type="password" minLength={8} required />
            </label>
            <button className="db-button db-button-primary" type="submit">Update Password</button>
          </form>
          {message && (
            <p style={{
              marginTop: '1rem', 
              padding: '0.75rem', 
              borderRadius: '8px', 
              fontSize: '0.85rem',
              backgroundColor: message.includes("success") || message.includes("updated") || message.includes("saved") ? "#d1fae5" : "#fee2e2",
              color: message.includes("success") || message.includes("updated") || message.includes("saved") ? "#065f46" : "#991b1b"
            }}>
              {message}
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function ClientDashboard({ auth }: { auth: AuthResponse }) {
  const [params] = useSearchParams();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [message, setMessage] = useState("");
  const [activeAppointmentId, setActiveAppointmentId] = useState<number | null>(null);
  const paymentReference = params.get("reference") ?? params.get("trxref");

  useEffect(() => {
    loadAppointments().catch(() => undefined);
    api.listLawyers().then(setLawyers).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!paymentReference) return;
    const returnedReference = paymentReference;
    let active = true;
    async function finalizeReturnedPayment() {
      try {
        await api.verifyPayment(returnedReference);
        if (!active) return;
        setMessage(`Payment verified successfully.`);
        await loadAppointments();
      } catch (error) {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : "Unable to verify payment");
      } finally {
        window.history.replaceState({}, "", dashboardPathForRole(auth.role));
      }
    }
    finalizeReturnedPayment().catch(() => undefined);
    return () => { active = false; };
  }, [paymentReference]);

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
      setMessage(`Appointment booked and marked paid.`);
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
    <>
      <header className="db-header">
        <div className="db-title-area">
          <h1>Welcome, {auth.fullName.split(' ')[0]}</h1>
          <p>Book new consultations and manage your active legal matters.</p>
        </div>
      </header>

      <div className="db-stats-grid">
        <div className="db-stat-card">
          <span className="db-stat-label">Consultations</span>
          <strong className="db-stat-value">{appointments.length}</strong>
          <span className="db-stat-desc">Total bookings</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Confirmed</span>
          <strong className="db-stat-value">{confirmed}</strong>
          <span className="db-stat-desc">Scheduled sessions</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Pending</span>
          <strong className="db-stat-value">{pending}</strong>
          <span className="db-stat-desc">Awaiting payment</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Completed</span>
          <strong className="db-stat-value">{paid}</strong>
          <span className="db-stat-desc">Payment settled</span>
        </div>
      </div>

      <div className="db-content-grid">
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <section className="db-panel">
            <div className="db-panel-header">
              <h2>Schedule Consultation</h2>
            </div>
            <form className="db-form" onSubmit={handleBook}>
              <div className="db-form-row">
                <label className="db-label">Select Lawyer
                  <select className="db-select" name="lawyerProfileId" required onChange={(e) => loadSlots(Number(e.target.value))}>
                    <option value="">Choose a professional</option>
                    {lawyers.map(l => (
                      <option key={l.id} value={l.id}>{l.user.fullName} - NGN {l.consultationFee.toLocaleString()}</option>
                    ))}
                  </select>
                </label>
                <label className="db-label">Available Time
                  <select className="db-select" name="scheduledAt" required disabled={!slots.length}>
                    <option value="">{slots.length ? "Choose a slot" : "Select a lawyer first"}</option>
                    {slots.map(s => <option key={s.startsAt} value={s.startsAt}>{formatDate(s.startsAt)}</option>)}
                  </select>
                </label>
              </div>
              <label className="db-label">Notes for the Lawyer
                <textarea className="db-textarea" name="notes" placeholder="Briefly describe your legal concern..." />
              </label>
              <button className="db-button db-button-primary" type="submit">
                <Calendar size={18} />
                Book and Pay
              </button>
            </form>
            {message && <p style={{marginTop: '1rem', color: message.includes('Unable') ? '#991b1b' : '#065f46'}}>{message}</p>}
          </section>

          <AppointmentListCard 
            appointments={appointments} 
            activeAppointmentId={activeAppointmentId} 
            onSelect={setActiveAppointmentId} 
            emptyText="You have no appointments yet." 
            viewer="client" 
            onCancel={cancelAppointment} 
          />
        </div>

        <AppointmentChatCard appointmentId={activeAppointmentId} currentUserId={auth.userId} authToken={auth.token} />
      </div>
    </>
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
    setMessage("Profile successfully updated.");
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

  async function toggleAvailability(availabilityId: number) {
    await api.toggleAvailability(availabilityId);
    setAvailability(await api.getAvailability());
  }

  async function deleteAvailability(availabilityId: number) {
    await api.deleteAvailability(availabilityId);
    setAvailability(await api.getAvailability());
  }

  async function completeAppointment(appointmentId: number) {
    await api.completeAppointment(appointmentId);
    setMessage("Consultation marked as completed.");
    await loadAppointments();
  }

  async function cancelAppointment(appointmentId: number) {
    await api.cancelAppointment(appointmentId);
    setMessage("Consultation cancelled.");
    await loadAppointments();
  }

  return (
    <>
      <header className="db-header">
        <div className="db-title-area">
          <h1>Professional Workspace</h1>
          <p>Manage your legal profile, schedule availability, and client consultations.</p>
        </div>
        <div className={`db-badge ${profile?.approvalStatus === 'APPROVED' ? 'db-badge-confirmed' : 'db-badge-pending'}`}>
          {profile?.approvalStatus ?? 'PENDING'}
        </div>
      </header>

      <div className="db-stats-grid">
        <div className="db-stat-card">
          <span className="db-stat-label">Clients</span>
          <strong className="db-stat-value">{appointments.length}</strong>
          <span className="db-stat-desc">Total bookings</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Experience</span>
          <strong className="db-stat-value">{profile?.yearsOfExperience ?? 0}</strong>
          <span className="db-stat-desc">Years in practice</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Daily Fee</span>
          <strong className="db-stat-value">{(profile?.consultationFee ?? 0).toLocaleString()}</strong>
          <span className="db-stat-desc">NGN per hour</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Schedules</span>
          <strong className="db-stat-value">{availability.length}</strong>
          <span className="db-stat-desc">Active time slots</span>
        </div>
      </div>

      <div className="db-content-grid">
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <section className="db-panel">
            <div className="db-panel-header">
              <h2>Public Profile</h2>
            </div>
            <form className="db-form" onSubmit={handleProfileSave}>
              <label className="db-label">Professional Summary
                <textarea className="db-textarea" name="bio" defaultValue={profile?.bio ?? ""} required />
              </label>
              <div className="db-form-row">
                <label className="db-label">City
                  <input className="db-input" name="city" defaultValue={profile?.city ?? ""} required />
                </label>
                <label className="db-label">State
                  <input className="db-input" name="state" defaultValue={profile?.state ?? ""} required />
                </label>
              </div>
              <div className="db-form-row">
                <label className="db-label">Years of Experience
                  <input className="db-input" type="number" name="yearsOfExperience" defaultValue={profile?.yearsOfExperience ?? 0} required />
                </label>
                <label className="db-label">Consultation Fee (NGN)
                  <input className="db-input" type="number" name="consultationFee" defaultValue={profile?.consultationFee ?? 0} required />
                </label>
              </div>
              <label className="db-label">Specialties
                <select className="db-select" name="specialtyIds" multiple defaultValue={profile?.specialties.map(s => String(s.id)) ?? []}>
                  {specialties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <button className="db-button db-button-primary" type="submit">Update Profile</button>
            </form>
          </section>

          <section className="db-panel">
            <div className="db-panel-header">
              <h2>Availability Rules</h2>
            </div>
            <form className="db-form" onSubmit={handleAvailability}>
              <div className="db-form-row">
                <label className="db-label">Day
                  <select className="db-select" name="dayOfWeek">
                    {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map(d => <option key={d}>{d}</option>)}
                  </select>
                </label>
                <label className="db-label">Slot (Mins)
                  <input className="db-input" type="number" name="slotDurationMinutes" defaultValue="60" />
                </label>
              </div>
              <div className="db-form-row">
                <label className="db-label">Start Time
                  <input className="db-input" type="time" name="startTime" required />
                </label>
                <label className="db-label">End Time
                  <input className="db-input" type="time" name="endTime" required />
                </label>
              </div>
              <button className="db-button db-button-outline" type="submit">
                <PlusCircle size={18} />
                Add Schedule Rule
              </button>
            </form>
            <div className="db-list" style={{marginTop: '1.5rem'}}>
              {availability.map(rule => (
                <div key={rule.id} className="db-list-item">
                  <div className="db-list-info">
                    <strong>{rule.dayOfWeek}</strong>
                    <span>{rule.startTime} - {rule.endTime} ({rule.slotDurationMinutes}m slots)</span>
                  </div>
                  <div className="db-list-actions">
                    <button className="db-button db-button-outline" style={{padding: '0.4rem'}} onClick={() => toggleAvailability(rule.id)}>
                      {rule.active ? <Pause size={16} /> : <Play size={16} />}
                    </button>
                    <button className="db-button db-button-outline" style={{padding: '0.4rem'}} onClick={() => deleteAvailability(rule.id)}>
                      <Trash2 size={16} color="#e03131" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <AppointmentListCard 
            appointments={appointments} 
            activeAppointmentId={activeAppointmentId} 
            onSelect={setActiveAppointmentId} 
            emptyText="No consultations booked yet." 
            viewer="lawyer" 
            onComplete={completeAppointment} 
            onCancel={cancelAppointment} 
          />
        </div>

        <AppointmentChatCard appointmentId={activeAppointmentId} currentUserId={auth.userId} authToken={auth.token} />
      </div>
    </>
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

  useEffect(() => { load().catch(() => undefined); }, []);

  async function approve(id: number) { await api.approveLawyer(id); load(); }
  async function reject(id: number) { await api.rejectLawyer(id); load(); }
  async function resolveInquiry(id: number) { await api.resolveInquiry(id); load(); }

  return (
    <>
      <header className="db-header">
        <div className="db-title-area">
          <h1>Platform Overview</h1>
          <p>Monitor system health, approve professionals, and handle support inquiries.</p>
        </div>
      </header>

      <div className="db-stats-grid">
        <div className="db-stat-card">
          <span className="db-stat-label">Pending Reviews</span>
          <strong className="db-stat-value">{summary.pendingLawyers}</strong>
          <span className="db-stat-desc">Lawyers awaiting approval</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Active Lawyers</span>
          <strong className="db-stat-value">{summary.approvedLawyers}</strong>
          <span className="db-stat-desc">Visible on marketplace</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Payments</span>
          <strong className="db-stat-value">{summary.paidPayments}</strong>
          <span className="db-stat-desc">Successfully processed</span>
        </div>
        <div className="db-stat-card">
          <span className="db-stat-label">Open Support</span>
          <strong className="db-stat-value">{summary.openInquiries}</strong>
          <span className="db-stat-desc">Unresolved inquiries</span>
        </div>
      </div>

      <div className="db-content-grid">
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <section className="db-panel">
            <div className="db-panel-header">
              <h2>Pending Approvals</h2>
            </div>
            <div className="db-list">
              {pendingLawyers.length === 0 ? <p>No applications to review.</p> : pendingLawyers.map(lawyer => (
                <div key={lawyer.id} className="db-list-item">
                  <div className="db-list-info">
                    <strong>{lawyer.user.fullName}</strong>
                    <span>{lawyer.user.email} &bull; {lawyer.city}, {lawyer.state}</span>
                  </div>
                  <div className="db-list-actions">
                    <button className="db-button db-button-primary" onClick={() => approve(lawyer.id)}>Approve</button>
                    <button className="db-button db-button-outline" onClick={() => reject(lawyer.id)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="db-panel">
            <div className="db-panel-header">
              <h2>System Activity</h2>
            </div>
            <div className="db-list">
              <div className="db-list-item">
                <div className="db-list-info"><strong>Bookings</strong><span>{summary.totalAppointments} total, {summary.confirmedAppointments} confirmed</span></div>
              </div>
              <div className="db-list-item">
                <div className="db-list-info"><strong>Clients</strong><span>{summary.totalClients} registered accounts</span></div>
              </div>
              <div className="db-list-item">
                <div className="db-list-info"><strong>Resolution</strong><span>{summary.completedAppointments} completed sessions</span></div>
              </div>
            </div>
          </section>
        </div>

        <section className="db-panel">
          <div className="db-panel-header">
            <h2>Support Inbox</h2>
          </div>
          <div className="db-list">
            {inquiries.slice(0, 10).map(i => (
              <div key={i.id} className="db-list-item" style={{flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem'}}>
                <div className="db-list-info" style={{width: '100%'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                    <strong>{i.subject}</strong>
                    {i.resolved ? <CheckCircle size={16} color="#00b894" /> : <Clock size={16} color="#d6a312" />}
                  </div>
                  <span style={{fontSize: '0.8rem'}}>{i.fullName} ({i.email})</span>
                  <p style={{fontSize: '0.85rem', marginTop: '0.5rem', color: '#2d3436'}}>{i.message}</p>
                </div>
                {!i.resolved && (
                  <button className="db-button db-button-outline" style={{width: '100%', marginTop: '0.5rem'}} onClick={() => resolveInquiry(i.id)}>
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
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
    <section className="db-panel">
      <div className="db-panel-header">
        <h2>{viewer === "client" ? "Consultations" : "Client Bookings"}</h2>
      </div>
      <div className="db-table-container">
        <table className="db-table">
          <tbody>
            {appointments.length === 0 ? <tr><td colSpan={3}>{emptyText}</td></tr> : appointments.map(app => (
              <tr key={app.id} className={activeAppointmentId === app.id ? 'active' : ''}>
                <td>
                  <button className="db-table-btn" onClick={() => onSelect(app.id)}>
                    <strong>{viewer === "client" ? app.lawyerProfile.user.fullName : `Client #${app.clientId}`}</strong>
                    <span>{formatDate(app.scheduledAt)}</span>
                  </button>
                </td>
                <td>
                  <span className={`db-badge db-badge-${app.status.toLowerCase()}`}>{app.status}</span>
                </td>
                <td style={{textAlign: 'right'}}>
                  <div className="db-list-actions">
                    {viewer === "lawyer" && app.status === "CONFIRMED" && onComplete && (
                      <button className="db-button db-button-primary" style={{padding: '0.4rem 0.8rem'}} onClick={() => onComplete(app.id)}>Complete</button>
                    )}
                    {app.status !== "COMPLETED" && app.status !== "CANCELLED" && onCancel && (
                      <button className="db-button db-button-outline" style={{padding: '0.4rem 0.8rem'}} onClick={() => onCancel(app.id)}>Cancel</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function AppointmentChatCard({
  appointmentId,
  currentUserId,
  authToken
}: {
  appointmentId: number | null;
  currentUserId: number;
  authToken: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const [connectionState, setConnectionState] = useState<ConnectionState>("offline");
  const liveConnectionRef = useRef<ReturnType<typeof createAppointmentChatConnection> | null>(null);

  function mergeMessage(nextMessage: ChatMessage) {
    setMessages((current) => {
      const existingIndex = current.findIndex((message) => message.id === nextMessage.id);
      if (existingIndex !== -1) {
        const updated = [...current];
        updated[existingIndex] = nextMessage;
        return updated;
      }
      return [...current, nextMessage].sort((left, right) =>
        new Date(left.sentAt).getTime() - new Date(right.sentAt).getTime()
      );
    });
  }

  useEffect(() => {
    if (!appointmentId) {
      setMessages([]);
      setConnectionState("offline");
      return;
    }
    setError("");
    api.getChatMessages(appointmentId)
      .then(setMessages)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Unable to load chat"));
  }, [appointmentId]);

  useEffect(() => {
    if (!appointmentId) return;
    const connection = createAppointmentChatConnection({
      appointmentId,
      token: authToken,
      onMessage: mergeMessage,
      onStateChange: setConnectionState
    });
    liveConnectionRef.current = connection;
    return () => {
      liveConnectionRef.current = null;
      connection.disconnect();
    };
  }, [appointmentId, authToken]);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!appointmentId) return;
    const formData = new FormData(event.currentTarget);
    const body = String(formData.get("body") ?? "").trim();
    if (!body) return;
    setError("");
    try {
      if (!liveConnectionRef.current) {
        throw new Error("Live chat is still connecting. Please wait a moment and send again.");
      }
      liveConnectionRef.current.send(body);
      event.currentTarget.reset();
    } catch (sendError) {
      try {
        const message = await api.sendChatMessage({ appointmentId, body });
        mergeMessage(message);
        event.currentTarget.reset();
      } catch (fallbackError) {
        setError(fallbackError instanceof Error ? fallbackError.message : "Unable to send chat message");
        return;
      }
      setError("Live connection is reconnecting. Message was sent through backup delivery.");
    }
  }

  return (
    <section className="db-panel db-chat-panel">
      <div className="db-panel-header">
        <h2>Live Discussion</h2>
        {appointmentId ? (
          <span className={`db-badge ${
            connectionState === "live" ? "db-badge-confirmed" : "db-badge-pending"
          }`}>
            {connectionState === "live" ? "LIVE" : connectionState.toUpperCase()}
          </span>
        ) : null}
      </div>
      {!appointmentId ? (
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.5}}>
          <MessageCircle size={48} />
          <p style={{marginTop: '1rem'}}>Select a consultation to start chatting</p>
        </div>
      ) : (
        <>
          <div className="db-chat-messages">
            {messages.length === 0 ? <p style={{textAlign: 'center', opacity: 0.5}}>No messages yet. Start the conversation.</p> : messages.map((m) => {
               const isSentByCurrentUser = m.sender.id === currentUserId;
               return (
                <div key={m.id} className={`db-chat-bubble ${isSentByCurrentUser ? 'db-chat-bubble-sent' : 'db-chat-bubble-received'}`}>
                  <strong>{m.sender.fullName}</strong>
                  <p>{m.body}</p>
                  <small>{formatDate(m.sentAt)}</small>
                </div>
              );
            })}
          </div>
          <form className="db-form" style={{flexDirection: 'row'}} onSubmit={handleSend}>
            <input className="db-input" name="body" placeholder="Type your message..." style={{flex: 1}} required autoComplete="off" />
            <button className="db-button db-button-primary" type="submit">
              <ArrowRight size={18} />
            </button>
          </form>
          {error ? <p style={{marginTop: '0.75rem', color: '#991b1b'}}>{error}</p> : null}
        </>
      )}
    </section>
  );
}

function formatCurrency(value: number) {
  return Number(value || 0).toLocaleString();
}

function formatDate(value: string) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default App;
