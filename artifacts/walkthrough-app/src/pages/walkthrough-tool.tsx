import { Link } from "wouter";
import { Plus, ClipboardList, BookOpen, Eye, Sparkles, Users, Printer, Upload } from "lucide-react";

// ─── Brand ────────────────────────────────────────────────────────────────────
const BLUE_NAV    = "#1a3869";
const BLUE_HERO   = "#1d5296";
const BORDER      = "#e2e8f0";
const TEXT_DARK   = "#1e293b";
const TEXT_MID    = "#475569";
const TEXT_LIGHT  = "#94a3b8";
const GREEN       = "#2e7d32";
const GREEN_BG    = "#f0f7f0";
const GREEN_BORDER = "#a5d6a7";
const PURPLE      = "#5c35a0";
const PURPLE_BG   = "#f5f1fc";
const AMBER       = "#b45309";
const AMBER_BG    = "#fffbeb";

// ─── Domain overview list ─────────────────────────────────────────────────────
const DOMAINS = [
  { n: 1, label: "Classroom Culture and Belonging" },
  { n: 2, label: "Rigorous and Responsive Instruction" },
  { n: 3, label: "Student Cognitive Ownership and Voice" },
  { n: 4, label: "Differentiation, Access, and Responsive Supports" },
  { n: 5, label: "Equity-Explicit Look-Fors" },
];

const SECONDARY_PATHS = [
  {
    title: "Start a Walkthrough",
    description:
      "Begin a classroom, team, MTSS, schoolwide, or artifact-based walkthrough using the Instructional Framework and an optional district priority lens.",
    href: "/walkthrough-tool/new",
    cta: "Start New Walkthrough",
    icon: Plus,
    accent: BLUE_HERO,
    bg: "#eef2ff",
    disabled: false,
  },
  {
    title: "My Walkthroughs",
    description:
      "Review saved walkthroughs, open details in a dedicated page, generate observer reflections, and prepare coaching conversations.",
    href: "/walkthrough-reflections",
    cta: "View My Walkthroughs",
    icon: ClipboardList,
    accent: PURPLE,
    bg: PURPLE_BG,
    disabled: false,
  },
  {
    title: "Group Walkthrough Sessions",
    description:
      "Create a shared learning walk, invite multiple observers to collect aligned evidence, and review patterns across submitted walkthroughs.",
    href: "/walkthrough-sessions",
    cta: "View Sessions",
    icon: Users,
    accent: "#00695c",
    bg: "#e0f2f1",
    disabled: false,
  },
  {
    title: "Walkthrough Evidence Guides",
    description:
      "Preview the non-evaluative look-fors, evidence examples, and inquiry flags connected to each walkthrough domain and observation setting.",
    href: "/walkthrough-evidence-guides",
    cta: "Open Evidence Guides",
    icon: BookOpen,
    accent: GREEN,
    bg: GREEN_BG,
    disabled: false,
  },
  {
    title: "Walkthrough Developmental Rubrics",
    description:
      "Use non-evaluative developmental rubrics to understand the adult practices and learning conditions connected to each access and opportunity focus domain.",
    href: "/walkthrough-rubrics",
    cta: "View Rubrics",
    icon: BookOpen,
    accent: PURPLE,
    bg: PURPLE_BG,
    disabled: false,
  },
  {
    title: "Upload Paper Packet",
    description:
      "Upload a completed paper walkthrough packet or paste transcribed notes. AI will organize the packet into reviewable sections before you copy anything into a walkthrough record.",
    href: "/walkthrough-packet-upload",
    cta: "Upload Packet",
    icon: Upload,
    accent: BLUE_HERO,
    bg: "#eef2ff",
    disabled: false,
  },
  {
    title: "Printable Walkthrough Packets",
    description:
      "Preview the paper packet format here, or open a saved walkthrough and select Print Packet to generate a packet from that record.",
    href: "/walkthrough-print-packet-preview",
    cta: "Preview Packet Format",
    icon: Printer,
    accent: TEXT_LIGHT,
    bg: "#f1f5f9",
    disabled: false,
  },
];

