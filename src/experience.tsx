import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  useInView,
  animate,
} from "framer-motion";
import {
  Landmark,
  Trees,
  DoorOpen,
  Columns3,
  Plus,
  ArrowRight,
} from "lucide-react";
import { views, project, statistics } from "./config/project";
import { scrollToEnquiry } from "./leads";

export function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay }}
    >
      {children}
    </motion.div>
  );
}

export function FramedEntrance() {
  const frame = useRef<HTMLDivElement>(null),
    reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: frame,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);
  return (
    <figure className="entrance-frame">
      <motion.div
        ref={frame}
        initial={reduce ? false : { clipPath: "inset(0 0 14% 0)" }}
        whileInView={{ clipPath: "inset(0 0 0% 0)" }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <motion.img
          style={reduce ? undefined : { y, scale: 1.08 }}
          src={views[2].src}
          loading="lazy"
          alt={views[2].alt}
        />
      </motion.div>
      <figcaption>
        Grand entrance <span>Architectural illustration</span>
      </figcaption>
    </figure>
  );
}

const details = [
  {
    name: "Classical façade",
    image: 2,
    x: 56,
    y: 29,
    description:
      "Tall pilasters divide the ivory façade into bays, giving each bank of windows a clear frame.",
  },
  {
    name: "Grand entrance",
    image: 2,
    x: 50,
    y: 66,
    description:
      "A broad lintel and paired columns draw the eye to the central gate.",
  },
  {
    name: "Architectural detailing",
    image: 1,
    x: 77,
    y: 36,
    description:
      "Dark balcony rails and projecting cornices cast fine shadows against the pale walls.",
  },
  {
    name: "Courtyard concept",
    image: 1,
    x: 44,
    y: 72,
    description:
      "Planting beds and a patterned path thread through the space between the residential wings.",
  },
];
export function Architecture() {
  const [selected, setSelected] = useState(3);
  const detail = details[selected],
    view = views[detail.image];
  return (
    <section id="architecture" className="architecture">
      <div className="wrap section split">
        <figure>
          <div className="hotspot-image">
            <img src={view.src} loading="lazy" alt={view.alt} />
            {details.map(
              (d, i) =>
                d.image === detail.image && (
                  <button
                    key={d.name}
                    className="hotspot"
                    aria-label={d.name}
                    aria-pressed={selected === i}
                    style={{ left: d.x + "%", top: d.y + "%" }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setSelected(i);
                    }}
                    onFocus={() => setSelected(i)}
                    onClick={() => setSelected(i)}
                  >
                    <Plus size={15} />
                  </button>
                ),
            )}
          </div>
          <figcaption>
            {view.title}
            <span>Architectural illustration</span>
          </figcaption>
        </figure>
        <Reveal>
          <div className="eyebrow light">
            <i />
            ARCHITECTURE
          </div>
          <h2>
            Designed to Inspire.
            <br />
            <em>Crafted to Impress.</em>
          </h2>
          <div className="detail-options">
            {details.map((d, i) => (
              <button
                key={d.name}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                {d.name}
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
          <p className="detail-caption" aria-live="polite">
            {detail.description}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
const highlights = [
  {
    title: "Timeless Architecture",
    copy: "A series of cornices traces the roofline against the evening sky.",
    icon: Landmark,
  },
  {
    title: "Landscaped Spaces",
    copy: "Flowering borders bring pockets of colour into the courtyard illustration.",
    icon: Trees,
  },
  {
    title: "A Grand Arrival",
    copy: "A framed gateway sets the approach apart from the street.",
    icon: DoorOpen,
  },
  {
    title: "Refined Living",
    copy: "Recessed balconies add depth and a sense of shelter to the elevations.",
    icon: Columns3,
  },
];
export function Lifestyle() {
  return (
    <section className="lifestyle">
      <div className="wrap section">
        <Reveal>
          <div className="eyebrow">
            <i />
            LIFESTYLE
          </div>
          <h2>The VIVAA Experience</h2>
        </Reveal>
        <div className="life-layout">
          <img src={views[0].src} alt={views[0].alt} loading="lazy" />
          <div className="highlights">
            {highlights.map(({ title, copy, icon: Icon }, i) => (
              <Reveal key={title} delay={i * 0.04}>
                <Icon size={22} />
                <h3>{title}</h3>
                <p>{copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
function Count({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLElement>(null),
    visible = useInView(ref, { once: true }),
    reduce = useReducedMotion();
  useEffect(() => {
    if (!visible || reduce) return;
    const counter = animate(0, value, {
      duration: 1,
      onUpdate: (n) => {
        if (ref.current)
          ref.current.textContent = Math.round(n).toLocaleString("en-IN") + "+";
      },
    });
    return () => counter.stop();
  }, [visible, reduce, value]);
  return (
    <div>
      <strong ref={ref} aria-hidden="true">
        {value.toLocaleString("en-IN")}+
      </strong>
      <span className="sr-only">{value}+ </span>
      {label}
    </div>
  );
}
export function Statistics() {
  return (
    <div className="stats">
      {statistics.map(
        (s) =>
          s.value != null && (
            <Count key={s.label} value={s.value} label={s.label} />
          ),
      )}
    </div>
  );
}

const faq = [
  [
    "What is VIVAA?",
    "VIVAA is a residential apartment project by StepsStone. The architectural illustrations show classical façades and a landscaped courtyard concept.",
  ],
  [
    "Who is the developer of VIVAA?",
    "The developer is StepsStone Promoters Pvt. Ltd., a Chennai-based real estate company.",
  ],
  [
    "How can I receive the project brochure?",
    "Register your interest and the team will share the official brochure when it becomes available.",
    "Request Brochure",
    "brochure_request",
  ],
  [
    "How can I get pricing and apartment configuration details?",
    "Ask the team for verified pricing and apartment configurations through the enquiry form.",
    "Enquire Now",
    "price_details",
  ],
  [
    "How can I speak with the StepsStone sales team?",
    "Call the sales team directly or leave your details for a callback.",
    "Request Callback",
    "callback_request",
  ],
  [
    "How can I request a site visit?",
    "Ask the sales team about a visit through the enquiry form. They can confirm availability and any arrangements.",
    "Contact the team",
    "enquire_now",
  ],
];
export function FAQ() {
  const [open, setOpen] = useState(-1);
  return (
    <section className="faq wrap section">
      <Reveal>
        <div className="eyebrow">
          <i />
          ENQUIRIES
        </div>
        <h2>Frequently Asked Questions</h2>
      </Reveal>
      <div>
        {faq.map(([q, a, label, intent], i) => (
          <article key={q}>
            <h3>
              <button
                id={"faq-question-" + i}
                aria-expanded={open === i}
                aria-controls={"faq-answer-" + i}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                {q}
                <Plus size={18} />
              </button>
            </h3>
            <div
              className="faq-answer"
              id={"faq-answer-" + i}
              inert={open !== i}
              aria-hidden={open !== i}
            >
              <div>
                <p>{a}</p>
                {i === 4 && (
                  <a
                    href={"tel:" + project.salesContactNumber}
                    className="text-link"
                  >
                    Call sales
                  </a>
                )}
                {label && (
                  <button
                    className="text-link"
                    onClick={() => scrollToEnquiry(intent)}
                  >
                    {label}
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
