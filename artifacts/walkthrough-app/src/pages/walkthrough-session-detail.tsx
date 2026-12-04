import { useState, useEffect, useMemo } from "react";
import { focusAreasLabel } from "../data/walkthrough-content";
import { Link, useParams } from "wouter";
import { Loader2, AlertTriangle, Play, Users, CheckCircle2, Eye, LogOut, Lock, Unlock, X, Sparkles, Printer } from "lucide-react";
import { CopyTextButton } from "../components/CopyTextButton";
import { getObserverNotes, ObserverNotesSection } from "../components/walkthrough/observer-notes-section";
import {
  FRAMEWORK_AREAS,
  OBSERVATION_TYPE_OPTIONS,
  DOMAIN_OPTIONS,
  BIG_ROCK_LENS_OPTIONS,
  MTSS_LENS,
} from "../data/walkthrough-content";
import { getPriorityLens } from "@workspace/walkthrough-lenses";

const BLUE_NAV     = "#2f4f2f";
const BLUE_HERO    = "#3a6e3a";
const BORDER       = "#ddd8ce";
const TEXT_DARK    = "#1a1a1a";
const TEXT_MID     = "#5a4e3a";
const TEXT_LIGHT   = "#a39b8f";
const GREEN        = "#3a6e3a";
const GREEN_BG     = "#eef5ee";
const GREEN_BORDER = "#c4d9c4";
const AMBER        = "#b45309";
const AMBER_BG     = "#fdf8ec";
const AMBER_BORDER = "#e3cf98";
const PURPLE       = "#b85c38";
const PURPLE_BG    = "#faf3ef";
const PURPLE_BORDER = "#e0c4b6";
const TEAL         = "#5a4e3a";
const TEAL_BG      = "#ede8df";

type CapturedIndicator = {
  id: string;
  label: string;
  type: string;
  state: "affirmed" | "watch_for" | "noted";
  note: string;
};

type CapturedWatchFor = {
  id: string;
  label: string;
  type: string;
  note: string;
};

type LinkedWalkthrough = {
  id: number;
  school: string | null;
  teacherIdentifier: string | null;
  mode: string;
  status: string;
  createdAt: string;
  observationDate: string | null;
  pairedWithDomain5: boolean;
  bigRockLens: string | null;
  selectedIndicators: CapturedIndicator[] | null;
  selectedWatchFors: CapturedWatchFor[] | null;
  walkthroughPayload: Record<string, unknown> | null;
};

