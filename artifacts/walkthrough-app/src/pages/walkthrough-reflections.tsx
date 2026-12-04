import { useState, useEffect, useCallback, useMemo } from "react";
import { CopyTextButton } from "../components/CopyTextButton";
import { focusAreasLabel, parseFocusAreas, walkthroughFocusTitle } from "../data/walkthrough-content";
import { Link } from "wouter";
import {
  Loader2, CheckCircle2, AlertTriangle, RefreshCw, ClipboardList,
  Eye, X, Pencil, Sparkles, Plus, BookOpen,
  MessageSquare, FileText, BarChart2, Search, Filter, Printer,
} from "lucide-react";
import {
  MODE_OPTIONS, LENGTH_OPTIONS, DOMAIN_OPTIONS,
  MODE_LABEL, LENGTH_LABEL, DOMAIN_LABEL,
  FRAMEWORK_DOMAIN_LABEL, FRAMEWORK_AREAS,
  BIG_ROCK_LENS_OPTIONS, OBSERVATION_TYPE_OPTIONS,
  DEVELOPMENTAL_REFLECTION_OPTIONS,
} from "../data/walkthrough-content";
import { SCHOOLS } from "../lib/schools";

// ─── Brand ────────────────────────────────────────────────────────────────────
const BLUE_NAV     = "#2f4f2f";
const BLUE_HERO    = "#3a6e3a";
const BLUE_LIGHT   = "#c8bfb0";
const BORDER       = "#ddd8ce";
const TEXT_DARK    = "#1a1a1a";
const TEXT_MID     = "#5a4e3a";
const GREEN        = "#3a6e3a";
const GREEN_BG     = "#eef5ee";
const GREEN_BORDER = "#c4d9c4";
const RED          = "#c62828";
const RED_BG       = "#fff5f5";
const AMBER        = "#b45309";
const AMBER_BG     = "#fdf8ec";
const AMBER_BORDER = "#e3cf98";
const PURPLE       = "#b85c38";
const PURPLE_BG    = "#faf3ef";
const PURPLE_BORDER = "#e0c4b6";

// ─── Local options ────────────────────────────────────────────────────────────
const SCHOOL_LEVEL_OPTIONS = [
  { value: "elementary",        label: "Elementary" },
  { value: "middle",            label: "Middle" },
  { value: "high",              label: "High" },
  { value: "district_or_other", label: "District / Other" },
];


function makeMap(opts: { value: string; label: string }[]) {
  return Object.fromEntries(opts.map((o) => [o.value, o.label]));
}
const SCHOOL_LEVEL_LABEL = makeMap(SCHOOL_LEVEL_OPTIONS);

function labelFor(map: Record<string, string>, value: string | null | undefined): string {
  if (!value) return "—";
  return map[value] ?? value;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────
type FormState = {
  mode: string; length: string; focusDomain: string;
  pairedWithDomain5: boolean; school: string; schoolLevel: string;
  teacherIdentifier: string; gradeLevel: string; subjectArea: string;
  courseOrClass: string; evidenceNotes: string; domainNotes: string;
  nextStepNotes: string; internalNotes: string;
};

type WalkthroughRow = {
  id: number; status: string; mode: string; length: string;
  focusDomain: string; school: string | null;
  teacherIdentifier: string | null; gradeLevel: string | null;
  subjectArea: string | null; createdAt: string;
  aiSummary?: string | null;
  bigRockLens?: string | null;
  walkthroughPayload?: Record<string, unknown> | null;
  sessionId?: number | null;
  sessionTitle?: string | null;
};

type CapturedIndicator = { id: string; label: string; type: string; state: "affirmed" | "watch_for"; note: string; };
type CapturedWatchFor  = { id: string; label: string; type: string; note: string; };

type WalkthroughDetail = {
  id: number; status: string; mode: string; length: string;
  focusDomain: string; pairedWithDomain5: boolean;
  school: string | null; schoolLevel: string | null;
  teacherIdentifier: string | null; gradeLevel: string | null;
  subjectArea: string | null; courseOrClass: string | null;
  observationDate: string | null; observationStartedAt: string | null; observationEndedAt: string | null;
  selectedIndicators: CapturedIndicator[] | null;
  selectedWatchFors: CapturedWatchFor[] | null;
  domainNotes: string | null; evidenceNotes: string | null;
  nextStepNotes: string | null; internalNotes: string | null;
  aiSummary: string | null; submittedAt: string | null; createdAt: string;
  bigRockLens: string | null;
  walkthroughPayload: Record<string, unknown> | null;
};

const EMPTY: FormState = {
  mode: "", length: "", focusDomain: "", pairedWithDomain5: false,
  school: "", schoolLevel: "", teacherIdentifier: "", gradeLevel: "",
  subjectArea: "", courseOrClass: "", evidenceNotes: "",
  domainNotes: "", nextStepNotes: "", internalNotes: "",
};

function detailToForm(d: WalkthroughDetail): FormState {
  return {
    mode: d.mode ?? "", length: d.length ?? "",
    focusDomain: d.focusDomain ?? "", pairedWithDomain5: d.pairedWithDomain5 ?? false,
    school: d.school ?? "", schoolLevel: d.schoolLevel ?? "",
    teacherIdentifier: d.teacherIdentifier ?? "", gradeLevel: d.gradeLevel ?? "",
    subjectArea: d.subjectArea ?? "", courseOrClass: d.courseOrClass ?? "",
    evidenceNotes: d.evidenceNotes ?? "", domainNotes: d.domainNotes ?? "",
    nextStepNotes: d.nextStepNotes ?? "", internalNotes: d.internalNotes ?? "",
  };
}

// ─── Form field primitives ────────────────────────────────────────────────────
function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {

  return (
    <label style={{ display: "block", fontWeight: 600, fontSize: "0.8rem", color: TEXT_DARK, marginBottom: "5px" }}>
      {children}{required && <span style={{ color: RED, marginLeft: "3px" }}>*</span>}
    </label>
  );
}

function inputSt(): React.CSSProperties {
  return { width: "100%", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "8px 11px", fontSize: "0.88rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", outline: "none", boxSizing: "border-box" };
}
function selectSt(): React.CSSProperties { return { ...inputSt(), cursor: "pointer" }; }
function textareaSt(rows = 4): React.CSSProperties { return { ...inputSt(), resize: "vertical", minHeight: `${rows * 1.6}rem` }; }

function FormSectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px", marginTop: "24px" }}>
      <div style={{ width: "22px", height: "3px", backgroundColor: BLUE_HERO, flexShrink: 0 }} />
      <span style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.07em" }}>
        {children}
      </span>
    </div>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const isDraft = status === "draft";
  return (
    <span style={{
      display: "inline-block", padding: "2px 9px", borderRadius: "999px",
      fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.04em", textTransform: "capitalize",
      backgroundColor: isDraft ? "#eef5ee" : GREEN_BG,
      color: isDraft ? BLUE_NAV : GREEN,
      border: `1px solid ${isDraft ? BLUE_LIGHT : "#c4d9c4"}`,
    }}>
      {status}
    </span>
  );
}

