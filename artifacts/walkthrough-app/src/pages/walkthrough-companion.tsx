import { useState, useEffect, useRef } from "react";
import { useLanguageMode, type LanguageMode } from "@/lib/language-mode";
import { createPortal } from "react-dom";
import { WorkspacePage } from "../components/page-layouts/WorkspacePage";
import { Loader2, AlertTriangle, RotateCcw, ClipboardList, Copy, Check } from "lucide-react";
import { BIG_ROCK_LENS_OPTIONS } from "../data/walkthrough-content";
import { ANALYTIC_FRAMEWORKS, FRAMEWORK_AREAS, FRAMEWORK_INDICATOR_SETS, type MarkedFrameworkIndicator } from "@workspace/walkthrough-lenses";
import { CompanionIndicatorPicker } from "../components/walkthrough/companion-indicator-picker";

// ─────────────────────────────────────────────
// Brand palette (cool blue tone)
// ─────────────────────────────────────────────
const BLUE_NAV   = "#1a3869";
const BLUE_HERO  = "#1d5296";
const BLUE_LIGHT = "#d0daea";
const GREEN      = "#2e7d32";
const GREEN_LIGHT = "#e8f5e9";
const GOLD       = "#7c5c10";
const GOLD_LIGHT = "#fdf6e3";
const GOLD_BORDER = "#e0cc88";
const TEAL       = "#00695c";
const TEAL_LIGHT = "#e0f2f1";
const AMBER      = "#b45309";
const AMBER_LIGHT = "#fffbeb";
const AMBER_BORDER = "#f0d080";
const INDIGO     = "#3730a3";
const INDIGO_LIGHT = "#eef2ff";
const SLATE      = "#475569";
const SLATE_LIGHT = "#f8fafc";
const BORDER     = "#e2e8f0";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
const SECTION_KEYS = [
  "Evidence Summary",
  "Observations vs. Interpretations",
  "Access and Opportunity Indicators Present",
  "Access and Opportunity Indicators Not Yet Evidenced",
  "Access and Opportunity Noticing",
  "Instructional Framework Alignment",
  "Confidence Level",
  "Coaching Questions",
  "Recommended Next Moves",
  "Cautions Before Sharing",
  "Growing Your Lens",
] as const;

const FULL_SECTION_KEYS = [
  "Evidence Summary",
  "Observations vs. Interpretations",
  "Access and Opportunity Indicators Present",
  "Access and Opportunity Indicators Not Yet Evidenced",
  "Instructional Framework Alignment",
  "Confidence Level",
  "Coaching Questions",
  "Recommended Next Moves",
  "Cautions Before Sharing",
  "Growing Your Lens",
] as const;

const BRIEF_SECTION_KEYS = [
  "Evidence Summary",
  "Access and Opportunity Noticing",
  "Coaching Questions",
  "Recommended Next Moves",
  "Growing Your Lens",
] as const;

type SectionKey = typeof SECTION_KEYS[number];
type ParsedSections = Partial<Record<SectionKey, string>>;

const LEGACY_KEY_MAP: Record<string, SectionKey> = {
  "Possible Rubric Alignment": "Instructional Framework Alignment",
  "Equity Indicators Present": "Access and Opportunity Indicators Present",
  "Equity Indicators Not Yet Evidenced": "Access and Opportunity Indicators Not Yet Evidenced",
  "Equity-Centered Noticing": "Access and Opportunity Noticing",
  "Growing Your Equity Lens": "Growing Your Lens",
};

