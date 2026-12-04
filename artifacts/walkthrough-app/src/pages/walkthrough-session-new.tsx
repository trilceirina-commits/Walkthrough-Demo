import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Loader2, AlertTriangle, ArrowLeft } from "lucide-react";
import {
  OBSERVATION_TYPE_OPTIONS,
  BIG_ROCK_LENS_OPTIONS,
  FRAMEWORK_AREAS,
  type BigRockLensOption,
} from "../data/walkthrough-content";
import { FOCUS_AREA_OPTIONS } from "../data/walkthrough-focus";
import { SCHOOLS } from "../lib/schools";

const BLUE_NAV    = "#1a3869";
const BLUE_HERO   = "#1d5296";
const BORDER      = "#e2e8f0";
const TEXT_DARK   = "#1e293b";
const TEXT_MID    = "#475569";
const RED         = "#c62828";
const AMBER       = "#b45309";
const AMBER_BG    = "#fffbeb";
const AMBER_BORDER = "#f0d080";
const PURPLE      = "#5c35a0";
const PURPLE_BG   = "#f5f1fc";
const PURPLE_BORDER = "#c4b3e8";


function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label style={{ display: "block", fontWeight: 700, fontSize: "0.82rem", color: TEXT_DARK, marginBottom: "6px" }}>
      {children}
      {required && <span style={{ color: RED, marginLeft: "3px" }}>*</span>}
    </label>
  );
}

function selectStyle(invalid?: boolean): React.CSSProperties {
  return {
    width: "100%", padding: "9px 11px", borderRadius: "7px", fontSize: "0.87rem",
    border: `1px solid ${invalid ? RED : BORDER}`, backgroundColor: "#fff",
    color: TEXT_DARK, fontFamily: "inherit",
  };
}

function inputStyle(): React.CSSProperties {
  return {
    width: "100%", padding: "9px 11px", borderRadius: "7px", fontSize: "0.87rem",
    border: `1px solid ${BORDER}`, backgroundColor: "#fff", color: TEXT_DARK,
    fontFamily: "inherit", boxSizing: "border-box",
  };
}

function textareaStyle(): React.CSSProperties {
  return {
    width: "100%", padding: "9px 11px", borderRadius: "7px", fontSize: "0.87rem",
    border: `1px solid ${BORDER}`, backgroundColor: "#fff", color: TEXT_DARK,
    fontFamily: "inherit", resize: "vertical" as const, minHeight: "80px",
    boxSizing: "border-box",
  };
}

function SectionCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", marginBottom: "20px", overflow: "hidden" }}>
      <div style={{ backgroundColor: "#f8fafc", borderBottom: `1px solid ${BORDER}`, padding: "11px 18px" }}>
        <span style={{ fontSize: "0.76rem", fontWeight: 800, color: BLUE_NAV, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>{label}</span>
      </div>
      <div style={{ padding: "18px 18px", display: "flex", flexDirection: "column" as const, gap: "16px" }}>
        {children}
      </div>
    </div>
  );
}

type SessionForm = {
  title: string;
  school: string;
  observationType: string;
  focusArea: string;
  frameworkDomain: string;
  bigRockLens: string;
  purposeNotes: string;
};

const EMPTY: SessionForm = {
  title: "", school: "", observationType: "", focusArea: "", frameworkDomain: "",
  bigRockLens: "none", purposeNotes: "",
};

