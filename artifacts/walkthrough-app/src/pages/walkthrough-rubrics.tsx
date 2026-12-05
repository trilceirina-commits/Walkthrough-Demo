import { useEffect, useMemo, useState } from "react";
import {
  FRAMEWORK_AREAS,
  FRAMEWORK_LANGUAGE_MODE,
  RUBRIC_EXPLICIT_REFLECTION,
  RUBRIC_LEVELS,
  SIX_AREAS,
  TEACHER_RUBRIC,
  lookForsForCategory,
  type FrameworkCategory,
  type GradeBand,
  type RubricLevel,
  type RubricLookFor,
} from "@workspace/walkthrough-lenses";
import { QUICK_WALK_CORE } from "../data/walkthrough-content";

// ─── Brand ────────────────────────────────────────────────────────────────────
const NAVY = "#2f4f2f";
const SAGE = "#3a6e3a";
const SAGE_BG = "#eef5ee";
const BORDER = "#ddd8ce";
const TEXT_DARK = "#1a1a1a";
const TEXT_MID = "#5a4e3a";
const GOLD_BG = "#fdf8ec";

type Focus = "all" | FrameworkCategory;
type SetSize = "quick" | "full";

type SavedState = {
  focus: Focus;
  band: GradeBand;
  setSize: SetSize;
  picks: Record<string, RubricLevel>;
};

// Teachers' choices stay in this browser only. Nothing is sent to the server,
// so the rubric is private unless the teacher prints or shares it.
const STORAGE_KEY = "teacherReflectionRubric:v1";

const BANDS: { key: GradeBand; label: string }[] = [
  { key: "elementary", label: "Elementary" },
  { key: "middle", label: "Middle" },
  { key: "high", label: "High" },
];

function loadSaved(): SavedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedState) : null;
  } catch {
    return null;
  }
}

function save(state: SavedState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private browsing or storage off: choices just won't persist */
  }
}

function levelLabel(level: RubricLevel) {
  return RUBRIC_LEVELS.find((l) => l.key === level)?.label ?? level;
}

