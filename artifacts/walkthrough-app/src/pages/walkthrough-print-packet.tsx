import { useCallback, useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Printer } from "lucide-react";
import { ObserverNotesSection } from "../components/walkthrough/observer-notes-section";
import { PRIORITY_LENSES } from "@workspace/walkthrough-lenses";

const BLUE_NAV = "#1a3869";
const BLUE_HERO = "#1d5296";
const BORDER = "#cbd5e1";
const TEXT_DARK = "#1e293b";
const TEXT_MID = "#475569";
const TEXT_LIGHT = "#64748b";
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

type WalkthroughPrintDetail = {
  id: number;
  status: string;
  mode: string;
  length: string;
  focusDomain: string;
  pairedWithDomain5: boolean;
  school: string | null;
  schoolLevel: string | null;
  teacherIdentifier: string | null;
  gradeLevel: string | null;
  subjectArea: string | null;
  courseOrClass: string | null;
  observationDate: string | null;
  selectedIndicators: CapturedIndicator[] | null;
  selectedWatchFors: CapturedWatchFor[] | null;
  domainNotes: string | null;
  evidenceNotes: string | null;
  nextStepNotes: string | null;
  internalNotes: string | null;
  aiSummary: string | null;
  submittedAt: string | null;
  createdAt: string;
  bigRockLens: string | null;
  walkthroughPayload: Record<string, unknown> | null;
};

const MODE_LABELS: Record<string, string> = {
  quick_walk: "Quick Walk",
  full_observation: "Full Observation",
  classroom_walkthrough: "Classroom Walkthrough",
  plc_team_meeting: "PLC / Team Meeting",
  mtss_problem_solving: "MTSS / Problem-Solving Meeting",
  schoolwide_environment_walk: "Schoolwide Environment Walk",
  artifact_review: "Artifact Review",
};

const LENGTH_LABELS: Record<string, string> = {
  quick_walk: "Quick Walk",
  full_observation: "Full Observation",
  short: "Short",
  medium: "Medium",
  long: "Long",
};

const DOMAIN_LABELS: Record<string, string> = {
  domain_1_culture_belonging: "Domain 1: Classroom Culture and Belonging",
  domain_2_rigorous_instruction: "Domain 2: Rigorous and Responsive Instruction",
  domain_3_cognitive_ownership: "Domain 3: Student Cognitive Ownership and Voice",
  domain_4_differentiation_access: "Domain 4: Differentiation, Access, and Responsive Supports",
  domain_5_equity_explicit: "Domain 5: Equity-Explicit Look-Fors",
};

const FRAMEWORK_LABELS: Record<string, string> = {
  planning: "Planning",
  instruction: "Instruction",
  environment: "Environment",
  assessment: "Assessment",
  Planning: "Planning",
  Instruction: "Instruction",
  Environment: "Environment",
  Assessment: "Assessment",
};

const BIG_ROCK_LABELS: Record<string, string> = {
  mtss: "MTSS",
  plc: "PLC",
  none: "None",
};

const LENS_ITEM_LABELS: Record<string, string> = Object.fromEntries(
  PRIORITY_LENSES.flatMap((lens) => lens.items).map((item) => [item.key, item.label])
);

const studentVoicePrompts = [
  "What are you learning?",
  "How do you know what quality looks like?",
  "What do you do when you get stuck?",
  "Where do you see yourself, your language, your community, or your interests in this learning?",
  "What helps you feel like you belong here?",
];

const reflectionPrompts = [
  "What adult practice or system condition supported belonging, rigor, access, or voice?",
  "What adult practice or system condition may need attention?",
  "What question should guide a coaching conversation?",
  "What is one next move that would make learning more humanizing, rigorous, and responsive?",
  "What evidence do we still need before drawing conclusions?",
];

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function labelFromMap(map: Record<string, string>, value: string | null | undefined): string {
  if (!value) return "—";
  return map[value] ?? value;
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

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <div className="field-value">{value || "—"}</div>
    </div>
  );
}

function NotesBox({ children, minHeight = 88 }: { children?: React.ReactNode; minHeight?: number }) {
  return (
    <div className="notes-box" style={{ minHeight }}>
      {children ? <div className="saved-note">{children}</div> : null}
    </div>
  );
}

function LookForBlock({ indicator }: { indicator: CapturedIndicator }) {
  const isAffirmed = indicator.state === "affirmed";
  return (
    <div className="look-for">
      <p className="look-for-title">{indicator.label}</p>
      <div className="evidence-label">
        {isAffirmed ? "Affirmed evidence" : "Watch-for / inquiry flag"}
      </div>
      <NotesBox minHeight={92}>{indicator.note}</NotesBox>
    </div>
  );
}

function WatchForBlock({ watchFor }: { watchFor: CapturedWatchFor }) {
  return (
    <div className="look-for">
      <p className="look-for-title">{watchFor.label}</p>
      <div className="evidence-label">Follow-up evidence / inquiry note</div>
      <NotesBox minHeight={92}>{watchFor.note}</NotesBox>
    </div>
  );
}

