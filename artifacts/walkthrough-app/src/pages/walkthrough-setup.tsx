import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Loader2, ArrowLeft, AlertTriangle, ChevronDown, ChevronUp, Info, Lock } from "lucide-react";
import {
  OBSERVATION_TYPE_OPTIONS,
  LENGTH_OPTIONS,
  BIG_ROCK_LENS_OPTIONS,
  FRAMEWORK_AREAS,
  type BigRockLensOption,
} from "../data/walkthrough-content";
import { parseFocusAreas, frameworkAreaKeys, frameworkCountsByArea, MAX_FOCUS_AREAS } from "../data/walkthrough-content";
import { FOCUS_AREA_OPTIONS } from "../data/walkthrough-focus";
import { SCHOOLS } from "../lib/schools";

// ─── Brand ────────────────────────────────────────────────────────────────────
const BLUE_NAV    = "#2f4f2f";
const BLUE_HERO   = "#3a6e3a";
const BORDER      = "#ddd8ce";
const TEXT_DARK   = "#1a1a1a";
const TEXT_MID    = "#5a4e3a";
const RED         = "#c62828";
const RED_BG      = "#fff5f5";
const AMBER       = "#b45309";
const AMBER_BG    = "#fdf8ec";
const AMBER_BORDER = "#e3cf98";
const GREEN_DARK  = "#2f4f2f";
const GREEN_BG    = "#eef5ee";
const GREEN_BORDER = "#c4d9c4";
const PURPLE      = "#b85c38";
const PURPLE_BG   = "#faf3ef";
const PURPLE_BORDER = "#e0c4b6";

const SCHOOL_LEVEL_OPTIONS = [
  { value: "elementary",        label: "Elementary" },
  { value: "middle",            label: "Middle" },
  { value: "high",              label: "High" },
  { value: "district_or_other", label: "District / Other" },
];


// ─── Primitives ───────────────────────────────────────────────────────────────
function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label style={{ display: "block", fontWeight: 700, fontSize: "0.82rem", color: TEXT_DARK, marginBottom: "6px" }}>
      {children}
      {required && <span style={{ color: RED, marginLeft: "3px" }}>*</span>}
    </label>
  );
}

function inputStyle(): React.CSSProperties {
  return {
    width: "100%", border: `1px solid ${BORDER}`, borderRadius: "8px",
    padding: "11px 13px", fontSize: "0.92rem", fontFamily: "inherit",
    color: TEXT_DARK, background: "#fff", outline: "none",
    boxSizing: "border-box", WebkitAppearance: "none",
  };
}

function selectStyle(hasError?: boolean): React.CSSProperties {
  return { ...inputStyle(), cursor: "pointer", ...(hasError ? { borderColor: RED } : {}) };
}

// ─── Section card ─────────────────────────────────────────────────────────────
function SectionCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", padding: "22px 18px", marginBottom: "16px" }}>
      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: BLUE_HERO, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "18px" }}>
        {label}
      </div>
      <div className="wt-field-grid">
        {children}
      </div>
    </div>
  );
}

// The framework category is picked in "What You'll Look For", so its older
// field under Change setup stays hidden. Kept in case it's wanted back.
const SHOW_CATEGORY_IN_CHANGE_SETUP = false as boolean;

// ─── Form state ───────────────────────────────────────────────────────────────
type SetupForm = {
  mode: string;
  length: string;
  focusAreas: string[];
  allAreas: boolean;
  frameworkDomain: string;
  bigRockLens: string;
  school: string;
  teacherIdentifier: string;
  schoolLevel: string;
  gradeLevel: string;
  subjectArea: string;
  courseOrClass: string;
  observationDate: string;
};

