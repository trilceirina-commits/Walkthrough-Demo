import { useState, useEffect, useCallback } from "react";
import { focusAreasLabel, walkthroughFocusTitle } from "../data/walkthrough-content";
import { useRoute, Link } from "wouter";
import { CopyTextButton } from "../components/CopyTextButton";
import { ObserverNotesSection } from "../components/walkthrough/observer-notes-section";
import {
  Loader2, AlertTriangle, CheckCircle2, Eye, ArrowLeft,
  Sparkles, MessageSquare, FileText, BarChart2, Pencil, Lock,
  ChevronUp, ChevronDown, Printer,
} from "lucide-react";
import {
  MODE_LABEL, LENGTH_LABEL, DOMAIN_LABEL, FRAMEWORK_DOMAIN_LABEL,
  FRAMEWORK_AREAS,
  DEVELOPMENTAL_REFLECTION_OPTIONS, MTSS_LENS,
} from "../data/walkthrough-content";
import { getPriorityLens } from "@workspace/walkthrough-lenses";

// ─── Brand ────────────────────────────────────────────────────────────────────
const BLUE_NAV      = "#2f4f2f";
const BLUE_HERO     = "#3a6e3a";
const BLUE_LIGHT    = "#c8bfb0";
const BORDER        = "#ddd8ce";
const TEXT_DARK     = "#1a1a1a";
const TEXT_MID      = "#5a4e3a";
const TEXT_LIGHT    = "#a39b8f";
const GREEN         = "#3a6e3a";
const GREEN_BG      = "#eef5ee";
const GREEN_BORDER  = "#c4d9c4";
const AMBER         = "#b45309";
const AMBER_BG      = "#fdf8ec";
const AMBER_BORDER  = "#e3cf98";
const RED           = "#c62828";
const RED_BG        = "#fff5f5";
const PURPLE        = "#b85c38";
const PURPLE_BG     = "#faf3ef";
const PURPLE_BORDER = "#e0c4b6";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

function labelFor(map: Record<string, string>, value: string | null | undefined): string {
  if (!value) return "—";
  return map[value] ?? value;
}

type PriorityLensKey = "plc";

type PriorityLensItem = {
  key: string;
  label: string;
  description: string;
};

const PLC_LENS: PriorityLensItem[] = getPriorityLens("plc")?.items ?? [];

function getPriorityLensKey(value: string | null | undefined): PriorityLensKey | null {
  const normalized = (value ?? "").trim().toLowerCase().replace(/[_-]+/g, " ");
  if (!normalized) return null;
  if (normalized === "plc" || normalized.includes("professional learning community") || normalized.includes("plc")) return "plc";
  return null;
}

function getPriorityLensItems(_lensKey: PriorityLensKey): PriorityLensItem[] {
  return PLC_LENS;
}

function getPriorityLensTitle(_lensKey: PriorityLensKey): string {
  return "PLC Lens Evidence";
}

function getPriorityLensFocusLabel(_lensKey: PriorityLensKey): string {
  return "PLC focus areas noted during this observation:";
}

// ─── Types ────────────────────────────────────────────────────────────────────
type CapturedIndicator = { id: string; label: string; type: string; state: "affirmed" | "watch_for" | "noted"; note: string };
type CapturedWatchFor  = { id: string; label: string; type: string; note: string };

type WalkthroughDetail = {
  id: number; status: string; mode: string; length: string;
  focusDomain: string; pairedWithDomain5: boolean;
  school: string | null; schoolLevel: string | null;
  teacherIdentifier: string | null; gradeLevel: string | null;
  subjectArea: string | null; courseOrClass: string | null;
  observationDate: string | null;
  selectedIndicators: CapturedIndicator[] | null;
  selectedWatchFors: CapturedWatchFor[] | null;
  domainNotes: string | null; evidenceNotes: string | null;
  nextStepNotes: string | null; internalNotes: string | null;
  aiSummary: string | null; submittedAt: string | null; createdAt: string;
  bigRockLens: string | null;
  walkthroughPayload: Record<string, unknown> | null;
};

// ─── UI primitives ────────────────────────────────────────────────────────────
function SectionHead({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "7px", color: BLUE_NAV, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", marginTop: "28px", marginBottom: "10px" }}>
      {icon}
      {children}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(120px, 160px) 1fr", gap: "8px", padding: "9px 0", borderBottom: `1px solid ${BORDER}`, alignItems: "start", fontSize: "0.85rem" }}>
      <span style={{ color: TEXT_MID, fontWeight: 600, fontSize: "0.78rem", paddingTop: "1px" }}>{label}</span>
      <span style={{ color: TEXT_DARK, lineHeight: 1.6, minWidth: 0, wordBreak: "break-word" }}>{value ?? "—"}</span>
    </div>
  );
}