export default function WalkthroughPrintPacket() {
  const [, params] = useRoute<{ id: string }>("/walkthrough-tool/:id/print");
  const walkthroughId = params?.id ? parseInt(params.id, 10) : null;

  const [detail, setDetail] = useState<WalkthroughPrintDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!walkthroughId || Number.isNaN(walkthroughId)) {
      setError("Invalid walkthrough ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/walkthroughs/${walkthroughId}`);
      if (res.status === 404) {
        throw new Error("Walkthrough not found or you do not have access.");
      }
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      setDetail((await res.json()) as WalkthroughPrintDetail);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load walkthrough.");
    } finally {
      setLoading(false);
    }
  }, [walkthroughId]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  const payload = (detail?.walkthroughPayload ?? {}) as Record<string, unknown>;
  const frameworkDomain = asString(payload.frameworkDomain);
  const specificFocus = asString(payload.specificFocus) || asString(payload.focusQuestion);
  const studentVoice = payload.studentVoice as { included?: boolean; notes?: string } | undefined;
  const developmentalReflection = asString(payload.developmentalReflection);
  const developmentalReflectionNote = asString(payload.developmentalReflectionNote);
  const evidenceFields = payload.evidenceFields as Record<string, string> | undefined;
  const priorityLensSelected =
    (payload.priorityLensSelected as string[] | undefined) ??
    (payload.plcSelected as string[] | undefined) ??
    (payload.mtssSelected as string[] | undefined);

  const priorityLensEvidenceNotes =
    (payload.priorityLensEvidenceNotes as Record<string, string> | undefined) ??
    (payload.plcEvidenceNotes as Record<string, string> | undefined) ??
    (payload.mtssEvidenceNotes as Record<string, string> | undefined);

  const indicators = detail?.selectedIndicators ?? [];
  const watchFors = detail?.selectedWatchFors ?? [];
  const affirmedIndicators = indicators.filter((item) => item.state === "affirmed");
  const watchForIndicators = indicators.filter((item) => item.state === "watch_for");

  return (
    <div className="page-shell">
      <style>{`
        .page-shell {
          background: #f5f7fa;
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
          max-width: 720px;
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
          background: #fffbeb;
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
          box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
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
          background: #f8fafc;
          border-radius: 10px;
          padding: 14px 16px;
        }

        .privacy-box strong {
          color: ${BLUE_NAV};
        }

        .look-for {
          border: 1px solid ${BORDER};
          border-radius: 10px;
          padding: 14px;
          margin-top: 12px;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .look-for-title {
          margin: 0 0 8px;
          font-size: 0.88rem;
          line-height: 1.45;
          font-weight: 800;
          color: ${TEXT_DARK};
        }

        .evidence-label {
          color: ${TEXT_LIGHT};
          font-size: 0.68rem;
          font-weight: 850;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin: 10px 0 6px;
        }

        .notes-box {
          border: 1px solid ${BORDER};
          background:
            repeating-linear-gradient(
              to bottom,
              #ffffff,
              #ffffff 27px,
              #e2e8f0 28px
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

        .two-col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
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

          .field-grid,
          .two-col {
            gap: 8px;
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
          .field-grid,
          .two-col {
            grid-template-columns: 1fr;
          }

          .packet {
            padding: 24px 18px;
          }
        }
      `}</style>

      <header className="screen-header">
        <div className="screen-header-inner">
          <div>
            <Link href={detail ? `/walkthroughs/${detail.id}/reflection` : "/walkthrough-tool"} className="back-link">
              <ArrowLeft size={15} />
              {detail ? "Walkthrough Detail" : "Walkthrough Tool"}
            </Link>
            <h1 className="screen-title">Printable Walkthrough Packet</h1>
            <p className="screen-description">
              Generate a print-friendly packet from this saved walkthrough setup and captured evidence. Use this for offline review, coaching preparation, or paper-based evidence collection.
            </p>
          </div>
          <button className="print-button" type="button" onClick={() => window.print()} disabled={!detail}>
            <Printer size={17} />
            Print Packet
          </button>
        </div>
      </header>

      <main className="preview-wrap">
        {loading && <div className="status-box">Loading walkthrough packet…</div>}
        {error && <div className="error-box">{error}</div>}

        {detail && (
          <>
            <div className="prototype-note">
              Dynamic packet: this page loads saved walkthrough setup and evidence from the walkthrough record. Review the packet before printing and remove any identifying details that may have been entered accidentally.
            </div>

            <article className="packet">
              <header className="packet-header">
                <h2 className="packet-title">Walkthrough Packet</h2>
                <p className="packet-subtitle">
                  Paper evidence collection and reflection form for coaching, shared learning, and adult/system improvement. This is not a formal teacher evaluation document.
                </p>
              </header>

              <section className="section">
                <h3 className="section-title">Setup Summary</h3>
                <div className="field-grid">
                  <Field label="Date" value={formatDate(detail.observationDate ?? detail.createdAt)} />
                  <Field label="Status" value={detail.status} />
                  <Field label="School" value={detail.school} />
                  <Field label="School Level" value={detail.schoolLevel} />
                  <Field label="Teacher / Location / Artifact" value={detail.teacherIdentifier} />
                  <Field label="Grade Level" value={detail.gradeLevel} />
                  <Field label="Subject Area" value={detail.subjectArea} />
                  <Field label="Course / Class" value={detail.courseOrClass} />
                  <Field label="Observation Type" value={labelFromMap(MODE_LABELS, detail.mode)} />
                  <Field label="Length" value={labelFromMap(LENGTH_LABELS, detail.length)} />
                  <Field label="Instructional Framework Area" value={labelFromMap(FRAMEWORK_LABELS, frameworkDomain)} />
                  <Field label="Access and Opportunity Focus Domain" value={labelFromMap(DOMAIN_LABELS, detail.focusDomain)} />
                  <Field label="District Priority Lens" value={labelFromMap(BIG_ROCK_LABELS, detail.bigRockLens)} />
                  <Field label="Specific Focus" value={specificFocus || "—"} />
                </div>
              </section>

              <section className="section privacy-box">
                <p className="section-text">
                  <strong>Purpose and privacy reminder:</strong> This walkthrough packet is designed to support evidence collection, reflection, coaching, and adult/system learning. It is not a formal teacher evaluation tool. Do not record student names, ID numbers, IEP details, discipline records, health information, family contact information, or other personally identifiable information.
                </p>
              </section>

              <section className="section">
                <h3 className="section-title">Evidence Collection Norms</h3>
                <p className="section-text">
                  Before interpreting, capture evidence. Write what you see, hear, read, or notice. Focus on adult moves, learning conditions, access to rigor, student voice, belonging, and system design. When naming patterns, return to evidence before drawing conclusions.
                </p>
              </section>

              {affirmedIndicators.length > 0 && (
                <section className="section">
                  <h3 className="section-title">Affirmed Evidence</h3>
                  {affirmedIndicators.map((indicator) => (
                    <LookForBlock key={indicator.id} indicator={indicator} />
                  ))}
                </section>
              )}

              {watchForIndicators.length > 0 && (
                <section className="section">
                  <h3 className="section-title">Watch-For Indicators</h3>
                  {watchForIndicators.map((indicator) => (
                    <LookForBlock key={indicator.id} indicator={indicator} />
                  ))}
                </section>
              )}

              <ObserverNotesSection indicators={indicators} variant="print" />

              {watchFors.length > 0 && (
                <section className="section">
                  <h3 className="section-title">Additional Watch-Fors / Inquiry Flags</h3>
                  {watchFors.map((watchFor) => (
                    <WatchForBlock key={watchFor.id} watchFor={watchFor} />
                  ))}
                </section>
              )}

              {evidenceFields && Object.keys(evidenceFields).length > 0 && (
                <section className="section">
                  <h3 className="section-title">Additional Evidence Notes</h3>
                  {Object.entries(evidenceFields).map(([key, value]) => (
                    value ? (
                      <div className="look-for" key={key}>
                        <p className="look-for-title">{key}</p>
                        <NotesBox minHeight={86}>{value}</NotesBox>
                      </div>
                    ) : null
                  ))}
                </section>
              )}

              {priorityLensSelected && priorityLensSelected.length > 0 && (
                <section className="section">
                  <h3 className="section-title">District Priority Lens Notes</h3>
                  {priorityLensSelected.map((item) => (
                    <div className="look-for" key={item}>
                      <p className="look-for-title">{labelFromMap(LENS_ITEM_LABELS, item)}</p>
                      <NotesBox minHeight={86}>{priorityLensEvidenceNotes?.[item]}</NotesBox>
                    </div>
                  ))}
                </section>
              )}

              <section className="section">
                <h3 className="section-title">Student Voice Notes, When Relevant</h3>
                <div className="two-col">
                  <div>
                    <ul className="prompt-list">
                      {studentVoicePrompts.map((prompt) => (
                        <li key={prompt}>{prompt}</li>
                      ))}
                    </ul>
                  </div>
                  <NotesBox minHeight={190}>{studentVoice?.notes}</NotesBox>
                </div>
              </section>

              <section className="section">
                <h3 className="section-title">Pattern Notes</h3>
                <div className="two-col">
                  <div>
                    <p className="section-text">
                      Use this space to name patterns of access, participation, rigor, belonging, feedback, support, and student voice. Note what evidence should be gathered next before conclusions are drawn.
                    </p>
                  </div>
                  <NotesBox minHeight={190}>{detail.domainNotes ?? detail.evidenceNotes ?? ""}</NotesBox>
                </div>
              </section>

              <section className="section">
                <h3 className="section-title">Developmental Reflection</h3>
                <ul className="prompt-list">
                  {reflectionPrompts.map((prompt) => (
                    <li key={prompt}>{prompt}</li>
                  ))}
                </ul>
                <div className="evidence-label">Reflection notes</div>
                <NotesBox minHeight={180}>{developmentalReflectionNote || developmentalReflection}</NotesBox>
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