// Default setup is a classroom instructional walk; every value here can be
// overridden under "Change setup".
const INSTRUCTIONAL_WALK_DEFAULTS: SetupForm = {
  mode: "classroom_instruction",
  length: "",
  focusAreas: [],
  allAreas: false,
  frameworkDomain: "instruction",
  bigRockLens: "none",
  school: "",
  teacherIdentifier: "",
  schoolLevel: "",
  gradeLevel: "",
  subjectArea: "",
  courseOrClass: "",
  observationDate: "",
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function WalkthroughSetup() {
  const [, setLocation] = useLocation();
  const [form, setForm] = useState<SetupForm>(INSTRUCTIONAL_WALK_DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [frameworkDomainError, setFrameworkDomainError] = useState<string | null>(null);
  const [showOptional, setShowOptional] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showFocusGuide, setShowFocusGuide] = useState(false);
  const [showDomainGuide, setShowDomainGuide] = useState(false);
  const [showLookFors, setShowLookFors] = useState(false);

  const sessionId = new URLSearchParams(window.location.search).get("sessionId");
  const [sessionClosed, setSessionClosed] = useState(false);
  const [sessionTitle, setSessionTitle] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    fetch(`/api/walkthrough-sessions/${sessionId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((session: { school?: string | null; observationType?: string | null; frameworkDomain?: string; equityFocusDomain?: string | null; bigRockLens?: string; status?: string; title?: string } | null) => {
        if (!session) return;
        if (session.status === "closed") { setSessionClosed(true); setSessionTitle(session.title ?? null); return; }
        setSessionTitle(session.title ?? null);
        setForm((prev) => ({
          ...prev,
          school: session.school ?? prev.school,
          mode: session.observationType ?? prev.mode,
          frameworkDomain: session.frameworkDomain ?? prev.frameworkDomain,
          focusAreas: session.equityFocusDomain ? parseFocusAreas(session.equityFocusDomain) : prev.focusAreas,
          bigRockLens: session.bigRockLens ?? prev.bigRockLens,
        }));
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // ── Category first, then focus areas ──────────────────────────────────────
  const categoryCounts = frameworkCountsByArea(form.frameworkDomain);
  const categoryLabel = FRAMEWORK_AREAS.find((fa) => fa.key === form.frameworkDomain)?.label ?? "";
  const totalCategoryCount = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
  const selectedLookForCount = form.allAreas
    ? totalCategoryCount
    : form.focusAreas.reduce((sum, key) => sum + (categoryCounts[key] ?? 0), 0);

  function chooseCategory(key: string) {
    const counts = frameworkCountsByArea(key);
    setForm((prev) => ({ ...prev, frameworkDomain: key, focusAreas: prev.focusAreas.filter((a) => (counts[a] ?? 0) > 0) }));
    setFrameworkDomainError(null);
    setError(null);
  }

  function toggleArea(key: string) {
    setForm((prev) => {
      const has = prev.focusAreas.includes(key);
      const next = has ? prev.focusAreas.filter((a) => a !== key) : [...prev.focusAreas, key].slice(0, MAX_FOCUS_AREAS);
      return { ...prev, allAreas: false, focusAreas: next };
    });
    setError(null);
  }

  function choiceStyle(selected: boolean, disabled: boolean): React.CSSProperties {
    return {
      display: "flex", alignItems: "center", gap: 10, padding: "11px 13px", borderRadius: 8,
      border: `1px solid ${selected ? BLUE_HERO : BORDER}`, background: selected ? "#eef5ee" : "#fff",
      cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.45 : 1,
      fontSize: "0.86rem", fontWeight: selected ? 600 : 400, color: TEXT_DARK, lineHeight: 1.35,
    };
  }

  function setField<K extends keyof SetupForm>(key: K, value: SetupForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
    if (key === "frameworkDomain") { setFrameworkDomainError(null); setShowLookFors(false); }
  }

  function handleSchoolChange(value: string) {
    const selectedSchool = SCHOOLS.find((school) => school.name === value);
    setForm((prev) => ({
      ...prev,
      school: value,
      schoolLevel: selectedSchool?.level ?? prev.schoolLevel,
    }));
    setError(null);
  }

  // Read-only summary of the current setup (defaults, session pre-fill, or overrides)
  const focusSummary = [
    OBSERVATION_TYPE_OPTIONS.find((o) => o.value === form.mode)?.label ?? "Observation type not set",
    `Framework: ${FRAMEWORK_AREAS.find((d) => d.key === form.frameworkDomain)?.label ?? "Not set"}`,
    form.bigRockLens && form.bigRockLens !== "none"
      ? `Lens: ${BIG_ROCK_LENS_OPTIONS.find((o) => o.value === form.bigRockLens)?.label ?? form.bigRockLens}`
      : null,
  ].filter(Boolean).join(" · ");

  // Non-classroom observation type while framework/focus are still the instructional defaults
  const showDefaultFocusHint =
    !!form.mode &&
    form.mode !== INSTRUCTIONAL_WALK_DEFAULTS.mode &&
    form.frameworkDomain === INSTRUCTIONAL_WALK_DEFAULTS.frameworkDomain;

  const requiredMissing = !form.mode || !form.length || !form.school || !form.teacherIdentifier || (!form.allAreas && form.focusAreas.length === 0) || !form.frameworkDomain;

  async function handleBegin(e: React.FormEvent) {
    e.preventDefault();
    if (!form.frameworkDomain) {
      setFrameworkDomainError("Please pick a framework category before continuing.");
    }
    if (!form.mode) {
      setShowAdvanced(true);
    }
    if (requiredMissing) {
      setError("Please complete all required fields before beginning.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const body = {
        mode:              form.mode,
        length:            form.length,
        focusDomain:       form.allAreas ? frameworkAreaKeys(form.frameworkDomain).join(",") : form.focusAreas.join(","),
        pairedWithDomain5: false,
        school:            form.school,
        teacherIdentifier: form.teacherIdentifier,
        schoolLevel:       form.schoolLevel   || null,
        gradeLevel:        form.gradeLevel    || null,
        subjectArea:       form.subjectArea   || null,
        courseOrClass:     form.courseOrClass || null,
        observationDate:   form.observationDate || null,
        bigRockLens:       form.bigRockLens,
        walkthroughPayload: {
          frameworkDomain: form.frameworkDomain || null,
          organizeBy: form.allAreas ? "framework" : "category_and_areas",
        },
        sessionId: sessionId ? Number(sessionId) : null,
        selectedIndicators: [],
        selectedWatchFors:  [],
        status: "draft",
      };
      const res = await fetch("/api/walkthroughs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        throw new Error(d.error ?? `HTTP ${res.status}`);
      }
      const created = (await res.json()) as { id: number };
      setLocation(`/walkthrough-tool/${created.id}/capture`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not create walkthrough. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f2ec", fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* ── Top bar ─────────────────────────────────────────────────────────── */}
      <div style={{ backgroundColor: "#fff", borderBottom: `3px solid ${BLUE_HERO}`, padding: "14px 20px", display: "flex", alignItems: "center", gap: "12px" }}>
        <Link href="/walkthrough-tool" style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "0.8rem", color: BLUE_HERO, textDecoration: "none", fontWeight: 600 }}>
          <ArrowLeft size={14} /> Back
        </Link>
        <div style={{ width: "1px", height: "18px", background: BORDER }} />
        <div>
          <div style={{ fontSize: "0.95rem", fontWeight: 700, color: BLUE_NAV, lineHeight: 1.2 }}>New Walkthrough</div>
          <div style={{ fontSize: "0.75rem", color: TEXT_MID }}>Set up your observation context</div>
        </div>
      </div>

      {/* ── Page content ────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "20px 16px 48px" }}>
        {sessionClosed && (
          <div style={{ backgroundColor: "#ede8df", border: "1px solid #c8bfb0", borderLeft: "4px solid #6b6560", borderRadius: "10px", padding: "24px 20px", textAlign: "center" }}>
            <Lock size={28} style={{ color: "#a39b8f", marginBottom: "12px" }} />
            <p style={{ fontWeight: 700, color: "#2a2a2a", fontSize: "1rem", margin: "0 0 6px" }}>This session is closed</p>
            <p style={{ fontSize: "0.84rem", color: "#5a4e3a", margin: "0 0 16px", lineHeight: 1.6 }}>
              {sessionTitle ? `"${sessionTitle}"` : "This group walkthrough session"} is closed for new walkthroughs. Reopen the session before adding new walkthroughs.
            </p>
            {sessionId && (
              <Link
                href={`/walkthrough-sessions/${sessionId}`}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: BLUE_HERO, color: "#fff", fontWeight: 700, fontSize: "0.86rem", padding: "10px 18px", borderRadius: "8px", textDecoration: "none" }}
              >
                Return to Session Dashboard
              </Link>
            )}
          </div>
        )}
        {!sessionClosed && (
        <form onSubmit={handleBegin} noValidate>

          {/* ── Purpose banner ─────────────────────────────────────────────── */}
          <div style={{ backgroundColor: GREEN_BG, border: `1px solid ${GREEN_BORDER}`, borderLeft: `4px solid #388e3c`, borderRadius: "8px", padding: "14px 16px", marginBottom: "12px", fontSize: "0.83rem", color: GREEN_DARK, lineHeight: 1.7 }}>
            <strong style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>
              This is a learning and coaching tool, not an evaluation tool.
            </strong>
            This walkthrough is set up for a classroom instructional walk. Add your visit length, school, teacher identifier, and focus areas, then begin. Need a different focus, a non-classroom observation, or a district priority lens? Use Change setup.
          </div>
          <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `4px solid ${BLUE_HERO}`, borderRadius: "8px", padding: "11px 16px", marginBottom: "20px", fontSize: "0.8rem", color: BLUE_NAV, lineHeight: 1.6, display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <Info size={13} style={{ flexShrink: 0, marginTop: "2px" }} />
            <span>Avoid drawing conclusions from a single moment. Use this tool to name evidence, generate questions, and identify what to learn next.</span>
          </div>

          {/* ── Section 1: Observation Context ──────────────────────────────── */}
          <SectionCard label="Observation Context">
            <div>
              <FieldLabel required>Visit Length</FieldLabel>
              <p className="wt-help" style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 7px", lineHeight: 1.5 }}>
                A quick walk is 10 to 15 minutes. A full observation stays longer and adds look-fors.
              </p>
              <select value={form.length} onChange={(e) => setField("length", e.target.value)} style={selectStyle()}>
                <option value="">Select a length…</option>
                {LENGTH_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {form.length === "quick_walk" && (
                <p style={{ fontSize: "0.76rem", color: TEXT_MID, marginTop: "5px", lineHeight: 1.5 }}>
                  Single domain. Two or three high-leverage indicators. Best for repeated visits or short coaching check-ins.
                </p>
              )}
              {form.length === "full_observation" && (
                <p style={{ fontSize: "0.76rem", color: TEXT_MID, marginTop: "5px", lineHeight: 1.5 }}>
                  Single domain or domain pair. Full indicator set. Best for coaching cycles, learning walks, and admin visits with depth.
                </p>
              )}
            </div>

            <div>
              <FieldLabel required>School</FieldLabel>
              <p className="wt-help" style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 7px", lineHeight: 1.5 }}>
                The school or setting you're visiting. School level fills in on its own.
              </p>
              <select value={form.school} onChange={(e) => handleSchoolChange(e.target.value)} style={selectStyle()}>
                <option value="">Select a school or context…</option>
                {SCHOOLS.map((school) => (
                  <option key={school.name} value={school.name}>{school.name}</option>
                ))}
              </select>
            </div>

            <div>
              <FieldLabel required>Teacher Identifier</FieldLabel>
              <p className="wt-help" style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 7px", lineHeight: 1.5 }}>
                Initials, a teacher code, or another local identifier. No student names or identifying details.
              </p>
              <input
                type="text"
                value={form.teacherIdentifier}
                onChange={(e) => setField("teacherIdentifier", e.target.value)}
                placeholder="Initials, role code, or pseudonym"
                style={inputStyle()}
                autoComplete="off"
              />
            </div>

          </SectionCard>

          {/* ── Focus Areas ─────────────────────────────────────────────────── */}
          <SectionCard label="What You'll Look For">
            <div className="wt-span-all">
              <FieldLabel required>1. Framework category</FieldLabel>
              <div className="wt-option-row wt-cols-4" role="radiogroup" aria-label="Framework category">
                {FRAMEWORK_AREAS.map((fa) => {
                  const selected = form.frameworkDomain === fa.key;
                  return (
                    <label key={fa.key} style={choiceStyle(selected, false)}>
                      <input type="radio" name="frameworkCategory" checked={selected} onChange={() => chooseCategory(fa.key)} style={{ accentColor: BLUE_HERO }} />
                      {fa.label}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="wt-span-all">
              <FieldLabel required>2. Focus areas</FieldLabel>
              <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 8px", lineHeight: 1.5 }}>
                Pick up to {MAX_FOCUS_AREAS}, or all of them. The number shows how many {categoryLabel || "category"} look-fors each area has.
              </p>
              <div className="wt-option-row" role="group" aria-label="Focus areas">
                {FOCUS_AREA_OPTIONS.map((area) => {
                  const count = categoryCounts[area.key] ?? 0;
                  const checked = !form.allAreas && form.focusAreas.includes(area.key);
                  const disabled = !form.frameworkDomain || count === 0 || (!checked && !form.allAreas && form.focusAreas.length >= MAX_FOCUS_AREAS);
                  return (
                    <label key={area.key} title={area.description} style={choiceStyle(checked, disabled)}>
                      <input type="checkbox" checked={checked} disabled={disabled} onChange={() => toggleArea(area.key)} style={{ accentColor: BLUE_HERO }} />
                      <span style={{ flex: 1 }}>{area.label}</span>
                      <span style={{ fontSize: "0.72rem", fontWeight: 700, color: count ? BLUE_HERO : TEXT_MID, background: count ? "#eef5ee" : "#f5f2ec", borderRadius: 999, padding: "2px 8px" }}>{count}</span>
                    </label>
                  );
                })}
              </div>
              <label style={{ ...choiceStyle(form.allAreas, !form.frameworkDomain), marginTop: 8 }}>
                <input type="checkbox" checked={form.allAreas} disabled={!form.frameworkDomain} onChange={() => setForm((prev) => ({ ...prev, allAreas: !prev.allAreas, focusAreas: [] }))} style={{ accentColor: BLUE_HERO }} />
                <span style={{ flex: 1 }}>All focus areas</span>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: BLUE_HERO, background: "#eef5ee", borderRadius: 999, padding: "2px 8px" }}>{totalCategoryCount}</span>
              </label>
              <p style={{ fontSize: "0.74rem", color: TEXT_MID, margin: "8px 0 0", lineHeight: 1.5 }}>
                {selectedLookForCount
                  ? `${selectedLookForCount} look-for${selectedLookForCount === 1 ? "" : "s"} on the capture screen.`
                  : "Areas with 0 don't have look-fors in this category."}
              </p>
            </div>
          </SectionCard>

          {/* ── Walk focus: derived setup summary + "Change setup" ───────────── */}
          <SectionCard label="Walk Focus">
            <div>
              <p style={{ fontSize: "0.85rem", color: TEXT_DARK, margin: 0, lineHeight: 1.6 }}>
                {focusSummary}
              </p>
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                aria-expanded={showAdvanced}
                style={{ display: "flex", alignItems: "center", gap: "5px", marginTop: "8px", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "0.8rem", color: BLUE_HERO, fontFamily: "inherit", fontWeight: 600 }}
              >
                {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {showAdvanced ? "Hide setup options" : "Change setup"}
              </button>
            </div>
          </SectionCard>

          {showAdvanced && (
          <>
          {/* ── Observation Type (advanced) ──────────────────────────────────── */}
          <SectionCard label="Observation Type">
            <div>
              <FieldLabel required>Observation Type</FieldLabel>
              <select value={form.mode} onChange={(e) => setField("mode", e.target.value)} style={selectStyle()}>
                <option value="">Select a type…</option>
                {OBSERVATION_TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {showDefaultFocusHint && (
                <p style={{ fontSize: "0.76rem", color: "#8a6e20", backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderRadius: "6px", padding: "7px 10px", margin: "8px 0 0", lineHeight: 1.5 }}>
                  The framework area is still set for a classroom instructional walk — check that it fits this observation type.
                </p>
              )}
            </div>
          </SectionCard>

          {/* ── Section 2: Instructional Framework Focus ───────────────── */}
          {/* Framework category is chosen in "What You'll Look For" above, so it is not repeated here. */}
          {SHOW_CATEGORY_IN_CHANGE_SETUP && (
          <SectionCard label="Instructional Framework Focus">

            {/* ── How to choose your focus (collapsible) ───────────────────── */}
            <div className="wt-span-all" style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `4px solid ${BLUE_HERO}`, borderRadius: "8px", overflow: "hidden" }}>
              <button
                type="button"
                onClick={() => setShowFocusGuide((v) => !v)}
                style={{ width: "100%", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px", padding: "11px 14px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}
              >
                <div>
                  <span style={{ fontSize: "0.82rem", fontWeight: 700, color: BLUE_NAV, display: "block" }}>How to choose your focus</span>
                  {!showFocusGuide && (
                    <span style={{ fontSize: "0.76rem", color: TEXT_MID, lineHeight: 1.5, display: "block", marginTop: "2px" }}>
                      Framework Area names what you are studying; a District Priority Lens adds focused prompts.
                    </span>
                  )}
                </div>
                {showFocusGuide ? <ChevronUp size={14} style={{ color: BLUE_HERO, flexShrink: 0, marginTop: "2px" }} /> : <ChevronDown size={14} style={{ color: BLUE_HERO, flexShrink: 0, marginTop: "2px" }} />}
              </button>
              {showFocusGuide && (
                <div style={{ padding: "0 14px 12px", fontSize: "0.8rem", color: BLUE_NAV, lineHeight: 1.65 }}>
                  All walkthroughs consider access and opportunity. Choose the Instructional Framework Area that names the practice you are studying.
                  <div style={{ marginTop: "7px" }}>
                    The <strong>District Priority Lens</strong> adds optional prompts about the student experience, access, and support within that area.
                  </div>
                  <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "4px" }}>
                    <div style={{ display: "flex", gap: "6px" }}><span style={{ fontWeight: 700, flexShrink: 0 }}>Framework Area</span><span style={{ color: TEXT_MID }}>— What are we looking at?</span></div>
                    <div style={{ display: "flex", gap: "6px" }}><span style={{ fontWeight: 700, flexShrink: 0 }}>District Priority Lens</span><span style={{ color: TEXT_MID }}>— Which optional prompts will deepen the observation?</span></div>
                  </div>
                </div>
              )}
            </div>

            {/* Instructional Framework Domain */}
            <div>
              <FieldLabel required>Framework Area</FieldLabel>
              <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 7px", lineHeight: 1.5 }}>
                Choose the Instructional Framework area that best matches the primary evidence you are collecting. This is the instructional anchor for the walkthrough.
              </p>
              <select value={form.frameworkDomain} onChange={(e) => setField("frameworkDomain", e.target.value)} style={selectStyle(!!frameworkDomainError)}>
                <option value="">Select a framework area…</option>
                {FRAMEWORK_AREAS.map((d) => (
                  <option key={d.key} value={d.key}>{d.label}</option>
                ))}
              </select>

              {/* Collapsible domain guide */}
              <button
                type="button"
                onClick={() => setShowDomainGuide((v) => !v)}
                style={{ display: "flex", alignItems: "center", gap: "5px", marginTop: "8px", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "0.75rem", color: BLUE_HERO, fontFamily: "inherit", fontWeight: 600 }}
              >
                {showDomainGuide ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                Which area should I choose?
              </button>
              {showDomainGuide && (
                <div style={{ marginTop: "6px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.74rem", color: TEXT_DARK, lineHeight: 1.5 }}>
                  {[
                    { label: "Environment", items: ["belonging", "routines", "representation", "materials", "restorative interactions", "safety and inclusion"] },
                    { label: "Planning", items: ["lesson design", "vocabulary", "resources", "collaborative planning", "standards-aligned tasks", "data-informed preparation"] },
                    { label: "Instruction", items: ["learning targets", "lesson flow", "scaffolds", "student discourse", "rigor", "cultural and linguistic relevance", "student choice"] },
                    { label: "Assessment", items: ["checks for understanding", "feedback", "rubrics", "data use", "progress tracking", "revision", "ways students demonstrate learning"] },
                  ].map(({ label, items }) => (
                    <div key={label} style={{ marginBottom: "5px" }}>
                      <span style={{ fontWeight: 700, color: BLUE_NAV }}>Choose {label}</span> if you are mostly looking at:{" "}
                      <span style={{ color: TEXT_MID }}>{items.join(", ")}.</span>
                    </div>
                  ))}
                </div>
              )}
              {form.frameworkDomain && (() => {
                const d = FRAMEWORK_AREAS.find((fd) => fd.key === form.frameworkDomain);
                return d ? (
                  <div style={{ marginTop: "6px" }}>
                    <p style={{ fontSize: "0.73rem", color: TEXT_MID, margin: "0 0 5px", lineHeight: 1.45 }}>
                      {d.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowLookFors((v) => !v)}
                      style={{ display: "flex", alignItems: "center", gap: "5px", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "0.75rem", color: BLUE_HERO, fontFamily: "inherit", fontWeight: 600 }}
                    >
                      {showLookFors ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      {showLookFors ? `Hide framework look-fors for ${d.label}` : `View framework look-fors for ${d.label}`}
                    </button>
                    {!showLookFors && (
                      <p style={{ fontSize: "0.71rem", color: TEXT_MID, margin: "2px 0 0 18px", lineHeight: 1.4 }}>
                        Reference the district's look-for codes for this framework area.
                      </p>
                    )}
                    {showLookFors && (
                      <div style={{ marginTop: "6px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "8px 10px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                          {d.lookFors.map((lf) => (
                            <div key={lf.code} style={{ display: "flex", gap: "7px", alignItems: "baseline", fontSize: "0.74rem", lineHeight: 1.4, color: TEXT_DARK }}>
                              <span style={{ flexShrink: 0, fontFamily: "monospace", fontSize: "0.68rem", fontWeight: 800, color: "#fff", backgroundColor: BLUE_HERO, borderRadius: "3px", padding: "1px 5px" }}>{lf.code}</span>
                              <span>{lf.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null;
              })()}
              {frameworkDomainError && (
                <p style={{ fontSize: "0.78rem", color: RED, marginTop: "5px", display: "flex", alignItems: "center", gap: "5px" }}>
                  <AlertTriangle size={12} style={{ flexShrink: 0 }} />
                  {frameworkDomainError}
                </p>
              )}
              <p style={{ fontSize: "0.72rem", color: TEXT_MID, marginTop: "6px", lineHeight: 1.45 }}>
                Surfaces look-for codes, student voice prompts, and evidence structure in the capture screen.
              </p>
            </div>

          </SectionCard>
          )}

          {/* ── Section 3: Optional District Priority Lens ───────────────────── */}
          <SectionCard label="Optional District Priority Lens">
            <div>
              <p style={{ fontSize: "0.8rem", color: TEXT_MID, margin: "0 0 12px", lineHeight: 1.6 }}>
                Select one optional lens to deepen the walkthrough. The lens adds focused prompts; it does not replace the district's full implementation tools for that initiative.
              </p>
              <div className="wt-option-row">
                {(BIG_ROCK_LENS_OPTIONS as BigRockLensOption[]).map((opt) => {
                  const isNowAvailable = true;
                  const isDisabled = !!opt.disabled;
                  const displayLabel = opt.label;

                  return (
                    <label
                      key={opt.value}
                      style={{
                        display: "flex", alignItems: "center", gap: "10px",
                        padding: "10px 13px", borderRadius: "8px",
                        border: `1px solid ${form.bigRockLens === opt.value ? BLUE_HERO : BORDER}`,
                        backgroundColor: isDisabled ? "#f5f2ec" : form.bigRockLens === opt.value ? "#eef5ee" : "#fff",
                        cursor: isDisabled ? "not-allowed" : "pointer",
                        opacity: isDisabled ? 0.6 : 1,
                      }}
                    >
                      <input
                        type="radio"
                        name="bigRockLens"
                        value={opt.value}
                        checked={form.bigRockLens === opt.value}
                        disabled={isDisabled}
                        onChange={(e) => setField("bigRockLens", e.target.value)}
                        style={{ accentColor: BLUE_HERO, width: "16px", height: "16px", flexShrink: 0 }}
                      />
                      <span style={{ fontSize: "0.87rem", fontWeight: form.bigRockLens === opt.value ? 700 : 400, color: isDisabled ? TEXT_MID : TEXT_DARK }}>
                        {displayLabel}
                      </span>
                      {!isNowAvailable && opt.comingSoon && (
                        <span style={{ fontSize: "0.68rem", color: TEXT_MID, backgroundColor: "#ede8df", border: `1px solid ${BORDER}`, borderRadius: "4px", padding: "1px 6px", marginLeft: "auto", flexShrink: 0 }}>
                          Coming soon
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
              {form.bigRockLens === "mtss" && (
                <div style={{ marginTop: "10px", backgroundColor: PURPLE_BG, border: `1px solid ${PURPLE_BORDER}`, borderLeft: `3px solid ${PURPLE}`, borderRadius: "6px", padding: "10px 13px", fontSize: "0.77rem", color: "#8a3f22", lineHeight: 1.6 }}>
                  MTSS lens will surface its focus areas in the capture screen, and each area supports per-card evidence notes.
                </div>
              )}
              {form.bigRockLens === "plc" && (
                <div style={{ marginTop: "10px", backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `3px solid ${BLUE_HERO}`, borderRadius: "6px", padding: "10px 13px", fontSize: "0.77rem", color: BLUE_NAV, lineHeight: 1.6 }}>
                  PLC lens will surface its focus areas in the capture screen, and each area supports per-card evidence notes.
                </div>
              )}
            </div>
          </SectionCard>
          </>
          )}

          {/* ── Privacy reminder ─────────────────────────────────────────────── */}
          <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "8px", padding: "13px 16px", marginBottom: "16px", fontSize: "0.81rem", color: "#8a6e20", lineHeight: 1.65 }}>
            <strong style={{ display: "block", marginBottom: "3px" }}>Privacy reminder</strong>
            Do not include student names, IEP details, discipline history, or other personally identifying information in any field.
          </div>

          {/* ── Optional fields (collapsible) ───────────────────────────────── */}
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", marginBottom: "24px", overflow: "hidden" }}>
            <button
              type="button"
              onClick={() => setShowOptional((v) => !v)}
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}
            >
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: TEXT_DARK }}>
                Additional details{" "}
                <span style={{ fontWeight: 400, color: TEXT_MID, marginLeft: "6px", fontSize: "0.78rem" }}>(optional)</span>
              </span>
              {showOptional ? <ChevronUp size={16} style={{ color: TEXT_MID }} /> : <ChevronDown size={16} style={{ color: TEXT_MID }} />}
            </button>

            {showOptional && (
              <div className="wt-field-grid" style={{ padding: "0 18px 20px", borderTop: `1px solid ${BORDER}`, paddingTop: "16px" }}>
                <div>
                  <FieldLabel>School Level</FieldLabel>
                  <select value={form.schoolLevel} onChange={(e) => setField("schoolLevel", e.target.value)} style={selectStyle()}>
                    <option value="">Select…</option>
                    {SCHOOL_LEVEL_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                  <p style={{ fontSize: "0.74rem", color: TEXT_MID, marginTop: "5px", lineHeight: 1.5 }}>
                    Auto-filled from the school selection when available.
                  </p>
                </div>
                <div>
                  <FieldLabel>Grade Level</FieldLabel>
                  <input type="text" value={form.gradeLevel} onChange={(e) => setField("gradeLevel", e.target.value)} placeholder="e.g. 3rd, 9th, Mixed K-2" style={inputStyle()} />
                </div>
                <div>
                  <FieldLabel>Subject Area</FieldLabel>
                  <input type="text" value={form.subjectArea} onChange={(e) => setField("subjectArea", e.target.value)} placeholder="e.g. ELA, Math, Science" style={inputStyle()} />
                </div>
                <div>
                  <FieldLabel>Course or Class</FieldLabel>
                  <input type="text" value={form.courseOrClass} onChange={(e) => setField("courseOrClass", e.target.value)} placeholder="e.g. AP English, Algebra I" style={inputStyle()} />
                </div>
                <div>
                  <FieldLabel>Observation Date</FieldLabel>
                  <input type="date" value={form.observationDate} onChange={(e) => setField("observationDate", e.target.value)} style={inputStyle()} />
                </div>
              </div>
            )}
          </div>

          {/* ── Error ────────────────────────────────────────────────────────── */}
          {error && (
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", backgroundColor: RED_BG, border: `1px solid #f5c6c6`, borderLeft: `4px solid ${RED}`, borderRadius: "8px", padding: "12px 16px", marginBottom: "16px", fontSize: "0.84rem", color: RED, lineHeight: 1.5 }}>
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "2px" }} />
              <span>{error}</span>
            </div>
          )}

          {/* ── Submit ───────────────────────────────────────────────────────── */}
          <button
            type="submit"
            disabled={saving}
            style={{
              width: "100%", padding: "14px", borderRadius: "9px",
              backgroundColor: saving ? "#a39b8f" : BLUE_HERO,
              color: "#fff", fontWeight: 700, fontSize: "1rem",
              border: "none", cursor: saving ? "not-allowed" : "pointer",
              fontFamily: "inherit", display: "flex", alignItems: "center",
              justifyContent: "center", gap: "8px",
            }}
          >
            {saving && <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />}
            {saving ? "Creating walkthrough…" : "Begin Walkthrough"}
          </button>

        </form>
        )}
      </div>
    </div>
  );
}