// ─────────────────────────────────────────────
// Parser
// Handles "1. Evidence Summary", "**Evidence Summary**", "Evidence Summary", etc.
// Legacy keys are remapped to their current equivalents so saved analyses still render.
// ─────────────────────────────────────────────
function parseSections(text: string): ParsedSections {
  const sections: ParsedSections = {};
  let current: SectionKey | null = null;

  for (const rawLine of text.split("\n")) {
    // Strip markdown bold, hash headings, leading numbers
    const clean = rawLine
      .replace(/^\s*#{1,4}\s*/, "")
      .replace(/\*\*/g, "")
      .replace(/^\d+\.\s+/, "")
      .trim();

    const matched = SECTION_KEYS.find((k) => clean === k || clean.startsWith(k + ":"));
    if (matched) {
      current = matched;
      // If there's content after "Key: content on same line", keep it
      const afterColon = clean.slice(matched.length).replace(/^:\s*/, "");
      sections[current] = afterColon ? afterColon + "\n" : "";
    } else {
      const legacyKey = Object.keys(LEGACY_KEY_MAP).find((k) => clean === k || clean.startsWith(k + ":"));
      if (legacyKey) {
        current = LEGACY_KEY_MAP[legacyKey];
        const afterColon = clean.slice(legacyKey.length).replace(/^:\s*/, "");
        sections[current] = afterColon ? afterColon + "\n" : "";
      } else if (current) {
        sections[current] = (sections[current] ?? "") + rawLine + "\n";
      }
    }
  }

  return sections;
}

// ─────────────────────────────────────────────
// Framework look-for code tooltips
// ─────────────────────────────────────────────
const FRAMEWORK_CODE_MAP: Record<string, string> = {};
for (const domain of FRAMEWORK_AREAS) {
  for (const lf of domain.lookFors) {
    FRAMEWORK_CODE_MAP[lf.code] = lf.label;
  }
}

const CODE_RE = /\b([EPIA][1-6])\b/g;

function LookForCode({ code, label }: { code: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const spanRef = useRef<HTMLSpanElement>(null);

  const computePos = () => {
    if (!spanRef.current) return;
    const rect = spanRef.current.getBoundingClientRect();
    const tooltipMaxW = Math.min(272, window.innerWidth - 24);
    const halfW = tooltipMaxW / 2;
    const centerX = rect.left + rect.width / 2;
    const clampedLeft = Math.max(halfW + 12, Math.min(centerX, window.innerWidth - halfW - 12));
    setPos({ top: rect.top - 8, left: clampedLeft });
  };

  const handleMouseEnter = () => { computePos(); setOpen(true); };
  const handleMouseLeave = () => setOpen(false);
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!open) { computePos(); setOpen(true); } else setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const dismiss = () => setOpen(false);
    document.addEventListener("click", dismiss);
    document.addEventListener("touchstart", dismiss);
    return () => {
      document.removeEventListener("click", dismiss);
      document.removeEventListener("touchstart", dismiss);
    };
  }, [open]);

  return (
    <>
      <span
        ref={spanRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        style={{
          fontWeight: 600,
          textDecoration: "underline dotted",
          textDecorationColor: "currentColor",
          textUnderlineOffset: "3px",
          cursor: "help",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        {code}
      </span>
      {open && createPortal(
        <div
          style={{
            position: "fixed",
            top: pos.top,
            left: pos.left,
            transform: "translate(-50%, -100%)",
            background: BLUE_NAV,
            color: "#fff",
            padding: "8px 12px",
            borderRadius: "6px",
            fontSize: "0.81rem",
            lineHeight: 1.5,
            width: `min(272px, calc(100vw - 24px))`,
            wordWrap: "break-word",
            zIndex: 9999,
            pointerEvents: "none",
            boxShadow: "0 4px 14px rgba(0,0,0,0.22)",
          }}
        >
          <strong style={{ display: "block", marginBottom: "3px" }}>{code}</strong>
          {label}
        </div>,
        document.body
      )}
    </>
  );
}

function renderWithCodes(text: string): React.ReactNode {
  CODE_RE.lastIndex = 0;
  const parts: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = CODE_RE.exec(text)) !== null) {
    const code = m[1];
    const label = FRAMEWORK_CODE_MAP[code];
    if (!label) continue;
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<LookForCode key={m.index} code={code} label={label} />);
    last = m.index + m[0].length;
  }
  if (!parts.length) return text;
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