export default function WalkthroughRubrics() {
  const saved = typeof window !== "undefined" ? loadSaved() : null;
  const [focus, setFocus] = useState<Focus>(saved?.focus ?? "all");
  const [band, setBand] = useState<GradeBand>(saved?.band ?? "elementary");
  const [setSize, setSetSize] = useState<SetSize>(saved?.setSize ?? "quick");
  const [picks, setPicks] = useState<Record<string, RubricLevel>>(saved?.picks ?? {});
  const [showLevels, setShowLevels] = useState(false);

  useEffect(() => {
    save({ focus, band, setSize, picks });
  }, [focus, band, setSize, picks]);

  // Which look-fors show, grouped under the six areas, in the same order the
  // walkthrough uses.
  const groups = useMemo(() => {
    let codes: Set<string>;
    if (focus === "all") {
      codes = new Set(Object.keys(TEACHER_RUBRIC));
    } else {
      const tagged = lookForsForCategory(focus).map((lf) => lf.code);
      codes = new Set(setSize === "quick" ? tagged.filter((c) => QUICK_WALK_CORE[focus].includes(c)) : tagged);
    }
    return SIX_AREAS.map((area) => ({
      area,
      items: [...area.quickWalk, ...area.fullObservation]
        .map((lf) => lf.code)
        .filter((code) => codes.has(code) && TEACHER_RUBRIC[code])
        .map((code) => TEACHER_RUBRIC[code]),
    })).filter((g) => g.items.length > 0);
  }, [focus, setSize]);

  const visible = groups.flatMap((g) => g.items);
  const picked = visible.filter((lf) => picks[lf.code]);
  const categoryCount = focus === "all" ? 0 : lookForsForCategory(focus).length;
  const focusLabel = focus === "all" ? "the whole framework" : FRAMEWORK_AREAS.find((fa) => fa.key === focus)?.label;

  const pick = (code: string, level: RubricLevel) =>
    setPicks((prev) => {
      const next = { ...prev };
      if (next[code] === level) delete next[code];
      else next[code] = level;
      return next;
    });

  return (
    <div style={{ minHeight: "100%", fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <style>{`
        @media print {
          .no-print, header { display: none !important; }
          .rubric-card { break-inside: avoid; }
          body { background: #fff !important; }
        }
      `}</style>
      <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "36px clamp(16px, 4vw, 40px) 64px", boxSizing: "border-box" }}>
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <h1 style={{ color: NAVY, fontSize: "clamp(1.6rem, 3.4vw, 2.2rem)", margin: 0, lineHeight: 1.2 }}>Reflection Rubric</h1>
        <p style={{ color: TEXT_MID, fontSize: "0.95rem", lineHeight: 1.65, margin: "10px 0 6px", maxWidth: 720 }}>
          For your own reflection, not an evaluation. Pick the level that sounds most like your classroom right now, and you'll get a question to think about and a small next step. Most people land in different places on different look-fors, and that's normal.
        </p>
        <p className="no-print" style={{ color: TEXT_MID, fontSize: "0.8rem", lineHeight: 1.6, margin: "0 0 24px", maxWidth: 720 }}>
          Your choices stay in this browser. They aren't saved to an account or shared with anyone unless you print or share them yourself.
        </p>

        {/* ── Choices ────────────────────────────────────────────────────── */}
        <div className="no-print" style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: "18px 20px", marginBottom: 24 }}>
          <div style={{ fontWeight: 700, color: TEXT_DARK, fontSize: "0.88rem", marginBottom: 8 }}>What do you want to reflect on?</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
            {([{ key: "all", label: "Whole framework" }, ...FRAMEWORK_AREAS.map((fa) => ({ key: fa.key, label: fa.label }))] as { key: Focus; label: string }[]).map((opt) => (
              <Chip key={opt.key} selected={focus === opt.key} onClick={() => setFocus(opt.key)}>{opt.label}</Chip>
            ))}
          </div>
          {focus !== "all" && (
            <>
              <div style={{ fontWeight: 700, color: TEXT_DARK, fontSize: "0.88rem", marginBottom: 8 }}>How many look-fors?</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                <Chip selected={setSize === "quick"} onClick={() => setSetSize("quick")}>Quick walk set (6)</Chip>
                <Chip selected={setSize === "full"} onClick={() => setSetSize("full")}>Full set ({categoryCount})</Chip>
              </div>
            </>
          )}
          <div style={{ fontWeight: 700, color: TEXT_DARK, fontSize: "0.88rem", marginBottom: 8 }}>Your grade band</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {BANDS.map((b) => (
              <Chip key={b.key} selected={band === b.key} onClick={() => setBand(b.key)}>{b.label}</Chip>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowLevels((v) => !v)}
            style={{ marginTop: 16, background: "none", border: "none", padding: 0, color: SAGE, fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit" }}
          >
            {showLevels ? "Hide" : "What do the four levels mean?"}
          </button>
          {showLevels && (
            <div className="wt-field-grid" style={{ marginTop: 10 }}>
              {RUBRIC_LEVELS.map((l) => (
                <div key={l.key} style={{ fontSize: "0.8rem", color: TEXT_MID, lineHeight: 1.55 }}>
                  <strong style={{ color: TEXT_DARK }}>{l.label}.</strong> {l.meaning}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Look-fors by area ──────────────────────────────────────────── */}
        {groups.map(({ area, items }) => (
          <section key={area.key} style={{ marginBottom: 28 }}>
            <h2 style={{ color: NAVY, fontSize: "1.25rem", margin: "0 0 4px" }}>{area.number}. {area.title}</h2>
            <p style={{ color: TEXT_MID, fontSize: "0.82rem", margin: "0 0 12px", lineHeight: 1.55 }}>{area.description}</p>
            <div className="wt-card-stack" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {items.map((lf) => (
                <RubricCard key={lf.code} lf={lf} band={band} picked={picks[lf.code]} onPick={(level) => pick(lf.code, level)} />
              ))}
            </div>
          </section>
        ))}

        {/* ── My plan ────────────────────────────────────────────────────── */}
        <section className="rubric-card" style={{ background: "#fff", border: `1px solid #c4d9c4`, borderLeft: `6px solid ${SAGE}`, borderRadius: 12, padding: "20px 22px", marginTop: 8 }}>
          <h2 style={{ color: NAVY, fontSize: "1.2rem", margin: "0 0 6px" }}>My next steps</h2>
          {picked.length === 0 ? (
            <p style={{ color: TEXT_MID, fontSize: "0.85rem", margin: 0 }}>Pick a level on any look-for above, and your next steps will collect here.</p>
          ) : (
            <>
              <p style={{ color: TEXT_MID, fontSize: "0.82rem", margin: "0 0 12px" }}>
                From {focusLabel}, {BANDS.find((b) => b.key === band)?.label.toLowerCase()} examples. Pick one or two to try first.
              </p>
              {picked.map((lf) => {
                const level = picks[lf.code]!;
                return (
                  <div key={lf.code} style={{ borderTop: `1px solid ${BORDER}`, padding: "10px 0" }}>
                    <div style={{ fontWeight: 700, fontSize: "0.88rem", color: TEXT_DARK }}>
                      {lf.code} {lf.title} <span style={{ color: SAGE, fontWeight: 600 }}>· {levelLabel(level)}</span>
                    </div>
                    <div style={{ fontSize: "0.84rem", color: TEXT_DARK, lineHeight: 1.6, marginTop: 4 }}>Next step: {lf.levels[level].nextStep}</div>
                    <div style={{ fontSize: "0.8rem", color: TEXT_MID, lineHeight: 1.6, marginTop: 2 }}>For example: {lf.gradeBands[level][band].nextStep}</div>
                  </div>
                );
              })}
            </>
          )}
          {FRAMEWORK_LANGUAGE_MODE === "explicit" && (
            <p style={{ fontSize: "0.84rem", color: TEXT_DARK, lineHeight: 1.6, margin: "12px 0 0", background: GOLD_BG, borderRadius: 8, padding: "10px 12px" }}>
              To sit with: {RUBRIC_EXPLICIT_REFLECTION}
            </p>
          )}
          <div className="no-print" style={{ display: "flex", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
            <button type="button" onClick={() => window.print()} style={buttonStyle(true)}>Print or save as PDF</button>
            {picked.length > 0 && (
              <button
                type="button"
                onClick={() => setPicks((prev) => {
                  const next = { ...prev };
                  for (const lf of visible) delete next[lf.code];
                  return next;
                })}
                style={buttonStyle(false)}
              >
                Clear these choices
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function RubricCard({ lf, band, picked, onPick }: { lf: RubricLookFor; band: GradeBand; picked?: RubricLevel; onPick: (level: RubricLevel) => void }) {
  const cell = picked ? lf.levels[picked] : null;
  const example = picked ? lf.gradeBands[picked][band] : null;
  return (
    <div className="rubric-card" style={{ background: "#fff", border: `1px solid ${picked ? "#c4d9c4" : BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
      <div style={{ fontWeight: 700, color: TEXT_DARK, fontSize: "0.92rem" }}>{lf.code} {lf.title}</div>
      <p style={{ color: TEXT_MID, fontSize: "0.82rem", lineHeight: 1.6, margin: "4px 0 12px" }}>{lf.text}</p>
      <div role="radiogroup" aria-label={`Level for ${lf.code}`} className="no-print wt-level-row">
        {RUBRIC_LEVELS.map((l) => {
          const selected = picked === l.key;
          return (
            <button
              key={l.key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onPick(l.key)}
              style={{
                padding: "8px 6px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit",
                fontSize: "0.78rem", fontWeight: selected ? 700 : 600,
                border: `1px solid ${selected ? SAGE : BORDER}`,
                background: selected ? SAGE : "#fff", color: selected ? "#fff" : TEXT_DARK,
              }}
            >
              {l.label}
            </button>
          );
        })}
      </div>
      {!picked && (
        <details className="no-print" style={{ marginTop: 10 }}>
          <summary style={{ cursor: "pointer", color: SAGE, fontSize: "0.8rem", fontWeight: 700 }}>Read all four levels</summary>
          <div style={{ marginTop: 8 }}>
            {RUBRIC_LEVELS.map((l) => (
              <p key={l.key} style={{ fontSize: "0.8rem", color: TEXT_MID, lineHeight: 1.55, margin: "0 0 6px" }}>
                <strong style={{ color: TEXT_DARK }}>{l.label}:</strong> {lf.levels[l.key].looksLike}
              </p>
            ))}
          </div>
        </details>
      )}
      {cell && example && picked && (
        <div style={{ marginTop: 12, background: SAGE_BG, borderRadius: 8, padding: "12px 14px", fontSize: "0.83rem", lineHeight: 1.6, color: TEXT_DARK }}>
          <div style={{ fontWeight: 700, color: SAGE, fontSize: "0.72rem", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>{levelLabel(picked)}</div>
          <div className="wt-field-grid" style={{ gap: 18 }}>
            <div>
              <div style={{ fontWeight: 700 }}>What it looks like</div>
              <div>{cell.looksLike}</div>
              <div style={{ color: TEXT_MID, marginTop: 4 }}>{BANDS.find((b) => b.key === band)?.label} school example: {example.looksLike}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>A next step</div>
              <div>{cell.nextStep}</div>
              <div style={{ color: TEXT_MID, marginTop: 4 }}>For example: {example.nextStep}</div>
            </div>
          </div>
          <div style={{ marginTop: 10, fontStyle: "italic", color: TEXT_MID }}>Reflect: {lf.reflect}</div>
        </div>
      )}
    </div>
  );
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      style={{
        padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit",
        fontSize: "0.82rem", fontWeight: selected ? 700 : 500,
        border: `1px solid ${selected ? SAGE : BORDER}`,
        background: selected ? SAGE_BG : "#fff", color: selected ? NAVY : TEXT_DARK,
      }}
    >
      {children}
    </button>
  );
}

function buttonStyle(primary: boolean): React.CSSProperties {
  return {
    padding: "9px 16px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontSize: "0.82rem", fontWeight: 700,
    border: `1px solid ${primary ? SAGE : BORDER}`, background: primary ? SAGE : "#fff", color: primary ? "#fff" : SAGE,
  };
}