function MetricCard({
  label,
  value,
  helper,
  accent = BLUE_HERO,
}: {
  label: string;
  value: string | number;
  helper: string;
  accent?: string;
}) {
  return (
    <div
      style={{
        backgroundColor: "#fff",
        border: `1px solid ${BORDER}`,
        borderTop: `3px solid ${accent}`,
        borderRadius: "10px",
        padding: "16px 18px",
        minHeight: "104px",
      }}
    >
      <div
        style={{
          fontSize: "0.68rem",
          color: TEXT_MID,
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom: "8px",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: typeof value === "number" ? "1.45rem" : "1rem",
          lineHeight: typeof value === "number" ? 1.1 : 1.3,
          color: BLUE_NAV,
          fontWeight: 800,
          marginBottom: "8px",
          wordBreak: "normal",
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: "0.76rem", color: TEXT_MID, lineHeight: 1.5 }}>
        {helper}
      </div>
    </div>
  );
}

// ─── Detail field helpers ─────────────────────────────────────────────────────
function DetailRow({ label: l, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(120px,160px) 1fr", gap: "8px", padding: "9px 0", borderBottom: `1px solid ${BORDER}`, alignItems: "start", fontSize: "0.85rem" }}>
      <span style={{ color: TEXT_MID, fontWeight: 600, fontSize: "0.78rem", paddingTop: "1px" }}>{l}</span>
      <span style={{ color: TEXT_DARK, lineHeight: 1.6, minWidth: 0, wordBreak: "break-word" }}>{value ?? "—"}</span>
    </div>
  );
}

function DetailBlock({ label: l, value }: { label: string; value: string | null | undefined }) {
  return (
    <div style={{ marginBottom: "16px" }}>
      <div style={{ color: TEXT_MID, fontWeight: 600, fontSize: "0.78rem", marginBottom: "6px" }}>{l}</div>
      {value ? (
        <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "12px 14px", fontSize: "0.85rem", color: TEXT_DARK, lineHeight: 1.7, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
          {value}
        </div>
      ) : (
        <span style={{ color: "#a39b8f", fontSize: "0.85rem", fontStyle: "italic" }}>Not recorded</span>
      )}
    </div>
  );
}