// ─────────────────────────────────────────────
// Prose renderer — renders bullet lists cleanly,
// preserves paragraph breaks
// ─────────────────────────────────────────────
function ProseBlock({ text, color = "#2d3748" }: { text: string; color?: string }) {
  const lines = text.trim().split("\n");
  const elements: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];
  let key = 0;

  const flushBullets = () => {
    if (!bulletBuffer.length) return;
    elements.push(
      <ul key={key++} style={{ listStyle: "none", padding: 0, margin: "8px 0 12px", display: "flex", flexDirection: "column", gap: "8px" }}>
        {bulletBuffer.map((item, i) => (
          <li key={i} style={{ paddingLeft: "18px", position: "relative", fontSize: "0.87rem", lineHeight: 1.75, color }}>
            <span style={{ position: "absolute", left: 0, top: "1px", color: SLATE, fontWeight: 500 }}>–</span>
            {renderWithCodes(item)}
          </li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) { flushBullets(); continue; }
    const bulletMatch = line.match(/^[-•–*]\s+(.+)/);
    if (bulletMatch) {
      bulletBuffer.push(bulletMatch[1]);
    } else {
      flushBullets();
      elements.push(
        <p key={key++} style={{ fontSize: "0.87rem", lineHeight: 1.75, color, margin: "0 0 10px" }}>
          {renderWithCodes(line)}
        </p>
      );
    }
  }
  flushBullets();

  return <>{elements}</>;
}

// ─────────────────────────────────────────────
// Section card definitions
// ─────────────────────────────────────────────
type CardConfig = {
  bg: string;
  border: string;
  accent: string;
  headerColor: string;
};

const CARD_CONFIG: Record<SectionKey, CardConfig> = {
  "Evidence Summary":                   { bg: "#f0f5ff", border: "#c7d7f5", accent: BLUE_HERO,  headerColor: BLUE_NAV  },
  "Observations vs. Interpretations":   { bg: SLATE_LIGHT, border: BORDER,  accent: SLATE,      headerColor: "#1e293b" },
  "Access and Opportunity Indicators Present":          { bg: GREEN_LIGHT, border: "#c8e6c9", accent: GREEN,     headerColor: "#1b5e20" },
  "Access and Opportunity Indicators Not Yet Evidenced":{ bg: GOLD_LIGHT,  border: GOLD_BORDER, accent: GOLD,   headerColor: GOLD      },
  "Access and Opportunity Noticing":           { bg: "#f0f4ff", border: "#c4cfee", accent: BLUE_NAV,   headerColor: BLUE_NAV  },
  "Instructional Framework Alignment": { bg: "#f0f4ff", border: "#c4cfee", accent: BLUE_NAV,   headerColor: BLUE_NAV  },
  "Confidence Level":                   { bg: SLATE_LIGHT, border: BORDER,  accent: "#94a3b8",  headerColor: SLATE     },
  "Coaching Questions":                 { bg: INDIGO_LIGHT, border: "#c7d2fe", accent: INDIGO,  headerColor: INDIGO    },
  "Recommended Next Moves":             { bg: TEAL_LIGHT,  border: "#b2dfdb", accent: TEAL,     headerColor: TEAL      },
  "Cautions Before Sharing":            { bg: AMBER_LIGHT, border: AMBER_BORDER, accent: AMBER, headerColor: AMBER     },
  "Growing Your Lens":           { bg: "#f0fdf4",   border: "#bbf7d0",    accent: "#16a34a", headerColor: "#14532d" },
};

function SectionCard({ sectionKey, content }: { sectionKey: SectionKey; content: string }) {
  const cfg = CARD_CONFIG[sectionKey];
  const displaySectionTitle: Record<SectionKey, string> = {
    "Evidence Summary": "Evidence Summary",
    "Observations vs. Interpretations": "Observations vs. Interpretations",
    "Access and Opportunity Indicators Present": "Access and Opportunity Indicators Present",
    "Access and Opportunity Indicators Not Yet Evidenced": "Access and Opportunity Indicators Not Yet Evidenced",
    "Access and Opportunity Noticing": "Access and Opportunity Noticing",
    "Instructional Framework Alignment": "Instructional Framework Alignment",
    "Confidence Level": "Confidence Level",
    "Coaching Questions": "Coaching Questions",
    "Recommended Next Moves": "Recommended Next Moves",
    "Cautions Before Sharing": "Cautions Before Sharing",
    "Growing Your Lens": "Growing Your Lens",
  };
  return (
    <div
      style={{
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        borderLeft: `4px solid ${cfg.accent}`,
        borderRadius: "8px",
        padding: "20px 24px",
      }}
    >
      <h3
        style={{
          fontFamily: "'DM Serif Display', serif",
          fontSize: "1rem",
          fontWeight: 400,
          color: cfg.headerColor,
          margin: "0 0 12px",
        }}
      >
        {displaySectionTitle[sectionKey]}
      </h3>
      <ProseBlock text={content} color={cfg.headerColor === BLUE_NAV ? "#1e3a6e" : "#2d3748"} />
    </div>
  );
}

function buildCopyText(sections: ParsedSections | null, raw: string | null): string {
  if (raw) return raw;
  if (!sections) return "";
  return SECTION_KEYS
    .filter((k) => !!sections[k])
    .map((k, i) => `${i + 1}. ${k}\n\n${sections[k]!.trim()}`)
    .join("\n\n────────────────────\n\n");
}

function AnalysisOutput({
  sections,
  raw,
  walkthroughId,
  onReset,
}: {
  sections: ParsedSections | null;
  raw: string | null;
  walkthroughId: number | null;
  onReset: () => void;
}) {
  const present = sections ? SECTION_KEYS.filter((k) => sections[k]) : [];
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = buildCopyText(sections, raw);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback for older browsers
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div>
      {/* Action row */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginBottom: "20px" }}>
        <button
          onClick={handleCopy}
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: copied ? "#f0fdf4" : "none",
            border: `1px solid ${copied ? "#86efac" : BORDER}`,
            borderRadius: "6px",
            padding: "8px 16px", fontSize: "0.82rem",
            color: copied ? GREEN : SLATE,
            cursor: "pointer", fontFamily: "inherit",
            transition: "all 0.15s",
          }}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Analysis copied" : "Copy analysis"}
        </button>
        <button
          onClick={onReset}
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "none", border: `1px solid ${BORDER}`, borderRadius: "6px",
            padding: "8px 16px", fontSize: "0.82rem", color: SLATE, cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <RotateCcw size={13} /> New analysis
        </button>
      </div>

      {/* Save status / disclaimer */}
      {walkthroughId !== null ? (
        <div
          style={{
            backgroundColor: "#fffbeb",
            border: "1px solid #fcd34d",
            borderRadius: "6px",
            padding: "10px 16px",
            fontSize: "0.78rem",
            color: "#92400e",
            lineHeight: 1.6,
            marginBottom: "24px",
          }}
        >
          This analysis is intended to support coaching and professional reflection — not formal teacher evaluation. AI can produce incomplete or inaccurate inferences. Use your professional judgment. Analysis saved to your workspace.
        </div>
      ) : (
        <div
          style={{
            backgroundColor: "#fff1f2",
            border: "1px solid #fda4af",
            borderLeft: "4px solid #e11d48",
            borderRadius: "6px",
            padding: "16px 20px",
            marginBottom: "24px",
            display: "flex",
            alignItems: "flex-start",
            gap: "14px",
          }}
        >
          <AlertTriangle size={20} style={{ color: "#e11d48", flexShrink: 0, marginTop: "2px" }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: "0 0 5px", fontSize: "0.92rem", fontWeight: 700, color: "#9f1239", lineHeight: 1.3 }}>
              Analysis not saved
            </p>
            <p style={{ margin: "0 0 12px", fontSize: "0.84rem", color: "#9f1239", lineHeight: 1.6 }}>
              Your analysis could not be saved to your account. Copy the text before leaving this page.
            </p>
            <button
              onClick={handleCopy}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                backgroundColor: copied ? "#fff1f2" : "#e11d48",
                color: copied ? "#9f1239" : "#fff",
                border: `1px solid ${copied ? "#fda4af" : "#e11d48"}`,
                borderRadius: "6px",
                padding: "8px 16px",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.15s",
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Analysis copied" : "Copy analysis text"}
            </button>
          </div>
        </div>
      )}

      {/* Sections */}
      {sections && present.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {SECTION_KEYS.map((key) =>
            sections[key] ? (
              <SectionCard key={key} sectionKey={key} content={sections[key]!} />
            ) : null
          )}
        </div>
      ) : raw ? (
        <div style={{ fontSize: "0.87rem", lineHeight: 1.85, color: "#2d3748", whiteSpace: "pre-wrap" }}>
          {raw}
        </div>
      ) : null}
    </div>
  );
}

