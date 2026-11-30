import { Link } from "wouter";
import { ArrowLeft, Printer } from "lucide-react";
import {
  BIG_ROCK_LENS_OPTIONS,
  FRAMEWORK_AREAS,
  FULL_OBS_EXAMPLES,
  INDICATOR_EXAMPLES,
  LENGTH_LABEL,
  MODE_LABEL,
  OBSERVATION_TYPE_OPTIONS,
  WALKTHROUGH_DOMAINS,
  WATCH_FOR_EXAMPLES,
  getAlignedFrameworkCodes,
  getSelectableIndicatorSetKey,
} from "../data/walkthrough-content";
import { INSTRUCTION_INDICATORS, INSTRUCTION_INDICATOR_SET_KEY } from "../data/instruction-indicators";
import { ENVIRONMENT_INDICATORS, ENVIRONMENT_INDICATOR_SET_KEY } from "../data/environment-indicators";
import { ASSESSMENT_INDICATORS, ASSESSMENT_INDICATOR_SET_KEY } from "../data/assessment-indicators";
import { PLANNING_INDICATORS, PLANNING_INDICATOR_SET_KEY } from "../data/planning-indicators";

const BLUE_NAV = "#1a3869";
const BLUE_HERO = "#1d5296";
const BORDER = "#cbd5e1";
const TEXT_DARK = "#1e293b";
const TEXT_MID = "#475569";
const TEXT_LIGHT = "#64748b";

function getParam(name: string, fallback = "") {
  return new URLSearchParams(window.location.search).get(name) ?? fallback;
}

function getBoolParam(name: string) {
  return getParam(name).toLowerCase() === "true";
}

function labelFromOptions(options: { value: string; label: string }[], value: string, fallback = "—") {
  if (!value) return fallback;
  return options.find((option) => option.value === value)?.label ?? value;
}

function NotesBox({ minHeight = 88 }: { minHeight?: number }) {
  return <div className="notes-box" style={{ minHeight }} />;
}

function Field({ label, value, blank = false }: { label: string; value?: string; blank?: boolean }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <div className="field-value">{blank ? "" : value || "—"}</div>
    </div>
  );
}

function LookForBlock({
  label,
  noteLabel,
  microExample,
  alignedCodes = [],
}: {
  label: string;
  noteLabel: string;
  microExample?: string;
  alignedCodes?: string[];
}) {
  return (
    <div className="look-for">
      <p className="look-for-title">{label}</p>
      {alignedCodes.length > 0 && (
        <p className="aligned-codes">
          Aligned Framework Look-Fors: {alignedCodes.join(", ")}
        </p>
      )}
      {microExample && (
        <p className="micro-example">
          Example evidence might look/sound like: {microExample}
        </p>
      )}
      <div className="evidence-label">{noteLabel}</div>
      <NotesBox minHeight={78} />
    </div>
  );
}

