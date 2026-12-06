import { useEffect, useState } from "react";
import { FRAMEWORK_LANGUAGE_MODE, formatPatternTally } from "@workspace/walkthrough-lenses";
import {
  DEBRIEF_EXPLICIT,
  DEBRIEF_HARD_MOMENTS,
  DEBRIEF_PURPOSE,
  DEBRIEF_REMEMBER,
  DEBRIEF_STEPS,
} from "../../data/debrief-protocol";

const NAVY = "#2f4f2f";
const SAGE = "#3a6e3a";
const SAGE_BG = "#eef5ee";
const SAGE_BORDER = "#c4d9c4";
const BORDER = "#ddd8ce";
const TEXT_DARK = "#1a1a1a";
const TEXT_MID = "#5a4e3a";
const GOLD_BG = "#fdf8ec";

type Prep = {
  evidence: string;
  strength: string;
  wondering: string;
  studentVoice: string;
  nextStep: string;
  checkBack: string;
};

const EMPTY: Prep = { evidence: "", strength: "", wondering: "", studentVoice: "", nextStep: "", checkBack: "" };

// Prep notes stay on this device only, like the observer's own scratch paper.
function storageKey(id: number) {
  return `debriefPrep:v1:${id}`;
}

function loadPrep(id: number): Prep {
  try {
    const raw = window.localStorage.getItem(storageKey(id));
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Prep>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function DebriefPlan({
  walkthroughId,
  length,
  categoryLabel,
  studentVoiceNotes,
  patternTally,
}: {
  walkthroughId: number;
  length: string;
  categoryLabel: string;
  studentVoiceNotes?: string;
  patternTally?: unknown;
}) {
  const [open, setOpen] = useState(false);
  const [showHard, setShowHard] = useState(false);
  const [prep, setPrep] = useState<Prep>(() => loadPrep(walkthroughId));
  const isFull = length === "full_observation";
  const explicit = FRAMEWORK_LANGUAGE_MODE === "explicit";
  const tallyText = patternTally ? formatPatternTally(patternTally) : "";

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey(walkthroughId), JSON.stringify(prep));
    } catch {
      /* storage off: prep just won't be kept */
    }
  }, [walkthroughId, prep]);

  const set = (k: keyof Prep) => (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) =>
    setPrep((p) => ({ ...p, [k]: e.target.value }));

  const printCard = () => {
    setOpen(true);
    document.body.classList.add("print-debrief");
    const done = () => {
      document.body.classList.remove("print-debrief");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    setTimeout(() => window.print(), 50);
  };

  return (
    <div className="debrief-print" style={{ background: "#fff", border: `1px solid ${SAGE_BORDER}`, borderLeft: `4px solid ${SAGE}`, borderRadius: 8, padding: "14px 16px", marginTop: 12 }}>
      <style>{`
        @media print {
          body.print-debrief * { visibility: hidden; }
          body.print-debrief .debrief-print, body.print-debrief .debrief-print * { visibility: visible; }
          body.print-debrief .debrief-print { position: absolute; top: 0; left: 0; width: 100%; border: none !important; }
          body.print-debrief .debrief-no-print { display: none !important; }
          .debrief-print textarea, .debrief-print input { border: none !important; resize: none; }
        }
      `}</style>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 320px" }}>
          <h2 style={{ margin: "0 0 4px", color: NAVY, fontSize: "0.95rem", fontWeight: 800 }}>Plan the Debrief</h2>
          <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.8rem", lineHeight: 1.6 }}>
            {isFull ? "About 20 to 25 minutes" : "About 10 minutes"}, within two school days of the visit. {DEBRIEF_PURPOSE}
          </p>
        </div>
        <div className="debrief-no-print" style={{ display: "flex", gap: 8 }}>
          <button type="button" onClick={() => setOpen((v) => !v)} style={btn(!open)}>{open ? "Close" : "Open"}</button>
          <button type="button" onClick={printCard} style={btn(false)}>Print card</button>
        </div>
      </div>

      {open && (
        <div style={{ marginTop: 14 }}>
          {/* ── Prep ─────────────────────────────────────────────────────── */}
          <SubHead>Get ready (about 5 minutes)</SubHead>
          <p className="debrief-no-print" style={{ margin: "0 0 10px", fontSize: "0.76rem", color: TEXT_MID }}>
            These notes stay on this device only.
          </p>
          <div className="wt-field-grid">
            <Field label="Two or three pieces of evidence" help="What was said or done, with no judgment words." value={prep.evidence} onChange={set("evidence")} />
            <Field label="One strength" help="Tied to a look-for and to something specific that happened." value={prep.strength} onChange={set("strength")} />
            <Field label="One wondering" help="A real question about a pattern, the one that matters most for students." value={prep.wondering} onChange={set("wondering")} />
            <Field label="A student voice line" help="In their words, with nothing that points to one student." value={prep.studentVoice} onChange={set("studentVoice")} />
          </div>
          {studentVoiceNotes && (
            <div style={{ marginTop: 10, background: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "8px 12px", fontSize: "0.78rem", color: TEXT_MID, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              From your student voice notes: {studentVoiceNotes}
            </div>
          )}
          {tallyText && (isFull || explicit) && (
            <div style={{ marginTop: 10, background: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "8px 12px", fontSize: "0.78rem", color: TEXT_MID, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              Pattern Tally from this visit: {tallyText}
            </div>
          )}
          {explicit && (
            <div style={{ marginTop: 10, background: GOLD_BG, borderRadius: 6, padding: "10px 12px", fontSize: "0.8rem", color: TEXT_DARK, lineHeight: 1.6 }}>
              Before you go in: {DEBRIEF_EXPLICIT.selfCheck}
            </div>
          )}

          {/* ── Steps ────────────────────────────────────────────────────── */}
          <SubHead>The conversation</SubHead>
          <ol style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
            {DEBRIEF_STEPS.map((step, i) => (
              <li key={step.title} style={{ borderTop: `1px solid ${BORDER}`, padding: "10px 0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 700, fontSize: "0.86rem", color: TEXT_DARK }}>{i + 1}. {step.title}</span>
                  <span style={{ fontSize: "0.76rem", color: SAGE, fontWeight: 700 }}>{isFull ? step.full : step.quick}</span>
                </div>
                <div style={{ fontSize: "0.8rem", color: TEXT_MID, lineHeight: 1.6, marginTop: 2 }}>{step.what}</div>
                {isFull && step.fullOnly && <div style={{ fontSize: "0.8rem", color: TEXT_MID, lineHeight: 1.6, marginTop: 2 }}>{step.fullOnly}</div>}
                {explicit && i === 3 && <div style={{ fontSize: "0.8rem", color: TEXT_MID, lineHeight: 1.6, marginTop: 2 }}>{DEBRIEF_EXPLICIT.naming}</div>}
                <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                  {step.stems.map((s) => (
                    <li key={s} style={{ fontSize: "0.8rem", color: TEXT_DARK, lineHeight: 1.6, fontStyle: "italic" }}>
                      "{s.replace("{category}", categoryLabel.toLowerCase() || "your classroom")}"
                    </li>
                  ))}
                  {explicit && i === 2 && (
                    <li style={{ fontSize: "0.8rem", color: TEXT_DARK, lineHeight: 1.6, fontStyle: "italic" }}>"{DEBRIEF_EXPLICIT.stem}"</li>
                  )}
                </ul>
              </li>
            ))}
          </ol>

          {/* ── After ────────────────────────────────────────────────────── */}
          <SubHead>What you agreed on</SubHead>
          <div className="wt-field-grid">
            <Field label="The teacher's next step" value={prep.nextStep} onChange={set("nextStep")} rows={2} />
            <Field label="When you'll check back" value={prep.checkBack} onChange={set("checkBack")} rows={2} />
          </div>
          <p className="debrief-no-print" style={{ margin: "8px 0 0", fontSize: "0.78rem", color: TEXT_MID, lineHeight: 1.6 }}>
            The <a href="/walkthrough-rubrics" target="_blank" rel="noopener noreferrer" style={{ color: SAGE, fontWeight: 700 }}>Teacher Reflection Rubric</a> has a next step for every look-for and level, with grade-band examples, if the teacher wants a place to start.
          </p>

          <div style={{ marginTop: 14, background: SAGE_BG, borderRadius: 6, padding: "10px 12px", fontSize: "0.8rem", color: TEXT_DARK, lineHeight: 1.6 }}>
            Remember: {DEBRIEF_REMEMBER.join(" ")}
          </div>

          <div className="debrief-no-print">
            <button
              type="button"
              onClick={() => setShowHard((v) => !v)}
              style={{ marginTop: 12, background: "none", border: "none", padding: 0, color: SAGE, fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", fontFamily: "inherit" }}
            >
              {showHard ? "Hide" : "If the conversation gets hard"}
            </button>
            {showHard && (
              <div style={{ marginTop: 8 }}>
                {DEBRIEF_HARD_MOMENTS.map((h) => (
                  <p key={h.sounds} style={{ margin: "0 0 8px", fontSize: "0.8rem", color: TEXT_MID, lineHeight: 1.6 }}>
                    <span style={{ fontWeight: 700, color: TEXT_DARK }}>{h.sounds}</span> {h.move}
                  </p>
                ))}
                <p style={{ margin: 0, fontSize: "0.8rem", color: TEXT_MID, lineHeight: 1.6 }}>
                  Stay with evidence, and if a concern belongs in a formal process, say so plainly and end the debrief.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SubHead({ children }: { children: React.ReactNode }) {
  return <div style={{ color: NAVY, fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", margin: "16px 0 8px" }}>{children}</div>;
}

function Field({ label, help, value, onChange, rows = 3 }: { label: string; help?: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; rows?: number }) {
  return (
    <label style={{ display: "block" }}>
      <span style={{ display: "block", fontWeight: 700, fontSize: "0.8rem", color: TEXT_DARK }}>{label}</span>
      {help && <span className="wt-help debrief-no-print" style={{ display: "block", fontSize: "0.74rem", color: TEXT_MID, lineHeight: 1.5, margin: "2px 0 4px" }}>{help}</span>}
      <textarea
        value={value}
        onChange={onChange}
        rows={rows}
        style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "8px 10px", fontSize: "0.82rem", fontFamily: "inherit", color: TEXT_DARK, lineHeight: 1.5, marginTop: help ? 0 : 4 }}
      />
    </label>
  );
}

function btn(primary: boolean): React.CSSProperties {
  return {
    padding: "7px 12px", borderRadius: 7, cursor: "pointer", fontFamily: "inherit", fontSize: "0.76rem", fontWeight: 800,
    border: `1px solid ${SAGE}`, background: primary ? SAGE : "#fff", color: primary ? "#fff" : SAGE, whiteSpace: "nowrap",
  };
}