// ─────────────────────────────────────────────
// Guidance panel
// ─────────────────────────────────────────────
function GuidancePanel({ length }: { length: "brief" | "full" }) {
  const isBrief = length === "brief";
  const sectionKeys = isBrief ? BRIEF_SECTION_KEYS : FULL_SECTION_KEYS;
  const sectionCount = sectionKeys.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", fontFamily: "inherit" }}>
      <div>
        <p style={{ fontSize: "0.68rem", letterSpacing: "0.1em", textTransform: "uppercase", color: BLUE_HERO, fontWeight: 700, margin: "0 0 6px" }}>
          What this tool does
        </p>
        <p style={{ fontSize: "0.82rem", lineHeight: 1.7, color: "#374151", margin: 0 }}>
          This companion helps observers organize walkthrough notes through an instructional access-and-opportunity lens — separating evidence from interpretation and generating coaching questions. It does not evaluate teachers.
        </p>
      </div>

      <div style={{ borderTop: `1px solid ${BLUE_LIGHT}`, paddingTop: "16px" }}>
        <p style={{ fontSize: "0.68rem", letterSpacing: "0.1em", textTransform: "uppercase", color: BLUE_HERO, fontWeight: 700, margin: "0 0 8px" }}>
          {sectionCount} sections returned ({isBrief ? "Brief" : "Full analysis"})
        </p>
        <ol style={{ margin: 0, padding: "0 0 0 18px", display: "flex", flexDirection: "column", gap: "5px" }}>
          {sectionKeys.map((k, i) => (
            <li key={k} style={{ fontSize: "0.75rem", color: "#374151", lineHeight: 1.55 }}>
              <span style={{ color: BLUE_HERO, fontWeight: 600, marginRight: "4px" }}>{i + 1}.</span>
              {k}
            </li>
          ))}
        </ol>
      </div>

      <div
        style={{
          background: "#fffbeb",
          border: "1px solid #fcd34d",
          borderRadius: "6px",
          padding: "12px 14px",
        }}
      >
        <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "#92400e", margin: "0 0 4px" }}>
          Do not include
        </p>
        <p style={{ fontSize: "0.72rem", color: "#92400e", lineHeight: 1.6, margin: 0 }}>
          Student names, ID numbers, IEPs, health data, discipline records, or any other personally identifiable information.
        </p>
      </div>

      <div style={{ borderTop: `1px solid ${BLUE_LIGHT}`, paddingTop: "16px" }}>
        <p style={{ fontSize: "0.72rem", color: SLATE, lineHeight: 1.65, margin: 0 }}>
          Draft notes are saved only in this browser so you do not lose your work while using the tool. They are not saved to the server. Use "Clear draft" before leaving if you are working on a shared device.
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Identity and pattern questions (step 2)
// ─────────────────────────────────────────────
const identityQuestions = (mode: LanguageMode) => [
  "Who did the teacher call on, and did any student volunteer without being called on?",
  "Who received extended wait time, follow-up questions, or a chance to revise, and who did not?",
  "Who was redirected, corrected, or managed, and for what?",
  "Whose language was taken up as contribution, and whose was corrected as error?",
  "Which students were physically positioned at the center of the instruction, and which at the margins?",
  mode === "explicit"
    ? "What patterns did you notice by race, and what are you unsure about?"
    : "What patterns did you notice across students, such as multilingual learners or students with disabilities, and what are you unsure about?",
  "What would you need to know about this classroom that you could not see in this visit?",
];

const NOT_TRACKED = "I did not track this";