function FormattedAiOutput({ text }: { text: string }) {
  const sections = text
    .split(/\n(?=\d+\. [A-Z])/)
    .map((section) => section.trim())
    .filter(Boolean);

  if (sections.length <= 1) {
    return (
      <div
        style={{
          backgroundColor: "#f5f2ec",
          border: `1px solid ${BORDER}`,
          borderRadius: "8px",
          padding: "18px 20px",
          fontSize: "0.85rem",
          color: TEXT_DARK,
          lineHeight: 1.85,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {text}
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#fff",
        border: `1px solid ${BORDER}`,
        borderRadius: "8px",
        padding: "18px 20px",
        fontSize: "0.85rem",
        color: TEXT_DARK,
        lineHeight: 1.85,
        wordBreak: "break-word",
      }}
    >
      {sections.map((section, idx) => {
        const newlineIdx = section.indexOf("\n");
        const heading = newlineIdx === -1 ? section.trim() : section.slice(0, newlineIdx).trim();
        const body = newlineIdx === -1 ? "" : section.slice(newlineIdx + 1).trim();

        return (
          <div
            key={`${heading}-${idx}`}
            style={{
              marginBottom: idx < sections.length - 1 ? "18px" : 0,
              paddingBottom: idx < sections.length - 1 ? "18px" : 0,
              borderBottom: idx < sections.length - 1 ? `1px solid ${BORDER}` : "none",
            }}
          >
            <div
              style={{
                fontSize: "0.74rem",
                fontWeight: 800,
                color: BLUE_HERO,
                textTransform: "uppercase",
                letterSpacing: "0.07em",
                marginBottom: "6px",
              }}
            >
              {heading}
            </div>
            {body && (
              <div
                style={{
                  whiteSpace: "pre-wrap",
                  color: TEXT_DARK,
                  lineHeight: 1.85,
                }}
              >
                {body}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}


// ─── Detail panel ─────────────────────────────────────────────────────────────
function WalkthroughDetailPanel({
  detail, loading, error, onClose, onEdit, editingId,
  onGenerateSummary, summaryLoading, summaryError,
  onGenerateCoachingGuide, coachingLoading, coachingError, coachingGuide,
}: {
  detail: WalkthroughDetail | null; loading: boolean; error: string | null;
  onClose: () => void; onEdit: (d: WalkthroughDetail) => void; editingId: number | null;
  onGenerateSummary: (id: number) => void; summaryLoading: boolean; summaryError: string | null;
  onGenerateCoachingGuide: (id: number) => void; coachingLoading: boolean; coachingError: string | null; coachingGuide: string | undefined;
}) {
  const isBeingEdited = detail !== null && editingId === detail.id;

  return (
    <div style={{ backgroundColor: "#fff", border: `1px solid ${isBeingEdited ? AMBER_BORDER : BORDER}`, borderTop: `3px solid ${isBeingEdited ? AMBER : BLUE_HERO}`, borderRadius: "10px", overflow: "hidden" }}>
      {/* Panel header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", padding: "14px 20px", borderBottom: `1px solid ${BORDER}`, backgroundColor: isBeingEdited ? AMBER_BG : "#f5f2ec" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {isBeingEdited ? <Pencil size={14} style={{ color: AMBER }} /> : <Eye size={14} style={{ color: BLUE_HERO }} />}
          <span style={{ fontWeight: 700, fontSize: "0.85rem", color: BLUE_NAV }}>
            {loading ? "Loading…" : detail ? `Walkthrough #${detail.id}` : "Detail"}
          </span>
          {detail && !loading && <StatusBadge status={detail.status} />}
          {isBeingEdited && <span style={{ fontSize: "0.72rem", fontWeight: 700, color: AMBER, letterSpacing: "0.04em" }}>EDITING</span>}
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          {detail && !loading && detail.status === "draft" && !isBeingEdited && (
            <button type="button" onClick={() => onEdit(detail)}
              style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderRadius: "6px", padding: "5px 12px", fontSize: "0.78rem", fontWeight: 600, color: AMBER, cursor: "pointer", fontFamily: "inherit" }}>
              <Pencil size={11} /> Edit Draft
            </button>
          )}
          {detail && !loading && detail.status === "draft" && (
            <Link href={`/walkthrough-tool/${detail.id}/capture`}
              style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: BLUE_HERO, color: "#fff", border: "none", borderRadius: "6px", padding: "5px 12px", fontSize: "0.78rem", fontWeight: 600, textDecoration: "none" }}>
              Continue Capture →
            </Link>
          )}
          <button type="button" onClick={onClose}
            style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "transparent", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "5px 12px", fontSize: "0.78rem", fontWeight: 600, color: TEXT_MID, cursor: "pointer", fontFamily: "inherit" }}>
            <X size={12} /> Close
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: "flex", alignItems: "center", gap: "10px", color: TEXT_MID, fontSize: "0.85rem", padding: "32px 24px" }}>
          <Loader2 size={16} style={{ animation: "spin 1s linear infinite", color: BLUE_HERO }} />
          Loading walkthrough details…
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", color: RED, fontSize: "0.85rem", padding: "24px", backgroundColor: RED_BG }}>
          <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "2px" }} /> {error}
        </div>
      )}

      {/* Detail content */}
      {!loading && !error && detail && (
        <div style={{ padding: "20px 24px", overflowX: "hidden" }}>
          {/* Edit-mode notice */}
          {isBeingEdited && (
            <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "6px", padding: "10px 14px", marginBottom: "20px", fontSize: "0.8rem", color: AMBER, lineHeight: 1.6 }}>
              You are currently editing this draft. Scroll up to the edit form to make changes, then click <strong>Update Draft</strong>.
            </div>
          )}

          {/* Coaching notice */}
          {!isBeingEdited && (
            <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `4px solid ${BLUE_HERO}`, borderRadius: "6px", padding: "10px 14px", marginBottom: "20px", fontSize: "0.8rem", color: BLUE_NAV, lineHeight: 1.6 }}>
              This is a coaching and reflection record — not a formal evaluation instrument.
            </div>
          )}

          {/* Overview */}
          <div style={{ marginBottom: "8px" }}>
            <div style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "4px" }}>Overview</div>
            <div style={{ borderTop: `1px solid ${BORDER}` }}>
              <DetailRow label="ID"           value={`#${detail.id}`} />
              <DetailRow label="Status"       value={<StatusBadge status={detail.status} />} />
              <DetailRow label="Created"      value={formatDate(detail.createdAt)} />
              <DetailRow label="Submitted"    value={detail.submittedAt ? formatDate(detail.submittedAt) : "—"} />
              <DetailRow label="Mode"         value={labelFor(MODE_LABEL, detail.mode)} />
              <DetailRow label="Length"       value={labelFor(LENGTH_LABEL, detail.length)} />
              <DetailRow label="Focus" value={walkthroughFocusTitle(detail.focusDomain, detail.walkthroughPayload)} />
              <DetailRow label="Domain 5 Paired" value={detail.pairedWithDomain5 ? "Yes — paired with Domain 5" : "No"} />
              {detail.bigRockLens && detail.bigRockLens !== "none" && (
                <DetailRow label="Big Rock Lens" value={detail.bigRockLens.toUpperCase()} />
              )}
              {(detail.walkthroughPayload?.frameworkDomain as string | undefined) && (
                <DetailRow label="Framework Focus" value={labelFor(FRAMEWORK_DOMAIN_LABEL, detail.walkthroughPayload!.frameworkDomain as string)} />
              )}
            </div>
          </div>

          {/* School & class context */}
          <div style={{ marginTop: "20px", marginBottom: "8px" }}>
            <div style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "4px" }}>School &amp; Class Context</div>
            <div style={{ borderTop: `1px solid ${BORDER}` }}>
              <DetailRow label="School"             value={detail.school} />
              <DetailRow label="School Level"       value={labelFor(SCHOOL_LEVEL_LABEL, detail.schoolLevel)} />
              <DetailRow label="Teacher Identifier" value={detail.teacherIdentifier} />
              <DetailRow label="Grade Level"        value={detail.gradeLevel} />
              <DetailRow label="Subject Area"       value={detail.subjectArea} />
              <DetailRow label="Course / Class"     value={detail.courseOrClass} />
            </div>
          </div>

          {/* Captured indicators */}
          {((detail.selectedIndicators?.length ?? 0) > 0 || (detail.selectedWatchFors?.length ?? 0) > 0) && (
            <div style={{ marginTop: "24px" }}>
              <div style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "12px" }}>Captured Indicators</div>
              {(detail.selectedIndicators ?? []).filter((i) => i.state === "affirmed").length > 0 && (
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: GREEN, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
                    <CheckCircle2 size={11} /> Affirmed
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {(detail.selectedIndicators ?? []).filter((i) => i.state === "affirmed").map((ind) => (
                      <div key={ind.id} style={{ backgroundColor: GREEN_BG, border: `1px solid ${GREEN_BORDER}`, borderLeft: `3px solid ${GREEN}`, borderRadius: "6px", padding: "9px 12px" }}>
                        <p style={{ fontSize: "0.82rem", color: TEXT_DARK, margin: 0, lineHeight: 1.55 }}>{ind.label}</p>
                        {ind.note && <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "5px 0 0", lineHeight: 1.5, fontStyle: "italic" }}>Evidence: {ind.note}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {(detail.selectedIndicators ?? []).filter((i) => i.state === "watch_for").length > 0 && (
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: AMBER, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
                    <Eye size={11} /> Watch-For Indicators
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {(detail.selectedIndicators ?? []).filter((i) => i.state === "watch_for").map((ind) => (
                      <div key={ind.id} style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `3px solid ${AMBER}`, borderRadius: "6px", padding: "9px 12px" }}>
                        <p style={{ fontSize: "0.82rem", color: TEXT_DARK, margin: 0, lineHeight: 1.55 }}>{ind.label}</p>
                        {ind.note && <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "5px 0 0", lineHeight: 1.5, fontStyle: "italic" }}>Evidence: {ind.note}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {(detail.selectedWatchFors ?? []).length > 0 && (
                <div style={{ marginBottom: "6px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: AMBER, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
                    <Eye size={11} /> Watch-Fors Flagged
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                    {(detail.selectedWatchFors ?? []).map((wf) => (
                      <div key={wf.id} style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `3px solid ${AMBER}`, borderRadius: "6px", padding: "8px 12px", fontSize: "0.82rem", color: TEXT_DARK, lineHeight: 1.55 }}>
                        {wf.label}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Observation notes */}
          <div style={{ marginTop: "24px" }}>
            <div style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "12px" }}>Observation Notes</div>
            <DetailBlock label="Evidence Notes"  value={detail.evidenceNotes} />
            <DetailBlock label="Domain Notes"    value={detail.domainNotes} />
            <DetailBlock label="Next Step Notes" value={detail.nextStepNotes} />
          </div>

          {/* Developmental reflection + student voice (from walkthroughPayload) */}
          {(() => {
            const wp = (detail.walkthroughPayload ?? {}) as Record<string, unknown>;
            const devRefl = wp.developmentalReflection as string | undefined;
            const sv = wp.studentVoice as { included: boolean; notes?: string } | undefined;
            if (!devRefl && !sv?.included) return null;
            return (
              <div style={{ marginTop: "24px" }}>
                <div style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "12px" }}>Reflection</div>
                {devRefl && (() => {
                  const opt = DEVELOPMENTAL_REFLECTION_OPTIONS.find((o) => o.value === devRefl);
                  return (
                    <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `3px solid ${BLUE_HERO}`, borderRadius: "8px", padding: "10px 14px", marginBottom: "10px" }}>
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: BLUE_NAV, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>Developmental Stage</div>
                      <div style={{ fontSize: "0.84rem", fontWeight: 700, color: BLUE_NAV }}>{opt?.label ?? devRefl}</div>
                      {opt?.description && <div style={{ fontSize: "0.76rem", color: TEXT_MID, marginTop: "3px", lineHeight: 1.5 }}>{opt.description}</div>}
                    </div>
                  );
                })()}
                {sv?.included && sv.notes && (
                  <div>
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: BLUE_NAV, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>Student Voice</div>
                    <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "10px 14px", fontSize: "0.84rem", color: TEXT_DARK, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                      {sv.notes}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Internal notes */}
          <div style={{ marginTop: "8px" }}>
            <div style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "8px" }}>Internal Notes</div>
            <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "6px", padding: "10px 14px", marginBottom: "10px", fontSize: "0.78rem", color: "#8a6e20", lineHeight: 1.6 }}>
              Internal notes are stored separately from the main walkthrough record. They are visible only to you.
            </div>
            <DetailBlock label="Internal Notes" value={detail.internalNotes} />
          </div>

          {/* AI Outputs — submitted walkthroughs only */}
          {detail.status === "submitted" && (
            <div style={{ marginTop: "28px" }}>
              <div style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                <Sparkles size={12} style={{ color: PURPLE }} />
                AI Outputs
              </div>

              <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `4px solid ${BLUE_HERO}`, borderRadius: "6px", padding: "10px 14px", marginBottom: "14px", fontSize: "0.78rem", color: BLUE_NAV, lineHeight: 1.6 }}>
                Each output serves a different coaching purpose. All AI outputs are private to you. Review carefully before sharing with others.
              </div>

              {/* Four output buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "20px" }}>
                <button
                  type="button"
                  onClick={() => onGenerateSummary(detail.id)}
                  disabled={summaryLoading}
                  style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", backgroundColor: PURPLE_BG, border: `1px solid ${PURPLE_BORDER}`, borderRadius: "8px", padding: "12px 14px", cursor: summaryLoading ? "not-allowed" : "pointer", fontFamily: "inherit", textAlign: "left", opacity: summaryLoading ? 0.7 : 1 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {summaryLoading
                      ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite", color: PURPLE }} />
                      : <Sparkles size={13} style={{ color: PURPLE }} />}
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: PURPLE }}>
                      {detail.aiSummary ? "Regenerate" : "Observer Reflection"}
                    </span>
                  </div>
                  <span style={{ fontSize: "0.72rem", color: TEXT_MID, lineHeight: 1.4 }}>Private notes for the observer</span>
                </button>

                <button
                  type="button"
                  onClick={() => onGenerateCoachingGuide(detail.id)}
                  disabled={coachingLoading}
                  style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", backgroundColor: coachingGuide ? "#eef5ee" : "#faf3ef", border: `1px solid ${coachingGuide ? GREEN_BORDER : PURPLE_BORDER}`, borderRadius: "8px", padding: "12px 14px", cursor: coachingLoading ? "not-allowed" : "pointer", fontFamily: "inherit", textAlign: "left", opacity: coachingLoading ? 0.7 : 1 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {coachingLoading
                      ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite", color: PURPLE }} />
                      : <MessageSquare size={13} style={{ color: coachingGuide ? GREEN : PURPLE }} />}
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: coachingGuide ? GREEN : PURPLE }}>
                      {coachingGuide ? "Regenerate Coaching Guide" : "Generate Coaching Guide"}
                    </span>
                  </div>
                  <span style={{ fontSize: "0.72rem", color: TEXT_MID, lineHeight: 1.4 }}>Conversation preparation for the observer</span>
                </button>

                <button type="button" disabled style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "12px 14px", cursor: "not-allowed", fontFamily: "inherit", textAlign: "left", opacity: 0.6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <FileText size={13} style={{ color: TEXT_MID }} />
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: TEXT_MID }}>Teacher Feedback Draft</span>
                  </div>
                  <span style={{ fontSize: "0.72rem", color: TEXT_MID, lineHeight: 1.4 }}>Not auto-shared — coming soon</span>
                </button>

                <button type="button" disabled style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "12px 14px", cursor: "not-allowed", fontFamily: "inherit", textAlign: "left", opacity: 0.6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <BarChart2 size={13} style={{ color: TEXT_MID }} />
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: TEXT_MID }}>Pattern Summary</span>
                  </div>
                  <span style={{ fontSize: "0.72rem", color: TEXT_MID, lineHeight: 1.4 }}>School / system trends — coming soon</span>
                </button>
              </div>

              {/* Summary loading */}
              {summaryLoading && (
                <div style={{ display: "flex", alignItems: "center", gap: "10px", color: TEXT_MID, fontSize: "0.85rem", padding: "12px 0 16px" }}>
                  <Loader2 size={15} style={{ animation: "spin 1s linear infinite", color: PURPLE }} />
                  Generating observer reflection…
                </div>
              )}

              {/* Summary error */}
              {!summaryLoading && summaryError && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", color: RED, fontSize: "0.85rem", padding: "12px 14px", backgroundColor: RED_BG, border: `1px solid ${RED}`, borderRadius: "6px", marginBottom: "12px" }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: "2px" }} /> {summaryError}
                </div>
              )}

              {/* Framing notice */}
              <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `4px solid ${BLUE_HERO}`, borderRadius: "6px", padding: "10px 14px", marginBottom: "12px", fontSize: "0.78rem", color: BLUE_NAV, lineHeight: 1.6 }}>
                AI outputs are coaching and reflection supports — not formal evaluations. They are grounded in the notes you recorded and do not have access to your internal notes.
              </div>

              {/* Observer Reflection content */}
              {!summaryLoading && !summaryError && (
                detail.aiSummary ? (
                  <>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "8px" }}>
                    <CopyTextButton text={detail.aiSummary} label="Copy" />
                  </div>
                  <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "18px 20px", fontSize: "0.85rem", color: TEXT_DARK, lineHeight: 1.85, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {detail.aiSummary}
                  </div>
                  </>
                ) : (
                  <div style={{ color: "#a39b8f", fontSize: "0.85rem", fontStyle: "italic" }}>
                    No observer reflection yet. Click "Observer Reflection" above to generate one.
                  </div>
                )
              )}

              {/* ── Coaching Conversation Guide output ── */}
              {(coachingLoading || coachingError || coachingGuide) && (
                <div style={{ marginTop: "24px", borderTop: `1px solid ${BORDER}`, paddingTop: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                    <MessageSquare size={14} style={{ color: GREEN }} />
                    <span style={{ fontSize: "0.8rem", fontWeight: 700, color: GREEN, textTransform: "uppercase", letterSpacing: "0.06em" }}>Coaching Conversation Guide</span>
                    <span style={{ fontSize: "0.72rem", color: TEXT_MID, fontStyle: "italic" }}>— session only, not saved</span>
                  </div>
                  {coachingLoading && (
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", color: TEXT_MID, fontSize: "0.85rem", padding: "12px 0" }}>
                      <Loader2 size={15} style={{ animation: "spin 1s linear infinite", color: GREEN }} />
                      Generating coaching guide…
                    </div>
                  )}
                  {!coachingLoading && coachingError && (
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", color: RED, fontSize: "0.85rem", padding: "12px 14px", backgroundColor: RED_BG, border: `1px solid ${RED}`, borderRadius: "6px" }}>
                      <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: "2px" }} /> {coachingError}
                    </div>
                  )}
                  {!coachingLoading && !coachingError && coachingGuide && (
                    <>
                      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "8px" }}>
                        <CopyTextButton text={coachingGuide} label="Copy" />
                      </div>
                      <FormattedAiOutput text={coachingGuide} />
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Walkthrough card ─────────────────────────────────────────────────────────
function WalkthroughCard({
  row, onSubmit, submittingId,
}: {
  row: WalkthroughRow;
  onSubmit: (id: number) => void;
  submittingId: number | null;
}) {
  const isDraft = row.status === "draft";
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const detailUrl = `${base}/walkthroughs/${row.id}/reflection`;
  const meta = [
    labelFor(MODE_LABEL, row.mode),
    labelFor(LENGTH_LABEL, row.length),
    row.gradeLevel,
    row.subjectArea,
  ].filter(Boolean).join(" · ");

  return (
    <div
      style={{
        backgroundColor: "#fff",
        border: `1px solid ${BORDER}`,
        borderLeft: `4px solid ${isDraft ? BLUE_HERO : GREEN}`,
        borderRadius: "8px",
        padding: "14px 16px",
        marginBottom: "10px",
      }}
    >
      {/* Row 1: Status + domain + date */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px", marginBottom: "6px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", minWidth: 0 }}>
          <StatusBadge status={row.status} />
          <span style={{ fontWeight: 700, fontSize: "0.85rem", color: BLUE_NAV, lineHeight: 1.3, minWidth: 0 }}>
            {walkthroughFocusTitle(row.focusDomain, row.walkthroughPayload)}
          </span>
          <span style={{ fontSize: "0.72rem", color: TEXT_MID, flexShrink: 0 }}>#{row.id}</span>
        </div>
        <span style={{ fontSize: "0.75rem", color: TEXT_MID, flexShrink: 0 }}>{formatDate(row.createdAt)}</span>
      </div>

      {/* Row 2: Meta info */}
      {(meta || row.school || row.teacherIdentifier) && (
        <div style={{ fontSize: "0.78rem", color: TEXT_MID, marginBottom: row.sessionTitle ? "4px" : "12px", lineHeight: 1.5 }}>
          {[meta, row.school, row.teacherIdentifier ? `Teacher: ${row.teacherIdentifier}` : ""].filter(Boolean).join("  ·  ")}
        </div>
      )}

      {/* Session badge */}
      {row.sessionTitle && (
        <div style={{ marginBottom: "10px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderRadius: "4px", padding: "2px 8px", fontSize: "0.72rem", color: "#2f4f2f", fontWeight: 600 }}>
            Session: {row.sessionTitle}
          </span>
        </div>
      )}

      {/* Row 3: Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        {isDraft && (
          <>
            <Link
              href={`/walkthrough-tool/${row.id}/capture`}
              style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: BLUE_HERO, color: "#fff", borderRadius: "6px", padding: "5px 12px", fontSize: "0.78rem", fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}
            >
              Continue Capture
            </Link>
            <button
              type="button"
              onClick={() => onSubmit(row.id)}
              disabled={submittingId === row.id}
              style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: submittingId === row.id ? "#a39b8f" : GREEN_BG, color: GREEN, border: `1px solid ${GREEN_BORDER}`, borderRadius: "6px", padding: "5px 12px", fontSize: "0.78rem", fontWeight: 600, cursor: submittingId === row.id ? "not-allowed" : "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}
            >
              {submittingId === row.id && <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} />}
              {submittingId === row.id ? "Submitting…" : "Submit"}
            </button>
            <span style={{ fontSize: "0.72rem", color: TEXT_MID, fontStyle: "italic" }}>Submit to unlock reflection and coaching supports.</span>
          </>
        )}

        <a
          href={`${base}/walkthrough-tool/${row.id}/print`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "transparent", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "5px 12px", fontSize: "0.78rem", fontWeight: 600, color: TEXT_MID, textDecoration: "none", whiteSpace: "nowrap", marginLeft: "auto" }}
        >
          <Printer size={12} />
          Print Packet
        </a>

        {/* View Details — opens dedicated detail page in a new tab */}
        <a
          href={detailUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "transparent", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "5px 12px", fontSize: "0.78rem", fontWeight: 600, color: TEXT_MID, textDecoration: "none", whiteSpace: "nowrap" }}
        >
          <Eye size={12} />
          View Details
        </a>
      </div>
    </div>
  );
}

// ─── Edit form (shown when editingId is set) ──────────────────────────────────
function EditForm({
  form, setField, editingId, saving, savedId, updatedId, formError,
  onCancelEdit, onSave,
}: {
  form: FormState;
  setField: <K extends keyof FormState>(k: K, v: FormState[K]) => void;
  editingId: number;
  saving: boolean;
  savedId: number | null;
  updatedId: number | null;
  formError: string | null;
  onCancelEdit: () => void;
  onSave: (e: React.FormEvent) => void;
}) {
  function handleSchoolChange(value: string) {
    const selectedSchool = SCHOOLS.find((school) => school.name === value);
    setField("school", value);
    setField("schoolLevel", selectedSchool?.level ?? form.schoolLevel);
  }
  return (
    <div style={{ marginBottom: "24px" }}>
      {/* Edit banner */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "8px", padding: "12px 18px", marginBottom: "12px", fontSize: "0.85rem", color: AMBER }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Pencil size={14} />
          <strong>Editing draft #{editingId}</strong>
          <span style={{ color: "#8a6e20" }}>— make your changes below and click Update Draft.</span>
        </div>
        <button type="button" onClick={onCancelEdit} style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "transparent", border: `1px solid ${AMBER_BORDER}`, borderRadius: "6px", padding: "4px 12px", fontSize: "0.78rem", fontWeight: 600, color: AMBER, cursor: "pointer", fontFamily: "inherit", flexShrink: 0 }}>
          <X size={11} /> Cancel Edit
        </button>
      </div>

      <form onSubmit={onSave}>
        <div style={{ backgroundColor: "#fff", border: `1px solid ${AMBER_BORDER}`, borderTop: `3px solid ${AMBER}`, borderRadius: "10px", padding: "20px 24px" }}>
          <FormSectionHeading>Observation Context</FormSectionHeading>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
            <div>
              <FieldLabel required>Mode</FieldLabel>
              <select value={form.mode} onChange={(e) => setField("mode", e.target.value)} style={selectSt()}>
                <option value="">Select…</option>
                {MODE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel required>Length</FieldLabel>
              <select value={form.length} onChange={(e) => setField("length", e.target.value)} style={selectSt()}>
                <option value="">Select…</option>
                {LENGTH_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <FormSectionHeading>School &amp; Class Context</FormSectionHeading>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
            <div>
              <FieldLabel>School</FieldLabel>
              <select value={form.school} onChange={(e) => handleSchoolChange(e.target.value)} style={selectSt()}>
                <option value="">Select a school or context…</option>
                {SCHOOLS.map((school) => <option key={school.name} value={school.name}>{school.name}</option>)}
              </select>
              <p style={{ fontSize: "0.72rem", color: TEXT_MID, marginTop: "5px", lineHeight: 1.5 }}>
                Selecting a school will auto-fill the school level when available.
              </p>
            </div>
            <div>
              <FieldLabel>School Level</FieldLabel>
              <select value={form.schoolLevel} onChange={(e) => setField("schoolLevel", e.target.value)} style={selectSt()}>
                <option value="">Select…</option>
                {SCHOOL_LEVEL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <p style={{ fontSize: "0.72rem", color: TEXT_MID, marginTop: "5px", lineHeight: 1.5 }}>
                Auto-filled from the school selection when available. You can adjust it if needed.
              </p>
            </div>
            <div><FieldLabel>Teacher Identifier</FieldLabel><input type="text" value={form.teacherIdentifier} onChange={(e) => setField("teacherIdentifier", e.target.value)} placeholder="Initials or pseudonym" style={inputSt()} /></div>
            <div><FieldLabel>Grade Level</FieldLabel><input type="text" value={form.gradeLevel} onChange={(e) => setField("gradeLevel", e.target.value)} placeholder="e.g. 3rd, 9th" style={inputSt()} /></div>
            <div><FieldLabel>Subject Area</FieldLabel><input type="text" value={form.subjectArea} onChange={(e) => setField("subjectArea", e.target.value)} placeholder="e.g. ELA, Math" style={inputSt()} /></div>
            <div><FieldLabel>Course or Class</FieldLabel><input type="text" value={form.courseOrClass} onChange={(e) => setField("courseOrClass", e.target.value)} placeholder="e.g. AP English" style={inputSt()} /></div>
          </div>

          <FormSectionHeading>Observation Notes</FormSectionHeading>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div><FieldLabel>Evidence Notes</FieldLabel><textarea value={form.evidenceNotes} onChange={(e) => setField("evidenceNotes", e.target.value)} placeholder="What did you see and hear?" style={textareaSt(4)} /></div>
            <div><FieldLabel>Domain Notes</FieldLabel><textarea value={form.domainNotes} onChange={(e) => setField("domainNotes", e.target.value)} placeholder="Domain-specific observations…" style={textareaSt(3)} /></div>
            <div><FieldLabel>Next Step Notes</FieldLabel><textarea value={form.nextStepNotes} onChange={(e) => setField("nextStepNotes", e.target.value)} placeholder="Coaching questions or next steps…" style={textareaSt(3)} /></div>
          </div>

          <FormSectionHeading>Internal Notes</FormSectionHeading>
          <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "6px", padding: "10px 14px", marginBottom: "10px", fontSize: "0.78rem", color: "#8a6e20", lineHeight: 1.6 }}>
            Internal notes are stored separately. Visible only to you.
          </div>
          <textarea value={form.internalNotes} onChange={(e) => setField("internalNotes", e.target.value)} placeholder="Private context or follow-up reminders…" style={textareaSt(3)} />
        </div>

        {formError && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", backgroundColor: RED_BG, border: `1px solid ${RED}`, borderRadius: "8px", padding: "12px 16px", marginTop: "14px", fontSize: "0.87rem", color: RED, whiteSpace: "pre-wrap" }}>
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "2px" }} /> {formError}
          </div>
        )}
        {updatedId !== null && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px", backgroundColor: GREEN_BG, border: `1px solid ${GREEN}`, borderRadius: "8px", padding: "12px 16px", marginTop: "14px", fontSize: "0.87rem", color: GREEN }}>
            <CheckCircle2 size={15} /> Draft #{updatedId} updated successfully.
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
          <button type="button" onClick={onCancelEdit} style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "transparent", border: `1px solid ${AMBER_BORDER}`, borderRadius: "6px", padding: "10px 20px", fontSize: "0.88rem", fontWeight: 600, color: AMBER, cursor: "pointer", fontFamily: "inherit" }}>
            <X size={13} /> Cancel Edit
          </button>
          <button type="submit" disabled={saving} style={{ display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: saving ? "#a39b8f" : AMBER, color: "#fff", fontWeight: 700, fontSize: "0.9rem", padding: "10px 24px", borderRadius: "6px", border: "none", cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
            {saving && <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />}
            {saving ? "Updating…" : "Update Draft"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function WalkthroughReflections() {
  // ── List state ──────────────────────────────────────────────────────────────
  const [rows, setRows]               = useState<WalkthroughRow[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError]     = useState<string | null>(null);
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  // ── Filter & sort state ───────────────────────────────────────────────────
  const [filterSearch,    setFilterSearch]    = useState("");
  const [filterMonth,     setFilterMonth]     = useState("");
  const [filterSchool,    setFilterSchool]    = useState("");
  const [filterFramework, setFilterFramework] = useState("");
  const [filterLens,      setFilterLens]      = useState("");
  const [filterMode,      setFilterMode]      = useState("");
  const [filterStatus,    setFilterStatus]    = useState("");
  const [filterSession,   setFilterSession]   = useState("");
  const [sortBy,          setSortBy]          = useState("newest");

  // ── Fetchers ─────────────────────────────────────────────────────────────────
  const fetchList = useCallback(async () => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await fetch("/api/walkthroughs");
      if (!res.ok) { const d = (await res.json()) as { error?: string }; throw new Error(d.error ?? `HTTP ${res.status}`); }
      setRows((await res.json()) as WalkthroughRow[]);
    } catch (err: unknown) {
      setListError(err instanceof Error ? err.message : "Failed to load walkthroughs.");
    } finally {
      setListLoading(false);
    }
  }, []);

  const draftCount = rows.filter((row) => row.status === "draft").length;
  const submittedCount = rows.filter((row) => row.status === "submitted").length;
  const debriefCount = rows.filter((row) => !!row.aiSummary).length;
  const focusDomainCounts = rows.reduce<Record<string, number>>((acc, row) => {
    if (!row.focusDomain) return acc;
    const title = walkthroughFocusTitle(row.focusDomain, row.walkthroughPayload);
    acc[title] = (acc[title] ?? 0) + 1;
    return acc;
  }, {});
  const mostUsedFocusDomainEntry = Object.entries(focusDomainCounts).sort((a, b) => b[1] - a[1])[0];
  const mostUsedFocusDomain = mostUsedFocusDomainEntry
    ? mostUsedFocusDomainEntry[0]
    : "—";

  // ── Filter helpers ────────────────────────────────────────────────────────
  const hasActiveFilters = filterSearch !== "" || filterMonth !== "" || filterSchool !== ""
    || filterFramework !== "" || filterLens !== "" || filterMode !== "" || filterStatus !== ""
    || filterSession !== "";

  function clearFilters() {
    setFilterSearch(""); setFilterMonth(""); setFilterSchool("");
    setFilterFramework(""); setFilterLens(""); setFilterMode(""); setFilterStatus("");
    setFilterSession("");
  }

  const monthOptions = useMemo(() => {
    const seen = new Set<string>();
    const opts: { value: string; label: string }[] = [];
    rows.forEach((row) => {
      const d = new Date(row.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!seen.has(key)) {
        seen.add(key);
        opts.push({ value: key, label: d.toLocaleDateString("en-US", { month: "long", year: "numeric" }) });
      }
    });
    return opts.sort((a, b) => b.value.localeCompare(a.value));
  }, [rows]);

  const schoolOptions = useMemo(() => {
    const seen = new Set<string>();
    rows.forEach((row) => { if (row.school) seen.add(row.school); });
    return Array.from(seen).sort();
  }, [rows]);

  const sessionOptions = useMemo(() => {
    const map = new Map<string, string>();
    let hasNoSession = false;
    rows.forEach((row) => {
      if (row.sessionId && row.sessionTitle) {
        map.set(String(row.sessionId), row.sessionTitle);
      }
      if (!row.sessionId) hasNoSession = true;
    });
    return { sessions: Array.from(map.entries()), hasNoSession };
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (filterSearch) {
        const q = filterSearch.toLowerCase();
        const haystack = [row.teacherIdentifier, row.school, row.gradeLevel, row.subjectArea]
          .filter(Boolean).join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filterMonth) {
        const d = new Date(row.createdAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (key !== filterMonth) return false;
      }
      if (filterSchool && row.school !== filterSchool) return false;
      if (filterFramework) {
        const fd = ((row.walkthroughPayload ?? {}) as Record<string, unknown>)["frameworkDomain"] as string | undefined;
        if ((fd ?? "") !== filterFramework) return false;
      }
      if (filterLens) {
        const lens = row.bigRockLens ?? "none";
        if (lens !== filterLens) return false;
      }
      if (filterMode && row.mode !== filterMode) return false;
      if (filterStatus && row.status !== filterStatus) return false;
      if (filterSession === "__no_session") {
        if (row.sessionId) return false;
      } else if (filterSession !== "") {
        if (String(row.sessionId ?? "") !== filterSession) return false;
      }
      return true;
    });
  }, [rows, filterSearch, filterMonth, filterSchool, filterFramework, filterLens, filterMode, filterStatus, filterSession]);

  const sortedRows = useMemo(() => {
    return [...filteredRows].sort((a, b) => {
      switch (sortBy) {
        case "oldest":    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "school":    return (a.school ?? "").localeCompare(b.school ?? "");
        case "framework": {
          const fa = (((a.walkthroughPayload ?? {}) as Record<string, unknown>)["frameworkDomain"] as string) ?? "";
          const fb = (((b.walkthroughPayload ?? {}) as Record<string, unknown>)["frameworkDomain"] as string) ?? "";
          return fa.localeCompare(fb);
        }
        case "status": return a.status.localeCompare(b.status);
        default:       return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [filteredRows, sortBy]);

  useEffect(() => { void fetchList(); }, [fetchList]);

  // ── Submit (mark submitted) ────────────────────────────────────────────────────
  async function handleSubmit(id: number) {
    setSubmittingId(id);
    try {
      const res = await fetch(`/api/walkthroughs/${id}/submit`, { method: "POST" });
      if (!res.ok) { const d = (await res.json()) as { error?: string }; throw new Error(d.error ?? `HTTP ${res.status}`); }
      void fetchList();
    } catch (err: unknown) {
      setListError(err instanceof Error ? err.message : "Failed to submit walkthrough.");
    } finally {
      setSubmittingId(null);
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        background: "#fdfaf5",
        minHeight: "100%",
        fontFamily: "'DM Sans', Arial, sans-serif",
        overflowX: "hidden",
      }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* ── Page header ──────────────────────────────────────────────────────── */}
      <div style={{ backgroundColor: "#fff", borderBottom: `3px solid ${PURPLE}`, padding: "20px clamp(16px, 5vw, 48px)" }}>
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <p style={{ fontSize: "0.78rem", color: "#6b6560", fontWeight: 600, marginBottom: "6px" }}>
            ← <Link href="/walkthrough-tool" style={{ color: "#6b6560", textDecoration: "none" }}>Structured Walkthrough</Link>
          </p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <h1 style={{ fontFamily: "'DM Serif Display', serif", color: BLUE_NAV, fontSize: "clamp(1.2rem, 3vw, 1.55rem)", fontWeight: 400, margin: 0, lineHeight: 1.25 }}>
                My Walkthroughs
              </h1>
              <p style={{ color: "#6b6560", fontSize: "0.82rem", marginTop: "5px", marginBottom: 0, lineHeight: 1.5 }}>
                Continue drafts, review submitted walkthroughs, print packets, and prepare coaching or reflection supports.
              </p>
            </div>
            <Link
              href="/walkthrough-tool/new"
              style={{ display: "inline-flex", alignItems: "center", gap: "7px", backgroundColor: BLUE_HERO, color: "#fff", fontWeight: 700, fontSize: "0.88rem", padding: "10px 20px", borderRadius: "7px", textDecoration: "none", flexShrink: 0 }}
            >
              <Plus size={14} /> New Walkthrough
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────────────────────── */}
      <div
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "28px clamp(16px, 5vw, 48px)",
          boxSizing: "border-box",
        }}
      >
        {/* Metrics strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "14px",
            marginBottom: "20px",
          }}
        >
          <MetricCard
            label="Total"
            value={listLoading ? "—" : rows.length}
            helper="Walkthrough records saved to your account."
            accent={BLUE_HERO}
          />
          <MetricCard
            label="Drafts"
            value={listLoading ? "—" : draftCount}
            helper="Still open for continued capture or editing."
            accent={AMBER}
          />
          <MetricCard
            label="Submitted"
            value={listLoading ? "—" : submittedCount}
            helper="Ready for review, reflection, and coaching guide generation."
            accent={GREEN}
          />
          <MetricCard
            label="Most-used focus"
            value={mostUsedFocusDomain}
            helper={rows.length === 0 ? "No walkthrough focus data yet." : "Most common domain in your walkthrough history."}
            accent={PURPLE}
          />
        </div>

        {/* List section */}
        <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", overflow: "hidden", marginBottom: "20px" }}>
          {/* List header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", padding: "14px 20px", borderBottom: `1px solid ${BORDER}`, backgroundColor: "#f5f2ec" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <ClipboardList size={15} style={{ color: BLUE_HERO }} />
              <span style={{ fontWeight: 700, fontSize: "0.82rem", color: BLUE_NAV }}>My Walkthroughs</span>
              {!listLoading && rows.length > 0 && (
                <span style={{ backgroundColor: BLUE_LIGHT, color: BLUE_NAV, fontSize: "0.72rem", fontWeight: 700, padding: "1px 8px", borderRadius: "999px" }}>{rows.length}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => void fetchList()}
              disabled={listLoading}
              style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "transparent", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "5px 12px", fontSize: "0.78rem", fontWeight: 600, color: listLoading ? "#a39b8f" : BLUE_NAV, cursor: listLoading ? "not-allowed" : "pointer", fontFamily: "inherit" }}
            >
              <RefreshCw size={12} style={{ animation: listLoading ? "spin 1s linear infinite" : "none" }} />
              Refresh
            </button>
          </div>

          {/* ── Filter toolbar ── */}
          {!listLoading && !listError && rows.length > 0 && (
            <div style={{ padding: "14px 16px 12px", borderBottom: `1px solid ${BORDER}`, backgroundColor: "#fafbfd" }}>
              {/* Search */}
              <div style={{ position: "relative", marginBottom: "10px" }}>
                <Search size={13} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: TEXT_MID, pointerEvents: "none" }} />
                <input
                  type="text"
                  placeholder="Search by teacher identifier, school, grade, or subject…"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  style={{ width: "100%", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "8px 11px 8px 30px", fontSize: "0.85rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", outline: "none", boxSizing: "border-box" }}
                />
              </div>

              {/* Filter selects */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px", marginBottom: "10px" }}>
                <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} style={{ border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", cursor: "pointer" }}>
                  <option value="">All months</option>
                  {monthOptions.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>

                <select value={filterSchool} onChange={(e) => setFilterSchool(e.target.value)} style={{ border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", cursor: "pointer" }}>
                  <option value="">All schools</option>
                  {schoolOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>

                <select value={filterFramework} onChange={(e) => setFilterFramework(e.target.value)} style={{ border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", cursor: "pointer" }}>
                  <option value="">All framework areas</option>
                  {FRAMEWORK_AREAS.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
                </select>

                <select value={filterLens} onChange={(e) => setFilterLens(e.target.value)} style={{ border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", cursor: "pointer" }}>
                  <option value="">All lenses</option>
                  {BIG_ROCK_LENS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label.replace(" \u2014 coming soon", "")}</option>)}
                </select>

                <select value={filterMode} onChange={(e) => setFilterMode(e.target.value)} style={{ border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", cursor: "pointer" }}>
                  <option value="">All observation types</option>
                  {OBSERVATION_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>

                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", cursor: "pointer" }}>
                  <option value="">All statuses</option>
                  <option value="draft">Draft</option>
                  <option value="submitted">Submitted</option>
                </select>

                {(sessionOptions.sessions.length > 0 || sessionOptions.hasNoSession) && (
                  <select value={filterSession} onChange={(e) => setFilterSession(e.target.value)} style={{ border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", cursor: "pointer" }}>
                    <option value="">All sessions</option>
                    {sessionOptions.sessions.map(([sid, stitle]) => (
                      <option key={sid} value={sid}>{stitle}</option>
                    ))}
                    {sessionOptions.hasNoSession && <option value="__no_session">No session</option>}
                  </select>
                )}

                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "7px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", cursor: "pointer" }}>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="school">School A–Z</option>
                  <option value="framework">Framework area</option>
                  <option value="status">Status</option>
                </select>
              </div>

              {/* Count + clear */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.75rem", color: TEXT_MID, display: "flex", alignItems: "center", gap: "5px" }}>
                  <Filter size={11} />
                  Showing <strong style={{ color: BLUE_NAV }}>{sortedRows.length}</strong> of <strong style={{ color: BLUE_NAV }}>{rows.length}</strong> walkthroughs
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "transparent", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "4px 10px", fontSize: "0.75rem", fontWeight: 600, color: TEXT_MID, cursor: "pointer", fontFamily: "inherit" }}
                  >
                    <X size={10} /> Clear filters
                  </button>
                )}
              </div>
            </div>
          )}

          {/* List body */}
          <div style={{ padding: "12px 16px" }}>
            {listLoading && (
              <div style={{ display: "flex", alignItems: "center", gap: "10px", color: TEXT_MID, fontSize: "0.85rem", padding: "24px 8px" }}>
                <Loader2 size={16} style={{ animation: "spin 1s linear infinite", color: BLUE_HERO }} />
                Loading walkthroughs…
              </div>
            )}
            {!listLoading && listError && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", color: RED, fontSize: "0.85rem", padding: "16px 8px" }}>
                <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "2px" }} /> {listError}
              </div>
            )}
            {!listLoading && !listError && rows.length === 0 && (
              <div style={{ textAlign: "center", color: TEXT_MID, fontSize: "0.85rem", lineHeight: 1.6, padding: "32px 16px" }}>
                <ClipboardList size={28} style={{ color: BLUE_LIGHT, marginBottom: "10px" }} />
                <p style={{ margin: 0, fontWeight: 600, color: BLUE_NAV }}>No walkthroughs yet</p>
                <p style={{ margin: "6px 0 16px", fontSize: "0.8rem" }}>Start a new walkthrough to create your first record.</p>
                <Link href="/walkthrough-tool/new" style={{ display: "inline-flex", alignItems: "center", gap: "7px", backgroundColor: BLUE_HERO, color: "#fff", fontWeight: 700, fontSize: "0.85rem", padding: "9px 18px", borderRadius: "7px", textDecoration: "none" }}>
                  <Plus size={13} /> Start New Walkthrough
                </Link>
              </div>
            )}
            {!listLoading && !listError && rows.length > 0 && sortedRows.length === 0 && (
              <div style={{ textAlign: "center", color: TEXT_MID, fontSize: "0.85rem", lineHeight: 1.6, padding: "32px 16px" }}>
                <Search size={28} style={{ color: BLUE_LIGHT, marginBottom: "10px" }} />
                <p style={{ margin: 0, fontWeight: 600, color: BLUE_NAV }}>No walkthroughs match these filters</p>
                <p style={{ margin: "6px 0 14px", fontSize: "0.8rem" }}>Try clearing one or more filters to see more results.</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: BLUE_HERO, color: "#fff", fontWeight: 700, fontSize: "0.82rem", padding: "8px 16px", borderRadius: "6px", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                >
                  <X size={12} /> Clear filters
                </button>
              </div>
            )}
            {!listLoading && !listError && sortedRows.length > 0 && sortedRows.map((row) => (
              <WalkthroughCard
                key={row.id}
                row={row}
                onSubmit={handleSubmit}
                submittingId={submittingId}
              />
            ))}
          </div>
        </div>

        {/* Privacy notice */}
        <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `4px solid ${BLUE_HERO}`, borderRadius: "6px", padding: "12px 18px", fontSize: "0.8rem", color: BLUE_NAV, lineHeight: 1.6 }}>
          <BookOpen size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: "5px" }} />
          Submitted walkthroughs are stored and associated with your account. Internal notes are saved separately and will be subject to stronger access controls in a future release. AI outputs are grounded in the evidence notes you recorded — they are coaching and reflection supports, not formal evaluations.
        </div>
      </div>
    </div>
  );
}