export default function WalkthroughBlankPacketPrint() {
  const mode = getParam("mode", "classroom_instruction");
  const length = getParam("length", "quick_walk");
  const focusDomain = getParam("focusDomain", "domain_2_rigorous_instruction");
  const frameworkDomain = getParam("frameworkDomain", "instruction");
  const schoolLevel = getParam("schoolLevel", "");
  const bigRockLens = getParam("bigRockLens", "none");
  const pairedWithDomain5 = getBoolParam("pairedWithDomain5");

  const domain = WALKTHROUGH_DOMAINS[focusDomain] ?? WALKTHROUGH_DOMAINS.domain_2_rigorous_instruction;
  const domain5 = WALKTHROUGH_DOMAINS.domain_5_equity_explicit;
  const indicatorSetKey = getSelectableIndicatorSetKey(domain, frameworkDomain);
  const isInstructionSet = indicatorSetKey === INSTRUCTION_INDICATOR_SET_KEY;
  const isEnvironmentSet = indicatorSetKey === ENVIRONMENT_INDICATOR_SET_KEY;
  const isAssessmentSet = indicatorSetKey === ASSESSMENT_INDICATOR_SET_KEY;
  const isPlanningSet = indicatorSetKey === PLANNING_INDICATOR_SET_KEY;
  const dedicatedIndicators = isInstructionSet
    ? INSTRUCTION_INDICATORS
    : isEnvironmentSet ? ENVIRONMENT_INDICATORS
    : isAssessmentSet ? ASSESSMENT_INDICATORS
    : isPlanningSet ? PLANNING_INDICATORS : null;

  const framework = FRAMEWORK_AREAS.find((item) => item.key === frameworkDomain);
  const lensLabel = labelFromOptions(BIG_ROCK_LENS_OPTIONS, bigRockLens, "None");
  const observationTypeLabel = labelFromOptions(
    OBSERVATION_TYPE_OPTIONS,
    mode,
    MODE_LABEL[mode] ?? mode
  );

  const quickIndicatorItems = dedicatedIndicators
    ? dedicatedIndicators.map(({ label, examples }) => ({ label, microExample: examples.examples[0] }))
    : domain.quickWalkIndicators.map((label, index) => ({
        label,
        microExample: INDICATOR_EXAMPLES[domain.key]?.[index]?.examples?.[0],
      }));

  const fullObservationItems =
    length === "full_observation" && !dedicatedIndicators
      ? domain.fullObservationAdds.map((label, index) => ({
          label,
          microExample: FULL_OBS_EXAMPLES[domain.key]?.[index]?.examples?.[0],
        }))
      : [];

  const primaryIndicatorItems = [...quickIndicatorItems, ...fullObservationItems];

  const watchForItems = domain.watchFors.map((label, index) => ({
    label,
    microExample: WATCH_FOR_EXAMPLES[domain.key]?.[index]?.examples?.[0],
  }));

  const domain5IndicatorItems =
    pairedWithDomain5 && focusDomain !== "domain_5_equity_explicit" && domain5
      ? domain5.quickWalkIndicators.map((label, index) => ({
          label,
          microExample: INDICATOR_EXAMPLES[domain5.key]?.[index]?.examples?.[0],
        }))
      : [];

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
          font-family: "DM Serif Display", Georgia, serif;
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
          font-family: "DM Serif Display", Georgia, serif;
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
          min-height: 20px;
        }

        .privacy-box {
          border: 2px solid ${BLUE_NAV};
          background: #f8fafc;
          border-radius: 10px;
          padding: 14px 16px;
          font-size: 0.88rem;
          line-height: 1.6;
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

        .framework-reference-list {
          border: 1px solid ${BORDER};
          border-radius: 10px;
          padding: 12px 14px;
          margin-top: 10px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .framework-reference-row {
          display: grid;
          grid-template-columns: 36px minmax(0, 1fr);
          gap: 8px;
          align-items: baseline;
          font-size: 0.82rem;
          line-height: 1.45;
          color: ${TEXT_DARK};
        }

        .framework-reference-code {
          color: ${BLUE_HERO};
          font-weight: 850;
          font-size: 0.76rem;
        }

        .aligned-codes {
          margin: -2px 0 7px;
          color: ${BLUE_HERO};
          font-size: 0.72rem;
          line-height: 1.35;
          font-weight: 850;
          letter-spacing: 0.02em;
        }

        .evidence-label {
          color: ${TEXT_LIGHT};
          font-size: 0.68rem;
          font-weight: 850;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin: 10px 0 6px;
        }

        .micro-example {
          margin: 0 0 8px;
          color: ${TEXT_MID};
          font-size: 0.73rem;
          line-height: 1.45;
          font-style: italic;
        }

        .notes-box {
          border: 1px solid ${BORDER};
          border-radius: 8px;
          background:
            linear-gradient(#ffffff, #ffffff) padding-box,
            repeating-linear-gradient(
              to bottom,
              transparent 0,
              transparent 27px,
              rgba(148, 163, 184, 0.35) 28px
            );
        }

        .prompt-list {
          margin: 8px 0 0;
          padding-left: 18px;
          color: ${TEXT_DARK};
          font-size: 0.86rem;
          line-height: 1.65;
        }

        @media print {
          @page {
            size: letter;
            margin: 0.45in;
          }

          body {
            background: #ffffff !important;
          }

          .screen-header {
            display: none !important;
          }

          .preview-wrap {
            max-width: none;
            padding: 0;
          }

          .packet {
            border: none;
            box-shadow: none;
            padding: 0;
          }

          .section {
            margin-top: 18px;
          }

          .packet-header {
            padding-bottom: 12px;
            margin-bottom: 12px;
            break-after: avoid;
            page-break-after: avoid;
          }

          .look-for {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .micro-example {
            font-size: 0.7rem;
          }

          .aligned-codes {
            font-size: 0.69rem;
          }

          .framework-reference-row {
            font-size: 0.78rem;
          }

          .notes-box {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>

      <header className="screen-header">
        <div className="screen-header-inner">
          <div>
            <Link href="/walkthrough-print-packet-preview" className="back-link">
              <ArrowLeft size={14} />
              Back to packet setup
            </Link>
            <h1 className="screen-title">Blank Walkthrough Packet</h1>
            <p className="screen-description">
              This packet is generated from setup criteria only. It does not create a saved walkthrough record.
            </p>
          </div>

          <button type="button" className="print-button" onClick={() => window.print()}>
            <Printer size={16} />
            Print Packet
          </button>
        </div>
      </header>

      <main className="preview-wrap">
        <article className="packet">
          <header className="packet-header">
          <h2 className="packet-title">Walkthrough Packet</h2>
            <p className="packet-subtitle">
              Blank paper packet for evidence collection, reflection, and coaching-oriented inquiry.
            </p>
          </header>

          <section className="section">
            <h3 className="section-title">Observation Context</h3>
            <div className="field-grid">
              <Field label="Date" blank />
              <Field label="Observer" blank />
              <Field label="School / Site" blank />
              <Field label="Teacher / Team / Location Identifier" blank />
              <Field label="Observation Type" value={observationTypeLabel} />
              <Field label="Visit Length" value={LENGTH_LABEL[length] ?? length} />
              <Field label="School Level" value={schoolLevel || "Write in"} />
              <Field label="Framework Area" value={framework?.label ?? frameworkDomain} />
              <Field label="District Priority Lens" value={lensLabel} />
              <Field label="Grade / Subject / Course" blank />
            </div>
          </section>

          <section className="section">
            <div className="privacy-box">
              <strong>Privacy reminder:</strong> Do not write student names, IEP details, discipline history,
              or other personally identifying student information. Use role codes, initials, or general descriptors.
            </div>
          </section>

          {framework && (
            <section className="section">
              <h3 className="section-title">Instructional Framework Look-Fors — {framework.label}</h3>
              <p className="section-text">
                Use these as reference points for the selected framework area. The sections below organize access and opportunity indicators for your notes.
              </p>
              <div className="framework-reference-list">
                {framework.lookFors.map((lookFor) => (
                  <div key={lookFor.code} className="framework-reference-row">
                    <span className="framework-reference-code">{lookFor.code}</span>
                    <span>{lookFor.label}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="section">
            <h3 className="section-title">{domain.number ? `Domain ${domain.number}: ` : ""}{domain.title}</h3>
            <p className="section-text">{domain.description}</p>

            {primaryIndicatorItems.map((indicator) => (
              <LookForBlock
                key={indicator.label}
                label={indicator.label}
                noteLabel="Affirmed evidence or watch-for notes"
                microExample={indicator.microExample}
                alignedCodes={getAlignedFrameworkCodes(indicator.label, frameworkDomain, indicatorSetKey)}
              />
            ))}
          </section>

          {domain.watchFors.length > 0 && (
            <section className="section">
              <h3 className="section-title">Watch-Fors / Inquiry Flags</h3>
              <p className="section-text">
                Use these to notice where more evidence may be needed. Watch-fors are not judgments.
              </p>
              {watchForItems.map((watchFor) => (
                <LookForBlock
                  key={watchFor.label}
                  label={watchFor.label}
                  noteLabel="Follow-up evidence / inquiry note"
                  microExample={watchFor.microExample}
                  alignedCodes={getAlignedFrameworkCodes(watchFor.label, frameworkDomain, domain.key)}
                />
              ))}
            </section>
          )}

          {domain5IndicatorItems.length > 0 && (
            <section className="section">
              <h3 className="section-title">Paired Domain 5: Equity-Explicit Look-Fors</h3>
              <p className="section-text">
                Use this paired section to explicitly foreground identity, power, race, language, disability,
                belonging, student agency, critical consciousness, and system conditions.
              </p>
              {domain5IndicatorItems.map((indicator) => (
                <LookForBlock
                  key={indicator.label}
                  label={indicator.label}
                  noteLabel="Access-and-opportunity evidence / inquiry note"
                  microExample={indicator.microExample}
                  alignedCodes={getAlignedFrameworkCodes(indicator.label, frameworkDomain, domain5.key)}
                />
              ))}
            </section>
          )}

          <section className="section">
            <h3 className="section-title">Student Voice / Student Conversation Notes</h3>
            <ul className="prompt-list">
              <li>What are students saying about what they are learning?</li>
              <li>How are students explaining, questioning, building on, or revising ideas?</li>
              <li>Who has access to public academic voice? Who may need another structure for voice?</li>
              <li>Where do students connect learning to identity, language, community, or lived experience?</li>
            </ul>
            <div className="evidence-label">Notes</div>
            <NotesBox minHeight={150} />
          </section>

          <section className="section">
            <h3 className="section-title">Domain Notes</h3>
            <p className="section-text">
              Summarize what the evidence suggests about adult-designed learning conditions, access, rigor,
              belonging, voice, or responsive supports. Avoid conclusions from a single snapshot.
            </p>
            <div className="evidence-label">Notes</div>
            <NotesBox minHeight={150} />
          </section>

          <section className="section">
            <h3 className="section-title">Developmental Reflection</h3>
            <div className="field-grid">
              <Field label="Emerging / Developing / Sustaining / Transforming" blank />
              <Field label="Confidence Level / Evidence Strength" blank />
            </div>
            <div className="evidence-label">Reflection notes</div>
            <NotesBox minHeight={140} />
          </section>

          <section className="section">
            <h3 className="section-title">Next Steps / Follow-Up Evidence</h3>
            <ul className="prompt-list">
              <li>What evidence should be gathered before drawing stronger conclusions?</li>
              <li>What adult practice, structure, or condition might be explored in coaching?</li>
              <li>What should be reviewed with the teacher, team, or school leader?</li>
            </ul>
            <div className="evidence-label">Notes</div>
            <NotesBox minHeight={140} />
          </section>
        </article>
      </main>
    </div>
  );
}