const STEPS = [
  {
    title: "Set the focus",
    text: "Choose the walkthrough mode, visit length, school context, framework area, and optional district priority lens to anchor your observation.",
  },
  {
    title: "Capture evidence",
    text: "Mark indicators as affirmed or watch-for, add brief evidence notes, and name patterns connected to adult-designed learning conditions.",
  },
  {
    title: "Reflect and prepare",
    text: "Submit the walkthrough when ready, then generate an observer reflection or coaching guide grounded in the evidence you captured.",
  },
];

function SecondaryCard({
  path,
}: {
  path: {
    title: string;
    description: string;
    href: string;
    cta: string;
    icon: typeof Plus;
    accent: string;
    bg: string;
    disabled: boolean;
  };
}) {
  const Icon = path.icon;

  return (
    <div
      style={{
        backgroundColor: path.disabled ? "#fafbfc" : "#fff",
        border: `1px solid ${BORDER}`,
        borderTop: `4px solid ${path.accent}`,
        borderRadius: "12px",
        padding: "24px 26px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        minHeight: "240px",
        opacity: path.disabled ? 0.75 : 1,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
        <div
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "10px",
            backgroundColor: path.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={19} style={{ color: path.accent }} />
        </div>
        <div>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: path.disabled ? TEXT_MID : BLUE_NAV, margin: "0 0 7px", lineHeight: 1.35 }}>
            {path.title}
          </h2>
          <p style={{ fontSize: "0.84rem", color: TEXT_MID, margin: 0, lineHeight: 1.65 }}>
            {path.description}
          </p>
        </div>
      </div>

      <div style={{ marginTop: "auto", paddingLeft: "54px" }}>
        {path.disabled ? (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#f1f5f9",
              color: TEXT_LIGHT,
              fontWeight: 700,
              fontSize: "0.86rem",
              padding: "10px 18px",
              borderRadius: "7px",
              border: `2px solid ${BORDER}`,
              letterSpacing: "0.01em",
              cursor: "not-allowed",
            }}
          >
            {path.cta}
          </span>
        ) : (
          <Link
            href={path.href}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#fff",
              color: path.accent,
              fontWeight: 700,
              fontSize: "0.86rem",
              padding: "10px 18px",
              borderRadius: "7px",
              textDecoration: "none",
              border: `2px solid ${path.accent}`,
              letterSpacing: "0.01em",
            }}
          >
            {path.cta}
          </Link>
        )}
      </div>
    </div>
  );
}