type SessionDetail = {
  id: number;
  title: string;
  school: string | null;
  observationType: string | null;
  frameworkDomain: string;
  equityFocusDomain: string | null;
  pairedWithDomain5: boolean;
  bigRockLens: string;
  status: string;
  purposeNotes: string | null;
  createdAt: string;
  walkthroughs: LinkedWalkthrough[];
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function labelFor(arr: { value: string; label: string }[], val: string | null) {
  if (!val) return null;
  return arr.find((o) => o.value === val)?.label ?? val;
}

function frameworkLabel(key: string) {
  return FRAMEWORK_AREAS.find((d) => d.key === key)?.label ?? key;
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

function getPriorityLensPatternTitle(_lensKey: PriorityLensKey): string {
  return "PLC Focus Area Patterns";
}

function getPriorityLensEmptyText(_lensKey: PriorityLensKey): string {
  return "No PLC focus areas were selected across submitted walkthroughs.";
}

function getPriorityLensSubmitText(_lensKey: PriorityLensKey): string {
  return "Submit walkthroughs in this session to see PLC focus area patterns.";
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

function pct(n: number, total: number) {
  if (total === 0) return "—";
  return `${Math.round((n / total) * 100)}%`;
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", fontSize: "0.83rem", lineHeight: 1.55, paddingBottom: "8px", borderBottom: `1px solid ${BORDER}` }}>
      <span style={{ color: TEXT_MID, flexShrink: 0, minWidth: "150px", paddingTop: "1px" }}>{label}</span>
      <span style={{ color: TEXT_DARK, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

function CardHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: "#f5f2ec", borderBottom: `1px solid ${BORDER}`, padding: "11px 18px" }}>
      <span style={{ fontSize: "0.72rem", fontWeight: 800, color: BLUE_NAV, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>
        {children}
      </span>
    </div>
  );
}

function SnapshotTile({ label, value, sub, accent = BLUE_HERO }: { label: string; value: string | number; sub?: string; accent?: string }) {
  return (
    <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderTop: `3px solid ${accent}`, borderRadius: "8px", padding: "14px 16px" }}>
      <div style={{ fontSize: "0.67rem", fontWeight: 800, color: TEXT_MID, textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: "8px" }}>{label}</div>
      <div style={{ fontSize: typeof value === "number" ? "1.55rem" : "1rem", fontWeight: 800, color: BLUE_NAV, lineHeight: 1.1, marginBottom: "4px" }}>{value}</div>
      {sub && <div style={{ fontSize: "0.72rem", color: TEXT_MID, lineHeight: 1.4 }}>{sub}</div>}
    </div>
  );
}

function PatternBar({ label, code, count, maxCount, submittedTotal, accent }: {
  label: string; code?: string; count: number; maxCount: number; submittedTotal: number; accent: string;
}) {
  const barPct = maxCount > 0 ? (count / maxCount) * 100 : 0;
  const totalPct = submittedTotal > 0 ? Math.round((count / submittedTotal) * 100) : 0;
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
        {code && (
          <span style={{ fontSize: "0.7rem", fontWeight: 800, color: accent, backgroundColor: `${accent}18`, border: `1px solid ${accent}40`, borderRadius: "4px", padding: "1px 6px", flexShrink: 0, fontFamily: "monospace" }}>
            {code}
          </span>
        )}
        <span style={{ fontSize: "0.78rem", color: TEXT_DARK, lineHeight: 1.4, flex: 1, minWidth: 0 }}>{label}</span>
        <span style={{ fontSize: "0.73rem", fontWeight: 700, color: TEXT_DARK, flexShrink: 0 }}>{count}</span>
        <span style={{ fontSize: "0.68rem", color: TEXT_MID, flexShrink: 0, minWidth: "32px", textAlign: "right" }}>{totalPct}%</span>
      </div>
      <div style={{ height: "6px", backgroundColor: "#ddd8ce", borderRadius: "3px", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${barPct}%`, backgroundColor: accent, borderRadius: "3px", transition: "width 0.3s" }} />
      </div>
    </div>
  );
}

function LookForRow({ label, count, maxCount, submittedTotal, accent }: {
  label: string; count: number; maxCount: number; submittedTotal: number; accent: string;
}) {
  const barPct = maxCount > 0 ? (count / maxCount) * 100 : 0;
  const totalPct = submittedTotal > 0 ? Math.round((count / submittedTotal) * 100) : 0;
  return (
    <div style={{ marginBottom: "13px" }}>
      <span style={{ fontSize: "0.8rem", color: TEXT_DARK, lineHeight: 1.5, display: "block", marginBottom: "3px" }}>{label}</span>
      <span style={{ fontSize: "0.71rem", color: TEXT_MID, display: "block", marginBottom: "4px" }}>
        {count} of {submittedTotal} submitted · {totalPct}%
      </span>
      <div style={{ height: "4px", backgroundColor: "#ddd8ce", borderRadius: "2px", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${barPct}%`, backgroundColor: accent, borderRadius: "2px", transition: "width 0.3s" }} />
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function WalkthroughSessionDetail() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modal, setModal] = useState<"close" | "reopen" | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  function refetchSession() {
    if (!id) return;
    fetch(`/api/walkthrough-sessions/${id}`)
      .then(async (r) => { if (!r.ok) throw new Error(); return r.json() as Promise<SessionDetail>; })
      .then((data) => setSession(data))
      .catch(() => {});
  }

  useEffect(() => {
    if (!id) return;
    fetch(`/api/walkthrough-sessions/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Session not found.");
        return r.json() as Promise<SessionDetail>;
      })
      .then((data) => { setSession(data); setLoading(false); })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not load session.");
        setLoading(false);
      });
  }, [id]);

  async function handleModalConfirm() {
    if (!session || !modal) return;
    setModalLoading(true);
    setModalError(null);
    try {
      const r = await fetch(`/api/walkthrough-sessions/${session.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: modal === "close" ? "closed" : "active" }),
      });
      if (!r.ok) throw new Error();
      setModal(null);
      refetchSession();
    } catch {
      setModalError(
        modal === "close"
          ? "Could not close this session. Please try again."
          : "Could not reopen this session. Please try again."
      );
    } finally {
      setModalLoading(false);
    }
  }

  function handleModalCancel() {
    if (modalLoading) return;
    setModal(null);
    setModalError(null);
  }

  // ── AI Session Synthesis ──────────────────────────────────────────────────
  const [synthesis, setSynthesis] = useState<string | null>(null);
  const [synthesisLoading, setSynthesisLoading] = useState(false);
  const [synthesisError, setSynthesisError] = useState<string | null>(null);

  async function handleGenerateSynthesis() {
    if (!session) return;
    setSynthesisLoading(true);
    setSynthesisError(null);
    try {
      const r = await fetch(`/api/walkthrough-sessions/${session.id}/synthesize`, { method: "POST" });
      if (!r.ok) {
        const body = await r.json() as { error?: string };
        throw new Error(body.error ?? "Generation failed.");
      }
      const data = await r.json() as { synthesis: string };
      setSynthesis(data.synthesis);
    } catch (err: unknown) {
      setSynthesisError(err instanceof Error ? err.message : "Could not generate synthesis. Please try again.");
    } finally {
      setSynthesisLoading(false);
    }
  }

  // ── Aggregate computations ────────────────────────────────────────────────

  const submitted = useMemo(() => (session?.walkthroughs ?? []).filter((w) => w.status === "submitted"), [session]);
  const observerNotes = useMemo(() => submitted.flatMap((walkthrough) =>
    getObserverNotes(walkthrough.selectedIndicators ?? []).map((indicator) => ({
      ...indicator, sourceLabel: `Walkthrough #${walkthrough.id}`,
    })),
  ), [submitted]);
  const total = session?.walkthroughs.length ?? 0;
  const submittedCount = submitted.length;
  const draftCount = total - submittedCount;

  const svCount = useMemo(() => submitted.filter((w) => {
    const sv = (w.walkthroughPayload ?? {}).studentVoice as { included?: boolean } | undefined;
    return sv?.included === true;
  }).length, [submitted]);

  const domain5Count = useMemo(() =>
    (session?.walkthroughs ?? []).filter((w) => w.pairedWithDomain5).length,
  [session]);

  const devReflCount = useMemo(() => submitted.filter((w) => {
    const dr = (w.walkthroughPayload ?? {}).developmentalReflection as string | undefined;
    return !!dr && dr !== "";
  }).length, [submitted]);

  // Look-for pattern aggregation (submitted only)
  const { topAffirmed, topWatchFor } = useMemo(() => {
    const affirmedMap = new Map<string, { id: string; label: string; count: number }>();
    const watchMap    = new Map<string, { id: string; label: string; count: number }>();
    submitted.forEach((w) => {
      // Aggregate selectedIndicators (card-level affirmed/watch_for states)
      const inds = (w.selectedIndicators ?? []) as CapturedIndicator[];
      inds.forEach((ind) => {
        if (!ind.id) return;
        if (ind.state === "affirmed") {
          const e = affirmedMap.get(ind.id);
          if (e) e.count++;
          else affirmedMap.set(ind.id, { id: ind.id, label: ind.label ?? ind.id, count: 1 });
        } else if (ind.state === "watch_for") {
          const e = watchMap.get(ind.id);
          if (e) e.count++;
          else watchMap.set(ind.id, { id: ind.id, label: ind.label ?? ind.id, count: 1 });
        }
      });
      // Also aggregate selectedWatchFors (dedicated watch-for checkboxes stored separately)
      const wfs = (w.selectedWatchFors ?? []) as CapturedWatchFor[];
      wfs.forEach((wf) => {
        if (!wf.id) return;
        const e = watchMap.get(wf.id);
        if (e) e.count++;
        else watchMap.set(wf.id, { id: wf.id, label: wf.label ?? wf.id, count: 1 });
      });
    });
    return {
      topAffirmed: Array.from(affirmedMap.values()).sort((a, b) => b.count - a.count).slice(0, 8),
      topWatchFor:  Array.from(watchMap.values()).sort((a, b) => b.count - a.count).slice(0, 8),
    };
  }, [submitted]);

  // MTSS aggregation
  const { mtssPatterns, hasMtssSection } = useMemo(() => {
    const mtssCounts = new Map<string, { key: string; label: string; count: number }>();
    submitted.forEach((w) => {
      const ms = (w.walkthroughPayload ?? {}).mtssSelected as string[] | undefined;
      (ms ?? []).forEach((key) => {
        const existing = mtssCounts.get(key);
        const lensGroup = MTSS_LENS.find((g) => g.key === key);
        const label = lensGroup?.label ?? key;
        if (existing) existing.count++;
        else mtssCounts.set(key, { key, label, count: 1 });
      });
    });
    const patterns = Array.from(mtssCounts.values()).sort((a, b) => b.count - a.count);
    const hasMtss = (session?.bigRockLens === "mtss") || patterns.length > 0;
    return { mtssPatterns: patterns, hasMtssSection: hasMtss };
  }, [submitted, session]);

  // PLC District Priority Lens aggregation
  const sessionPriorityLensKey = getPriorityLensKey(session?.bigRockLens);
  const { priorityLensPatterns, hasPriorityLensSection } = useMemo(() => {
    const lensKey = getPriorityLensKey(session?.bigRockLens);
    if (!lensKey) {
      return {
        priorityLensPatterns: [] as { key: string; label: string; count: number }[],
        hasPriorityLensSection: false,
      };
    }

    const counts = new Map<string, { key: string; label: string; count: number }>();
    const lensItems = getPriorityLensItems(lensKey);

    submitted.forEach((w) => {
      const payload = (w.walkthroughPayload ?? {}) as Record<string, unknown>;
      const selected =
        (payload.priorityLensSelected as string[] | undefined) ??
        (lensKey === "plc" ? (payload.plcSelected as string[] | undefined) : undefined) ??
        [];

      selected.forEach((key) => {
        const existing = counts.get(key);
        const lensGroup = lensItems.find((g) => g.key === key);
        const label = lensGroup?.label ?? key;
        if (existing) existing.count++;
        else counts.set(key, { key, label, count: 1 });
      });
    });

    const patterns = Array.from(counts.values()).sort((a, b) => b.count - a.count);
    return {
      priorityLensPatterns: patterns,
      hasPriorityLensSection: true,
    };
  }, [submitted, session]);

  const lensLabel = (BIG_ROCK_LENS_OPTIONS as { value: string; label: string }[])
    .find((o) => o.value === session?.bigRockLens)?.label;

  // ── Loading / error states ────────────────────────────────────────────────

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
        <Loader2 size={22} style={{ color: BLUE_HERO, animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div style={{ padding: "48px 24px", textAlign: "center" }}>
        <AlertTriangle size={28} style={{ color: "#c62828", marginBottom: "10px" }} />
        <p style={{ color: "#c62828", fontSize: "0.9rem" }}>{error ?? "Session not found."}</p>
        <Link href="/walkthrough-sessions" style={{ color: BLUE_HERO, fontSize: "0.85rem" }}>← Back to sessions</Link>
      </div>
    );
  }

  const maxAffirmedCount = topAffirmed[0]?.count ?? 1;
  const maxWatchCount    = topWatchFor[0]?.count ?? 1;
  const maxMtssCount     = mtssPatterns[0]?.count ?? 1;
  const maxPriorityLensCount = priorityLensPatterns[0]?.count ?? 1;

  return (
    <div style={{ background: "#fdfaf5", minHeight: "100%", fontFamily: "'DM Sans', Arial, sans-serif" }}>

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div style={{ backgroundColor: "#fff", borderBottom: `3px solid ${BLUE_HERO}`, padding: "24px clamp(16px, 5vw, 48px)" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <p style={{ fontSize: "0.78rem", color: "#6b6560", fontWeight: 600, marginBottom: "6px" }}>
            ← <Link href="/walkthrough-sessions" style={{ color: "#6b6560", textDecoration: "none" }}>Group Walkthrough Sessions</Link>
          </p>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
            <div>
              <h1 style={{ fontFamily: "'DM Serif Display', serif", color: BLUE_NAV, fontSize: "clamp(1.2rem, 3vw, 1.75rem)", fontWeight: 400, margin: 0, lineHeight: 1.2 }}>
                {session.title}
              </h1>
              {session.school && (
                <p style={{ color: "#6b6560", fontSize: "0.88rem", marginTop: "5px", marginBottom: 0 }}>
                  {session.school}
                </p>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                <a
                  href={`/walkthrough-sessions/${session.id}/print`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "inline-flex", alignItems: "center", gap: "7px", backgroundColor: "#fff", color: BLUE_HERO, border: `1.5px solid ${BLUE_HERO}`, fontWeight: 700, fontSize: "0.86rem", padding: "9px 16px", borderRadius: "8px", textDecoration: "none" }}
                >
                  <Printer size={14} />
                  Print Group Packet
                </a>
                {session.status !== "closed" && (
                  <Link
                    href={`/walkthrough-tool/new?sessionId=${session.id}`}
                    style={{ display: "inline-flex", alignItems: "center", gap: "7px", backgroundColor: BLUE_HERO, color: "#fff", fontWeight: 700, fontSize: "0.86rem", padding: "10px 18px", borderRadius: "8px", textDecoration: "none" }}
                  >
                    <Play size={14} />
                    Start Another Walkthrough
                  </Link>
                )}
                {session.status !== "closed" ? (
                  <button
                    type="button"
                    onClick={() => { setModalError(null); setModal("close"); }}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: "#fff", color: "#6b6560", fontWeight: 600, fontSize: "0.86rem", padding: "9px 16px", borderRadius: "8px", border: "1.5px solid #c8bfb0", cursor: "pointer", fontFamily: "inherit" }}
                  >
                    <Lock size={14} />
                    Close Session
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setModalError(null); setModal("reopen"); }}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: "#fff", color: GREEN, fontWeight: 600, fontSize: "0.86rem", padding: "9px 16px", borderRadius: "8px", border: `1.5px solid ${GREEN_BORDER}`, cursor: "pointer", fontFamily: "inherit" }}
                  >
                    <Unlock size={14} />
                    Reopen Session
                  </button>
                )}
                <Link
                  href="/walkthrough-tool"
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: "#fff", color: BLUE_HERO, fontWeight: 600, fontSize: "0.86rem", padding: "9px 16px", borderRadius: "8px", textDecoration: "none", border: `1.5px solid ${BLUE_HERO}` }}
                >
                  <LogOut size={14} />
                  Exit Group Session
                </Link>
              </div>
              {session.status !== "closed" ? (
                <p style={{ margin: 0, fontSize: "0.72rem", color: "#6b6560", textAlign: "right", lineHeight: 1.5, maxWidth: "360px" }}>
                  Use this page as home base during a group walkthrough. Close the session when the learning walk is complete — closed sessions remain available for review.
                </p>
              ) : (
                <p style={{ margin: 0, fontSize: "0.72rem", color: "#6b6560", textAlign: "right", lineHeight: 1.5, maxWidth: "360px" }}>
                  This session is closed. You can still review submitted walkthroughs and patterns.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "24px clamp(16px, 5vw, 48px)" }}>

        {/* ── Closed session banner ───────────────────────────────────────── */}
        {session.status === "closed" && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", backgroundColor: "#ede8df", border: "1px solid #c8bfb0", borderLeft: "4px solid #6b6560", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px", fontSize: "0.82rem", color: "#5a4e3a", lineHeight: 1.6 }}>
            <Lock size={14} style={{ flexShrink: 0, marginTop: "2px", color: "#6b6560" }} />
            <div>
              <strong style={{ display: "block", marginBottom: "2px", color: "#2a2a2a" }}>Session Closed</strong>
              This session is closed for new walkthroughs. You can still review submitted walkthroughs and patterns. Use the Reopen Session button to allow new walkthroughs.
            </div>
          </div>
        )}

        {/* ── Guardrail language ──────────────────────────────────────────── */}
        <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "8px", padding: "12px 16px", marginBottom: "10px", fontSize: "0.8rem", color: "#8a6e20", lineHeight: 1.65 }}>
          Session patterns should be used to guide collective inquiry, coaching, and professional learning. They should not be used to rank teachers, compare observers, or evaluate individual classrooms.
        </div>
        <div style={{ backgroundColor: "#fffff0", border: `1px solid #e6e682`, borderLeft: `4px solid #c8a000`, borderRadius: "8px", padding: "11px 16px", marginBottom: "20px", fontSize: "0.78rem", color: "#5a4800", lineHeight: 1.65 }}>
          Frequency is not the same as truth. A pattern may reflect what observers focused on, what was visible in the moment, or what evidence was available — not what was definitively happening in all classrooms.
        </div>

        {/* ── Session Snapshot ────────────────────────────────────────────── */}
        <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", marginBottom: "16px", overflow: "hidden" }}>
          <CardHeader>Session Snapshot</CardHeader>
          <div style={{ padding: "14px 16px" }}>
            <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 12px", lineHeight: 1.6 }}>
              These counts describe the evidence collected during this learning walk. They are intended for reflection and follow-up inquiry, not evaluation.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "10px" }}>
              <SnapshotTile label="Total Walkthroughs" value={total} sub="All linked records" accent={BLUE_HERO} />
              <SnapshotTile label="Submitted" value={submittedCount} sub={total > 0 ? `${pct(submittedCount, total)} of total` : "—"} accent={GREEN} />
              <SnapshotTile label="Drafts" value={draftCount} sub="Not yet submitted" accent={AMBER} />
              <SnapshotTile
                label="With Student Voice"
                value={svCount}
                sub={submittedCount > 0 ? `${pct(svCount, submittedCount)} of submitted` : "—"}
                accent={PURPLE}
              />
              <SnapshotTile
                label="Domain 5 Paired"
                value={domain5Count}
                sub={total > 0 ? `${pct(domain5Count, total)} of all` : "—"}
                accent={TEAL}
              />
            </div>
          </div>
        </div>

        {/* ── Framework Look-For Patterns ──────────────────────────────────────── */}
        <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", marginBottom: "16px", overflow: "hidden" }}>
          <CardHeader>Framework Look-For Patterns</CardHeader>
          <div style={{ padding: "14px 16px" }}>
            <p style={{ fontSize: "0.78rem", color: TEXT_MID, margin: "0 0 14px", lineHeight: 1.6 }}>
              Patterns are based on submitted walkthroughs in this session. Use them for collective inquiry and follow-up, not evaluation. Percentages use submitted walkthroughs as the denominator.
            </p>
            {submittedCount === 0 ? (
              <p style={{ fontSize: "0.83rem", color: TEXT_MID, margin: 0, fontStyle: "italic", lineHeight: 1.6 }}>
                Submit walkthroughs in this session to see emerging look-for patterns.
              </p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
                {/* Affirmed */}
                <div style={{ backgroundColor: "#f6fdf6", border: `1px solid ${GREEN_BORDER}`, borderTop: `3px solid ${GREEN}`, borderRadius: "8px", padding: "13px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "13px" }}>
                    <CheckCircle2 size={13} style={{ color: GREEN }} />
                    <span style={{ fontSize: "0.72rem", fontWeight: 800, color: GREEN, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>
                      Most Frequently Affirmed
                    </span>
                  </div>
                  {topAffirmed.length === 0 ? (
                    <p style={{ fontSize: "0.8rem", color: TEXT_MID, fontStyle: "italic", margin: 0 }}>
                      No affirmed look-fors were selected in submitted walkthroughs.
                    </p>
                  ) : topAffirmed.map((item) => (
                    <LookForRow
                      key={item.id}
                      label={item.label}
                      count={item.count}
                      maxCount={maxAffirmedCount}
                      submittedTotal={submittedCount}
                      accent={GREEN}
                    />
                  ))}
                </div>

                {/* Watch-fors */}
                <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderTop: `3px solid ${AMBER}`, borderRadius: "8px", padding: "13px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "13px" }}>
                    <Eye size={13} style={{ color: AMBER }} />
                    <span style={{ fontSize: "0.72rem", fontWeight: 800, color: AMBER, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>
                      Most Frequent Watch-Fors
                    </span>
                  </div>
                  {topWatchFor.length === 0 ? (
                    <p style={{ fontSize: "0.8rem", color: TEXT_MID, fontStyle: "italic", margin: 0 }}>
                      No watch-fors were selected in submitted walkthroughs.
                    </p>
                  ) : topWatchFor.map((item) => (
                    <LookForRow
                      key={item.id}
                      label={item.label}
                      count={item.count}
                      maxCount={maxWatchCount}
                      submittedTotal={submittedCount}
                      accent={AMBER}
                    />
                  ))}
                </div>
              </div>
            )}
            {submittedCount > 0 && (
              <p style={{ fontSize: "0.71rem", color: TEXT_LIGHT, margin: "12px 0 0", lineHeight: 1.5, fontStyle: "italic" }}>
                Frequency is not the same as truth. A pattern may reflect what observers focused on, what was visible in the moment, or what evidence was available.
              </p>
            )}
          </div>
        </div>

        {observerNotes.length > 0 && (
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", marginBottom: "16px", padding: "14px 16px" }}>
            <ObserverNotesSection indicators={observerNotes} />
          </div>
        )}

        {/* ── MTSS Focus Area Patterns (conditional) ──────────────────────── */}
        {hasMtssSection && (
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", marginBottom: "16px", overflow: "hidden" }}>
            <CardHeader>MTSS Focus Area Patterns</CardHeader>
            <div style={{ padding: "14px 16px" }}>
              {submittedCount === 0 ? (
                <p style={{ fontSize: "0.83rem", color: TEXT_MID, margin: 0, fontStyle: "italic" }}>
                  Submit walkthroughs in this session to see MTSS focus area patterns.
                </p>
              ) : mtssPatterns.length === 0 ? (
                <p style={{ fontSize: "0.83rem", color: TEXT_MID, margin: 0, fontStyle: "italic" }}>
                  No MTSS focus areas were selected across submitted walkthroughs.
                </p>
              ) : (
                mtssPatterns.map((item) => (
                  <PatternBar
                    key={item.key}
                    label={item.label}
                    count={item.count}
                    maxCount={maxMtssCount}
                    submittedTotal={submittedCount}
                    accent={PURPLE}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* ── PLC Focus Area Patterns (conditional) ──────────────── */}
        {sessionPriorityLensKey && hasPriorityLensSection && (
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", marginBottom: "16px", overflow: "hidden" }}>
            <CardHeader>{getPriorityLensPatternTitle(sessionPriorityLensKey)}</CardHeader>
            <div style={{ padding: "14px 16px" }}>
              <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 12px", lineHeight: 1.6 }}>
                Patterns are starting points for inquiry, not conclusions about individual teachers, teams, observers, or classrooms. Percentages use submitted walkthroughs as the denominator.
              </p>
              {submittedCount === 0 ? (
                <p style={{ fontSize: "0.83rem", color: TEXT_MID, margin: 0, fontStyle: "italic" }}>
                  {getPriorityLensSubmitText(sessionPriorityLensKey)}
                </p>
              ) : priorityLensPatterns.length === 0 ? (
                <p style={{ fontSize: "0.83rem", color: TEXT_MID, margin: 0, fontStyle: "italic" }}>
                  {getPriorityLensEmptyText(sessionPriorityLensKey)}
                </p>
              ) : (
                priorityLensPatterns.map((item) => (
                  <PatternBar
                    key={item.key}
                    label={item.label}
                    count={item.count}
                    maxCount={maxPriorityLensCount}
                    submittedTotal={submittedCount}
                    accent={sessionPriorityLensKey === "plc" ? BLUE_HERO : PURPLE}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* ── Evidence Participation Patterns ─────────────────────────────── */}
        <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", marginBottom: "16px", overflow: "hidden" }}>
          <CardHeader>Evidence Participation Patterns</CardHeader>
          <div style={{ padding: "14px 16px" }}>
            <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 12px", lineHeight: 1.6 }}>
              These patterns help identify what evidence the group collected and what may still need to be gathered.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px" }}>
              <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "12px 14px" }}>
                <div style={{ fontSize: "0.67rem", fontWeight: 800, color: TEXT_MID, textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: "6px" }}>Student Voice</div>
                <div style={{ fontSize: "1.4rem", fontWeight: 800, color: PURPLE, lineHeight: 1.1 }}>{svCount}</div>
                <div style={{ fontSize: "0.72rem", color: TEXT_MID, marginTop: "4px" }}>
                  of {submittedCount} submitted · {pct(svCount, submittedCount)}
                </div>
              </div>
              <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "12px 14px" }}>
                <div style={{ fontSize: "0.67rem", fontWeight: 800, color: TEXT_MID, textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: "6px" }}>Domain 5 Paired</div>
                <div style={{ fontSize: "1.4rem", fontWeight: 800, color: TEAL, lineHeight: 1.1 }}>{domain5Count}</div>
                <div style={{ fontSize: "0.72rem", color: TEXT_MID, marginTop: "4px" }}>
                  of {total} walkthroughs · {pct(domain5Count, total)}
                </div>
              </div>
              <div style={{ backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "12px 14px" }}>
                <div style={{ fontSize: "0.67rem", fontWeight: 800, color: TEXT_MID, textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: "6px" }}>Developmental Reflection</div>
                <div style={{ fontSize: "1.4rem", fontWeight: 800, color: BLUE_HERO, lineHeight: 1.1 }}>{devReflCount}</div>
                <div style={{ fontSize: "0.72rem", color: TEXT_MID, marginTop: "4px" }}>
                  of {submittedCount} submitted · {pct(devReflCount, submittedCount)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom: Session details + Linked walkthroughs ───────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "16px", alignItems: "start" }}>

          {/* Session details card */}
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", overflow: "hidden" }}>
            <CardHeader>Session Details</CardHeader>
            <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <MetaRow label="Framework Area" value={frameworkLabel(session.frameworkDomain)} />
              {session.observationType && (
                <MetaRow label="Observation Type" value={labelFor(OBSERVATION_TYPE_OPTIONS, session.observationType) ?? session.observationType} />
              )}
              {session.equityFocusDomain && (
                <MetaRow label="Access and Opportunity Focus" value={focusAreasLabel(session.equityFocusDomain) ?? session.equityFocusDomain} />
              )}
              <MetaRow label="Domain 5" value={session.pairedWithDomain5 ? "Paired" : "Not paired"} />
              {session.bigRockLens && session.bigRockLens !== "none" && (
                <MetaRow label="District Priority Lens" value={lensLabel ?? session.bigRockLens} />
              )}
              <MetaRow label="Status" value={session.status.charAt(0).toUpperCase() + session.status.slice(1)} />
              <MetaRow label="Created" value={formatDate(session.createdAt)} />
            </div>
            {session.purposeNotes && (
              <div style={{ borderTop: `1px solid ${BORDER}`, padding: "14px 18px" }}>
                <p style={{ fontSize: "0.72rem", fontWeight: 700, color: BLUE_HERO, textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 6px" }}>Purpose Notes</p>
                <p style={{ fontSize: "0.82rem", color: TEXT_DARK, lineHeight: 1.65, margin: 0 }}>{session.purposeNotes}</p>
              </div>
            )}
          </div>

          {/* Linked walkthroughs card */}
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", overflow: "hidden" }}>
            <div style={{ backgroundColor: "#f5f2ec", borderBottom: `1px solid ${BORDER}`, padding: "11px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "0.72rem", fontWeight: 800, color: BLUE_NAV, textTransform: "uppercase", letterSpacing: "0.07em" }}>Linked Walkthroughs</span>
              <span style={{ fontSize: "0.73rem", color: TEXT_MID }}>
                {total} total · {submittedCount} submitted
              </span>
            </div>

            {total === 0 ? (
              <div style={{ padding: "32px 18px", textAlign: "center" }}>
                <Users size={28} style={{ color: TEXT_LIGHT, marginBottom: "10px" }} />
                <p style={{ color: TEXT_MID, fontSize: "0.83rem", margin: "0 0 14px", lineHeight: 1.55 }}>
                  No walkthroughs linked yet. Click "Start Walkthrough for This Session" to add the first one.
                </p>
              </div>
            ) : (
              <div>
                {session.walkthroughs.map((w, i) => (
                  <div
                    key={w.id}
                    style={{
                      padding: "12px 18px",
                      borderBottom: i < session.walkthroughs.length - 1 ? `1px solid ${BORDER}` : "none",
                      borderLeft: `3px solid ${w.status === "submitted" ? GREEN : AMBER}`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px", marginBottom: "4px" }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "0.82rem", fontWeight: 600, color: BLUE_NAV }}>
                          {w.teacherIdentifier ? `Teacher: ${w.teacherIdentifier}` : `Walkthrough #${w.id}`}
                        </div>
                        <div style={{ fontSize: "0.74rem", color: TEXT_MID, marginTop: "2px" }}>
                          {[w.school, w.observationDate ? formatDate(w.observationDate) : formatDate(w.createdAt)].filter(Boolean).join(" · ")}
                        </div>
                        {(() => {
                          const fd = (w.walkthroughPayload as Record<string, unknown>)?.frameworkDomain;
                          return fd ? <div style={{ fontSize: "0.71rem", color: BLUE_HERO, marginTop: "2px" }}>{String(fd)}</div> : null;
                        })()}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                        <span style={{
                          fontSize: "0.68rem", fontWeight: 700, padding: "2px 7px", borderRadius: "4px",
                          backgroundColor: w.status === "submitted" ? GREEN_BG : "#ede8df",
                          color: w.status === "submitted" ? GREEN : TEXT_MID,
                          border: `1px solid ${w.status === "submitted" ? GREEN_BORDER : BORDER}`,
                        }}>
                          {w.status === "submitted" ? "Submitted" : "Draft"}
                        </span>
                        {w.status === "draft" ? (
                          <Link
                            href={`/walkthrough-tool/${w.id}/capture`}
                            style={{ fontSize: "0.72rem", color: AMBER, textDecoration: "none", fontWeight: 700, whiteSpace: "nowrap" }}
                          >
                            Continue Draft →
                          </Link>
                        ) : (
                          <Link
                            href={`/walkthroughs/${w.id}/reflection`}
                            style={{ fontSize: "0.72rem", color: BLUE_HERO, textDecoration: "none", fontWeight: 600, whiteSpace: "nowrap" }}
                          >
                            View Details →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {session.status !== "closed" && (
              <div style={{ padding: "12px 18px", borderTop: `1px solid ${BORDER}`, backgroundColor: "#f5f2ec" }}>
                <Link
                  href={`/walkthrough-tool/new?sessionId=${session.id}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: BLUE_HERO, fontWeight: 700, fontSize: "0.82rem", textDecoration: "none" }}
                >
                  <Play size={12} />
                  Start Another Walkthrough
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* ── AI Session Synthesis ────────────────────────────────────────── */}
        <div style={{ marginTop: "20px", backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "10px", overflow: "hidden" }}>
          <CardHeader>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
              <Sparkles size={13} />
              AI Session Synthesis
            </span>
          </CardHeader>

          <div style={{ padding: "16px 18px" }}>
            {/* guardrail note */}
            <div style={{ fontSize: "0.78rem", color: "#5a4e3a", lineHeight: 1.6, marginBottom: "14px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "7px", padding: "10px 13px" }}>
              Session patterns should guide collective inquiry, coaching, and professional learning. They should not rank teachers, compare classrooms, or serve as evaluation evidence. Frequency is not truth — a pattern reflects what observers noticed, not what is definitively happening. Watch-fors are inquiry flags, not failures.
            </div>

            {/* no submitted walkthroughs */}
            {submittedCount === 0 && (
              <p style={{ margin: 0, fontSize: "0.83rem", color: TEXT_MID, fontStyle: "italic" }}>
                Submit at least one walkthrough in this session before generating a session synthesis.
              </p>
            )}

            {/* generate / regenerate button */}
            {submittedCount > 0 && (
              <button
                type="button"
                onClick={handleGenerateSynthesis}
                disabled={synthesisLoading}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "7px",
                  padding: "9px 18px", borderRadius: "8px", border: "none",
                  backgroundColor: synthesisLoading ? "#a39b8f" : BLUE_HERO,
                  color: "#fff", fontWeight: 700, fontSize: "0.86rem",
                  cursor: synthesisLoading ? "not-allowed" : "pointer",
                  fontFamily: "inherit",
                }}
              >
                {synthesisLoading
                  ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Generating synthesis…</>
                  : <><Sparkles size={14} />{synthesis ? "Regenerate Session Synthesis" : "Generate Session Synthesis"}</>
                }
              </button>
            )}

            {/* error */}
            {synthesisError && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginTop: "14px", backgroundColor: "#fef2f2", border: "1px solid #fecaca", borderLeft: "4px solid #ef4444", borderRadius: "7px", padding: "10px 13px", fontSize: "0.82rem", color: "#b91c1c", lineHeight: 1.5 }}>
                <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: "1px" }} />
                <span>{synthesisError}</span>
              </div>
            )}

            {/* synthesis output */}
            {synthesis && !synthesisLoading && (
              <div style={{ marginTop: "18px" }}>
                <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
                  <CopyTextButton text={synthesis} label="Copy" />
                </div>
                {synthesis.split(/\n(?=\d+\. [A-Z])/).map((section, idx) => {
                  const newlineIdx = section.indexOf("\n");
                  const heading = newlineIdx === -1 ? section.trim() : section.slice(0, newlineIdx).trim();
                  const body    = newlineIdx === -1 ? "" : section.slice(newlineIdx + 1).trim();
                  return (
                    <div key={idx} style={{ marginBottom: "18px", paddingBottom: "18px", borderBottom: idx < 6 ? `1px solid ${BORDER}` : "none" }}>
                      <div style={{ fontSize: "0.74rem", fontWeight: 800, color: BLUE_HERO, textTransform: "uppercase" as const, letterSpacing: "0.07em", marginBottom: "6px" }}>
                        {heading}
                      </div>
                      <div style={{ fontSize: "0.84rem", color: TEXT_DARK, lineHeight: 1.75, whiteSpace: "pre-wrap" }}>
                        {body}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* ── Close / Reopen modal ─────────────────────────────────────────── */}
      {modal !== null && (
        <div
          style={{ position: "fixed", inset: 0, backgroundColor: "rgba(42,31,26,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}
          onClick={handleModalCancel}
        >
          <div
            style={{ backgroundColor: "#fff", borderRadius: "14px", width: "100%", maxWidth: "460px", boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "22px 24px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  backgroundColor: modal === "close" ? "#fff7ed" : "#eef5ee",
                }}>
                  {modal === "close"
                    ? <Lock size={18} style={{ color: "#d97706" }} />
                    : <Unlock size={18} style={{ color: "#3a6e3a" }} />
                  }
                </div>
                <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#0f172a", lineHeight: 1.3 }}>
                  {modal === "close" ? "Close group walkthrough session?" : "Reopen group walkthrough session?"}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleModalCancel}
                disabled={modalLoading}
                style={{ background: "none", border: "none", cursor: modalLoading ? "not-allowed" : "pointer", color: "#a39b8f", padding: "2px", marginLeft: "8px", flexShrink: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: "0 24px 20px", fontSize: "0.875rem", color: "#5a4e3a", lineHeight: 1.65 }}>
              <p style={{ margin: "0 0 10px" }}>
                {modal === "close"
                  ? "Closed sessions remain available for review, but new walkthroughs cannot be added unless the session is reopened."
                  : "Reopening this session will allow new walkthroughs to be added again."
                }
              </p>
              {modal === "close" && (
                <p style={{ margin: 0, fontSize: "0.8rem", color: "#6b6560", fontStyle: "italic" }}>
                  This does not delete any walkthroughs or session data.
                </p>
              )}
              {modalError && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginTop: "14px", backgroundColor: "#fef2f2", border: "1px solid #fecaca", borderLeft: "4px solid #ef4444", borderRadius: "7px", padding: "10px 12px", fontSize: "0.82rem", color: "#b91c1c", lineHeight: 1.5 }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: "1px" }} />
                  <span>{modalError}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", padding: "16px 24px", borderTop: "1px solid #ede8df", backgroundColor: "#f5f2ec" }}>
              <button
                type="button"
                onClick={handleModalCancel}
                disabled={modalLoading}
                style={{ padding: "9px 18px", borderRadius: "8px", border: "1.5px solid #c8bfb0", backgroundColor: "#fff", color: "#5a4e3a", fontWeight: 600, fontSize: "0.86rem", cursor: modalLoading ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: modalLoading ? 0.6 : 1 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleModalConfirm}
                disabled={modalLoading}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "6px",
                  padding: "9px 20px", borderRadius: "8px", border: "none",
                  backgroundColor: modal === "close" ? "#d97706" : "#3a6e3a",
                  color: "#fff", fontWeight: 700, fontSize: "0.86rem",
                  cursor: modalLoading ? "not-allowed" : "pointer",
                  fontFamily: "inherit", opacity: modalLoading ? 0.75 : 1,
                }}
              >
                {modalLoading && <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />}
                {modalLoading
                  ? (modal === "close" ? "Closing…" : "Reopening…")
                  : (modal === "close" ? "Close Session" : "Reopen Session")
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
