import { useCallback, useEffect, useMemo, useState } from "react";
import { focusAreasLabel } from "../data/walkthrough-content";
import { Link, useParams } from "wouter";
import { ArrowLeft, Printer } from "lucide-react";
import { getObserverNotes, ObserverNotesSection } from "../components/walkthrough/observer-notes-section";
import {
  FRAMEWORK_AREAS,
  OBSERVATION_TYPE_OPTIONS,
  DOMAIN_OPTIONS,
  BIG_ROCK_LENS_OPTIONS,
} from "../data/walkthrough-content";

const BLUE_NAV = "#2f4f2f";
const BLUE_HERO = "#3a6e3a";
const BORDER = "#c8bfb0";
const TEXT_DARK = "#1a1a1a";
const TEXT_MID = "#5a4e3a";
const TEXT_LIGHT = "#6b6560";
const RED = "#b91c1c";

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

function labelFor(options: { value: string; label: string }[], value: string | null | undefined): string {
  if (!value) return "—";
  return options.find((option) => option.value === value)?.label ?? value;
}

function frameworkLabel(value: string | null | undefined): string {
  if (!value) return "—";
  return FRAMEWORK_AREAS.find((domain) => domain.key === value)?.label ?? value;
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function pct(part: number, total: number): string {
  if (total === 0) return "0%";
  return `${Math.round((part / total) * 100)}%`;
}

function Field({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <div className="field-value">{value === null || value === undefined || value === "" ? "—" : value}</div>
    </div>
  );
}

function NotesBox({ children, minHeight = 92 }: { children?: React.ReactNode; minHeight?: number }) {
  return (
    <div className="notes-box" style={{ minHeight }}>
      {children ? <div className="saved-note">{children}</div> : null}
    </div>
  );
}

function aggregateIndicators(walkthroughs: LinkedWalkthrough[], state: "affirmed" | "watch_for") {
  const counts = new Map<string, { label: string; count: number }>();

  walkthroughs.forEach((walkthrough) => {
    (walkthrough.selectedIndicators ?? [])
      .filter((indicator) => indicator.state === state)
      .forEach((indicator) => {
        const existing = counts.get(indicator.label);
        counts.set(indicator.label, {
          label: indicator.label,
          count: (existing?.count ?? 0) + 1,
        });
      });
  });

  return Array.from(counts.values()).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export default function WalkthroughSessionPrintPacket() {
  const params = useParams<{ id: string }>();
  const sessionId = params?.id ? parseInt(params.id, 10) : null;

  const [session, setSession] = useState<SessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSession = useCallback(async () => {
    if (!sessionId || Number.isNaN(sessionId)) {
      setError("Invalid group walkthrough session ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/walkthrough-sessions/${sessionId}`);
      if (response.status === 404) {
        throw new Error("Group walkthrough session not found or you do not have access.");
      }
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? `HTTP ${response.status}`);
      }
      setSession((await response.json()) as SessionDetail);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load group walkthrough session.");
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    void fetchSession();
  }, [fetchSession]);

  const submittedWalkthroughs = useMemo(
    () => (session?.walkthroughs ?? []).filter((walkthrough) => walkthrough.status === "submitted"),
    [session],
  );
  const observerNotes = useMemo(() => submittedWalkthroughs.flatMap((walkthrough) =>
    getObserverNotes(walkthrough.selectedIndicators ?? []).map((indicator) => ({
      ...indicator, sourceLabel: `Walkthrough #${walkthrough.id}`,
    })),
  ), [submittedWalkthroughs]);

  const draftWalkthroughs = useMemo(
    () => (session?.walkthroughs ?? []).filter((walkthrough) => walkthrough.status === "draft"),
    [session],
  );

  const affirmedPatterns = useMemo(
    () => aggregateIndicators(submittedWalkthroughs, "affirmed").slice(0, 8),
    [submittedWalkthroughs],
  );

  const watchForPatterns = useMemo(
    () => aggregateIndicators(submittedWalkthroughs, "watch_for").slice(0, 8),
    [submittedWalkthroughs],
  );

  const total = session?.walkthroughs.length ?? 0;
  const submittedTotal = submittedWalkthroughs.length;
  const draftTotal = draftWalkthroughs.length;

  return (
    <div className="page-shell">
      <style>{`
        .page-shell {
          background: #fdfaf5;
          min-height: 100vh;
          font-family: "Open Sans", Arial, sans-serif;
          color: ${TEXT_DARK};
        }

        .screen-header {
          background: #ffffff;
          border-bottom: 3px solid ${BLUE_HERO};
          padding: 20px clamp(16px, 5vw, 48px);
        }

        .screen-header-inner {
          max-width: 980px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          flex-wrap: wrap;
        }

        .back-link {
          color: ${TEXT_LIGHT};
          text-decoration: none;
          font-size: 0.82rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .screen-title {
          margin: 8px 0 0;
          color: ${BLUE_NAV};
          font-family: "DM Serif Display", serif;
          font-size: clamp(1.4rem, 3vw, 2rem);
          font-weight: 400;
          line-height: 1.2;
        }

        .screen-description {
          color: ${TEXT_MID};
          margin: 8px 0 0;
          max-width: 740px;
          line-height: 1.65;
          font-size: 0.9rem;
        }

        .print-button {
          border: none;
          background: ${BLUE_NAV};
          color: #ffffff;
          border-radius: 8px;
          padding: 11px 18px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 800;
          cursor: pointer;
        }

        .preview-wrap {
          max-width: 980px;
          margin: 0 auto;
          padding: 28px clamp(16px, 4vw, 32px) 56px;
        }

        .status-box {
          background: #ffffff;
          border: 1px solid ${BORDER};
          border-radius: 12px;
          padding: 20px;
          color: ${TEXT_MID};
          font-size: 0.92rem;
          line-height: 1.6;
        }

        .error-box {
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 12px;
          padding: 20px;
          color: ${RED};
          font-size: 0.92rem;
          line-height: 1.6;
        }

        .prototype-note {
          background: #fdf8ec;
          border: 1px solid #fde68a;
          color: #92400e;
          border-radius: 12px;
          padding: 16px 18px;
          margin-bottom: 20px;
          font-size: 0.86rem;
          line-height: 1.6;
        }

        .packet {
          background: #ffffff;
          border: 1px solid ${BORDER};
          box-shadow: 0 18px 45px rgba(42, 31, 26, 0.08);
          padding: 36px;
        }

        .packet-header {
          border-bottom: 2px solid ${BLUE_NAV};
          padding-bottom: 18px;
          margin-bottom: 22px;
        }

        .packet-title {
          margin: 0;
          color: ${BLUE_NAV};
          font-family: "DM Serif Display", serif;
          font-size: 1.7rem;
          font-weight: 400;
          line-height: 1.15;
        }

        .packet-subtitle {
          margin: 8px 0 0;
          color: ${TEXT_MID};
          font-size: 0.92rem;
          line-height: 1.55;
        }

        .section {
          margin-top: 24px;
        }

        .section-title {
          margin: 0 0 10px;
          color: ${BLUE_NAV};
          font-size: 1rem;
          font-weight: 850;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .section-text {
          margin: 0;
          color: ${TEXT_DARK};
          font-size: 0.88rem;
          line-height: 1.6;
        }

        .field-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .field {
          border: 1px solid ${BORDER};
          border-radius: 8px;
          padding: 10px 12px;
          min-height: 54px;
        }

        .field-label {
          color: ${TEXT_LIGHT};
          font-size: 0.68rem;
          font-weight: 850;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 4px;
        }

        .field-value {
          color: ${TEXT_DARK};
          font-size: 0.84rem;
          line-height: 1.35;
          white-space: pre-wrap;
          word-break: break-word;
        }

        .privacy-box {
          border: 2px solid ${BLUE_NAV};
          background: #f5f2ec;
          border-radius: 10px;
          padding: 14px 16px;
        }

        .privacy-box strong {
          color: ${BLUE_NAV};
        }

        .pattern-row {
          border: 1px solid ${BORDER};
          border-radius: 10px;
          padding: 12px 14px;
          margin-top: 10px;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .pattern-title {
          margin: 0 0 5px;
          font-size: 0.87rem;
          font-weight: 800;
          line-height: 1.45;
          color: ${TEXT_DARK};
        }

        .pattern-meta {
          color: ${TEXT_LIGHT};
          font-size: 0.74rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .walkthrough-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.8rem;
        }

        .walkthrough-table th {
          text-align: left;
          border-bottom: 2px solid ${BORDER};
          color: ${BLUE_NAV};
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 8px 6px;
        }

        .walkthrough-table td {
          border-bottom: 1px solid ${BORDER};
          padding: 9px 6px;
          color: ${TEXT_DARK};
          vertical-align: top;
          line-height: 1.4;
        }

        .notes-box {
          border: 1px solid ${BORDER};
          background:
            repeating-linear-gradient(
              to bottom,
              #ffffff,
              #ffffff 27px,
              #ddd8ce 28px
            );
          border-radius: 8px;
          overflow: hidden;
        }

        .saved-note {
          background: rgba(255, 255, 255, 0.92);
          padding: 9px 10px;
          font-size: 0.82rem;
          line-height: 1.55;
          color: ${TEXT_DARK};
          white-space: pre-wrap;
          word-break: break-word;
        }

        .prompt-list {
          margin: 0;
          padding-left: 18px;
          color: ${TEXT_DARK};
          font-size: 0.84rem;
          line-height: 1.55;
        }

        .footer-note {
          margin-top: 28px;
          border-top: 1px solid ${BORDER};
          padding-top: 12px;
          color: ${TEXT_LIGHT};
          font-size: 0.72rem;
          line-height: 1.45;
        }

        @media print {
          .screen-header,
          .prototype-note {
            display: none !important;
          }

          .page-shell {
            background: #ffffff;
          }

          .preview-wrap {
            max-width: none;
            margin: 0;
            padding: 0;
          }

          .packet {
            border: none;
            box-shadow: none;
            padding: 0;
          }

          .packet-header {
            padding-bottom: 12px;
            margin-bottom: 12px;
            break-after: avoid;
            page-break-after: avoid;
          }

          .section {
            margin-top: 14px;
            break-inside: auto;
            page-break-inside: auto;
          }

          .field-grid {
            break-inside: auto;
            page-break-inside: auto;
          }

          .field,
          .privacy-box,
          .look-for,
          .pattern-row,
          .notes-box,
          .footer-note {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .packet-title {
            font-size: 1.45rem;
          }

          .notes-box {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          @page {
            margin: 0.55in;
          }
        }

        @media (max-width: 720px) {
          .field-grid {
            grid-template-columns: 1fr;
          }

          .packet {
            padding: 24px 18px;
          }

          .walkthrough-table {
            font-size: 0.74rem;
          }
        }
      `}</style>

      <header className="screen-header">
        <div className="screen-header-inner">
          <div>
            <Link href={session ? `/walkthrough-sessions/${session.id}` : "/walkthrough-sessions"} className="back-link">
              <ArrowLeft size={15} />
              {session ? "Group Session Detail" : "Group Walkthrough Sessions"}
            </Link>
            <h1 className="screen-title">Group Walkthrough Packet</h1>
            <p className="screen-description">
              Generate a print-friendly packet from a group walkthrough session. Use this for facilitator preparation, collective inquiry, and offline review of session-level evidence patterns.
            </p>
          </div>
          <button className="print-button" type="button" onClick={() => window.print()} disabled={!session}>
            <Printer size={17} />
            Print Group Packet
          </button>
        </div>
      </header>

      <main className="preview-wrap">
        {loading && <div className="status-box">Loading group walkthrough packet…</div>}
        {error && <div className="error-box">{error}</div>}

        {session && (
          <>
            <div className="prototype-note">
              Group packet: this page loads session setup and linked walkthrough records. It summarizes session-level evidence patterns for collective inquiry, not individual teacher ranking or observer comparison.
            </div>

            <article className="packet">
              <header className="packet-header">
                <h2 className="packet-title">Group Walkthrough Packet</h2>
                <p className="packet-subtitle">
                  Session-level evidence and planning form for shared learning walks, coaching preparation, and adult/system reflection. This is not a formal evaluation document.
                </p>
              </header>

              <section className="section">
                <h3 className="section-title">Session Setup Summary</h3>
                <div className="field-grid">
                  <Field label="Session Title" value={session.title} />
                  <Field label="Status" value={session.status} />
                  <Field label="School" value={session.school} />
                  <Field label="Created" value={formatDate(session.createdAt)} />
                  <Field label="Observation Type" value={labelFor(OBSERVATION_TYPE_OPTIONS, session.observationType)} />
                  <Field label="Instructional Framework Area" value={frameworkLabel(session.frameworkDomain)} />
                  <Field label="Focus Area" value={focusAreasLabel(session.equityFocusDomain)} />
                  <Field label="Domain 5" value={session.pairedWithDomain5 ? "Paired" : "Not paired"} />
                  <Field label="District Priority Lens" value={labelFor(BIG_ROCK_LENS_OPTIONS, session.bigRockLens)} />
                  <Field label="Total Linked Walkthroughs" value={total} />
                  <Field label="Submitted Walkthroughs" value={`${submittedTotal} (${pct(submittedTotal, total)})`} />
                  <Field label="Draft Walkthroughs" value={`${draftTotal} (${pct(draftTotal, total)})`} />
                </div>
              </section>

              {session.purposeNotes && (
                <section className="section">
                  <h3 className="section-title">Session Purpose Notes</h3>
                  <p className="section-text">{session.purposeNotes}</p>
                </section>
              )}

              <section className="section privacy-box">
                <p className="section-text">
                  <strong>Purpose and privacy reminder:</strong> This group walkthrough packet is designed for collective learning, coaching preparation, and adult/system reflection. Patterns should not be used to rank teachers, compare observers, or evaluate individual classrooms. Do not record student names, ID numbers, IEP details, discipline records, health information, family contact information, or other personally identifiable information.
                </p>
              </section>

              <section className="section">
                <h3 className="section-title">Linked Walkthroughs</h3>
                {session.walkthroughs.length === 0 ? (
                  <p className="section-text">No walkthroughs are linked to this session yet.</p>
                ) : (
                  <table className="walkthrough-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Status</th>
                        <th>Teacher / Location</th>
                        <th>Date</th>
                        <th>Domain 5</th>
                        <th>Lens</th>
                      </tr>
                    </thead>
                    <tbody>
                      {session.walkthroughs.map((walkthrough) => (
                        <tr key={walkthrough.id}>
                          <td>#{walkthrough.id}</td>
                          <td>{walkthrough.status}</td>
                          <td>{walkthrough.teacherIdentifier ?? "—"}</td>
                          <td>{formatDate(walkthrough.observationDate ?? walkthrough.createdAt)}</td>
                          <td>{walkthrough.pairedWithDomain5 ? "Paired" : "—"}</td>
                          <td>{walkthrough.bigRockLens && walkthrough.bigRockLens !== "none" ? walkthrough.bigRockLens.toUpperCase() : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              <section className="section">
                <h3 className="section-title">Affirmed Evidence Patterns</h3>
                {submittedTotal === 0 ? (
                  <p className="section-text">Submit walkthroughs in this session to see affirmed evidence patterns.</p>
                ) : affirmedPatterns.length === 0 ? (
                  <p className="section-text">No affirmed look-fors were selected in submitted walkthroughs.</p>
                ) : (
                  affirmedPatterns.map((pattern) => (
                    <div className="pattern-row" key={pattern.label}>
                      <p className="pattern-title">{pattern.label}</p>
                      <div className="pattern-meta">
                        Noted in {pattern.count} of {submittedTotal} submitted walkthroughs ({pct(pattern.count, submittedTotal)})
                      </div>
                    </div>
                  ))
                )}
              </section>

              <section className="section">
                <h3 className="section-title">Watch-For / Inquiry Patterns</h3>
                {submittedTotal === 0 ? (
                  <p className="section-text">Submit walkthroughs in this session to see watch-for and inquiry patterns.</p>
                ) : watchForPatterns.length === 0 ? (
                  <p className="section-text">No watch-for indicators were selected in submitted walkthroughs.</p>
                ) : (
                  watchForPatterns.map((pattern) => (
                    <div className="pattern-row" key={pattern.label}>
                      <p className="pattern-title">{pattern.label}</p>
                      <div className="pattern-meta">
                        Noted in {pattern.count} of {submittedTotal} submitted walkthroughs ({pct(pattern.count, submittedTotal)})
                      </div>
                    </div>
                  ))
                )}
              </section>

              <ObserverNotesSection indicators={observerNotes} variant="print" />

              <section className="section">
                <h3 className="section-title">Collective Inquiry Notes</h3>
                <ul className="prompt-list">
                  <li>What patterns appear across submitted walkthroughs, and what evidence supports those patterns?</li>
                  <li>What should we avoid over-interpreting from this limited evidence set?</li>
                  <li>Whose access to rigor, belonging, voice, support, and feedback should we examine more closely?</li>
                  <li>What adult practice or system condition should guide the next coaching or professional learning move?</li>
                  <li>What additional evidence should we collect before making a broader claim?</li>
                </ul>
                <div style={{ marginTop: "12px" }}>
                  <NotesBox minHeight={220} />
                </div>
              </section>

              <section className="section">
                <h3 className="section-title">Facilitator Next-Move Planning</h3>
                <ul className="prompt-list">
                  <li>Consider first: What evidence do we need to gather or verify before naming conclusions?</li>
                  <li>What question could open a collective inquiry conversation?</li>
                  <li>What adult/system move would be specific, observable, and connected to the walkthrough evidence?</li>
                  <li>What support, resource, or professional learning would help staff move from reflection to practice?</li>
                </ul>
                <div style={{ marginTop: "12px" }}>
                  <NotesBox minHeight={200} />
                </div>
              </section>

              <footer className="footer-note">
                Upload-ready reminder: If this packet is later uploaded into the walkthrough tool, review it first and remove any personally identifiable student, family, or staff information. AI extraction should organize notes, not evaluate teachers or make high-stakes decisions.
              </footer>
            </article>
          </>
        )}
      </main>
    </div>
  );
}
