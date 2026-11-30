import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Plus, Users, Loader2, AlertTriangle, Calendar, Lock } from "lucide-react";
import { FRAMEWORK_AREAS, OBSERVATION_TYPE_OPTIONS } from "../data/walkthrough-content";

const BLUE_NAV    = "#1a3869";
const BLUE_HERO   = "#1d5296";
const BORDER      = "#e2e8f0";
const TEXT_DARK   = "#1e293b";
const TEXT_MID    = "#475569";
const TEXT_LIGHT  = "#94a3b8";
const GREEN       = "#2e7d32";
const GREEN_BG    = "#f0f7f0";
const GREEN_BORDER = "#a5d6a7";
const AMBER       = "#b45309";
const AMBER_BG    = "#fffbeb";
const AMBER_BORDER = "#f0d080";

type Session = {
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
};

function frameworkLabel(key: string) {
  return FRAMEWORK_AREAS.find((d) => d.key === key)?.label ?? key;
}

function observationLabel(val: string | null) {
  if (!val) return null;
  return OBSERVATION_TYPE_OPTIONS.find((o) => o.value === val)?.label ?? val;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function WalkthroughSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/walkthrough-sessions")
      .then((r) => r.json() as Promise<Session[]>)
      .then((data) => { setSessions(data); setLoading(false); })
      .catch(() => { setError("Could not load sessions."); setLoading(false); });
  }, []);

  return (
    <div style={{ background: "#f5f7fa", minHeight: "100%", fontFamily: "'Open Sans', Arial, sans-serif" }}>
      {/* ── Header ── */}
      <div style={{ backgroundColor: "#fff", borderBottom: `3px solid ${BLUE_HERO}`, padding: "24px clamp(16px, 5vw, 48px)" }}>
        <div style={{ maxWidth: "860px", margin: "0 auto" }}>
          <p style={{ fontSize: "0.78rem", color: "#6b7c99", fontWeight: 600, marginBottom: "6px" }}>
            ← <Link href="/walkthrough-tool" style={{ color: "#6b7c99", textDecoration: "none" }}>Walkthrough Tool</Link>
          </p>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
            <div>
              <h1 style={{ fontFamily: "'DM Serif Display', serif", color: BLUE_NAV, fontSize: "clamp(1.3rem, 3vw, 1.9rem)", fontWeight: 400, margin: 0, lineHeight: 1.2 }}>
                Group Walkthrough Sessions
              </h1>
              <p style={{ color: "#5a6e8c", fontSize: "0.88rem", marginTop: "6px", marginBottom: 0, lineHeight: 1.65 }}>
                Create a shared learning walk for multiple observers to collect aligned evidence.
              </p>
            </div>
            <Link
              href="/walkthrough-sessions/new"
              style={{ display: "inline-flex", alignItems: "center", gap: "7px", backgroundColor: BLUE_HERO, color: "#fff", fontWeight: 700, fontSize: "0.86rem", padding: "10px 18px", borderRadius: "8px", textDecoration: "none", flexShrink: 0 }}
            >
              <Plus size={15} />
              Start Group Walkthrough Session
            </Link>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ maxWidth: "860px", margin: "0 auto", padding: "28px clamp(16px, 5vw, 48px)" }}>

        {/* Guardrail */}
        <div style={{ backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderLeft: `4px solid ${AMBER}`, borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", fontSize: "0.81rem", color: "#7c5c10", lineHeight: 1.65 }}>
          Group walkthrough sessions are designed for collective learning and coaching. Session patterns should not be used to rank teachers, compare observers, or evaluate individual classrooms.
        </div>

        {/* Coaching framing */}
        <div style={{ backgroundColor: GREEN_BG, border: `1px solid ${GREEN_BORDER}`, borderLeft: `4px solid ${GREEN}`, borderRadius: "8px", padding: "12px 16px", marginBottom: "24px", fontSize: "0.81rem", color: GREEN, lineHeight: 1.65 }}>
          <strong>This is a learning and coaching tool, not an evaluation tool.</strong> Use group sessions to coordinate shared evidence collection across multiple observers and prepare for collaborative inquiry.
        </div>

        {/* Loading / error / empty */}
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0", color: TEXT_MID }}>
            <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} />
          </div>
        )}

        {!loading && error && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#c62828", fontSize: "0.85rem" }}>
            <AlertTriangle size={15} />
            {error}
          </div>
        )}

        {!loading && !error && sessions.length === 0 && (
          <div style={{ textAlign: "center", padding: "56px 24px", backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "12px" }}>
            <Users size={36} style={{ color: TEXT_LIGHT, marginBottom: "14px" }} />
            <p style={{ color: TEXT_DARK, fontWeight: 700, fontSize: "1rem", margin: "0 0 6px" }}>No group sessions yet</p>
            <p style={{ color: TEXT_MID, fontSize: "0.84rem", margin: "0 0 20px" }}>
              Create a session to coordinate a shared learning walk across multiple observers.
            </p>
            <Link
              href="/walkthrough-sessions/new"
              style={{ display: "inline-flex", alignItems: "center", gap: "7px", backgroundColor: BLUE_HERO, color: "#fff", fontWeight: 700, fontSize: "0.86rem", padding: "10px 18px", borderRadius: "8px", textDecoration: "none" }}
            >
              <Plus size={14} />
              Start Group Walkthrough Session
            </Link>
          </div>
        )}

        {!loading && !error && sessions.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {sessions.map((session) => {
              const isClosed = session.status === "closed";
              return (
              <Link
                key={session.id}
                href={`/walkthrough-sessions/${session.id}`}
                style={{ textDecoration: "none", display: "block" }}
              >
                <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderLeft: `4px solid ${isClosed ? "#94a3b8" : BLUE_HERO}`, borderRadius: "10px", padding: "16px 20px", transition: "box-shadow 0.15s", opacity: isClosed ? 0.85 : 1 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", flexWrap: "wrap" }}>
                        <span style={{ fontWeight: 700, fontSize: "0.95rem", color: isClosed ? TEXT_MID : BLUE_NAV }}>{session.title}</span>
                        {isClosed ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", fontSize: "0.67rem", fontWeight: 700, color: "#64748b", backgroundColor: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "4px", padding: "1px 6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            <Lock size={9} />
                            Closed
                          </span>
                        ) : (
                          <span style={{ fontSize: "0.67rem", fontWeight: 700, color: GREEN, backgroundColor: GREEN_BG, border: `1px solid ${GREEN_BORDER}`, borderRadius: "4px", padding: "1px 6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            Active
                          </span>
                        )}
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", fontSize: "0.78rem", color: TEXT_MID }}>
                        {session.school && <span>{session.school}</span>}
                        <span style={{ color: BLUE_HERO, fontWeight: 600 }}>{frameworkLabel(session.frameworkDomain)}</span>
                        {session.observationType && <span>{observationLabel(session.observationType)}</span>}
                        {session.pairedWithDomain5 && <span style={{ color: "#5c35a0", fontWeight: 600 }}>+ Domain 5</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "0.75rem", color: TEXT_LIGHT, flexShrink: 0 }}>
                      <Calendar size={12} />
                      {formatDate(session.createdAt)}
                    </div>
                  </div>
                  {session.purposeNotes && (
                    <p style={{ margin: "8px 0 0", fontSize: "0.79rem", color: TEXT_MID, lineHeight: 1.55, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const }}>
                      {session.purposeNotes}
                    </p>
                  )}
                </div>
              </Link>
              );
            })}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
