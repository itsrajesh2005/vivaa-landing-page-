import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  UserRound,
  Phone,
  Mail,
  LockKeyhole,
  Menu,
  X,
  Expand,
  Pause,
  Play,
  Camera,
  ExternalLink,
  Video,
  BriefcaseBusiness,
} from "lucide-react";
import { project, views } from "./config/project";
import { scrollToEnquiry, submitLead, track } from "./leads";
import {
  Reveal,
  FramedEntrance,
  Architecture,
  Lifestyle,
  Statistics,
  FAQ,
} from "./experience";
import "./style.css";

const salesPhone = /^\+91[6-9]\d{9}$/.test(project.salesContactNumber)
  ? project.salesContactNumber
  : "";
const formattedPhone = salesPhone.replace(/^(\+91)(\d{5})(\d{5})$/, "$1 $2 $3");
const nav = [
  ["Overview", "overview"],
  ["Architecture", "architecture"],
  ["Gallery", "gallery"],
  ["About StepsStone", "developer"],
];
function Logo() {
  return (
    <img className="logo" src="/images/stepsstone-logo.png" alt="StepsStone" />
  );
}
function Action({
  children,
  intent = "register_interest",
  type = "solid",
}: {
  children: React.ReactNode;
  intent?: string;
  type?: string;
}) {
  return (
    <button
      className={"action " + type}
      onClick={() => scrollToEnquiry(intent)}
    >
      {children}
      <ArrowRight size={16} />
    </button>
  );
}
function Brochure() {
  return (
    <button
      className="brochure"
      onClick={() => scrollToEnquiry("brochure_request")}
    >
      <BookOpen size={17} />
      Request Brochure
    </button>
  );
}
function Header() {
  const [open, set] = useState(false);
  const [active, setActive] = useState("");
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const sections = nav.map(([, id]) => document.getElementById(id));
    let frame = 0;
    const update = () => {
      const section = sections.find(
        (el) =>
          el &&
          el.getBoundingClientRect().top <= 130 &&
          el.getBoundingClientRect().bottom > 130,
      );
      setActive(section?.id || "");
      setCompact(scrollY > 60);
      frame = 0;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <header className={compact ? "compact" : ""}>
      <div className="header-inner">
        <div className="header-logos">
          <a className="brand" href="#home" aria-label="VIVAA home" onClick={() => set(false)}>
            <picture>
              <source srcSet="/images/vivaa-logo.webp" type="image/webp" />
              <img src="/images/vivaa-logo-transparent.png" width="858" height="708" alt="VIVAA Luxury Condominium" />
            </picture>
          </a>
          <span className="brandline" aria-hidden="true" />
          <a href={project.website} aria-label="StepsStone website">
            <Logo />
          </a>
        </div>
        <nav className={open ? "opened" : ""} id="site-nav">
          {nav.map(([label, id]) => (
            <a
              key={id}
              aria-current={active === id ? "location" : undefined}
              href={"#" + id}
              onClick={() => set(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <Call placement="header" />
        <button
          className="nav-cta"
          onClick={() => {
            set(false);
            scrollToEnquiry("enquire_now");
          }}
        >
          Enquire Now <ArrowUpRight size={15} />
        </button>
        <button
          className="menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Enquiry() {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const pending = useRef(false);
  return (
    <form
      id="enquiry-form"
      className="enquiry"
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending.current) return;
        const form = e.currentTarget;
        pending.current = true;
        setBusy(true);
        setMessage("");
        try {
          await submitLead(form);
          setMessage(
            form.dataset.intent === "brochure_request"
              ? "Thank you. Our team will share the brochure when available."
              : "Thank you. Our team will contact you with project information.",
          );
          form.reset();
          delete form.dataset.intent;
        } catch {
          setMessage(
            `We could not register your enquiry. Please try again${salesPhone ? " or call " + formattedPhone : ""}.`,
          );
        } finally {
          pending.current = false;
          setBusy(false);
        }
      }}
    >
      <div className="eyebrow">
        <i /> PROJECT ENQUIRY
      </div>
      <h2>Register Your Interest</h2>
      <div className="fields">
        {[
          {
            name: "name",
            label: "Full Name",
            placeholder: "Enter your full name",
            icon: UserRound,
            autocomplete: "name",
            type: "text",
          },
          {
            name: "mobile",
            label: "Mobile Number",
            placeholder: "Enter your mobile number",
            icon: Phone,
            autocomplete: "tel-national",
            type: "tel",
          },
          {
            name: "email",
            label: "Email Address",
            placeholder: "Enter your email address",
            icon: Mail,
            autocomplete: "email",
            type: "email",
          },
        ].map((f) => (
          <label key={f.name}>
            {f.label}
            <span className="input-wrap">
              <f.icon size={15} />
              <input
                name={f.name}
                required
                autoComplete={f.autocomplete}
                type={f.type}
                pattern={
                  f.name === "mobile"
                    ? "(\\+91[ ]?)?[6-9][0-9]{9}"
                    : f.name === "name"
                      ? ".*\\S.*"
                      : undefined
                }
                title={
                  f.name === "mobile"
                    ? "Enter a 10-digit Indian mobile number, optionally prefixed with +91"
                    : undefined
                }
                maxLength={
                  f.name === "name" ? 100 : f.name === "email" ? 254 : 14
                }
                placeholder={f.placeholder}
              />
            </span>
          </label>
        ))}
      </div>
      <input name="website" hidden tabIndex={-1} autoComplete="off" />
      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>
          I agree to be contacted by StepsStone and accept the{" "}
          <a href={project.privacy} target="_blank" rel="noreferrer">
            Privacy Policy
          </a>
          .
        </span>
      </label>
      <button className="submit" disabled={busy}>
        {busy ? "Registering…" : "Register Your Interest"}{" "}
        <ArrowRight size={16} />
      </button>
      <p className="note">
        <LockKeyhole size={12} />
        Our team will contact you with verified project information.
      </p>
      <div role="status" className="status">
        {message}
      </div>
    </form>
  );
}
function Hero() {
  const [index, set] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  useEffect(() => {
    const change = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);
  const playing = !paused && !reduce && visible && tabVisible;
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => set((i) => (i + 1) % views.length), 7000);
    return () => clearTimeout(timer);
  }, [index, playing]);
  function selectSlide(step: number) {
    setPaused(true);
    set((i) => (i + step + views.length) % views.length);
  }
  return (
    <section className="hero" id="home" ref={ref}>
      <div className="hero-image" role="img" aria-label={views[index].alt}>
        {views.map((v, i) => (
          <div
            key={v.src}
            className={"hero-slide" + (index === i ? " current" : "")}
          >
            <img
              src={v.src}
              alt=""
              style={{ animationPlayState: playing ? "running" : "paused" }}
            />
          </div>
        ))}
      </div>
      <div className="hero-grid wrap">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div className="eyebrow light">
            <i />
            STEPSSTONE PRESENTS
          </div>
          <h1 aria-label="VIVAA">
            {"VIVAA".split("").map((c, i) => (
              <span
                key={i}
                aria-hidden="true"
                style={{ animationDelay: i * 65 + "ms" }}
              >
                {c}
              </span>
            ))}
          </h1>
          <p className="tagline">
            <span>An Elegant Expression of</span>
            <em>Contemporary Living.</em>
          </p>
          <p className="byline">By StepsStone Promoters Pvt. Ltd.</p>
          <div className="actions">
            <Action>Register Your Interest</Action>
            <Brochure />
          </div>
        </motion.div>
        <div className="form-reveal">
          <Enquiry />
        </div>
      </div>
      <div className="hero-progress" aria-hidden="true">
        <i
          key={index + "-" + playing}
          style={{ animationPlayState: playing ? "running" : "paused" }}
        />
      </div>
      <div className="hero-foot wrap">
        <div className="slide-controls">
          <button
            aria-label="Previous architectural view"
            onClick={() => selectSlide(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Next architectural view"
            onClick={() => selectSlide(1)}
          >
            <ChevronRight />
          </button>
          <span>
            0{index + 1} <b>/ 03</b>
          </span>
          {!reduce && (
            <button
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          )}
          <span className="view-name">{views[index].title}</span>
        </div>
        <a href="#overview">
          SCROLL TO EXPLORE <ArrowDown size={14} />
        </a>
      </div>
    </section>
  );
}
function ProjectDetails() {
  return Object.entries(project.details).map(([title, description]) => {
    const image = project.planImages[title];
    if (!description && !image) return null;
    return (
      <section key={title} className="wrap section published-detail">
        <Reveal>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
          {image && (
            <img
              src={image}
              alt={`VIVAA ${title.toLowerCase()}`}
              loading="lazy"
            />
          )}
          {title === "Pricing" && (
            <Action intent="price_details">Get Price Details</Action>
          )}
        </Reveal>
      </section>
    );
  });
}
function Gallery() {
  const [index, set] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null),
    start = useRef(0);
  const step = (n: number) => set((v) => (v + n + 3) % 3);
  const preview = (full: boolean) => (
    <div
      className="preview"
      tabIndex={full ? undefined : 0}
      aria-label="Architectural image preview"
      onKeyDown={(e) => {
        if (!full && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const diff = e.changedTouches[0].clientX - start.current;
        if (Math.abs(diff) > 45) step(diff < 0 ? 1 : -1);
      }}
    >
      <img
        key={index}
        src={views[index].src}
        loading="lazy"
        alt={views[index].alt}
      />
      <button
        className="previous"
        aria-label="Previous gallery image"
        onClick={() => step(-1)}
      >
        <ChevronLeft />
      </button>
      <button
        className="next"
        aria-label="Next gallery image"
        onClick={() => step(1)}
      >
        <ChevronRight />
      </button>
      <button
        className="expand"
        aria-label={full ? "Close full screen" : "View full screen"}
        onClick={() =>
          full ? dialog.current?.close() : dialog.current?.showModal()
        }
      >
        {full ? <X /> : <Expand />}
      </button>
    </div>
  );
  return (
    <section id="gallery" className="wrap section">
      <div className="eyebrow">
        <i />
        PROJECT GALLERY
      </div>
      <h2>VIVAA in View</h2>
      {preview(false)}
      <div className="gallery-bottom">
        <p>
          {views[index].title}
          <small>{views[index].alt} · Architectural illustration</small>
        </p>
        <div className="thumbs">
          {views.map((v, i) => (
            <button
              key={v.src}
              aria-label={"Show " + v.title}
              aria-pressed={index === i}
              onClick={() => set(i)}
            >
              <img src={v.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      <dialog
        aria-label="Full-screen project gallery"
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {preview(true)}
      </dialog>
    </section>
  );
}
function App() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("line-revealed");
          observer.unobserve(entry.target);
        }
      });
    });
    document
      .querySelectorAll(".eyebrow i")
      .forEach((line) => observer.observe(line));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    function recordCall(event: MouseEvent) {
      if (
        event.target instanceof Element &&
        event.target.closest('a[href^="tel:"]')
      ) {
        track("call_click");
      }
    }
    document.addEventListener("click", recordCall, { passive: true });
    return () => document.removeEventListener("click", recordCall);
  }, []);
  useEffect(() => {
    const id = import.meta.env.VITE_GTM_ID;
    if (/^GTM-[A-Z0-9]+$/.test(id)) {
      (window.dataLayer ||= []).push({
        "gtm.start": Date.now(),
        event: "gtm.js",
      });
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtm.js?id=" + id;
      document.head.append(script);
    }
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <main>
        <Hero />
        <section className="wrap section split" id="overview">
          <Reveal>
            <div className="eyebrow">
              <i />
              PROJECT OVERVIEW
            </div>
            <h2>
              Timeless Architecture.
              <br />
              <em>Contemporary Living.</em>
            </h2>
            <p>
              VIVAA by StepsStone introduces a residential concept inspired by
              classical architecture and contemporary lifestyles. Its
              distinctive ivory façades, graceful architectural details and
              landscaped courtyard concept create an elegant visual identity.
            </p>
            <Action intent="know_more" type="text-link">
              Know More
            </Action>
          </Reveal>
          <FramedEntrance />
        </section>
        <Architecture />
        <Lifestyle />
        <ProjectDetails />
        <Gallery />
        <section className="brochure-band">
          <div className="wrap">
            <div>
              <BookOpen size={24} />
              <h2>Discover More About VIVAA</h2>
              <p>
                Register your interest to receive the official VIVAA brochure
                and project updates when available.
              </p>
            </div>
            {project.brochureUrl ? (
              <a href={project.brochureUrl}>View Official Brochure</a>
            ) : (
              <Action intent="brochure_request" type="dark">
                Request Brochure
              </Action>
            )}
          </div>
        </section>
        <section className="wrap section developer" id="developer">
          <Logo />
          <div>
            <div className="eyebrow">
              <i />
              THE DEVELOPER
            </div>
            <h2>About StepsStone</h2>
            <p>
              Based in Chennai, StepsStone Promoters has spent more than two
              decades developing residential apartments, plots and senior living
              communities.
            </p>
            <Statistics />
            <a className="text-link" href={project.website}>
              Visit StepsStone <ArrowUpRight size={16} />
            </a>
          </div>
        </section>
        <FAQ />
        <section className="final-cta">
          <h2>Your Next Chapter Begins at VIVAA</h2>
          <div className="actions">
            <Action>Register Your Interest</Action>
            <Action intent="callback_request" type="outline">
              Request a Callback
            </Action>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <Logo />
              <p>
                {project.developer}
                <br />
                <a href={project.website}>stepsstone.in</a>
              </p>
            </div>
            <div>
              <strong>Corporate office</strong>
              <p>{project.address}</p>
            </div>
            <div>
              <strong>Contact</strong>
              <p>
                <Call />
                <br />
                <a href={"mailto:" + project.email}>{project.email}</a>
              </p>
            </div>
            <div>
              <strong>Connect</strong>
              <p>
                {Object.entries(project.social).map(([s, url]) => (
                  <a className="social" key={s} href={url}>
                    {s === "Instagram" ? (
                      <Camera size={14} />
                    ) : s === "YouTube" ? (
                      <Video size={14} />
                    ) : s === "LinkedIn" ? (
                      <BriefcaseBusiness size={14} />
                    ) : (
                      <ExternalLink size={14} />
                    )}{" "}
                    {s}
                  </a>
                ))}
              </p>
            </div>
          </div>
          <p className="illustration-note">
            The VIVAA images are architectural illustrations. Please contact
            StepsStone for confirmed project specifications.
          </p>
          {project.approvedDisclaimer && (
            <p className="legal-disclaimer">{project.approvedDisclaimer}</p>
          )}
          {project.details["RERA registration"] && (
            <div className="registration">
              {project.reraQrImage && (
                <img
                  src={project.reraQrImage}
                  alt="VIVAA RERA registration QR code"
                  loading="lazy"
                />
              )}
              <strong>
                RERA Registration: {project.details["RERA registration"]}
              </strong>
            </div>
          )}
          <div className="copyright">
            <div>
              <span>
                &copy; 2026 StepsStone Promoters Pvt. Ltd. All Rights Reserved.
              </span>
              <a href={project.privacy}>Privacy Policy &amp; Disclaimer</a>
            </div>
            {project.marketingPartnerName && (
              <span>Marketing partner: {project.marketingPartnerName}</span>
            )}
          </div>
        </div>
      </footer>
      <div className="mobile-bar">
        <Call placement="mobile-bar" />
        <button
          className="mobile-brochure"
          onClick={() => scrollToEnquiry("brochure_request")}
        >
          <BookOpen size={15} />
          Request Brochure
        </button>
        <button onClick={() => scrollToEnquiry("enquire_now")}>
          Enquire Now <ArrowUpRight size={15} />
        </button>
      </div>
    </MotionConfig>
  );
}
function Call({
  placement = "footer",
}: {
  placement?: "header" | "footer" | "mobile-bar";
}) {
  if (!salesPhone) return null;
  return (
    <a
      className={placement === "header" ? "header-call" : undefined}
      aria-label={`Call StepsStone sales at ${formattedPhone}`}
      href={`tel:${salesPhone}`}
      target="_top"
    >
      {placement !== "footer" && <Phone size={16} aria-hidden="true" />}
      <span>{placement === "mobile-bar" ? "Call Now" : formattedPhone}</span>
    </a>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