function IdentityQuestionsForm({
  notes,
  lens,
  length,
  frameworks,
  frameworkArea,
  selectedIndicators,
  onResult,
  onBack,
}: {
  notes: string;
  lens: string;
  length: "brief" | "full";
  frameworks: string[];
  frameworkArea: string;
  selectedIndicators: MarkedFrameworkIndicator[];
  onResult: (sections: ParsedSections | null, raw: string | null, walkthroughId: number | null) => void;
  onBack: () => void;
}) {
  const languageMode = useLanguageMode();
  const IDENTITY_QUESTIONS = identityQuestions(languageMode);
  const [responses, setResponses] = useState<string[]>(() => IDENTITY_QUESTIONS.map(() => ""));
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setResponse = (i: number, val: string) =>
    setResponses((prev) => prev.map((r, idx) => (idx === i ? val : r)));

  const runAnalysis = async () => {
    if (responses.some((r) => !r.trim())) {
      setError("Every question needs a response. \u201cI did not track this\u201d is a valid answer.");
      return;
    }
    setError(null);
    setIsAnalyzing(true);

    const identityPrompts: Record<string, string> = {};
    responses.forEach((r, i) => { identityPrompts[String(i + 1)] = r.trim(); });

    try {
      const res = await fetch("/api/walkthrough-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: notes.trim(),
          lens: lens !== "none" ? lens : undefined,
          length,
          frameworks,
          identityPrompts,
          frameworkArea: frameworkArea || undefined,
          selectedIndicators,
        }),
      });
      const data = (await res.json()) as { content?: string; walkthroughId?: number | null; error?: string };
      if (!res.ok || data.error) throw new Error(data.error ?? "Analysis failed");
      const content = data.content ?? "";
      const parsed = parseSections(content);
      const hasAnySections = SECTION_KEYS.some((k) => parsed[k]);
      onResult(hasAnySections ? parsed : null, hasAnySections ? null : content, data.walkthroughId ?? null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Back */}
      <button
        type="button"
        onClick={onBack}
        disabled={isAnalyzing}
        style={{
          alignSelf: "flex-start",
          background: "none",
          border: "none",
          padding: 0,
          fontSize: "0.82rem",
          color: isAnalyzing ? "#94a3b8" : BLUE_HERO,
          cursor: isAnalyzing ? "not-allowed" : "pointer",
          fontFamily: "inherit",
          textDecoration: "underline",
          textUnderlineOffset: "2px",
        }}
      >
        ← Back to notes
      </button>

      {/* Heading + intro */}
      <div>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.25rem", fontWeight: 400, color: BLUE_NAV, margin: "0 0 10px" }}>
          Before the analysis
        </h2>
        <p style={{ fontSize: "0.86rem", lineHeight: 1.7, color: "#374151", margin: 0 }}>
          These questions are part of every walkthrough. They ask about what you observed, not about students' designated status. If you did not track something, say so. That's useful information about the observation, not a failure.
        </p>
      </div>

      {/* Seven questions */}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {IDENTITY_QUESTIONS.map((question, i) => (
          <div key={i}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "6px", flexWrap: "wrap" }}>
              <label style={{ fontSize: "0.84rem", lineHeight: 1.55, color: "#1e293b", fontWeight: 500, flex: 1 }}>
                <span style={{ color: BLUE_HERO, fontWeight: 700, marginRight: "6px" }}>{i + 1}.</span>
                {question}
              </label>
              <button
                type="button"
                onClick={() => setResponse(i, NOT_TRACKED)}
                style={{
                  background: responses[i] === NOT_TRACKED ? SLATE_LIGHT : "none",
                  border: `1px solid ${responses[i] === NOT_TRACKED ? SLATE : BORDER}`,
                  borderRadius: "5px",
                  padding: "3px 10px",
                  fontSize: "0.72rem",
                  color: SLATE,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  lineHeight: 1.6,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                I did not track this
              </button>
            </div>
            <textarea
              value={responses[i]}
              onChange={(e) => setResponse(i, e.target.value)}
              rows={2}
              style={{
                width: "100%",
                fontFamily: "inherit",
                fontSize: "0.86rem",
                lineHeight: 1.65,
                color: "#1e293b",
                background: responses[i] === NOT_TRACKED ? SLATE_LIGHT : "#fff",
                border: `1px solid ${!responses[i].trim() && error ? "#e53e3e" : BORDER}`,
                borderRadius: "7px",
                padding: "10px 12px",
                resize: "vertical",
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.12s",
              }}
            />
          </div>
        ))}
      </div>

      {/* Validation error */}
      {error && (
        <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", background: "#fff5f5", border: "1px solid #fed7d7", borderRadius: "6px", padding: "12px 16px", fontSize: "0.82rem", color: "#c53030", lineHeight: 1.6 }}>
          <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "1px" }} />
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        onClick={runAnalysis}
        disabled={isAnalyzing}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          width: "100%",
          padding: "13px",
          background: isAnalyzing ? "#94a3b8" : BLUE_HERO,
          color: "#fff",
          border: "none",
          borderRadius: "7px",
          fontFamily: "inherit",
          fontSize: "0.92rem",
          fontWeight: 600,
          cursor: isAnalyzing ? "not-allowed" : "pointer",
          letterSpacing: "0.01em",
        }}
      >
        {isAnalyzing ? (
          <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />Analyzing…</>
        ) : (
          <><ClipboardList size={16} />Analyze walkthrough notes</>
        )}
      </button>

      {isAnalyzing && (
        <p style={{ fontSize: "0.78rem", color: SLATE, textAlign: "center", margin: 0, lineHeight: 1.6 }}>
          This may take a minute. The companion is separating evidence from interpretation and generating coaching questions grounded in your notes.
        </p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Sample notes
// ─────────────────────────────────────────────
const SAMPLE_NOTES = `Date: March 14 | Room: 104 | Subject: 7th Grade ELA | Time: 10:15–10:35 am | Observer: Instructional coach

Classroom environment: 28 desks in rows, facing front whiteboard. One small-group corner with a kidney table, unused during this visit. Anchor charts on walls — writing process steps, figurative language definitions. No current student work displayed. One word wall, English only.

Task: Students were completing a literary analysis worksheet on a short story (title not observed). The worksheet asked students to identify three examples of figurative language and explain the author's purpose for each. No choice in text or task format was visible.

Teacher moves: Teacher circulated during independent work time. Stopped at four or five desks to check progress. Redirected two students who appeared off-task by saying "eyes on your paper." Gave a two-minute warning before collecting worksheets. Did not provide additional modeling or re-teach during the work period. Whole-class instruction had ended before observer arrived.

Student participation: Approximately 18 of 28 students appeared actively engaged with the worksheet. Six students had blank or minimally completed worksheets when collected. Three students near the back of the room were talking quietly — teacher redirected twice. Two students spoke to the teacher in what appeared to be Spanish; teacher responded in English only.

Observer's interpretation: The students in the back who were talking were probably confused and avoiding the work rather than being deliberately disruptive. The students with blank worksheets likely don't have enough background knowledge to access the text independently. This teacher tends to move on too quickly without adequately checking for understanding first.`;

// ─────────────────────────────────────────────
// Input form
// ─────────────────────────────────────────────
const DRAFT_KEY = "walkthrough_companion_draft";
const INDICATOR_DRAFT_KEY = "walkthrough_companion_indicator_draft";

type CompanionSelections = { frameworkArea: string; selectedIndicators: MarkedFrameworkIndicator[] };

function readIndicatorDraft(): CompanionSelections {
  try {
    const value = JSON.parse(localStorage.getItem(INDICATOR_DRAFT_KEY) ?? "{}") as Partial<CompanionSelections>;
    const area = typeof value.frameworkArea === "string" && FRAMEWORK_INDICATOR_SETS[value.frameworkArea] ? value.frameworkArea : "";
    const definitions = Object.values(FRAMEWORK_INDICATOR_SETS).flat();
    const selectedIndicators = Array.isArray(value.selectedIndicators) ? value.selectedIndicators.filter((item) =>
      item && definitions.some((definition) => definition.id === item.id) &&
      ["affirmed", "watch_for"].includes(item.state) && typeof item.note === "string"
    ) : [];
    return { frameworkArea: area, selectedIndicators };
  } catch {
    return { frameworkArea: "", selectedIndicators: [] };
  }
}

function InputForm({
  onContinue,
  length,
  onLengthChange,
  initialLens,
  initialFrameworks,
  initialSelections,
}: {
  onContinue: (notes: string, lens: string, frameworks: string[], selections: CompanionSelections) => void;
  length: "brief" | "full";
  onLengthChange: (l: "brief" | "full") => void;
  initialLens?: string;
  initialFrameworks?: string[];
  initialSelections?: CompanionSelections;
}) {
  const [notes, setNotes] = useState(() => {
    try { return localStorage.getItem(DRAFT_KEY) ?? ""; } catch { return ""; }
  });
  const [lens, setLens] = useState(() => {
    if (initialLens !== undefined) return initialLens;
    try {
      const { lens: savedLens } = JSON.parse(localStorage.getItem(INDICATOR_DRAFT_KEY) ?? "{}") as { lens?: unknown };
      return typeof savedLens === "string" && BIG_ROCK_LENS_OPTIONS.some((option) => option.value === savedLens)
        ? savedLens
        : "none";
    } catch {
      return "none";
    }
  });
  const [frameworks, setFrameworks] = useState<string[]>(initialFrameworks ?? ["hammond"]);
  const [selections, setSelections] = useState<CompanionSelections>(() => initialSelections ?? readIndicatorDraft());
  const [error, setError] = useState<string | null>(null);

  // Persist draft
  useEffect(() => {
    try { localStorage.setItem(DRAFT_KEY, notes); } catch { /* ignore */ }
  }, [notes]);
  useEffect(() => {
    try { localStorage.setItem(INDICATOR_DRAFT_KEY, JSON.stringify({ ...selections, lens })); } catch { /* browser storage unavailable */ }
  }, [selections, lens]);

  const handleContinue = () => {
    if (!notes.trim() || notes.trim().length < 20) {
      setError("Please enter at least a few sentences of walkthrough notes.");
      return;
    }
    setError(null);
    onContinue(notes, lens, frameworks, {
      frameworkArea: selections.frameworkArea,
      selectedIndicators: selections.selectedIndicators.filter((item) =>
        FRAMEWORK_INDICATOR_SETS[selections.frameworkArea]?.some((definition) => definition.id === item.id)
      ),
    });
  };

  const clearDraft = () => {
    setNotes("");
    setError(null);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  };

  const charCount = notes.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* Response length toggle */}
      <div>
        <label
          style={{
            display: "block",
            fontSize: "0.72rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: SLATE,
            fontWeight: 700,
            marginBottom: "8px",
          }}
        >
          Response length
        </label>
        <div style={{ display: "flex", gap: "0", borderRadius: "7px", overflow: "hidden", border: `1px solid ${BORDER}`, width: "fit-content" }}>
          {(["brief", "full"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onLengthChange(opt)}
              style={{
                padding: "8px 20px",
                fontSize: "0.82rem",
                fontWeight: 600,
                fontFamily: "inherit",
                cursor: "pointer",
                border: "none",
                borderRight: opt === "brief" ? `1px solid ${BORDER}` : "none",
                background: length === opt ? BLUE_HERO : "#fff",
                color: length === opt ? "#fff" : SLATE,
                transition: "all 0.12s",
              }}
            >
              {opt === "brief" ? "Brief" : "Full analysis"}
            </button>
          ))}
        </div>
        <p style={{ fontSize: "0.72rem", color: SLATE, margin: "6px 0 0", lineHeight: 1.5 }}>
          {length === "brief"
            ? "Returns 5 sections: evidence summary, access and opportunity noticing, one coaching question, one next move, and observer lens reflection."
            : "Returns all 10 sections with full coaching guidance."}
        </p>
      </div>

      {/* Lens selector */}
      <div>
        <label
          style={{
            display: "block",
            fontSize: "0.72rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: SLATE,
            fontWeight: 700,
            marginBottom: "8px",
          }}
        >
          District priority lens (optional)
        </label>
        <select
          value={lens}
          onChange={(e) => setLens(e.target.value)}
          style={{
            fontFamily: "inherit",
            fontSize: "0.86rem",
            color: "#1e293b",
            background: "#fff",
            border: `1px solid ${BORDER}`,
            borderRadius: "7px",
            padding: "9px 12px",
            cursor: "pointer",
            outline: "none",
            minWidth: "200px",
          }}
        >
          {BIG_ROCK_LENS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.value === "none" ? "No lens selected" : opt.label}
            </option>
          ))}
        </select>
        {lens !== "none" && (
          <p style={{ fontSize: "0.72rem", color: BLUE_HERO, margin: "6px 0 0", lineHeight: 1.5 }}>
            The analysis will interpret evidence through the {BIG_ROCK_LENS_OPTIONS.find(o => o.value === lens)?.label} lens where relevant.
          </p>
        )}
      </div>

      {/* Analytic frameworks */}
      <div>
        <label
          style={{
            display: "block",
            fontSize: "0.72rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: SLATE,
            fontWeight: 700,
            marginBottom: "4px",
          }}
        >
          Analytic frameworks
        </label>
        <p style={{ fontSize: "0.72rem", color: SLATE, lineHeight: 1.55, margin: "0 0 10px" }}>
          Select the frameworks to apply to this analysis. Hammond is applied by default.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
          {ANALYTIC_FRAMEWORKS.map((fw) => {
            const checked = frameworks.includes(fw.key);
            return (
              <label
                key={fw.key}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  padding: "10px 12px",
                  border: `1px solid ${checked ? BLUE_HERO : BORDER}`,
                  borderRadius: "7px",
                  background: checked ? "#f0f5ff" : "#fff",
                  cursor: "pointer",
                  transition: "all 0.12s",
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setFrameworks((prev) =>
                      prev.includes(fw.key)
                        ? prev.filter((k) => k !== fw.key)
                        : [...prev, fw.key]
                    )
                  }
                  style={{ marginTop: "3px", accentColor: BLUE_HERO, cursor: "pointer", flexShrink: 0 }}
                />
                <div>
                  <div style={{ fontSize: "0.82rem", fontWeight: 600, color: checked ? BLUE_NAV : "#1e293b", lineHeight: 1.3 }}>
                    {fw.label}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: SLATE, lineHeight: 1.5, marginTop: "3px" }}>
                    {fw.description}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <CompanionIndicatorPicker
        area={selections.frameworkArea}
        indicators={selections.selectedIndicators}
        onAreaChange={(frameworkArea) => setSelections((previous) => ({ ...previous, frameworkArea }))}
        onIndicatorsChange={(selectedIndicators) => setSelections((previous) => ({ ...previous, selectedIndicators }))}
      />

      {/* Notes textarea */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "8px", flexWrap: "wrap" }}>
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.72rem",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: SLATE,
                fontWeight: 700,
                marginBottom: "4px",
              }}
            >
              Walkthrough notes
            </label>
            <p style={{ fontSize: "0.76rem", color: SLATE, lineHeight: 1.55, margin: 0, maxWidth: "520px" }}>
              Trying the tool for the first time? Use the sample notes to see how the companion organizes evidence and generates coaching questions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNotes(SAMPLE_NOTES)}
            style={{
              background: "none",
              border: `1px solid ${BORDER}`,
              borderRadius: "5px",
              padding: "4px 11px",
              fontSize: "0.72rem",
              color: SLATE,
              cursor: "pointer",
              fontFamily: "inherit",
              lineHeight: 1.6,
              whiteSpace: "nowrap",
            }}
          >
            Use sample notes
          </button>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={12}
          placeholder={`Paste or type your walkthrough notes here.

Examples of what to include:
• What task students were working on
• Who was participating and how
• Seating, grouping, and classroom environment
• Language used by teacher and students
• Instructional moves you observed
• Any student questions or responses you captured

Do not include student names, IEPs, discipline records, or other identifying information.`}
          style={{
            width: "100%",
            fontFamily: "inherit",
            fontSize: "0.88rem",
            lineHeight: 1.7,
            color: "#1e293b",
            background: "#fff",
            border: `1px solid ${BORDER}`,
            borderRadius: "8px",
            padding: "14px 16px",
            resize: "vertical",
            outline: "none",
            boxSizing: "border-box",
            minHeight: "240px",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginTop: "8px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.72rem", color: SLATE }}>
            Draft saved only in this browser
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "0.72rem", color: charCount > 5000 ? AMBER : SLATE }}>
              {charCount.toLocaleString()} characters
            </span>
            <button
              type="button"
              onClick={clearDraft}
              disabled={!notes.trim()}
              style={{
                background: "none",
                border: `1px solid ${BORDER}`,
                borderRadius: "5px",
                padding: "3px 10px",
                fontSize: "0.72rem",
                color: notes.trim() ? SLATE : "#94a3b8",
                cursor: notes.trim() ? "pointer" : "not-allowed",
                fontFamily: "inherit",
                lineHeight: 1.6,
              }}
            >
              Clear draft
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            display: "flex",
            gap: "10px",
            alignItems: "flex-start",
            background: "#fff5f5",
            border: "1px solid #fed7d7",
            borderRadius: "6px",
            padding: "12px 16px",
            fontSize: "0.82rem",
            color: "#c53030",
            lineHeight: 1.6,
          }}
        >
          <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "1px" }} />
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        onClick={handleContinue}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          width: "100%",
          padding: "13px",
          background: BLUE_HERO,
          color: "#fff",
          border: "none",
          borderRadius: "7px",
          fontFamily: "inherit",
          fontSize: "0.92rem",
          fontWeight: 600,
          cursor: "pointer",
          letterSpacing: "0.01em",
        }}
      >
        <ClipboardList size={16} />
        Continue to observation questions
      </button>

      <p style={{ fontSize: "0.72rem", color: "#94a3b8", lineHeight: 1.6, margin: 0 }}>
        AI analysis can miss important context. Review every section with your knowledge of the teacher, classroom, and school. This is a starting point for a conversation, not a final word.
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────
export default function WalkthroughCompanion() {
  const [step, setStep] = useState<"input" | "questions" | "output">("input");
  const [sections, setSections] = useState<ParsedSections | null>(null);
  const [rawFallback, setRawFallback] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [length, setLength] = useState<"brief" | "full">("brief");
  const [pendingInput, setPendingInput] = useState<({ notes: string; lens: string; frameworks: string[] } & CompanionSelections) | null>(null);

  const handleContinue = (notes: string, lens: string, frameworks: string[], selections: CompanionSelections) => {
    setPendingInput({ notes, lens, frameworks, ...selections });
    setStep("questions");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResult = (s: ParsedSections | null, raw: string | null, walkthroughId: number | null) => {
    setSections(s);
    setRawFallback(raw);
    setSavedId(walkthroughId);
    setStep("output");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    setSections(null);
    setRawFallback(null);
    setSavedId(null);
    setPendingInput(null);
    setStep("input");
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <WorkspacePage
        title="Access and Opportunity Walkthrough Companion"
        subtitle="Organize evidence, separate observation from interpretation, and generate coaching questions through an instructional access-and-opportunity lens."
        accentColor={BLUE_HERO}
        backHref="/walkthrough-tool"
        backLabel="Dashboard"
        guidance={<GuidancePanel length={length} />}
        privacyNotice="This tool supports reflection and coaching — not formal teacher evaluation. Do not include student names, IEPs, discipline records, or other personally identifiable information. Draft notes are saved only in this browser."
      >
        {step === "output" ? (
          <AnalysisOutput sections={sections} raw={rawFallback} walkthroughId={savedId} onReset={handleReset} />
        ) : step === "questions" && pendingInput ? (
          <IdentityQuestionsForm
            notes={pendingInput.notes}
            lens={pendingInput.lens}
            length={length}
            frameworks={pendingInput.frameworks}
            frameworkArea={pendingInput.frameworkArea}
            selectedIndicators={pendingInput.selectedIndicators}
            onResult={handleResult}
            onBack={() => { setStep("input"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          />
        ) : (
          <InputForm
            onContinue={handleContinue}
            length={length}
            onLengthChange={setLength}
            initialLens={pendingInput?.lens}
            initialFrameworks={pendingInput?.frameworks}
            initialSelections={pendingInput ?? undefined}
          />
        )}
      </WorkspacePage>
    </>
  );
}