function DetailBlock({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div style={{ marginBottom: "14px" }}>
      <div style={{ color: TEXT_MID, fontWeight: 600, fontSize: "0.78rem", marginBottom: "5px" }}>{label}</div>
      {value ? (
        <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "10px 12px", fontSize: "0.84rem", color: TEXT_DARK, lineHeight: 1.75, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
          {value}
        </div>
      ) : (
        <span style={{ color: TEXT_LIGHT, fontSize: "0.84rem", fontStyle: "italic" }}>Not recorded</span>
      )}
    </div>
  );
}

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

// ─── Page ─────────────────────────────────────────────────────────────────────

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


export default function WalkthroughDetail() {
  const [, params] = useRoute<{ id: string }>("/walkthroughs/:id/reflection");
  const walkthroughId = params?.id ? parseInt(params.id, 10) : null;

  const [detail, setDetail]   = useState<WalkthroughDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError]     = useState<string | null>(null);

  const [coachingGuide, setCoachingGuide]     = useState<string | undefined>(undefined);
  const [coachingLoading, setCoachingLoading] = useState(false);
  const [frameworkLookForsOpen, setFrameworkLookForsOpen] = useState(false);
  const [coachingError, setCoachingError]     = useState<string | null>(null);

  const [followUpDraft, setFollowUpDraft]     = useState<string | undefined>(undefined);
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpError, setFollowUpError]     = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!walkthroughId || isNaN(walkthroughId)) {
      setError("Invalid walkthrough ID."); setLoading(false); return;
    }
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/walkthroughs/${walkthroughId}`);
      if (res.status === 404) throw new Error("Walkthrough not found or you do not have access.");
      if (!res.ok) { const d = (await res.json()) as { error?: string }; throw new Error(d.error ?? `HTTP ${res.status}`); }
      setDetail((await res.json()) as WalkthroughDetail);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load walkthrough.");
    } finally {
      setLoading(false);
    }
  }, [walkthroughId]);

  useEffect(() => { void fetchDetail(); }, [fetchDetail]);

  async function handleGenerateSummary() {
    if (!detail) return;
    setSummaryLoading(true); setSummaryError(null);
    try {
      const res = await fetch(`/api/walkthroughs/${detail.id}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outputType: "observer_reflection" }),
      });
      if (!res.ok) { const d = (await res.json()) as { error?: string }; throw new Error(d.error ?? `HTTP ${res.status}`); }
      const updated = (await res.json()) as WalkthroughDetail;
      setDetail(updated);
    } catch (err: unknown) {
      setSummaryError(err instanceof Error ? err.message : "Failed to generate reflection. Please try again.");
    } finally {
      setSummaryLoading(false);
    }
  }

  async function handleGenerateCoachingGuide() {
    if (!detail) return;
    setCoachingLoading(true); setCoachingError(null);
    try {
      const res = await fetch(`/api/walkthroughs/${detail.id}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outputType: "coaching_conversation_guide" }),
      });
      if (!res.ok) { const d = (await res.json()) as { error?: string }; throw new Error(d.error ?? `HTTP ${res.status}`); }
      const { coachingGuide: guide } = (await res.json()) as { coachingGuide: string };
      setCoachingGuide(guide);
    } catch (err: unknown) {
      setCoachingError(err instanceof Error ? err.message : "Failed to generate coaching guide. Please try again.");
    } finally {
      setCoachingLoading(false);
    }
  }

  async function handleGenerateFollowUpDraft() {
    if (!detail) return;
    setFollowUpLoading(true); setFollowUpError(null);
    try {
      const res = await fetch(`/api/walkthroughs/${detail.id}/follow-up-draft`, { method: "POST" });
      if (!res.ok) { const d = (await res.json()) as { error?: string }; throw new Error(d.error ?? `HTTP ${res.status}`); }
      const { draft } = (await res.json()) as { draft: string };
      setFollowUpDraft(draft);
    } catch (err: unknown) {
      setFollowUpError(err instanceof Error ? err.message : "Failed to generate follow-up draft. Please try again.");
    } finally {
      setFollowUpLoading(false);
    }
  }

  // Derived from walkthroughPayload
  const wp = (detail?.walkthroughPayload ?? {}) as Record<string, unknown>;
  const evidenceFields  = wp.evidenceFields as Record<string, string> | undefined;
  const devRefl         = wp.developmentalReflection as string | undefined;
  const sv              = wp.studentVoice as { included: boolean; notes?: string } | undefined;
  const mtssSelected      = wp.mtssSelected as string[] | undefined;
  const mtssEvidenceNotes = wp.mtssEvidenceNotes as Record<string, string> | undefined;
  const mtssNotes         = wp.mtssNotes as string | undefined;
  const frameworkDomain = wp.frameworkDomain as string | undefined;

  const priorityLensKey = getPriorityLensKey(detail?.bigRockLens);
  const priorityLensSelected =
    (wp.priorityLensSelected as string[] | undefined) ??
    (priorityLensKey === "plc" ? (wp.plcSelected as string[] | undefined) : undefined);

  const priorityLensEvidenceNotes =
    (wp.priorityLensEvidenceNotes as Record<string, string> | undefined) ??
    (priorityLensKey === "plc" ? (wp.plcEvidenceNotes as Record<string, string> | undefined) : undefined);

  const priorityLensItems = priorityLensKey ? getPriorityLensItems(priorityLensKey) : [];

  const isDraft = detail?.status === "draft";

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ background: "#fdfaf5", minHeight: "100%", fontFamily: "'DM Sans', Arial, sans-serif", overflowX: "hidden" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* ── Sticky top bar ──────────────────────────────────────────── */}
      <div style={{ position: "sticky", top: 0, zIndex: 10, backgroundColor: "#fff", borderBottom: `3px solid ${BLUE_HERO}`, padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
          <Link href="/walkthrough-reflections" style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: BLUE_HERO, fontSize: "0.78rem", fontWeight: 600, textDecoration: "none", flexShrink: 0 }}>
            <ArrowLeft size={13} /> My Walkthroughs
          </Link>
          {detail && !loading && (
            <>
              <span style={{ color: BORDER, flexShrink: 0 }}>|</span>
              <span style={{ fontWeight: 700, fontSize: "0.85rem", color: BLUE_NAV, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                Walkthrough #{detail.id}
              </span>
              <StatusBadge status={detail.status} />
            </>
          )}
        </div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
          {detail && !loading && (
            <Link
              href={`/walkthrough-tool/${detail.id}/print`}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: "#fff", color: BLUE_HERO, border: `1px solid ${BLUE_HERO}`, borderRadius: "6px", padding: "6px 14px", fontSize: "0.78rem", fontWeight: 700, textDecoration: "none", flexShrink: 0 }}
            >
              <Printer size={12} /> Print Packet
            </Link>
          )}
          {isDraft && detail && (
            <Link
              href={`/walkthrough-tool/${detail.id}/capture`}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: BLUE_HERO, color: "#fff", borderRadius: "6px", padding: "6px 14px", fontSize: "0.78rem", fontWeight: 700, textDecoration: "none", flexShrink: 0 }}
            >
              <Pencil size={12} /> Edit Walkthrough
            </Link>
          )}
          {!isDraft && !loading && detail && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "0.75rem", color: TEXT_LIGHT, flexShrink: 0 }}>
              <Lock size={11} /> Editing locked
            </span>
          )}
        </div>
      </div>

      {/* ── Loading ──────────────────────────────────────────────────── */}
      {loading && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", padding: "72px 24px", color: TEXT_MID, fontSize: "0.9rem" }}>
          <Loader2 size={18} style={{ animation: "spin 1s linear infinite", color: BLUE_HERO }} />
          Loading walkthrough…
        </div>
      )}

      {/* ── Error ────────────────────────────────────────────────────── */}
      {!loading && error && (
        <div style={{ maxWidth: "640px", margin: "40px auto", padding: "0 20px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", backgroundColor: RED_BG, border: `1px solid ${RED}`, borderRadius: "8px", padding: "16px 20px", color: RED, fontSize: "0.88rem", lineHeight: 1.6 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <strong style={{ display: "block", marginBottom: "4px" }}>Could not load walkthrough</strong>
              {error}
            </div>
          </div>
          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <Link href="/walkthrough-reflections" style={{ color: BLUE_HERO, fontWeight: 600, fontSize: "0.85rem" }}>
              ← Back to My Walkthroughs
            </Link>
          </div>
        </div>
      )}

      {/* ── Main content ─────────────────────────────────────────────── */}
      {!loading && !error && detail && (
        <div style={{ maxWidth: "720px", margin: "0 auto", padding: "20px 16px 56px" }}>

          {/* Non-eval notice */}
          <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `4px solid ${BLUE_HERO}`, borderRadius: "8px", padding: "10px 14px", marginBottom: "4px", fontSize: "0.78rem", color: BLUE_NAV, lineHeight: 1.6 }}>
            This walkthrough supports coaching and reflection — not formal evaluation.
          </div>

          {/* Rubric reflection support */}
          <div
            style={{
              backgroundColor: PURPLE_BG,
              border: `1px solid ${PURPLE_BORDER}`,
              borderLeft: `4px solid ${PURPLE}`,
              borderRadius: "8px",
              padding: "14px 16px",
              marginTop: "12px",
              marginBottom: "4px",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "14px", flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 360px", minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "6px" }}>
                  <MessageSquare size={14} style={{ color: PURPLE, flexShrink: 0 }} />
                  <h2 style={{ margin: 0, color: PURPLE, fontSize: "0.88rem", fontWeight: 800 }}>
                    Developmental Rubrics Reflection Support
                  </h2>
                </div>
                <p style={{ margin: 0, color: TEXT_DARK, fontSize: "0.8rem", lineHeight: 1.65 }}>
                  Use the Walkthrough Developmental Rubrics to connect this evidence to adult practice, student experience, access, belonging, rigor, voice, and support. The rubrics are designed for reflection, coaching, and shared language — not teacher scoring or formal evaluation.
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                <a
                  href="/walkthrough-rubrics"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    backgroundColor: "#fff",
                    color: PURPLE,
                    border: `1px solid ${PURPLE_BORDER}`,
                    borderRadius: "7px",
                    padding: "7px 12px",
                    fontSize: "0.76rem",
                    fontWeight: 800,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  <FileText size={12} />
                  Open Rubrics
                </a>
                <a
                  href="/walkthrough-rubrics-print?autoprint=true"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    backgroundColor: PURPLE,
                    color: "#fff",
                    border: `1px solid ${PURPLE}`,
                    borderRadius: "7px",
                    padding: "7px 12px",
                    fontSize: "0.76rem",
                    fontWeight: 800,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Printer size={12} />
                  Print Rubrics
                </a>
              </div>
            </div>
          </div>

          {/* ── Overview ─────────────────────────────────────────────── */}
          <SectionHead>Overview</SectionHead>
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "0 14px", marginBottom: "4px" }}>
            <DetailRow label="Walkthrough"   value={`#${detail.id}`} />
            <DetailRow label="Status"        value={<StatusBadge status={detail.status} />} />
            <DetailRow label="Created"       value={formatDate(detail.createdAt)} />
            {detail.submittedAt && <DetailRow label="Submitted"    value={formatDate(detail.submittedAt)} />}
            <DetailRow label="Mode"          value={labelFor(MODE_LABEL, detail.mode)} />
            <DetailRow label="Length"        value={labelFor(LENGTH_LABEL, detail.length)} />
            <DetailRow label="Focus"  value={walkthroughFocusTitle(detail.focusDomain, detail.walkthroughPayload)} />
            {detail.pairedWithDomain5 && (
              <DetailRow label="Domain 5 Paired" value="Yes — paired with Domain 5" />
            )}
            {detail.bigRockLens && detail.bigRockLens !== "none" && (
              <DetailRow label="Big Rock Lens" value={detail.bigRockLens.toUpperCase()} />
            )}
            {frameworkDomain && (
              <DetailRow label="Framework Focus" value={labelFor(FRAMEWORK_DOMAIN_LABEL, frameworkDomain)} />
            )}
          </div>

          {/* ── Framework Look-Fors (collapsible) ────────────────────────── */}
          {frameworkDomain && (() => {
            const d = FRAMEWORK_AREAS.find((fd) => fd.key === frameworkDomain);
            return d ? (
              <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "8px", marginBottom: "4px", overflow: "hidden" }}>
                <button
                  type="button"
                  onClick={() => setFrameworkLookForsOpen((v) => !v)}
                  style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                >
                  <span style={{ fontSize: "0.74rem", fontWeight: 700, color: BLUE_NAV, letterSpacing: "0.01em" }}>
                    Framework Look-Fors — {d.label}
                  </span>
                  {frameworkLookForsOpen
                    ? <ChevronUp size={13} style={{ color: TEXT_MID, flexShrink: 0 }} />
                    : <ChevronDown size={13} style={{ color: TEXT_MID, flexShrink: 0 }} />}
                </button>
                {frameworkLookForsOpen && (
                  <div style={{ borderTop: `1px solid ${BORDER}`, padding: "10px 14px" }}>
                    <p style={{ fontSize: "0.73rem", color: TEXT_MID, margin: "0 0 8px", lineHeight: 1.5 }}>{d.description}</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                      {d.lookFors.map((lf) => (
                        <div key={lf.code} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                          <span style={{ flexShrink: 0, fontWeight: 700, color: BLUE_HERO, minWidth: "24px", fontSize: "0.72rem", paddingTop: "1px" }}>{lf.code}</span>
                          <span style={{ fontSize: "0.77rem", lineHeight: 1.55, color: TEXT_DARK }}>{lf.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null;
          })()}

          {/* ── School & Class ───────────────────────────────────────── */}
          <SectionHead>School &amp; Class Context</SectionHead>
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "0 14px", marginBottom: "4px" }}>
            <DetailRow label="School"             value={detail.school} />
            <DetailRow label="Teacher Identifier" value={detail.teacherIdentifier} />
            <DetailRow label="Grade Level"        value={detail.gradeLevel} />
            <DetailRow label="Subject Area"       value={detail.subjectArea} />
            <DetailRow label="Course / Class"     value={detail.courseOrClass} />
          </div>

          {/* ── Captured Indicators ──────────────────────────────────── */}
          {((detail.selectedIndicators?.length ?? 0) > 0 || (detail.selectedWatchFors?.length ?? 0) > 0) && (() => {
            const qwInds = (detail.selectedIndicators ?? []).filter((i) => i.type !== "full_observation_add");
            const foAdds = (detail.selectedIndicators ?? []).filter((i) => i.type === "full_observation_add" && i.state !== "noted");
            return (
              <>
                <SectionHead>Captured Indicators</SectionHead>

                {qwInds.filter((i) => i.state === "affirmed").length > 0 && (
                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: GREEN, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
                      <CheckCircle2 size={11} /> Affirmed
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {qwInds.filter((i) => i.state === "affirmed").map((ind) => (
                        <div key={ind.id} style={{ backgroundColor: GREEN_BG, border: `1px solid ${GREEN_BORDER}`, borderLeft: `3px solid ${GREEN}`, borderRadius: "6px", padding: "9px 12px" }}>
                          <p style={{ fontSize: "0.82rem", color: TEXT_DARK, margin: 0, lineHeight: 1.55 }}>{ind.label}</p>
                          {ind.note && <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "5px 0 0", lineHeight: 1.5, fontStyle: "italic" }}>Affirming evidence: {ind.note}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {qwInds.filter((i) => i.state === "watch_for").length > 0 && (
                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: AMBER, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
                      <Eye size={11} /> Watch-For Indicators
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {qwInds.filter((i) => i.state === "watch_for").map((ind) => (
                        <div key={ind.id} style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `3px solid ${AMBER}`, borderRadius: "6px", padding: "9px 12px" }}>
                          <p style={{ fontSize: "0.82rem", color: TEXT_DARK, margin: 0, lineHeight: 1.55 }}>{ind.label}</p>
                          {ind.note && <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "5px 0 0", lineHeight: 1.5, fontStyle: "italic" }}>Follow-up evidence: {ind.note}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {foAdds.length > 0 && (
                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: BLUE_HERO, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>
                      Additional Look-Fors for Longer Observations
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {foAdds.map((ind) => {
                        const isAffirmed = ind.state === "affirmed";
                        const bg     = isAffirmed ? GREEN_BG    : AMBER_BG;
                        const border = isAffirmed ? GREEN_BORDER : AMBER_BORDER;
                        const accent = isAffirmed ? GREEN        : AMBER;
                        return (
                          <div key={ind.id} style={{ backgroundColor: bg, border: `1px solid ${border}`, borderLeft: `3px solid ${accent}`, borderRadius: "6px", padding: "9px 12px" }}>
                            <div style={{ fontSize: "0.66rem", fontWeight: 700, color: accent, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "3px" }}>
                              {isAffirmed ? "Affirmed" : "Watch-For"} · Extended Look-For
                            </div>
                            <p style={{ fontSize: "0.82rem", color: TEXT_DARK, margin: 0, lineHeight: 1.55 }}>{ind.label}</p>
                            {ind.note && (
                              <div style={{ marginTop: "6px", backgroundColor: "#fff", borderRadius: "5px", padding: "7px 10px", fontSize: "0.76rem", color: TEXT_MID, lineHeight: 1.55, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                                <span style={{ fontWeight: 700 }}>Evidence: </span>{ind.note}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <ObserverNotesSection indicators={detail.selectedIndicators ?? []} />

                {(detail.selectedWatchFors ?? []).length > 0 && (
                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: AMBER, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
                      <Eye size={11} /> Watch-Fors Flagged
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                      {(detail.selectedWatchFors ?? []).map((wf) => (
                        <div key={wf.id} style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `3px solid ${AMBER}`, borderRadius: "6px", padding: "8px 12px" }}>
                          <p style={{ fontSize: "0.82rem", color: TEXT_DARK, margin: 0, lineHeight: 1.55 }}>{wf.label}</p>
                          {wf.note && <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "5px 0 0", lineHeight: 1.5, fontStyle: "italic" }}>Follow-up note: {wf.note}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            );
          })()}

          {/* ── Observation Notes ─────────────────────────────────────── */}
          <SectionHead>Observation Notes</SectionHead>
          <DetailBlock label="Evidence Notes"  value={detail.evidenceNotes} />
          <DetailBlock label="Domain Notes"    value={detail.domainNotes} />
          <DetailBlock label="Next Step Notes" value={detail.nextStepNotes} />

          {/* ── Evidence Notes from capture (3-field format) ─────────────── */}
          {evidenceFields && (evidenceFields.whatSawHeard || evidenceFields.equityImplications || evidenceFields.questionsNeeded) && (
            <>
              <SectionHead>Evidence Notes</SectionHead>
              <DetailBlock label="What did you see and hear?"                                       value={evidenceFields.whatSawHeard ?? null} />
              <DetailBlock label="Evidence related to access, rigor, belonging, or support"         value={evidenceFields.equityImplications ?? null} />
              <DetailBlock label="Questions or follow-up evidence needed"                           value={evidenceFields.questionsNeeded ?? null} />
            </>
          )}

          {/* ── MTSS Lens ─────────────────────────────────────────────── */}
          {detail.bigRockLens === "mtss" && ((mtssSelected?.length ?? 0) > 0 || mtssNotes) && (
            <>
              <SectionHead>MTSS Lens</SectionHead>
              {mtssSelected && mtssSelected.length > 0 && (
                <div style={{ marginBottom: "10px" }}>
                  <div style={{ fontSize: "0.76rem", fontWeight: 600, color: TEXT_MID, marginBottom: "6px" }}>Focus areas noted during this observation:</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {mtssSelected.map((key) => {
                      const group = MTSS_LENS.find((g) => g.key === key);
                      const evidenceNote = mtssEvidenceNotes?.[key];
                      return (
                        <div key={key} style={{ backgroundColor: PURPLE_BG, border: `1px solid ${PURPLE_BORDER}`, borderLeft: `3px solid ${PURPLE}`, borderRadius: "6px", padding: "9px 12px" }}>
                          <div style={{ fontSize: "0.83rem", fontWeight: 700, color: PURPLE }}>{group?.label ?? key}</div>
                          {group?.description && <div style={{ fontSize: "0.76rem", color: TEXT_MID, marginTop: "3px", lineHeight: 1.5 }}>{group.description}</div>}
                          {evidenceNote && (
                            <div style={{ marginTop: "7px", backgroundColor: "#f3e2d9", borderRadius: "5px", padding: "7px 10px", fontSize: "0.76rem", color: "#8a3f22", lineHeight: 1.55, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                              <span style={{ fontWeight: 700 }}>Evidence note: </span>{evidenceNote}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {mtssNotes && <DetailBlock label="Additional MTSS Notes" value={mtssNotes} />}
            </>
          )}

          {/* ── PLC District Priority Lens ────────────────────── */}
          {priorityLensKey && ((priorityLensSelected?.length ?? 0) > 0) && (
            <>
              <SectionHead>{getPriorityLensTitle(priorityLensKey)}</SectionHead>
              <div style={{ marginBottom: "10px" }}>
                <div style={{ fontSize: "0.76rem", fontWeight: 600, color: TEXT_MID, marginBottom: "6px" }}>
                  {getPriorityLensFocusLabel(priorityLensKey)}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {(priorityLensSelected ?? []).map((key) => {
                    const group = priorityLensItems.find((g) => g.key === key);
                    const evidenceNote = priorityLensEvidenceNotes?.[key];
                    const isPlc = priorityLensKey === "plc";
                    const bg = isPlc ? "#eef5ee" : PURPLE_BG;
                    const border = isPlc ? "#c4d9c4" : PURPLE_BORDER;
                    const accent = isPlc ? BLUE_HERO : PURPLE;
                    const noteBg = isPlc ? "#eef5ee" : "#f3e2d9";
                    const noteColor = isPlc ? BLUE_NAV : "#8a3f22";

                    return (
                      <div
                        key={key}
                        style={{
                          backgroundColor: bg,
                          border: `1px solid ${border}`,
                          borderLeft: `3px solid ${accent}`,
                          borderRadius: "6px",
                          padding: "9px 12px",
                        }}
                      >
                        <div style={{ fontSize: "0.83rem", fontWeight: 700, color: accent }}>
                          {group?.label ?? key}
                        </div>
                        {group?.description && (
                          <div style={{ fontSize: "0.76rem", color: TEXT_MID, marginTop: "3px", lineHeight: 1.5 }}>
                            {group.description}
                          </div>
                        )}
                        {evidenceNote && (
                          <div
                            style={{
                              marginTop: "7px",
                              backgroundColor: noteBg,
                              borderRadius: "5px",
                              padding: "7px 10px",
                              fontSize: "0.76rem",
                              color: noteColor,
                              lineHeight: 1.55,
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                            }}
                          >
                            <span style={{ fontWeight: 700 }}>Evidence note: </span>{evidenceNote}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div
                style={{
                  backgroundColor: "#fdf8ec",
                  border: "1px solid #e3cf98",
                  borderLeft: `3px solid ${AMBER}`,
                  borderRadius: "6px",
                  padding: "8px 12px",
                  marginBottom: "12px",
                  fontSize: "0.76rem",
                  color: "#8a6e20",
                  lineHeight: 1.6,
                }}
              >
                These lens notes are evidence for coaching and inquiry. They should not be used as ratings or conclusions about an educator, team, or classroom.
              </div>
            </>
          )}

          {/* ── Student Voice ─────────────────────────────────────────── */}
          {sv?.included && (
            <>
              <SectionHead>Student Voice</SectionHead>
              {sv.notes ? (
                <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "10px 14px", fontSize: "0.84rem", color: TEXT_DARK, lineHeight: 1.75, whiteSpace: "pre-wrap", marginBottom: "12px" }}>
                  {sv.notes}
                </div>
              ) : (
                <span style={{ color: TEXT_LIGHT, fontSize: "0.84rem", fontStyle: "italic", display: "block", marginBottom: "12px" }}>Student voice was included but no notes were recorded.</span>
              )}
            </>
          )}

          {/* ── Developmental Reflection ──────────────────────────────── */}
          {devRefl && (
            <>
              <SectionHead>Developmental Reflection</SectionHead>
              {(() => {
                const opt = DEVELOPMENTAL_REFLECTION_OPTIONS.find((o) => o.value === devRefl);
                const devReflNote = (detail.walkthroughPayload as Record<string, unknown> | null)?.developmentalReflectionNote as string | undefined;
                return (
                  <>
                    <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `3px solid ${BLUE_HERO}`, borderRadius: "8px", padding: "12px 14px", marginBottom: "10px" }}>
                      <div style={{ fontSize: "0.84rem", fontWeight: 700, color: BLUE_NAV }}>{opt?.label ?? devRefl}</div>
                      {opt?.description && <div style={{ fontSize: "0.76rem", color: TEXT_MID, marginTop: "3px", lineHeight: 1.5 }}>{opt.description}</div>}
                    </div>
                    {devReflNote && (
                      <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "10px 14px", fontSize: "0.84rem", color: TEXT_DARK, lineHeight: 1.75, whiteSpace: "pre-wrap", marginBottom: "12px" }}>
                        {devReflNote}
                      </div>
                    )}
                  </>
                );
              })()}
            </>
          )}

          {/* ── Internal Notes ────────────────────────────────────────── */}
          <SectionHead>Internal Notes</SectionHead>
          <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "6px", padding: "8px 12px", marginBottom: "10px", fontSize: "0.76rem", color: "#8a6e20", lineHeight: 1.6 }}>
            Internal notes are visible only to you.
          </div>
          <DetailBlock label="Internal Notes" value={detail.internalNotes} />

          {/* ── Draft notice ──────────────────────────────────────────── */}
          {isDraft && (
            <div style={{ marginTop: "28px", backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "8px", padding: "14px 18px", fontSize: "0.82rem", color: AMBER, lineHeight: 1.6 }}>
              <strong>This walkthrough is still a draft.</strong> Submit it to unlock AI observer reflection and coaching guide generation.
              <div style={{ marginTop: "10px" }}>
                <Link href={`/walkthrough-tool/${detail.id}/capture`} style={{ display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: AMBER, color: "#fff", borderRadius: "6px", padding: "6px 14px", fontSize: "0.78rem", fontWeight: 700, textDecoration: "none" }}>
                  <Pencil size={12} /> Edit Walkthrough
                </Link>
              </div>
            </div>
          )}
          {!isDraft && (
            <p style={{ marginTop: "20px", marginBottom: 0, fontSize: "0.76rem", color: TEXT_LIGHT, display: "flex", alignItems: "center", gap: "5px" }}>
              <Lock size={11} /> Submitted walkthroughs are locked from editing. Additional reflection notes can be added in a future release.
            </p>
          )}

          {/* ── AI Outputs (submitted walkthroughs only) ───────────────── */}
          {detail.status === "submitted" && (
            <div style={{ marginTop: "28px", borderTop: `2px solid ${PURPLE_BORDER}`, paddingTop: "24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <Sparkles size={15} style={{ color: PURPLE }} />
                <span style={{ fontWeight: 700, fontSize: "0.82rem", color: PURPLE, textTransform: "uppercase", letterSpacing: "0.06em" }}>AI Outputs</span>
              </div>

              <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderLeft: `4px solid ${BLUE_HERO}`, borderRadius: "6px", padding: "10px 14px", marginBottom: "16px", fontSize: "0.78rem", color: BLUE_NAV, lineHeight: 1.6 }}>
                AI outputs are coaching and reflection supports — not formal evaluations. They are grounded in the evidence you recorded and are private to you. Review carefully before sharing with others.
              </div>

              {/* Action buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "20px" }}>
                <button
                  type="button"
                  onClick={() => void handleGenerateSummary()}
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
                  onClick={() => void handleGenerateCoachingGuide()}
                  disabled={coachingLoading}
                  style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", backgroundColor: coachingGuide ? "#eef5ee" : PURPLE_BG, border: `1px solid ${coachingGuide ? GREEN_BORDER : PURPLE_BORDER}`, borderRadius: "8px", padding: "12px 14px", cursor: coachingLoading ? "not-allowed" : "pointer", fontFamily: "inherit", textAlign: "left", opacity: coachingLoading ? 0.7 : 1 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {coachingLoading
                      ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite", color: PURPLE }} />
                      : <MessageSquare size={13} style={{ color: coachingGuide ? GREEN : PURPLE }} />}
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: coachingGuide ? GREEN : PURPLE }}>
                      {coachingGuide ? "Regenerate Guide" : "Generate Coaching Guide"}
                    </span>
                  </div>
                  <span style={{ fontSize: "0.72rem", color: TEXT_MID, lineHeight: 1.4 }}>Conversation preparation for the observer</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleGenerateFollowUpDraft()}
                  disabled={followUpLoading}
                  style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", backgroundColor: followUpDraft ? "#eef5ee" : PURPLE_BG, border: `1px solid ${followUpDraft ? GREEN_BORDER : PURPLE_BORDER}`, borderRadius: "8px", padding: "12px 14px", cursor: followUpLoading ? "not-allowed" : "pointer", fontFamily: "inherit", textAlign: "left", opacity: followUpLoading ? 0.7 : 1 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {followUpLoading
                      ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite", color: PURPLE }} />
                      : <FileText size={13} style={{ color: followUpDraft ? GREEN : PURPLE }} />}
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: followUpDraft ? GREEN : PURPLE }}>
                      {followUpDraft ? "Regenerate Follow-Up Draft" : "Generate Follow-Up Draft"}
                    </span>
                  </div>
                  <span style={{ fontSize: "0.72rem", color: TEXT_MID, lineHeight: 1.4 }}>Private draft for the observer to revise and share if appropriate</span>
                </button>

                <button type="button" disabled style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "12px 14px", cursor: "not-allowed", fontFamily: "inherit", textAlign: "left", opacity: 0.55 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <BarChart2 size={13} style={{ color: TEXT_MID }} />
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: TEXT_MID }}>Pattern Summary</span>
                  </div>
                  <span style={{ fontSize: "0.72rem", color: TEXT_MID, lineHeight: 1.4 }}>Use Session Synthesis for group-level patterns</span>
                </button>
              </div>

              {/* Observer Reflection output */}
              {summaryLoading && (
                <div style={{ display: "flex", alignItems: "center", gap: "10px", color: TEXT_MID, fontSize: "0.85rem", padding: "12px 0 16px" }}>
                  <Loader2 size={15} style={{ animation: "spin 1s linear infinite", color: PURPLE }} />
                  Generating observer reflection…
                </div>
              )}
              {!summaryLoading && summaryError && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", color: RED, fontSize: "0.85rem", padding: "12px 14px", backgroundColor: RED_BG, border: `1px solid ${RED}`, borderRadius: "6px", marginBottom: "14px" }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: "2px" }} /> {summaryError}
                </div>
              )}
              {!summaryLoading && !summaryError && (
                detail.aiSummary ? (
                  <>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "8px" }}>
                      <CopyTextButton text={detail.aiSummary} label="Copy" />
                    </div>
                    <FormattedAiOutput text={detail.aiSummary} />
                  </>
                ) : (
                  <div style={{ color: TEXT_LIGHT, fontSize: "0.85rem", fontStyle: "italic" }}>
                    No observer reflection yet. Click "Observer Reflection" above to generate one.
                  </div>
                )
              )}

              {/* Coaching Conversation Guide output */}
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

              {/* Conversation Follow-Up Draft output */}
              {(followUpLoading || followUpError || followUpDraft) && (
                <div style={{ marginTop: "24px", borderTop: `1px solid ${BORDER}`, paddingTop: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                    <FileText size={14} style={{ color: PURPLE }} />
                    <span style={{ fontSize: "0.8rem", fontWeight: 700, color: PURPLE, textTransform: "uppercase", letterSpacing: "0.06em" }}>Conversation Follow-Up Draft</span>
                    <span style={{ fontSize: "0.72rem", color: TEXT_MID, fontStyle: "italic" }}>— session only, not saved</span>
                  </div>
                  {followUpLoading && (
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", color: TEXT_MID, fontSize: "0.85rem", padding: "12px 0" }}>
                      <Loader2 size={15} style={{ animation: "spin 1s linear infinite", color: PURPLE }} />
                      Generating follow-up draft…
                    </div>
                  )}
                  {!followUpLoading && followUpError && (
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", color: RED, fontSize: "0.85rem", padding: "12px 14px", backgroundColor: RED_BG, border: `1px solid ${RED}`, borderRadius: "6px" }}>
                      <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: "2px" }} /> {followUpError}
                    </div>
                  )}
                  {!followUpLoading && !followUpError && followUpDraft && (
                    <>
                      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "8px" }}>
                        <CopyTextButton text={followUpDraft} label="Copy" />
                      </div>
                      <FormattedAiOutput text={followUpDraft} />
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