export default function WalkthroughSessionNew() {
  const [, setLocation] = useLocation();
  const [form, setForm] = useState<SessionForm>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setField<K extends keyof SessionForm>(key: K, value: SessionForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  const requiredMissing = !form.title.trim() || !form.focusArea || !form.frameworkDomain;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (requiredMissing) { setError("Please complete all required fields before continuing."); return; }
    setSaving(true);
    setError(null);
    try {
      const body = {
        title: form.title.trim(),
        school: form.school || null,
        observationType: form.observationType || null,
        frameworkDomain: form.frameworkDomain,
        equityFocusDomain: form.focusArea,
        pairedWithDomain5: false,
        bigRockLens: form.bigRockLens,
        purposeNotes: form.purposeNotes.trim() || null,
      };
      const res = await fetch("/api/walkthrough-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        throw new Error(d.error ?? `HTTP ${res.status}`);
      }
      const created = (await res.json()) as { id: number };
      setLocation(`/walkthrough-sessions/${created.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSaving(false);
    }
  }

  return (
    <div style={{ background: "#f5f7fa", minHeight: "100%", fontFamily: "'Open Sans', Arial, sans-serif" }}>
      {/* ── Header ── */}
      <div style={{ backgroundColor: "#fff", borderBottom: `3px solid ${BLUE_HERO}`, padding: "16px clamp(16px, 5vw, 48px)" }}>
        <div style={{ maxWidth: "600px", margin: "0 auto", display: "flex", alignItems: "center", gap: "12px" }}>
          <Link href="/walkthrough-sessions" style={{ color: TEXT_MID, display: "flex", alignItems: "center" }}>
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div style={{ fontSize: "0.95rem", fontWeight: 700, color: BLUE_NAV, lineHeight: 1.2 }}>New Group Walkthrough Session</div>
            <div style={{ fontSize: "0.75rem", color: TEXT_MID }}>Set up a shared learning walk</div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: "600px", margin: "0 auto", padding: "20px 16px 48px" }}>
        <form onSubmit={handleSubmit} noValidate>

          {/* Guardrail */}
          <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", fontSize: "0.8rem", color: "#7c5c10", lineHeight: 1.65 }}>
            Group walkthrough sessions are designed for collective learning and coaching. Session patterns should not be used to rank teachers, compare observers, or evaluate individual classrooms.
          </div>

          {/* ── Section 1: Session Context ── */}
          <SectionCard label="Session Context">
            <div>
              <FieldLabel required>Session Title</FieldLabel>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder="e.g. Spring Learning Walk — Environment Focus"
                style={inputStyle()}
                autoComplete="off"
              />
              <p style={{ fontSize: "0.74rem", color: TEXT_MID, marginTop: "5px", lineHeight: 1.5 }}>
                Use a name that helps observers understand the purpose and context.
              </p>
            </div>

            <div>
              <FieldLabel>School</FieldLabel>
              <select value={form.school} onChange={(e) => setField("school", e.target.value)} style={selectStyle()}>
                <option value="">Select a school or context…</option>
                {SCHOOLS.map(({ name: s }) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <FieldLabel>Observation Type</FieldLabel>
              <select value={form.observationType} onChange={(e) => setField("observationType", e.target.value)} style={selectStyle()}>
                <option value="">Select a type…</option>
                {OBSERVATION_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </SectionCard>

          {/* ── Section 2: Instructional Focus ── */}
          <SectionCard label="Instructional Framework Focus">
            <div>
              <FieldLabel required>Framework Area</FieldLabel>
              <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 7px", lineHeight: 1.5 }}>
                Choose the Instructional Framework area that anchors this session.
              </p>
              <select value={form.frameworkDomain} onChange={(e) => setField("frameworkDomain", e.target.value)} style={selectStyle(!form.frameworkDomain && !!error)}>
                <option value="">Select a framework area…</option>
                {FRAMEWORK_AREAS.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
              </select>
            </div>

            <div>
              <FieldLabel required>Focus Area</FieldLabel>
              <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 7px", lineHeight: 1.5 }}>
                Choose the one area you'll look closely at across this session's visits. The look-fors, watch-fors, and reflection on the capture screen come from this area.
              </p>
              <select value={form.focusArea} onChange={(e) => setField("focusArea", e.target.value)} style={selectStyle(!form.focusArea && !!error)}>
                <option value="">Select a focus area…</option>
                {FOCUS_AREA_OPTIONS.map((a) => <option key={a.key} value={a.key}>{a.label}</option>)}
              </select>
              {form.focusArea && (
                <p style={{ fontSize: "0.74rem", color: TEXT_MID, marginTop: "5px", lineHeight: 1.5 }}>
                  {FOCUS_AREA_OPTIONS.find((a) => a.key === form.focusArea)?.description}
                </p>
              )}
            </div>

            {/* District Priority Lens */}
            <div>
              <FieldLabel>Optional District Priority Lens</FieldLabel>
              <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 10px", lineHeight: 1.5 }}>
                Select one optional lens to add focused prompts to each observer's capture screen.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {(BIG_ROCK_LENS_OPTIONS as BigRockLensOption[]).map((opt) => (
                  <label
                    key={opt.value}
                    style={{
                      display: "flex", alignItems: "center", gap: "10px", padding: "10px 13px",
                      borderRadius: "8px", border: `1px solid ${form.bigRockLens === opt.value ? BLUE_HERO : BORDER}`,
                      backgroundColor: opt.disabled ? "#f8fafc" : form.bigRockLens === opt.value ? "#f0f5ff" : "#fff",
                      cursor: opt.disabled ? "not-allowed" : "pointer", opacity: opt.disabled ? 0.6 : 1,
                    }}
                  >
                    <input
                      type="radio" name="bigRockLens" value={opt.value}
                      checked={form.bigRockLens === opt.value} disabled={opt.disabled}
                      onChange={(e) => setField("bigRockLens", e.target.value)}
                      style={{ accentColor: BLUE_HERO, width: "16px", height: "16px", flexShrink: 0 }}
                    />
                    <span style={{ fontSize: "0.87rem", fontWeight: form.bigRockLens === opt.value ? 700 : 400, color: opt.disabled ? TEXT_MID : TEXT_DARK }}>
                      {opt.label}
                    </span>
                    {opt.comingSoon && (
                      <span style={{ fontSize: "0.68rem", color: TEXT_MID, backgroundColor: "#f1f5f9", border: `1px solid ${BORDER}`, borderRadius: "4px", padding: "1px 6px", marginLeft: "auto", flexShrink: 0 }}>
                        Coming soon
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>
          </SectionCard>

          {/* ── Section 3: Purpose Notes ── */}
          <SectionCard label="Session Purpose">
            <div>
              <FieldLabel>Purpose Notes</FieldLabel>
              <textarea
                value={form.purposeNotes}
                onChange={(e) => setField("purposeNotes", e.target.value)}
                placeholder="Describe the purpose, context, or guiding questions for this session…"
                style={textareaStyle()}
              />
              <p style={{ fontSize: "0.74rem", color: TEXT_MID, marginTop: "5px", lineHeight: 1.5 }}>
                Optional. Shared with all observers in this session.
              </p>
            </div>
          </SectionCard>

          {/* Error */}
          {error && (
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", backgroundColor: "#fff5f5", border: "1px solid #f5c6c6", borderLeft: `4px solid ${RED}`, borderRadius: "8px", padding: "12px 16px", marginBottom: "16px", fontSize: "0.84rem", color: RED, lineHeight: 1.5 }}>
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "2px" }} />
              <span>{error}</span>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: "flex", gap: "12px" }}>
            <Link
              href="/walkthrough-sessions"
              style={{ flex: 1, padding: "13px", borderRadius: "9px", border: `2px solid ${BORDER}`, backgroundColor: "#fff", color: TEXT_DARK, fontWeight: 700, fontSize: "0.95rem", textAlign: "center", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              style={{ flex: 2, padding: "13px", borderRadius: "9px", backgroundColor: saving ? "#90a4c4" : BLUE_HERO, color: "#fff", fontWeight: 700, fontSize: "0.95rem", border: "none", cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
            >
              {saving && <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />}
              {saving ? "Creating session…" : "Create Session"}
            </button>
          </div>

        </form>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