export default function WalkthroughTool() {
  return (
    <div
      style={{
        background: "#f5f7fa",
        minHeight: "100%",
        fontFamily: "'Open Sans', Arial, sans-serif",
        overflowX: "hidden",
      }}
    >
      {/* ── Page header ───────────────────────────────────────────────────── */}
      <div
        style={{
          backgroundColor: "#fff",
          borderBottom: `3px solid ${BLUE_HERO}`,
          padding: "24px clamp(16px, 5vw, 48px)",
        }}
      >
        <div style={{ maxWidth: "980px", margin: "0 auto" }}>
          <p style={{ fontSize: "0.78rem", color: "#6b7c99", fontWeight: 600, marginBottom: "6px" }}>
            Instructional Framework Walkthroughs
          </p>
          <h1
            style={{
              fontFamily: "'DM Serif Display', serif",
              color: BLUE_NAV,
              fontSize: "clamp(1.45rem, 3vw, 2rem)",
              fontWeight: 400,
              margin: 0,
              lineHeight: 1.2,
            }}
          >
            Instructional Framework Walkthroughs
          </h1>
          <p style={{ color: "#5a6e8c", fontSize: "0.9rem", marginTop: "8px", marginBottom: 0, lineHeight: 1.7, maxWidth: "720px" }}>
            Gather evidence and reflect on student experience within the Instructional Framework, with access and opportunity at the center, and identify next moves aligned to district priorities.
          </p>
        </div>
      </div>

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <div
        style={{
          maxWidth: "980px",
          margin: "0 auto",
          padding: "32px clamp(16px, 5vw, 48px)",
          boxSizing: "border-box",
        }}
      >
        {/* Non-evaluative framing */}
        <div
          style={{
            backgroundColor: GREEN_BG,
            border: `1px solid ${GREEN_BORDER}`,
            borderLeft: `4px solid ${GREEN}`,
            borderRadius: "10px",
            padding: "15px 18px",
            marginBottom: "24px",
            fontSize: "0.84rem",
            color: GREEN,
            lineHeight: 1.7,
          }}
        >
          <strong>This is a learning and coaching tool, not an evaluation tool.</strong>{" "}
          Use it to notice patterns in task design, student talk, participation, belonging, access, and rigor. Evidence should be grounded in what you directly observed or heard, and framed around adult-designed learning conditions.
        </div>

        {/* ── Primary action: Quick Walkthrough Analysis ──────────────────── */}
        <div
          style={{
            backgroundColor: "#fff",
            border: `1px solid #c7d7f5`,
            borderLeft: `6px solid ${BLUE_HERO}`,
            borderRadius: "14px",
            padding: "28px 32px",
            marginBottom: "36px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "18px", flexWrap: "wrap" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "12px",
                backgroundColor: "#eef2ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Sparkles size={24} style={{ color: BLUE_HERO }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: "0 0 3px", color: BLUE_HERO, fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.09em", textTransform: "uppercase" }}>
                Quick action
              </p>
              <h2 style={{ margin: "0 0 10px", color: BLUE_NAV, fontSize: "1.2rem", fontWeight: 800, lineHeight: 1.3 }}>
                Quick Walkthrough Analysis
              </h2>
              <p style={{ margin: "0 0 20px", color: TEXT_MID, fontSize: "0.9rem", lineHeight: 1.7, maxWidth: "580px" }}>
                Enter what you saw and heard, get an access-and-opportunity-centered analysis back. No setup required.
              </p>
              <Link
                href="/walkthrough-companion"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: BLUE_HERO,
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.92rem",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  letterSpacing: "0.01em",
                }}
              >
                Open Quick Analysis
              </Link>
            </div>
          </div>
        </div>

        {/* ── Secondary paths ────────────────────────────────────────────── */}
        <div style={{ marginBottom: "28px" }}>
          <div style={{ marginBottom: "14px" }}>
            <p style={{ margin: "0 0 5px", color: TEXT_MID, fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Full walkthrough protocol and other tools
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
            {SECONDARY_PATHS.map((path) => (
              <SecondaryCard key={path.href + path.title} path={path} />
            ))}
          </div>
        </div>

        {/* How this works */}
        <div
          style={{
            backgroundColor: "#fff",
            border: `1px solid ${BORDER}`,
            borderRadius: "12px",
            overflow: "hidden",
            marginBottom: "28px",
          }}
        >
          <div
            style={{
              backgroundColor: "#f8fafc",
              borderBottom: `1px solid ${BORDER}`,
              padding: "14px 22px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <BookOpen size={14} style={{ color: BLUE_HERO }} />
            <span style={{ fontWeight: 800, fontSize: "0.76rem", color: BLUE_NAV, textTransform: "uppercase", letterSpacing: "0.07em" }}>
              How the walkthrough flow works
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0", borderBottom: `1px solid ${BORDER}` }}>
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                style={{
                  padding: "20px 22px",
                  borderRight: index < STEPS.length - 1 ? `1px solid ${BORDER}` : "none",
                }}
              >
                <div
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    backgroundColor: BLUE_HERO,
                    color: "#fff",
                    fontSize: "0.78rem",
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "10px",
                  }}
                >
                  {index + 1}
                </div>
                <h3 style={{ margin: "0 0 7px", color: TEXT_DARK, fontSize: "0.92rem", fontWeight: 800 }}>
                  {step.title}
                </h3>
                <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.8rem", lineHeight: 1.65 }}>
                  {step.text}
                </p>
              </div>
            ))}
          </div>
          <div style={{ padding: "12px 22px", fontSize: "0.78rem", color: TEXT_MID, lineHeight: 1.6 }}>
            Observer reflections and coaching guides are available after a walkthrough is submitted. Internal notes are excluded from AI output.
          </div>
        </div>

        {/* Offline and print-ready workflow */}
        <div
          style={{
            backgroundColor: "#fff",
            border: `1px solid ${BORDER}`,
            borderLeft: `4px solid ${AMBER}`,
            borderRadius: "12px",
            padding: "18px 22px",
            marginBottom: "28px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                backgroundColor: AMBER_BG,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Printer size={17} style={{ color: AMBER }} />
            </div>
            <div>
              <p
                style={{
                  margin: "0 0 5px",
                  color: AMBER,
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                Offline and print-ready workflow
              </p>
              <h2 style={{ margin: "0 0 8px", color: BLUE_NAV, fontSize: "1rem", fontWeight: 800 }}>
                Use paper packets when wifi is weak or paper is easier in the moment
              </h2>
              <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.84rem", lineHeight: 1.7 }}>
                Preview the packet format from this page, or open a saved walkthrough and select <strong>Print Packet</strong> to generate a packet from that record. Group walkthrough sessions also include a <strong>Print Group Packet</strong> option for facilitator preparation and collective inquiry.
              </p>
            </div>
          </div>
        </div>

        {/* Domain overview */}
        <div
          style={{
            backgroundColor: "#fff",
            border: `1px solid ${BORDER}`,
            borderRadius: "12px",
            overflow: "hidden",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              backgroundColor: "#f8fafc",
              borderBottom: `1px solid ${BORDER}`,
              padding: "14px 24px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <BookOpen size={14} style={{ color: BLUE_HERO }} />
            <span style={{ fontWeight: 800, fontSize: "0.76rem", color: BLUE_NAV, textTransform: "uppercase", letterSpacing: "0.07em" }}>
              Five Access and Opportunity Domains
            </span>
          </div>
          <div style={{ padding: "4px 0" }}>
            {DOMAINS.map((d, i) => (
              <div
                key={d.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "12px 24px",
                  borderBottom: i < DOMAINS.length - 1 ? `1px solid ${BORDER}` : "none",
                }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    backgroundColor: BLUE_HERO,
                    color: "#fff",
                    fontSize: "0.76rem",
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {d.n}
                </div>
                <span style={{ fontSize: "0.85rem", color: TEXT_DARK, lineHeight: 1.4 }}>
                  {d.label}
                </span>
              </div>
            ))}
          </div>
          <div
            style={{
              backgroundColor: "#f8fafc",
              borderTop: `1px solid ${BORDER}`,
              padding: "12px 24px",
              fontSize: "0.76rem",
              color: TEXT_MID,
              lineHeight: 1.6,
            }}
          >
            Domain 5 remains a named part of the framework. Consider access and opportunity patterns across priority areas — distribution of rigor, voice, language access, and identity affirmation.
          </div>
        </div>

        {/* Privacy notice */}
        <div
          style={{
            backgroundColor: "#f0f5ff",
            border: "1px solid #c7d7f5",
            borderLeft: `4px solid ${BLUE_HERO}`,
            borderRadius: "8px",
            padding: "12px 18px",
            fontSize: "0.8rem",
            color: BLUE_NAV,
            lineHeight: 1.65,
          }}
        >
          <Eye size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: "5px" }} />
          Submitted walkthroughs are stored and associated with your account. Internal notes are saved separately from the main walkthrough record. Do not enter student names, IEP details, discipline history, or other personally identifying student information.
        </div>
      </div>
    </div>
  );
}
