import { useState, useEffect, useCallback } from "react";
import { FRAMEWORK_LANGUAGE_MODE, type PatternTally } from "@workspace/walkthrough-lenses";
import { PatternTallyCard } from "@/components/walkthrough/pattern-tally";
import { Link, useParams, useLocation } from "wouter";
import { VoiceDictationButton } from "../components/VoiceDictationButton";
import { serializeIndicatorSelections, restoreCaptureIndicatorState } from "@workspace/walkthrough-lenses";
import {
  CheckCircle2,
  Eye,
  Circle,
  Loader2,
  AlertTriangle,
  CheckCheck,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import {
  getDomainContent,
  getSelectableIndicators,
  getSelectableIndicatorSetKey,
  getWatchFors,
  MODE_LABEL,
  LENGTH_LABEL,
  INDICATOR_EXAMPLES,
  FULL_OBS_EXAMPLES,
  WATCH_FOR_EXAMPLES,
  CONTEXTUAL_INDICATOR_EXAMPLES,
  CONTEXTUAL_FULL_OBS_EXAMPLES,
  CONTEXTUAL_WATCH_FOR_EXAMPLES,
  FRAMEWORK_AREAS,
  STUDENT_VOICE_QUESTIONS,
  getFocusDomains,
  getCaptureIndicators,
  getOrganizeBy,
  getIndicatorsForAreas,
  getWatchForsForAreas,
  itemsForArea,
  DEVELOPMENTAL_REFLECTION_OPTIONS,
  type IndicatorItem,
  type WatchForItem,
  type IndicatorExamples,
  type ObservationTypeKey,
  type FrameworkDomain,
  getAlignedFrameworkCodes,
} from "../data/walkthrough-content";
import { INSTRUCTION_INDICATORS, INSTRUCTION_INDICATOR_SET_KEY } from "../data/instruction-indicators";
import { ENVIRONMENT_INDICATORS, ENVIRONMENT_INDICATOR_SET_KEY } from "../data/environment-indicators";
import { ASSESSMENT_INDICATORS, ASSESSMENT_INDICATOR_SET_KEY } from "../data/assessment-indicators";
import { PLANNING_INDICATORS, PLANNING_INDICATOR_SET_KEY } from "../data/planning-indicators";
import { MTSS_LENS, getPriorityLens } from "@workspace/walkthrough-lenses";

// ─── Brand ────────────────────────────────────────────────────────────────────
const BLUE_NAV     = "#2f4f2f";
const BLUE_HERO    = "#3a6e3a";
const BORDER       = "#ddd8ce";
const TEXT_DARK    = "#1a1a1a";
const TEXT_MID     = "#5a4e3a";
const TEXT_LIGHT   = "#a39b8f";
const GREEN        = "#3a6e3a";
const GREEN_BG     = "#eef5ee";
const GREEN_BORDER = "#c4d9c4";
const GREEN_DARK   = "#2f4f2f";
const RED          = "#c62828";
const RED_BG       = "#fff5f5";
const AMBER        = "#b45309";
const AMBER_BG     = "#fdf8ec";
const AMBER_BORDER = "#e3cf98";
const AMBER_DARK   = "#8a6e20";
const PURPLE       = "#b85c38";
const PURPLE_BG    = "#faf3ef";
const PURPLE_BORDER = "#e0c4b6";

// ─── Types ────────────────────────────────────────────────────────────────────
type IndicatorStateValue = "unmarked" | "affirmed" | "watch_for";

type SavedIndicator = {
  id: string;
  label: string;
  type: string;
  state: "affirmed" | "watch_for" | "noted";
  note: string;
};

type SavedWatchFor = {
  id: string;
  label: string;
  type: string;
  note: string;
};

// New 3-field structure. Old 8-field walkthroughPayload data is mapped on restore (see fetchWalkthrough).
type EvidenceFields = {
  whatSawHeard: string;
  equityImplications: string;
  questionsNeeded: string;
};

const EMPTY_EVIDENCE: EvidenceFields = {
  whatSawHeard: "", equityImplications: "", questionsNeeded: "",
};

type PriorityLensKey = "plc";

function getPriorityLensKey(value: string | null | undefined): PriorityLensKey | null {
  const normalized = (value ?? "").trim().toLowerCase().replace(/[_-]+/g, " ");
  if (!normalized) return null;
  if (normalized === "plc" || normalized.includes("professional learning community") || normalized.includes("plc")) return "plc";
  return null;
}

type WalkthroughData = {
  id: number;
  status: string;
  mode: string;
  length: string;
  focusDomain: string;
  pairedWithDomain5: boolean;
  school: string | null;
  teacherIdentifier: string | null;
  domainNotes: string | null;
  selectedIndicators: SavedIndicator[] | null;
  selectedWatchFors: SavedWatchFor[] | null;
  bigRockLens: string | null;
  walkthroughPayload: Record<string, unknown> | null;
  sessionId?: number | null;
};

// ─── Small primitives ─────────────────────────────────────────────────────────
function MetaChip({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1px", minWidth: 0 }}>
      <span style={{ fontSize: "0.66rem", fontWeight: 700, color: TEXT_MID, textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </span>
      <span style={{ fontSize: "0.82rem", fontWeight: 600, color: TEXT_DARK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {value || "—"}
      </span>
    </div>
  );
}

function LensSummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: "0.66rem", fontWeight: 800, color: BLUE_NAV, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "3px" }}>
        {label}
      </div>
      <div style={{ fontSize: "0.82rem", color: TEXT_DARK, fontWeight: 600, lineHeight: 1.4 }}>
        {value || "—"}
      </div>
    </div>
  );
}

// ─── Indicator card ───────────────────────────────────────────────────────────
function IndicatorCard({
  indicator,
  state,
  note,
  noteOpen,
  onCycle,
  onNoteToggle,
  onNoteChange,
  examples,
  examplesLabel,
  alignedCodes,
  showPrimaryCode,
  noteLabel,
  notePlaceholder,
  noteHelperText,
}: {
  indicator: IndicatorItem;
  state: IndicatorStateValue;
  note: string;
  noteOpen: boolean;
  onCycle: () => void;
  onNoteToggle: () => void;
  onNoteChange: (v: string) => void;
  examples?: { examples: string[]; equityQuestion: string };
  examplesLabel?: string;
  alignedCodes?: string[];
  showPrimaryCode?: boolean;
  noteLabel?: string;
  notePlaceholder?: string;
  noteHelperText?: string;
}) {
  const [showExamples, setShowExamples] = useState(false);
  const isAffirmed  = state === "affirmed";
  const isWatchFor  = state === "watch_for";
  const isMarked    = isAffirmed || isWatchFor;
  const neutralNotePrompt = "What did you observe about this look-for? Note what you saw, or what you looked for and did not see. Keep to evidence.";
  const helperText = isMarked ? noteHelperText : neutralNotePrompt;

  const cardBg     = isAffirmed ? GREEN_BG  : isWatchFor ? AMBER_BG  : "#fff";
  const cardBorder = isAffirmed ? GREEN_BORDER : isWatchFor ? AMBER_BORDER : BORDER;
  const cardAccent = isAffirmed ? GREEN     : isWatchFor ? AMBER     : BORDER;

  return (
    <div
      style={{
        backgroundColor: cardBg,
        border: `1px solid ${cardBorder}`,
        borderLeft: `4px solid ${cardAccent}`,
        borderRadius: "10px",
        overflow: "hidden",
        marginBottom: "10px",
      }}
    >
      {/* Main row */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: "0", padding: "0" }}>
        {/* State cycle button — large touch target */}
        <button
          type="button"
          onClick={onCycle}
          aria-label={`Indicator state: ${state}. Tap to cycle.`}
          style={{
            flexShrink: 0,
            width: "56px",
            alignSelf: "stretch",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "16px 0",
          }}
        >
          {isAffirmed && <CheckCircle2 size={24} style={{ color: GREEN }} />}
          {isWatchFor && <Eye size={24} style={{ color: AMBER }} />}
          {!isMarked  && <Circle size={24} style={{ color: TEXT_LIGHT }} />}
        </button>

        {/* Text + note toggle */}
        <div style={{ flex: 1, padding: "14px 14px 14px 0", minWidth: 0 }}>
          {showPrimaryCode && alignedCodes?.[0] && (
            <span style={{ display: "inline-block", marginBottom: "5px", padding: "2px 7px", borderRadius: "4px", backgroundColor: "#eaf1fb", color: BLUE_HERO, fontSize: "0.72rem", fontWeight: 800 }}>
              {alignedCodes[0]}
            </span>
          )}
          <p
            style={{
              fontSize: "0.88rem",
              lineHeight: 1.65,
              color: TEXT_DARK,
              margin: 0,
              fontWeight: isMarked ? 600 : 400,
            }}
          >
            {indicator.label}
          </p>

          {!showPrimaryCode && alignedCodes && alignedCodes.length > 0 && (
            <p
              style={{
                margin: "5px 0 0",
                color: BLUE_HERO,
                fontSize: "0.7rem",
                lineHeight: 1.35,
                fontWeight: 800,
                letterSpacing: "0.02em",
              }}
            >
              Aligned Framework Look-Fors: {alignedCodes.join(", ")}
            </p>
          )}

          {/* State label */}
          {isAffirmed && (
            <span style={{ display: "inline-block", marginTop: "6px", fontSize: "0.72rem", fontWeight: 700, color: GREEN, letterSpacing: "0.04em" }}>
              AFFIRMED
            </span>
          )}
          {isWatchFor && (
            <span style={{ display: "inline-block", marginTop: "6px", fontSize: "0.72rem", fontWeight: 700, color: AMBER, letterSpacing: "0.04em" }}>
              WATCH-FOR
            </span>
          )}

          {/* Examples toggle */}
          {examples && (
            <button
              type="button"
              onClick={() => setShowExamples((v) => !v)}
              style={{ display: "inline-flex", alignItems: "center", gap: "3px", marginTop: "8px", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "0.72rem", fontWeight: 600, color: TEXT_MID, letterSpacing: "0.01em" }}
            >
              {showExamples ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              {examplesLabel ?? "What this might look like"}
            </button>
          )}
          {examples && showExamples && (
            <div style={{ marginTop: "8px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "10px 12px", fontSize: "0.76rem", lineHeight: 1.6, color: TEXT_MID }}>
              <ul style={{ margin: 0, paddingLeft: "16px" }}>
                {examples.examples.map((ex, i) => <li key={i} style={{ marginBottom: "3px" }}>{ex}</li>)}
              </ul>
              {examples.equityQuestion && (
                <p style={{ margin: "8px 0 0", fontStyle: "italic", color: "#b85c38", fontSize: "0.74rem" }}>
                  ↳ {examples.equityQuestion}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Notes are available whether or not this look-for is marked. */}
        <div style={{ borderTop: `1px solid ${cardBorder}`, padding: "0 14px 0 56px" }}>
          <button
            type="button"
            onClick={onNoteToggle}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "10px 0",
              fontSize: "0.78rem",
              fontWeight: 600,
              color: isAffirmed ? GREEN_DARK : isWatchFor ? AMBER_DARK : TEXT_MID,
              fontFamily: "inherit",
            }}
          >
            {noteOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {!isMarked ? (note ? "Edit observation note" : "Add observation note") : noteLabel ?? (isAffirmed
              ? (note ? "Edit affirming evidence" : "Add affirming evidence")
              : (note ? "Edit follow-up note" : "Add follow-up note"))}
          </button>

          {noteOpen && (
            <div style={{ paddingBottom: "12px" }}>
              {helperText && (
                <p style={{ fontSize: "0.74rem", color: TEXT_MID, margin: "0 0 6px", lineHeight: 1.5 }}>
                  {helperText}
                </p>
              )}
              <textarea
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder={isMarked ? notePlaceholder ?? "What did you observe? Keep to evidence — separate observation from interpretation." : neutralNotePrompt}
                rows={3}
                style={{
                  width: "100%",
                  border: `1px solid ${cardBorder}`,
                  borderRadius: "6px",
                  padding: "9px 11px",
                  fontSize: "0.84rem",
                  fontFamily: "inherit",
                  color: TEXT_DARK,
                  background: "#fff",
                  resize: "vertical",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
              <VoiceDictationButton value={note} onChange={onNoteChange} />
            </div>
          )}
        </div>
    </div>
  );
}

// ─── Watch-for chip ───────────────────────────────────────────────────────────
function WatchForChip({
  wf,
  selected,
  note,
  noteOpen,
  examples,
  examplesLabel,
  onToggle,
  onNoteToggle,
  onNoteChange,
}: {
  wf: WatchForItem;
  selected: boolean;
  note: string;
  noteOpen: boolean;
  examples?: IndicatorExamples;
  examplesLabel?: string;
  onToggle: () => void;
  onNoteToggle: () => void;
  onNoteChange: (v: string) => void;
}) {
  const [showExamples, setShowExamples] = useState(false);
  return (
    <div
      style={{
        backgroundColor: selected ? AMBER_BG : "#fff",
        border: `1px solid ${selected ? AMBER_BORDER : BORDER}`,
        borderLeft: `4px solid ${selected ? AMBER : BORDER}`,
        borderRadius: "8px",
        overflow: "hidden",
        marginBottom: "8px",
      }}
    >
      {/* Toggle row */}
      <button
        type="button"
        onClick={onToggle}
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "10px",
          width: "100%",
          textAlign: "left",
          background: "none",
          border: "none",
          padding: "12px 14px",
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        <Eye
          size={16}
          style={{
            color: selected ? AMBER : TEXT_LIGHT,
            flexShrink: 0,
            marginTop: "2px",
          }}
        />
        <span
          style={{
            fontSize: "0.85rem",
            color: selected ? AMBER_DARK : TEXT_DARK,
            lineHeight: 1.55,
            fontWeight: selected ? 600 : 400,
          }}
        >
          {wf.label}
        </span>
      </button>

      {/* Examples toggle — always available when examples exist */}
      {examples && (
        <div style={{ padding: "0 14px 0 40px", borderTop: `1px solid ${selected ? AMBER_BORDER : BORDER}` }}>
          <button
            type="button"
            onClick={() => setShowExamples((v) => !v)}
            style={{ display: "inline-flex", alignItems: "center", gap: "3px", margin: "8px 0", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "0.72rem", fontWeight: 600, color: TEXT_MID, letterSpacing: "0.01em", fontFamily: "inherit" }}
          >
            {showExamples ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {examplesLabel ?? "What this might look like"}
          </button>
          {showExamples && (
            <div style={{ marginBottom: "10px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "10px 12px", fontSize: "0.76rem", lineHeight: 1.6, color: TEXT_MID }}>
              <ul style={{ margin: 0, paddingLeft: "16px" }}>
                {examples.examples.map((ex, i) => <li key={i} style={{ marginBottom: "3px" }}>{ex}</li>)}
              </ul>
              {examples.equityQuestion && (
                <p style={{ margin: "8px 0 0", fontStyle: "italic", color: "#b85c38", fontSize: "0.74rem" }}>
                  ↳ {examples.equityQuestion}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Note area — only when selected */}
      {selected && (
        <div style={{ borderTop: `1px solid ${AMBER_BORDER}`, padding: "0 14px" }}>
          <button
            type="button"
            onClick={onNoteToggle}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "10px 0",
              fontSize: "0.78rem",
              fontWeight: 600,
              color: AMBER_DARK,
              fontFamily: "inherit",
            }}
          >
            {noteOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {note ? "Edit watch-for note" : "Add watch-for note"}
          </button>
          {noteOpen && (
            <div style={{ paddingBottom: "12px" }}>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: TEXT_DARK, marginBottom: "3px" }}>
                What evidence makes this a watch-for?
              </label>
              <p style={{ fontSize: "0.73rem", color: TEXT_MID, margin: "0 0 6px", lineHeight: 1.5 }}>
                Name what you saw, heard, or did not yet see that suggests this practice may be uneven, unclear, or worth following up on.
              </p>
              <textarea
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder="What did you observe that makes this a question worth following up on? Keep to description — avoid drawing conclusions from a single visit."
                rows={3}
                style={{
                  width: "100%",
                  border: `1px solid ${AMBER_BORDER}`,
                  borderRadius: "6px",
                  padding: "9px 11px",
                  fontSize: "0.84rem",
                  fontFamily: "inherit",
                  color: TEXT_DARK,
                  background: "#fff",
                  resize: "vertical",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
              <VoiceDictationButton value={note} onChange={onNoteChange} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Dimension sub-heading (Domain 5 only) ────────────────────────────────────
function DimensionHeading({ name, index }: { name: string; index: number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "10px 14px",
        backgroundColor: PURPLE_BG,
        border: `1px solid ${PURPLE_BORDER}`,
        borderLeft: `4px solid ${PURPLE}`,
        borderRadius: "8px",
        marginBottom: "10px",
        marginTop: index > 0 ? "18px" : "0",
      }}
    >
      <span
        style={{
          flexShrink: 0,
          width: "22px",
          height: "22px",
          borderRadius: "50%",
          backgroundColor: PURPLE,
          color: "#fff",
          fontSize: "0.72rem",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {index + 1}
      </span>
      <span style={{ fontWeight: 700, fontSize: "0.84rem", color: PURPLE, lineHeight: 1.3 }}>
        {name}
      </span>
    </div>
  );
}

// ─── Observer lens (collapsible) ──────────────────────────────────────────────
function ObserverLens({
  questions,
  open,
  onToggle,
}: {
  questions: string[];
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      style={{
        border: `1px solid ${BORDER}`,
        borderLeft: `4px solid ${BLUE_HERO}`,
        borderRadius: "8px",
        overflow: "hidden",
        marginBottom: "20px",
        backgroundColor: "#fff",
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          padding: "12px 14px",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontFamily: "inherit",
          textAlign: "left",
          gap: "8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
          <Eye size={15} style={{ color: BLUE_HERO, flexShrink: 0 }} />
          <span style={{ fontSize: "0.78rem", fontWeight: 700, color: BLUE_NAV, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Observer Lens
          </span>
          <span style={{ fontSize: "0.72rem", color: TEXT_MID, fontWeight: 400 }}>
            — {questions.length} access and opportunity questions
          </span>
        </div>
        {open ? <ChevronUp size={15} style={{ color: TEXT_MID, flexShrink: 0 }} /> : <ChevronDown size={15} style={{ color: TEXT_MID, flexShrink: 0 }} />}
      </button>

      {open && (
        <div style={{ borderTop: `1px solid ${BORDER}`, padding: "12px 14px 14px" }}>
          <p style={{ fontSize: "0.74rem", color: TEXT_MID, marginTop: 0, marginBottom: "12px", lineHeight: 1.5 }}>
            These questions guide the observer's lens — they are not a checklist and do not need to be answered item by item.
          </p>
          <ol style={{ margin: 0, paddingLeft: "18px" }}>
            {questions.map((q, i) => (
              <li
                key={i}
                style={{
                  fontSize: "0.84rem",
                  color: TEXT_DARK,
                  lineHeight: 1.65,
                  marginBottom: i < questions.length - 1 ? "10px" : 0,
                }}
              >
                {q}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

// ─── Framework Look-Fors panel ────────────────────────────────────────────────────
function FrameworkLookFors({
  domain,
  open,
  onToggle,
}: {
  domain: FrameworkDomain;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div style={{ marginBottom: "10px", backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "8px", overflow: "hidden" }}>
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "10px 14px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
        }}
      >
        <span style={{ fontSize: "0.74rem", fontWeight: 700, color: BLUE_NAV, letterSpacing: "0.01em" }}>
          Framework Look-Fors — {domain.label}
        </span>
        {open ? <ChevronUp size={13} style={{ color: TEXT_MID, flexShrink: 0 }} /> : <ChevronDown size={13} style={{ color: TEXT_MID, flexShrink: 0 }} />}
      </button>
      {open && (
        <div style={{ borderTop: `1px solid ${BORDER}`, padding: "10px 14px" }}>
          <p style={{ fontSize: "0.73rem", color: TEXT_MID, margin: "0 0 8px", lineHeight: 1.5 }}>
            {domain.description}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            {domain.lookFors.map((lf) => (
              <div key={lf.code} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                <span style={{ flexShrink: 0, fontWeight: 700, color: BLUE_HERO, minWidth: "24px", fontSize: "0.72rem", paddingTop: "1px" }}>{lf.code}</span>
                <span style={{ fontSize: "0.77rem", lineHeight: 1.55, color: TEXT_DARK }}>{lf.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── How this works (collapsible) ─────────────────────────────────────────────
function HowThisWorks({
  open,
  onToggle,
  guidance,
}: {
  open: boolean;
  onToggle: () => void;
  guidance: ObservationTypeGuidance;
}) {
  return (
    <div
      style={{
        border: `1px solid ${BORDER}`,
        borderLeft: `4px solid ${BLUE_HERO}`,
        borderRadius: "8px",
        overflow: "hidden",
        marginBottom: "14px",
        backgroundColor: "#fff",
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          padding: "12px 14px",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontFamily: "inherit",
          textAlign: "left",
          gap: "8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
          <Info size={15} style={{ color: BLUE_HERO, flexShrink: 0 }} />
          <span style={{ fontSize: "0.78rem", fontWeight: 700, color: BLUE_NAV, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            How this works
          </span>
        </div>
        {open ? <ChevronUp size={15} style={{ color: TEXT_MID, flexShrink: 0 }} /> : <ChevronDown size={15} style={{ color: TEXT_MID, flexShrink: 0 }} />}
      </button>

      {open && (
        <div style={{ borderTop: `1px solid ${BORDER}`, padding: "12px 14px 14px", fontSize: "0.78rem", color: TEXT_DARK, lineHeight: 1.6 }}>
          <p style={{ margin: "0 0 10px" }}>
            This walkthrough supports coaching and reflection — not formal evaluation. Tap each indicator to mark it as <strong>Affirmed</strong> or <strong>Watch-For</strong>, or leave it unmarked.
          </p>
          <p style={{ margin: "0 0 10px" }}>
            <strong>Capture evidence as you go.</strong> Use the note field under each marked indicator to record what you directly saw or heard. Flagged Watch-Fors can include a brief concern note. Use Domain Notes for broader context or patterns that span multiple indicators.
          </p>
          <p style={{ margin: 0 }}>
            <strong style={{ display: "block", color: BLUE_NAV, marginBottom: "4px" }}>
              {guidance.title}
            </strong>
            <span>{guidance.body}</span>
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Collapsible section heading ──────────────────────────────────────────────
// Same toggle pattern as ObserverLens / FrameworkLookFors (parent-owned open state,
// button header with chevron, body rendered only when open), styled with the
// blue-bar uppercase section heading so list sections keep their existing look.
// Developmental Reflection is turned off on the capture page for now. The
// section, its saved data, and its use in detail pages and AI drafts all stay
// in the app so it can move somewhere else later. Set to true to bring it back.
const SHOW_DEVELOPMENTAL_REFLECTION = false;

// The category reference panel repeats the look-fors now that walks are
// organized by category. Kept in case it's wanted back.
const SHOW_FRAMEWORK_REFERENCE_PANEL = false as boolean;

function AreaSubheading({ number, title }: { number: number; title: string }) {
  return (
    <div style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: "1.05rem", color: "#2f4f2f", margin: "14px 0 8px" }}>
      {number}. {title}
    </div>
  );
}

function CollapsibleSection({
  title,
  sub,
  open,
  onToggle,
  status,
  marginBottom,
  children,
}: {
  title: React.ReactNode;
  sub?: string;
  open: boolean;
  onToggle: () => void;
  status?: React.ReactNode;
  marginBottom: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom }}>
      <div style={{ marginBottom: open ? "14px" : 0 }}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            padding: "4px 0",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontFamily: "inherit",
            textAlign: "left",
            gap: "8px",
            marginBottom: open && sub ? "4px" : 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, flexWrap: "wrap" }}>
            <div style={{ width: "24px", height: "3px", backgroundColor: BLUE_HERO, flexShrink: 0 }} />
            <span style={{ color: BLUE_NAV, fontWeight: 700, fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.07em" }}>
              {title}
            </span>
            {status}
          </div>
          {open ? <ChevronUp size={15} style={{ color: TEXT_MID, flexShrink: 0 }} /> : <ChevronDown size={15} style={{ color: TEXT_MID, flexShrink: 0 }} />}
        </button>
        {open && sub && <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: 0, paddingLeft: "32px", lineHeight: 1.5 }}>{sub}</p>}
      </div>
      {open && children}
    </div>
  );
}

// ─── Completion badge for collapsible section headers ─────────────────────────
function CompletionStatus({ complete }: { complete: boolean }) {
  return complete ? (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.7rem", fontWeight: 700, color: GREEN_DARK, backgroundColor: GREEN_BG, border: `1px solid ${GREEN_BORDER}`, borderRadius: "999px", padding: "2px 8px", textTransform: "none", letterSpacing: 0 }}>
      <CheckCircle2 size={12} /> Completed
    </span>
  ) : (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.7rem", fontWeight: 700, color: AMBER_DARK, backgroundColor: AMBER_BG, border: `1px solid ${AMBER_BORDER}`, borderRadius: "999px", padding: "2px 8px", textTransform: "none", letterSpacing: 0 }}>
      <Circle size={12} /> Not yet completed — complete before submitting
    </span>
  );
}

// ─── Contextual example helpers ───────────────────────────────────────────────

// Returns a human-readable label for the examples toggle based on observation type.
function getExamplesLabel(mode: string): string {
  const map: Partial<Record<string, string>> = {
    classroom_instruction:  "What this might look like in classroom instruction",
    plc_team_meeting:       "What this might look like in a PLC/team meeting",
    mtss_problem_solving:   "What this might look like in an MTSS/problem-solving meeting",
    schoolwide_environment: "What this might look like in a schoolwide walkthrough",
    artifact_review:        "What this might look like in an artifact review",
  };
  return map[mode] ?? "What this might look like";
}

type ObservationTypeGuidance = {
  title: string;
  body: string;
  evidencePrompt: string;
};

function lowerFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function stripEndingPeriod(value: string): string {
  return value.trim().replace(/[.]+$/g, "");
}

function getObservationTypeGuidance(mode: string): ObservationTypeGuidance {
  switch (mode) {
    case "plc_team_meeting":
      return {
        title: "Evidence setting: PLC / Team Meeting",
        body:
          "For this observation type, focus on what adults say, plan, analyze, assume, decide, and commit to. Use student work, data, planning documents, and adult discourse as evidence. Do not mark classroom-only practices unless they are being discussed, planned, reviewed, or analyzed in the meeting.",
        evidencePrompt:
          "Capture meeting evidence: what adults said, what data or artifacts they used, how they talked about students, what adult moves they named, and what next steps they committed to.",
      };
    case "mtss_problem_solving":
      return {
        title: "Evidence setting: MTSS / Problem-Solving Meeting",
        body:
          "For this observation type, keep the access guardrail up front: look at core instruction, adult practice, and learning conditions before moving to student-level explanations or interventions. Without that guardrail, MTSS can slide into deficit thinking.",
        evidencePrompt:
          "Capture whether the team examined Tier 1 instruction, belonging, language access, disability access, environment, and adult and school conditions before assigning the concern to the student.",
      };
    case "schoolwide_environment":
      return {
        title: "Evidence setting: Schoolwide Environment Walkthrough",
        body:
          "For this observation type, focus first on shared spaces: entrances, hallways, front office, cafeteria, library, common areas, arrival, dismissal, signage, displays, and adult-student interactions outside individual classrooms.",
        evidencePrompt:
          "Capture what the building, routines, signage, displays, adult interactions, and shared spaces communicate about belonging, dignity, access, language, identity, and safety.",
      };
    case "artifact_review":
      return {
        title: "Evidence setting: Artifact Review",
        body:
          "For this observation type, use artifacts as evidence: lesson plans, PLC agendas or notes, assessments, rubrics, student work, intervention plans, family communication, curriculum materials, and planning documents.",
        evidencePrompt:
          "Capture what the artifacts reveal about planning, assumptions, access to rigor, representation, language support, assessment, intervention, and follow-up.",
      };
    default:
      return {
        title: "Evidence setting: Classroom Instruction",
        body:
          "For this observation type, focus on what teachers and students directly say and do during instruction, including task design, student talk, teacher moves, materials, supports, feedback, rigor, belonging, and access.",
        evidencePrompt:
          "Capture what you directly saw and heard during instruction. Separate evidence from interpretation.",
      };
  }
}

function getContextualIndicatorLabel(label: string, mode: string): string {
  const clean = stripEndingPeriod(label);

  switch (mode) {
    case "plc_team_meeting":
      return `Team meeting evidence shows how adults use student work, data, planning materials, and discussion to examine whether ${lowerFirst(clean)}.`;
    case "mtss_problem_solving":
      return `MTSS meeting evidence shows whether adults first examine Tier 1 access, adult practice, and system conditions before making student-level conclusions about whether ${lowerFirst(clean)}.`;
    case "schoolwide_environment":
      return `Schoolwide evidence from shared spaces, routines, signage, displays, and adult interactions shows whether ${lowerFirst(clean)}.`;
    case "artifact_review":
      return `Artifact evidence shows how plans, materials, assessments, student work, meeting notes, or support documents design for whether ${lowerFirst(clean)}.`;
    default:
      return label;
  }
}

function getContextualWatchForLabel(label: string, mode: string): string {
  const clean = stripEndingPeriod(label);

  switch (mode) {
    case "plc_team_meeting":
      return `Meeting watch-for: adult talk, planning, data use, or team decisions may suggest this pattern: ${lowerFirst(clean)}.`;
    case "mtss_problem_solving":
      return `MTSS access guardrail watch-for: the team may be moving toward student-level explanations before examining Tier 1, adult practice, or system conditions: ${lowerFirst(clean)}.`;
    case "schoolwide_environment":
      return `Schoolwide environment watch-for: shared spaces, routines, signage, displays, or adult interactions may suggest this pattern: ${lowerFirst(clean)}.`;
    case "artifact_review":
      return `Artifact review watch-for: plans, materials, assessments, student work, or documentation may suggest this pattern: ${lowerFirst(clean)}.`;
    default:
      return label;
  }
}

function withObservationTypeIndicatorLabel(indicator: IndicatorItem, mode: string): IndicatorItem {
  return {
    ...indicator,
    label: getContextualIndicatorLabel(indicator.label, mode),
  };
}

function withObservationTypeWatchForLabel(wf: WatchForItem, mode: string): WatchForItem {
  return {
    ...wf,
    label: getContextualWatchForLabel(wf.label, mode),
  };
}

function adaptExamplesForObservationType(
  base: IndicatorExamples | undefined,
  mode: string
): IndicatorExamples | undefined {
  if (!base || mode === "classroom_instruction" || !mode) return base;

  switch (mode) {
    case "plc_team_meeting":
      return {
        examples: [
          "The team uses student work, common assessment data, planning documents, or student voice to discuss this practice.",
          "Adults name what they will change in instruction, scaffolding, grouping, feedback, task design, or classroom conditions.",
          "The conversation includes which student groups may be experiencing access, belonging, rigor, language, or support differently.",
        ],
        equityQuestion:
          "What does the team's talk and use of evidence reveal about adult practice, shared responsibility, and access for all students?",
      };
    case "mtss_problem_solving":
      return {
        examples: [
          "The team asks what Tier 1 instruction, relationship, environment, language access, and disability access have already been provided.",
          "Adults examine whether the concern may reflect a system, instruction, assessment, access, or belonging issue before naming an intervention.",
          "The team checks whether patterns across groups of students, such as language, disability, attendance, or program status, are present before making decisions.",
        ],
        equityQuestion:
          "Is the team examining Tier 1 access and adult and school conditions first, or moving too quickly to student deficit explanations?",
      };
    case "schoolwide_environment":
      return {
        examples: [
          "Shared spaces such as hallways, front office, cafeteria, library, entrances, and common areas communicate belonging and dignity.",
          "Adult-student interactions in shared spaces preserve connection, repair, safety, and high expectations across student identities.",
          "Signage, displays, routines, and materials are multilingual, accessible, identity-affirming, and not primarily compliance-centered.",
        ],
        equityQuestion:
          "What does the schoolwide environment communicate about who belongs, who is trusted, who is watched, and whose identities are centered?",
      };
    case "artifact_review":
      return {
        examples: [
          "Lesson plans, PLC notes, rubrics, assessments, student work, intervention plans, family communication, or curriculum materials show evidence of this practice.",
          "Artifacts reveal whether adult planning anticipates access, rigor, language support, disability access, representation, feedback, and follow-up.",
          "Documentation shows whether decisions are based on evidence and adult/system moves, not assumptions about students or families.",
        ],
        equityQuestion:
          "What do the artifacts reveal about adult planning, assumptions, access to rigor, representation, and equitable follow-through?",
      };
    default:
      return base;
  }
}

// Resolves the right IndicatorExamples for a given domain / indicator index / mode.
// Uses CONTEXTUAL_INDICATOR_EXAMPLES when available; otherwise adapts generic examples to the observation type.
function resolveIndicatorExamples(
  domainKey: string,
  idx: number,
  mode: string
): IndicatorExamples | undefined {
  const contextualSet = CONTEXTUAL_INDICATOR_EXAMPLES[domainKey]?.[idx];
  if (contextualSet) {
    const modeEntry = contextualSet[mode as ObservationTypeKey];
    if (modeEntry) return modeEntry;

    const defaultEntry = contextualSet.default;
    if (defaultEntry) return adaptExamplesForObservationType(defaultEntry, mode);
  }

  return adaptExamplesForObservationType(INDICATOR_EXAMPLES[domainKey]?.[idx], mode);
}

// Framework mode mixes quick-walk and full-observation look-fors, so find
// examples from the item's own id (area_key_qw_2 / area_key_fo_0).
function resolveExamplesById(domainKey: string, id: string, mode: string): IndicatorExamples | undefined {
  const match = id.match(/_(qw|fo)_(\d+)$/);
  if (!match) return undefined;
  const idx = Number(match[2]);
  return match[1] === "qw" ? resolveIndicatorExamples(domainKey, idx, mode) : resolveFullObservationExamples(domainKey, idx, mode);
}

function resolveFullObservationExamples(
  domainKey: string,
  idx: number,
  mode: string
): IndicatorExamples | undefined {
  const contextualSet = CONTEXTUAL_FULL_OBS_EXAMPLES[domainKey]?.[idx];
  if (contextualSet) {
    const modeEntry = contextualSet[mode as ObservationTypeKey];
    if (modeEntry) return modeEntry;

    const defaultEntry = contextualSet.default;
    if (defaultEntry) return adaptExamplesForObservationType(defaultEntry, mode);
  }

  return adaptExamplesForObservationType(FULL_OBS_EXAMPLES[domainKey]?.[idx], mode);
}

function adaptWatchForExamplesForObservationType(
  base: IndicatorExamples | undefined,
  mode: string
): IndicatorExamples | undefined {
  if (!base || mode === "classroom_instruction" || !mode) return base;

  switch (mode) {
    case "plc_team_meeting":
      return {
        examples: [
          "Adults use deficit language, rushed conclusions, or unexamined assumptions while discussing students, families, language, disability, behavior, or learning needs.",
          "The team moves to a solution or intervention without first examining student work, data, task design, scaffolds, assessment conditions, or adult practice.",
          "Meeting notes or discussion show that responsibility is being placed on individual students or families rather than on shared instructional moves and system conditions.",
        ],
        equityQuestion:
          "What does the team's talk, planning, and use of evidence suggest about adult assumptions, shared responsibility, and whether deficit narratives are being interrupted?",
      };
    case "mtss_problem_solving":
      return {
        examples: [
          "The team recommends intervention, referral, removal, or behavior response before examining Tier 1 instruction, relationship, environment, language access, disability access, or assessment conditions.",
          "The concern is framed as a student problem without examining whether the core task, classroom conditions, adult moves, or school systems created barriers.",
          "Patterns across groups of students, such as language, disability, attendance, or program status, are not examined before decisions are made.",
        ],
        equityQuestion:
          "Is the team protecting the access guardrail for core instruction, or moving too quickly into student deficit explanations and student-level interventions?",
      };
    case "schoolwide_environment":
      return {
        examples: [
          "Shared spaces communicate compliance, surveillance, or exclusion more strongly than belonging, identity, multilingual access, dignity, or community care.",
          "Adult-student interactions in hallways, cafeteria, front office, arrival, or dismissal show uneven patterns of warmth, correction, trust, or restoration.",
          "Signage, displays, announcements, and routines center rules and consequences while student identity, language, joy, and learning are thin or absent.",
        ],
        equityQuestion:
          "What patterns in shared spaces suggest who is trusted, affirmed, welcomed, corrected, watched, or made invisible?",
      };
    case "artifact_review":
      return {
        examples: [
          "Lesson plans, PLC notes, assessments, rubrics, intervention plans, or family communication reveal deficit language, lowered expectations, or limited access to rigor.",
          "Artifacts show decisions about students without evidence that adult practice, task design, language access, disability access, or environment were examined first.",
          "Materials omit representation, multilingual access, scaffolds, success criteria, feedback opportunities, or meaningful ways for students to demonstrate learning.",
        ],
        equityQuestion:
          "What do the artifacts reveal about assumptions, access, rigor, representation, language, disability, assessment, and adult follow-through?",
      };
    default:
      return base;
  }
}

function resolveWatchForExamples(
  domainKey: string,
  idx: number,
  mode: string
): IndicatorExamples | undefined {
  const contextualSet = CONTEXTUAL_WATCH_FOR_EXAMPLES[domainKey]?.[idx];
  if (contextualSet) {
    const modeEntry = contextualSet[mode as ObservationTypeKey];
    if (modeEntry) return modeEntry;

    const defaultEntry = contextualSet.default;
    if (defaultEntry) return adaptWatchForExamplesForObservationType(defaultEntry, mode);
  }

  return adaptWatchForExamplesForObservationType(WATCH_FOR_EXAMPLES[domainKey]?.[idx], mode);
}

// ─── Capture screen ───────────────────────────────────────────────────────────
export default function WalkthroughCapture() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  // Fetch state
  const [wt, setWt]               = useState<WalkthroughData | null>(null);
  const [loading, setLoading]     = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Capture state
  const [indicatorStates, setIndicatorStates] = useState<Record<string, IndicatorStateValue>>({});
  const [indicatorNotes, setIndicatorNotes]   = useState<Record<string, string>>({});
  const [noteOpen, setNoteOpen]               = useState<Record<string, boolean>>({});
  const [watchForSelected, setWatchForSelected] = useState<Record<string, boolean>>({});
  const [watchForNotes, setWatchForNotes]     = useState<Record<string, string>>({});
  const [watchForNoteOpen, setWatchForNoteOpen] = useState<Record<string, boolean>>({});
  const [domainNotes, setDomainNotes]         = useState("");

  // Observer lens
  const [observerLensOpen, setObserverLensOpen]     = useState(false);
  const [frameworkLookForsOpen, setFrameworkLookForsOpen]   = useState(false);
  const [howThisWorksOpen, setHowThisWorksOpen]     = useState(false);

  // Collapsible section state — core list and lens open, supporting sections closed
  const [coreIndicatorsOpen, setCoreIndicatorsOpen]         = useState(true);
  const [additionalLookForsOpen, setAdditionalLookForsOpen] = useState(false);
  const [lensSectionOpen, setLensSectionOpen]               = useState(true);
  const [watchForsOpen, setWatchForsOpen]                   = useState(false);
  const [domainNotesOpen, setDomainNotesOpen]               = useState(false);
  const [studentConversationOpen, setStudentConversationOpen] = useState(false);
  const [developmentalReflectionOpen, setDevelopmentalReflectionOpen] = useState(false);

  // Extended capture state (new equity model)
  const [evidenceFields, setEvidenceFields] = useState<EvidenceFields>(EMPTY_EVIDENCE);
  const [mtssSelected, setMtssSelected] = useState<string[]>([]);
  const [mtssNotes, setMtssNotes] = useState("");
  const [mtssEvidenceNotes, setMtssEvidenceNotes] = useState<Record<string, string>>({});
  const [mtssNoteOpen, setMtssNoteOpen] = useState<Record<string, boolean>>({});
  const [mtssExamplesOpen, setMtssExamplesOpen] = useState<Record<string, boolean>>({});
  const [priorityLensSelected, setPriorityLensSelected] = useState<string[]>([]);
  const [priorityLensEvidenceNotes, setPriorityLensEvidenceNotes] = useState<Record<string, string>>({});
  const [priorityLensNoteOpen, setPriorityLensNoteOpen] = useState<Record<string, boolean>>({});
  const [priorityLensExamplesOpen, setPriorityLensExamplesOpen] = useState<Record<string, boolean>>({});
  const [studentVoiceIncluded, setStudentVoiceIncluded] = useState(false);
  const [studentVoiceNotes, setStudentVoiceNotes] = useState("");
  const [developmentalReflection, setDevelopmentalReflection] = useState("");
  const [patternTally, setPatternTally] = useState<PatternTally>({});
  const [patternTallyOpen, setPatternTallyOpen] = useState(false);
  const [developmentalReflectionNote, setDevelopmentalReflectionNote] = useState("");

  // Action state
  const [saving, setSaving]       = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const fetchWalkthrough = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(`/api/walkthroughs/${id}`);
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        throw new Error(d.error ?? `HTTP ${res.status}`);
      }
      const data = (await res.json()) as WalkthroughData;
      setWt(data);

      const loadedDomains = getFocusDomains(data.focusDomain);
      if (loadedDomains.length) {
        const indicators = getCaptureIndicators(data.focusDomain, data.length, data.walkthroughPayload);
        const watchFors  = getWatchForsForAreas(loadedDomains);
        const savedInds  = data.selectedIndicators ?? [];
        const savedWFs   = data.selectedWatchFors  ?? [];

        const savedIndMap = new Map(savedInds.map((s) => [s.id, s]));
        const newStates: Record<string, IndicatorStateValue> = {};
        const newNotes:  Record<string, string> = {};
        indicators.forEach((ind) => {
          const saved = savedIndMap.get(ind.id);
          newStates[ind.id] = restoreCaptureIndicatorState(saved?.state);
          newNotes[ind.id]  = saved?.note  ?? "";
        });
        setIndicatorStates(newStates);
        setIndicatorNotes(newNotes);

        const savedWFMap = new Map(savedWFs.map((w) => [w.id, w]));
        const newWFSel: Record<string, boolean> = {};
        const newWFNotes: Record<string, string> = {};
        watchFors.forEach((wf) => {
          const savedWF = savedWFMap.get(wf.id);
          newWFSel[wf.id] = !!savedWF;
          if (savedWF) newWFNotes[wf.id] = savedWF.note ?? "";
        });
        setWatchForSelected(newWFSel);
        setWatchForNotes(newWFNotes);
      }
      setDomainNotes(data.domainNotes ?? "");

      // Restore extended capture state from walkthroughPayload
      const wp = (data.walkthroughPayload ?? {}) as Record<string, unknown>;
      const ef = wp.evidenceFields as Record<string, string> | undefined;
      if (ef) {
        // If payload uses old 8-field format, merge into new 3-field structure
        if ("adultBehavior" in ef || "studentBehavior" in ef || "tasksAndMaterials" in ef) {
          const combined = [ef.adultBehavior, ef.studentBehavior, ef.tasksAndMaterials].filter(Boolean).join("\n\n");
          const equity = [ef.rigorousLearningAccess, ef.belongingAndDignity, ef.scaffoldsAndSupports].filter(Boolean).join("\n\n");
          const questions = [ef.questionsRaised, ef.additionalEvidenceNeeded].filter(Boolean).join("\n\n");
          setEvidenceFields({ whatSawHeard: combined, equityImplications: equity, questionsNeeded: questions });
        } else {
          setEvidenceFields({ ...EMPTY_EVIDENCE, whatSawHeard: ef.whatSawHeard ?? "", equityImplications: ef.equityImplications ?? "", questionsNeeded: ef.questionsNeeded ?? "" });
        }
      }
      const ms = wp.mtssSelected as string[] | undefined;
      if (ms) setMtssSelected(ms);
      const mn = wp.mtssNotes as string | undefined;
      if (mn) setMtssNotes(mn);
      const sv = wp.studentVoice as { included: boolean; notes?: string } | undefined;
      if (sv) { setStudentVoiceIncluded(sv.included ?? false); setStudentVoiceNotes(sv.notes ?? ""); }
      const pt = wp.patternTally as PatternTally | undefined;
      if (pt && typeof pt === "object") setPatternTally(pt);
      const dr = wp.developmentalReflection as string | undefined;
      if (dr) setDevelopmentalReflection(dr);
      const drn = wp.developmentalReflectionNote as string | undefined;
      if (drn) setDevelopmentalReflectionNote(drn);
      const men = wp.mtssEvidenceNotes as Record<string, string> | undefined;
      if (men) setMtssEvidenceNotes(men);

      if (getPriorityLensKey(data.bigRockLens) === "plc") {
        const pls = wp.priorityLensSelected as string[] | undefined;
        setPriorityLensSelected(pls ?? (wp.plcSelected as string[] | undefined) ?? []);
        const plen = wp.priorityLensEvidenceNotes as Record<string, string> | undefined;
        setPriorityLensEvidenceNotes(plen ?? (wp.plcEvidenceNotes as Record<string, string> | undefined) ?? {});
      }
    } catch (err: unknown) {
      setFetchError(err instanceof Error ? err.message : "Failed to load walkthrough.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void fetchWalkthrough(); }, [fetchWalkthrough]);

  // ── Fetch session title when walkthrough is session-linked ────────────────
  const [sessionTitle, setSessionTitle] = useState<string | null>(null);
  const wtSessionId = wt?.sessionId;
  useEffect(() => {
    if (!wtSessionId) return;
    fetch(`/api/walkthrough-sessions/${wtSessionId}`)
      .then(async (r) => {
        if (!r.ok) return;
        const d = await r.json() as { title?: string };
        if (d.title) setSessionTitle(d.title);
      })
      .catch(() => {});
  }, [wtSessionId]);

  // ── Interactions ────────────────────────────────────────────────────────────
  function cycleIndicator(indId: string) {
    setIndicatorStates((prev) => {
      const cur  = prev[indId] ?? "unmarked";
      const next: IndicatorStateValue =
        cur === "unmarked" ? "affirmed" :
        cur === "affirmed" ? "watch_for" : "unmarked";
      return { ...prev, [indId]: next };
    });
    setSaveSuccess(false);
    setSaveError(null);
  }

  function toggleWatchFor(wfId: string) {
    setWatchForSelected((prev) => ({ ...prev, [wfId]: !prev[wfId] }));
    setSaveSuccess(false);
    setSaveError(null);
  }

  function toggleNote(indId: string) {
    setNoteOpen((prev) => ({ ...prev, [indId]: !prev[indId] }));
  }

  // ── Build PATCH payload ─────────────────────────────────────────────────────
  function buildPayload(): { selectedIndicators: SavedIndicator[]; selectedWatchFors: SavedWatchFor[]; domainNotes: string; walkthroughPayload: Record<string, unknown> } | null {
    if (!wt) return null;
    const payloadDomains = getFocusDomains(wt.focusDomain);
    if (!payloadDomains.length) return null;
    const indicators = getCaptureIndicators(wt.focusDomain, wt.length, wt.walkthroughPayload);
    const watchFors  = getWatchForsForAreas(payloadDomains);

    const selectedIndicators: SavedIndicator[] = serializeIndicatorSelections(
      indicators.map((ind) => ({ ...ind, label: getContextualIndicatorLabel(ind.label, wt.mode) })),
      indicatorStates,
      indicatorNotes,
    );

    const selectedWatchFors: SavedWatchFor[] = watchFors
      .filter((wf) => watchForSelected[wf.id])
      .map((wf) => ({ id: wf.id, label: getContextualWatchForLabel(wf.label, wt.mode), type: "watch_for", note: watchForNotes[wf.id] ?? "" }));

    const walkthroughPayload: Record<string, unknown> = {
      ...(wt.walkthroughPayload ?? {}),
      evidenceFields,
      studentVoice: { included: studentVoiceIncluded, notes: studentVoiceNotes },
      developmentalReflection,
      developmentalReflectionNote,
    };
    if (FRAMEWORK_LANGUAGE_MODE === "explicit") {
      walkthroughPayload.patternTally = patternTally;
    }
    if (wt.bigRockLens === "mtss") {
      walkthroughPayload.mtssSelected = mtssSelected;
      walkthroughPayload.mtssEvidenceNotes = mtssEvidenceNotes;
      // mtssNotes (legacy) is preserved via the spread above if previously saved
    }

    const priorityLensKey = getPriorityLensKey(wt.bigRockLens);
    if (priorityLensKey === "plc") {
      walkthroughPayload.priorityLensKey = "plc";
      walkthroughPayload.priorityLensSelected = priorityLensSelected;
      walkthroughPayload.priorityLensEvidenceNotes = priorityLensEvidenceNotes;
      walkthroughPayload.plcSelected = priorityLensSelected;
      walkthroughPayload.plcEvidenceNotes = priorityLensEvidenceNotes;
    }

    return { selectedIndicators, selectedWatchFors, domainNotes, walkthroughPayload };
  }

  // ── Save draft ──────────────────────────────────────────────────────────────
  async function handleSaveDraft() {
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const payload = buildPayload();
      if (!payload) throw new Error("Could not build save payload.");
      const res = await fetch(`/api/walkthroughs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        throw new Error(d.error ?? `HTTP ${res.status}`);
      }
      if (wt?.sessionId) {
        setLocation(`/walkthrough-sessions/${wt.sessionId}`);
      } else {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Save failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // ── Submit ──────────────────────────────────────────────────────────────────
  async function handleSubmit() {
    setSubmitting(true);
    setSaveError(null);
    try {
      const payload = buildPayload();
      if (!payload) throw new Error("Could not build payload.");

      const patchRes = await fetch(`/api/walkthroughs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!patchRes.ok) {
        const d = (await patchRes.json()) as { error?: string };
        throw new Error(d.error ?? `HTTP ${patchRes.status}`);
      }

      const submitRes = await fetch(`/api/walkthroughs/${id}/submit`, { method: "POST" });
      if (!submitRes.ok) {
        const d = (await submitRes.json()) as { error?: string };
        throw new Error(d.error ?? `HTTP ${submitRes.status}`);
      }
      if (wt?.sessionId) {
        setLocation(`/walkthrough-sessions/${wt.sessionId}`);
      } else {
        setLocation("/walkthrough-reflections");
      }
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Submit failed. Please try again.");
      setSubmitting(false);
    }
  }

  // ── Loading state ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: "14px", fontFamily: "'DM Sans', Arial, sans-serif" }}>
        <Loader2 size={28} style={{ color: BLUE_HERO, animation: "spin 1s linear infinite" }} />
        <p style={{ color: TEXT_MID, fontSize: "0.88rem" }}>Loading walkthrough…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Fetch error ─────────────────────────────────────────────────────────────
  if (fetchError || !wt) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "40px 20px", textAlign: "center", fontFamily: "'DM Sans', Arial, sans-serif" }}>
        <AlertTriangle size={32} style={{ color: RED, marginBottom: "12px" }} />
        <p style={{ color: RED, fontWeight: 600, marginBottom: "8px" }}>{fetchError ?? "Walkthrough not found."}</p>
        <Link href="/walkthrough-tool" style={{ color: BLUE_HERO, fontSize: "0.85rem", fontWeight: 600 }}>
          ← Back to Walkthroughs
        </Link>
      </div>
    );
  }

  // ── Already submitted (read-only) ───────────────────────────────────────────
  if (wt.status === "submitted") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "40px 20px", textAlign: "center", fontFamily: "'DM Sans', Arial, sans-serif" }}>
        <CheckCheck size={36} style={{ color: GREEN, marginBottom: "14px" }} />
        <p style={{ fontWeight: 700, color: BLUE_NAV, fontSize: "1.05rem", marginBottom: "8px" }}>
          Walkthrough #{wt.id} has already been submitted.
        </p>
        <p style={{ color: TEXT_MID, fontSize: "0.85rem", marginBottom: "24px" }}>
          Submitted walkthroughs are read-only.
        </p>
        {wt.sessionId ? (
          <Link href={`/walkthrough-sessions/${wt.sessionId}`} style={{ color: BLUE_HERO, fontSize: "0.88rem", fontWeight: 600 }}>
            ← Return to Session Dashboard
          </Link>
        ) : (
          <Link href="/walkthrough-reflections" style={{ color: BLUE_HERO, fontSize: "0.88rem", fontWeight: 600 }}>
            ← View My Walkthroughs
          </Link>
        )}
      </div>
    );
  }

  // ── Domain content ──────────────────────────────────────────────────────────
  const domains = getFocusDomains(wt.focusDomain);
  const domain = domains[0];
  const multiArea = domains.length > 1;
  const selectedFrameworkAreaEarly = FRAMEWORK_AREAS.find((d) => d.key === (wt.walkthroughPayload?.frameworkDomain as string | undefined));

  // Unrecognised domain key — should not happen with current data
  if (!domain) {
    return (
      <div style={{ fontFamily: "'DM Sans', Arial, sans-serif", minHeight: "100vh", backgroundColor: "#f5f2ec" }}>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ backgroundColor: "#fff", borderBottom: `3px solid ${BLUE_HERO}`, padding: "14px 20px", display: "flex", alignItems: "center", gap: "10px" }}>
          <Link href="/walkthrough-tool" style={{ color: BLUE_HERO, display: "flex", alignItems: "center", gap: "5px", fontSize: "0.82rem", fontWeight: 600, textDecoration: "none" }}>
            <ArrowLeft size={14} /> Back
          </Link>
        </div>
        <div style={{ maxWidth: "560px", margin: "40px auto", padding: "0 20px", textAlign: "center" }}>
          <AlertTriangle size={28} style={{ color: AMBER, marginBottom: "12px" }} />
          <p style={{ fontWeight: 700, color: BLUE_NAV, fontSize: "1rem", marginBottom: "10px" }}>
            Domain content not found.
          </p>
          <p style={{ color: TEXT_MID, fontSize: "0.85rem", lineHeight: 1.6 }}>
            This walkthrough references a domain key that is not in the content library. Your draft data is preserved.
          </p>
          <Link href="/walkthrough-tool" style={{ display: "inline-block", marginTop: "24px", color: BLUE_HERO, fontWeight: 600, fontSize: "0.88rem" }}>
            ← Back to Walkthroughs
          </Link>
        </div>
      </div>
    );
  }

  // ── Derived state ────────────────────────────────────────────────────────────
  const frameworkArea = (wt.walkthroughPayload?.frameworkDomain as string | undefined) ?? "";
  const indicatorSetKey = getSelectableIndicatorSetKey(domain, frameworkArea);
  const isInstructionSet = indicatorSetKey === INSTRUCTION_INDICATOR_SET_KEY;
  const isEnvironmentSet = indicatorSetKey === ENVIRONMENT_INDICATOR_SET_KEY;
  const isAssessmentSet = indicatorSetKey === ASSESSMENT_INDICATOR_SET_KEY;
  const isPlanningSet = indicatorSetKey === PLANNING_INDICATOR_SET_KEY;
  const dedicatedIndicators = isInstructionSet
    ? INSTRUCTION_INDICATORS
    : isEnvironmentSet ? ENVIRONMENT_INDICATORS
    : isAssessmentSet ? ASSESSMENT_INDICATORS
    : isPlanningSet ? PLANNING_INDICATORS : null;
  const organizeBy = getOrganizeBy(wt.walkthroughPayload);
  const frameworkMode = organizeBy !== "focus_areas" && !!selectedFrameworkAreaEarly;
  const indicators   = getCaptureIndicators(wt.focusDomain, wt.length, wt.walkthroughPayload);
  const watchFors    = getWatchForsForAreas(domains);
  const currentPriorityLensKey = getPriorityLensKey(wt.bigRockLens);
  const currentPriorityLensItems = currentPriorityLensKey ? (getPriorityLens(currentPriorityLensKey)?.items ?? []) : [];
  const isDomain5    = !!domain.equityDimensions?.length;
  const isFullObs    = wt.length === "full_observation";
  const qwIndicators = isDomain5 ? [] : frameworkMode ? indicators : indicators.filter((i) => i.indicatorType === "quick_walk");
  const foIndicators = isDomain5 || frameworkMode ? [] : indicators.filter((i) => i.indicatorType === "full_observation_add");
  const markedCount  = indicators.filter((i) => (indicatorStates[i.id] ?? "unmarked") !== "unmarked").length;
  const wfCount      = watchFors.filter((wf) => watchForSelected[wf.id]).length;
  const observationTypeGuidance = getObservationTypeGuidance(wt.mode);

  // Student voice prompts keyed to the focus area chosen at setup
  const studentVoicePrompts: string[] = domains.flatMap((d) => STUDENT_VOICE_QUESTIONS[d.key] ?? []);
  const observerLensQuestions: string[] = [...new Set(domains.flatMap((d) => d.embeddedEquityQuestions))];
  const focusTitle = domains.map((d) => `${d.number}. ${d.title}`).join("  ·  ");

  // instructional framework domain data for the look-fors reference panel
  const frameworkAreaKey = frameworkArea;
  const selectedFrameworkArea = (() => {
    const fd = frameworkAreaKey;
    return fd ? FRAMEWORK_AREAS.find((d) => d.key === fd) : undefined;
  })();

  const selectedSpecificFocus = (() => {
    const wp = wt.walkthroughPayload ?? {};
    const candidateKeys = [
      "specificFocus",
      "specificFocusLabel",
      "focusArea",
      "focusAreaLabel",
      "selectedFocus",
      "selectedFocusLabel",
      "customFocus",
      "customFocusText",
      "lookForFocus",
      "lookForFocusLabel",
      "priorityFocus",
      "priorityFocusLabel",
    ];

    for (const key of candidateKeys) {
      const value = wp[key];
      if (typeof value === "string" && value.trim()) return value.trim();
    }

    return "";
  })();

  // For Domain 5: build per-dimension indicator item lists from equityDimensions
  // by matching each dimension indicator label to the flattened indicator id.
  const dimensionIndicatorLists: { name: string; items: IndicatorItem[] }[] =
    isDomain5 && domain.equityDimensions
      ? domain.equityDimensions.map((dim) => ({
          name: dim.name,
          items: dim.indicators
            .map((label) => indicators.find((ind) => ind.label === label))
            .filter((ind): ind is IndicatorItem => !!ind),
        }))
      : [];

  // ── Main capture UI ─────────────────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f2ec",
        fontFamily: "'DM Sans', Arial, sans-serif",
        paddingBottom: "96px",
      }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes voicePulse { 0%,100%{opacity:1;transform:scale(1);} 50%{opacity:0.45;transform:scale(1.45);} }`}</style>

      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backgroundColor: "#fff",
          borderBottom: `3px solid ${BLUE_HERO}`,
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <Link
          href={wt.sessionId ? `/walkthrough-sessions/${wt.sessionId}` : "/walkthrough-tool"}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            color: BLUE_HERO,
            fontSize: "0.8rem",
            fontWeight: 600,
            textDecoration: "none",
            flexShrink: 0,
          }}
        >
          <ArrowLeft size={14} /> {wt.sessionId ? "Back to Session" : "Back"}
        </Link>
        <div style={{ width: "1px", height: "18px", background: BORDER, flexShrink: 0 }} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: BLUE_NAV, lineHeight: 1.25 }}>
            {frameworkMode
              ? organizeBy === "category_and_areas"
                ? `${selectedFrameworkAreaEarly?.label} · Focus Area${multiArea ? "s" : ""} ${domains.map((d) => d.number).join(", ")}`
                : `${selectedFrameworkAreaEarly?.label} · ${isFullObs ? "Full observation" : "Quick walk"}`
              : multiArea ? `Focus Areas ${domains.map((d) => d.number).join(", ")}` : `Focus Area ${domain.number}: ${domain.title}`}
          </div>
          <div style={{ fontSize: "0.68rem", color: TEXT_MID, marginTop: "2px" }}>
            {markedCount} indicator{markedCount !== 1 ? "s" : ""} marked
            {wfCount > 0 ? `, ${wfCount} watch-for${wfCount !== 1 ? "s" : ""}` : ""}
          </div>
        </div>
      </div>

      {/* ── Page content ─────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "16px 14px 8px" }}>

        {/* ── Orientation line + "How this works" expander ─────────────────── */}
        <p style={{ fontSize: "0.8rem", color: TEXT_DARK, lineHeight: 1.55, margin: "0 0 10px" }}>
          Coaching and reflection tool, not evaluation. Mark what you see; tap any item for examples.
        </p>
        <HowThisWorks
          open={howThisWorksOpen}
          onToggle={() => setHowThisWorksOpen((v) => !v)}
          guidance={observationTypeGuidance}
        />

        {/* ── Walkthrough summary ───────────────────────────────────────────── */}
        <div
          style={{
            backgroundColor: "#fff",
            border: `1px solid ${BORDER}`,
            borderLeft: `4px solid ${BLUE_HERO}`,
            borderRadius: "10px",
            padding: "16px 18px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "18px 28px",
            marginBottom: "14px",
          }}
        >
          <MetaChip label="Mode" value={MODE_LABEL[wt.mode] ?? wt.mode} />
          <MetaChip label="Length" value={LENGTH_LABEL[wt.length] ?? wt.length} />
          <MetaChip label="School" value={wt.school ?? "—"} />
          <MetaChip label="Teacher" value={wt.teacherIdentifier ?? "—"} />

          <div style={{ gridColumn: "1 / -1", height: "1px", backgroundColor: BORDER }} />

          {organizeBy !== "framework" && (
            <div style={{ gridColumn: "1 / -1" }}>
              <LensSummaryItem
                label={multiArea ? "Focus Areas" : "Focus Area"}
                value={focusTitle}
              />
            </div>
          )}
          <div style={{ gridColumn: "1 / -1" }}>
            <LensSummaryItem
              label="Framework Category"
              value={selectedFrameworkArea?.label ?? "Not selected"}
            />
          </div>
          {selectedSpecificFocus && (
            <div style={{ gridColumn: "1 / -1" }}>
              <LensSummaryItem
                label="Specific Focus"
                value={selectedSpecificFocus}
              />
            </div>
          )}
        </div>

        {/* ── Session context banner (group walkthroughs only) ───────────────── */}
        {wt.sessionId && (
          <div
            style={{
              backgroundColor: "#eef5ee",
              border: "1px solid #c3d5f5",
              borderLeft: "4px solid #3a6e3a",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "14px",
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#2f4f2f", textTransform: "uppercase" as const, letterSpacing: "0.06em", marginBottom: "2px" }}>
                Group Walkthrough Session{sessionTitle ? `: ${sessionTitle}` : ""}
              </div>
              <div style={{ fontSize: "0.74rem", color: "#3d5a8a", lineHeight: 1.5 }}>
                After saving or submitting, you'll return to the session dashboard to continue the learning walk.
              </div>
            </div>
          </div>
        )}

        {/* ── Observer Lens ──────────────────────────────────────────────────── */}
        <ObserverLens
          questions={observerLensQuestions}
          open={observerLensOpen}
          onToggle={() => setObserverLensOpen((v) => !v)}
        />

        {/* ── Framework Look-Fors reference panel (hidden: the look-fors are already organized by category) ── */}
        {SHOW_FRAMEWORK_REFERENCE_PANEL && selectedFrameworkArea && (
          <FrameworkLookFors
            domain={selectedFrameworkArea}
            open={frameworkLookForsOpen}
            onToggle={() => setFrameworkLookForsOpen((v) => !v)}
          />
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            Areas with named dimensions (optional; none of the six areas use this)
            Indicators grouped by dimension; no quick/full split.
        ══════════════════════════════════════════════════════════════════════ */}
        {isDomain5 && (
          <CollapsibleSection
            title="Access and Opportunity Dimensions"
            sub="Tap each indicator to mark it Affirmed or Watch-For. Depth of read scales with your visit length."
            open={coreIndicatorsOpen}
            onToggle={() => setCoreIndicatorsOpen((v) => !v)}
            marginBottom="24px"
          >

            {dimensionIndicatorLists.map((dim, dimIndex) => (
              <div key={dim.name}>
                <DimensionHeading name={dim.name} index={dimIndex} />
                <div className="wt-card-grid">{dim.items.map((ind) => (
                  <IndicatorCard
                    key={ind.id}
                    indicator={withObservationTypeIndicatorLabel(ind, wt.mode)}
                    state={indicatorStates[ind.id] ?? "unmarked"}
                    note={indicatorNotes[ind.id] ?? ""}
                    noteOpen={noteOpen[ind.id] ?? false}
                    onCycle={() => cycleIndicator(ind.id)}
                    onNoteToggle={() => toggleNote(ind.id)}
                    onNoteChange={(v) => setIndicatorNotes((prev) => ({ ...prev, [ind.id]: v }))}
                    noteHelperText={observationTypeGuidance.evidencePrompt}
                    alignedCodes={getAlignedFrameworkCodes(ind.label, frameworkAreaKey, domain.key)}
                    notePlaceholder="Record the evidence that fits this observation type. For meetings, capture adult discourse, data/artifacts used, assumptions, decisions, and next steps. For environment walks, capture shared-space evidence. For artifact reviews, capture what the documents reveal."
                  />
                ))}</div>
              </div>
            ))}
          </CollapsibleSection>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            DOMAINS 1–4: Quick Walk + Full Observation split
        ══════════════════════════════════════════════════════════════════════ */}
        {!isDomain5 && (
          <>
            {/* ── Quick Walk Indicators ────────────────────────────────────────── */}
            <CollapsibleSection
              title={frameworkMode ? `${selectedFrameworkAreaEarly?.label} Look-Fors` : "Quick Walk Indicators"}
              sub={
                frameworkMode
                  ? organizeBy === "category_and_areas"
                    ? `The ${selectedFrameworkAreaEarly?.label} look-fors in the focus areas you picked, grouped by area. Mark what you actually see.`
                    : isFullObs
                      ? `Every ${selectedFrameworkAreaEarly?.label} look-for, grouped by focus area. Mark what you actually see.`
                      : `One ${selectedFrameworkAreaEarly?.label} look-for from each focus area. Mark what you actually see.`
                  : isFullObs
                  ? "These indicators anchor both visit lengths."
                  : "Select 2–3 high-leverage indicators for your visit."
              }
              open={coreIndicatorsOpen}
              onToggle={() => setCoreIndicatorsOpen((v) => !v)}
              marginBottom="24px"
            >
              <div className={frameworkMode ? "wt-card-grid wt-area-grid" : undefined}>{domains.filter((area) => itemsForArea(qwIndicators, area.key).length > 0).map((area) => (
                <div key={area.key}>
                  {multiArea && <AreaSubheading number={area.number} title={area.title} />}
                  <div className={frameworkMode ? "wt-card-stack" : "wt-card-grid"}>{itemsForArea(qwIndicators, area.key).map((ind, idx) => (
                <IndicatorCard
                  key={ind.id}
                  indicator={ind}
                  state={indicatorStates[ind.id] ?? "unmarked"}
                  note={indicatorNotes[ind.id] ?? ""}
                  noteOpen={noteOpen[ind.id] ?? false}
                  onCycle={() => cycleIndicator(ind.id)}
                  onNoteToggle={() => toggleNote(ind.id)}
                  onNoteChange={(v) => setIndicatorNotes((prev) => ({ ...prev, [ind.id]: v }))}
                  examples={dedicatedIndicators ? dedicatedIndicators[idx]?.examples : (frameworkMode ? resolveExamplesById(area.key, ind.id, wt.mode) : resolveIndicatorExamples(area.key, idx, wt.mode))}
                  examplesLabel={getExamplesLabel(wt.mode)}
                  alignedCodes={frameworkMode ? [] : getAlignedFrameworkCodes(ind.label, frameworkAreaKey, indicatorSetKey)}
                  showPrimaryCode={dedicatedIndicators !== null}
                  noteHelperText={observationTypeGuidance.evidencePrompt}
                  notePlaceholder="Record the evidence that fits this observation type. For meetings, capture adult discourse, data/artifacts used, assumptions, decisions, and next steps. For environment walks, capture shared-space evidence. For artifact reviews, capture what the documents reveal."
                />
              ))}</div>
                </div>
              ))}</div>
            </CollapsibleSection>

            {/* ── Additional Look-Fors for Longer Observations ──────────────────── */}
            {isFullObs && foIndicators.length > 0 && (
              <CollapsibleSection
                title="Additional Look-Fors for Longer Observations"
                sub="Use these additional look-fors when a longer observation gives you enough evidence to notice deeper patterns in instruction, student experience, access, or support."
                open={additionalLookForsOpen}
                onToggle={() => setAdditionalLookForsOpen((v) => !v)}
                marginBottom="24px"
              >
                <div className={frameworkMode ? "wt-card-grid wt-area-grid" : undefined}>{domains.filter((area) => itemsForArea(foIndicators, area.key).length > 0).map((area) => (
                <div key={area.key}>
                  {multiArea && <AreaSubheading number={area.number} title={area.title} />}
                  <div className={frameworkMode ? "wt-card-stack" : "wt-card-grid"}>{itemsForArea(foIndicators, area.key).map((ind, idx) => (
                  <IndicatorCard
                    key={ind.id}
                    indicator={withObservationTypeIndicatorLabel(ind, wt.mode)}
                    state={indicatorStates[ind.id] ?? "unmarked"}
                    note={indicatorNotes[ind.id] ?? ""}
                    noteOpen={noteOpen[ind.id] ?? false}
                    examples={resolveFullObservationExamples(area.key, idx, wt.mode)}
                    examplesLabel={getExamplesLabel(wt.mode)}
                    alignedCodes={frameworkMode ? [] : getAlignedFrameworkCodes(ind.label, frameworkAreaKey, area.key)}
                    noteLabel="What evidence connects to this additional look-for?"
                    notePlaceholder="Example: During the longer observation, students had multiple opportunities to revise their thinking after feedback, but I would want to know whether those opportunities were consistent across student groups."
                    noteHelperText="Name what you saw, heard, reviewed, or want to understand better during this longer observation."
                    onCycle={() => { cycleIndicator(ind.id); setSaveSuccess(false); setSaveError(null); }}
                    onNoteToggle={() => toggleNote(ind.id)}
                    onNoteChange={(v) => { setIndicatorNotes((prev) => ({ ...prev, [ind.id]: v })); setSaveSuccess(false); setSaveError(null); }}
                  />
                ))}</div>
                </div>
              ))}</div>
              </CollapsibleSection>
            )}
          </>
        )}

        {/* ── Watch-Fors ─────────────────────────────────────────────────────── */}
        <CollapsibleSection
          title="Watch-Fors"
          sub="Flag any patterns of concern. Tap to toggle. Flagged items can include a brief concern note."
          open={watchForsOpen}
          onToggle={() => setWatchForsOpen((v) => !v)}
          marginBottom="24px"
        >
          {domains.map((area) => (
            <div key={area.key}>
              {multiArea && <AreaSubheading number={area.number} title={area.title} />}
              <div className="wt-card-grid">{itemsForArea(watchFors, area.key).map((wf, idx) => (
            <WatchForChip
              key={wf.id}
              wf={withObservationTypeWatchForLabel(wf, wt.mode)}
              selected={watchForSelected[wf.id] ?? false}
              note={watchForNotes[wf.id] ?? ""}
              noteOpen={watchForNoteOpen[wf.id] ?? false}
              examples={resolveWatchForExamples(area.key, idx, wt.mode)}
              examplesLabel={getExamplesLabel(wt.mode)}
              onToggle={() => { toggleWatchFor(wf.id); setSaveSuccess(false); setSaveError(null); }}
              onNoteToggle={() => setWatchForNoteOpen((prev) => ({ ...prev, [wf.id]: !prev[wf.id] }))}
              onNoteChange={(v) => { setWatchForNotes((prev) => ({ ...prev, [wf.id]: v })); setSaveSuccess(false); setSaveError(null); }}
            />
          ))}</div>
            </div>
          ))}
        </CollapsibleSection>

        {/* ── Pattern Tally (explicit mode only) ─────────────────────────────── */}
        {FRAMEWORK_LANGUAGE_MODE === "explicit" && (
          <CollapsibleSection
            title="Pattern Tally"
            sub="Who got called on, praised for thinking, redirected, and the hardest work."
            open={patternTallyOpen}
            onToggle={() => setPatternTallyOpen((v) => !v)}
            marginBottom="24px"
          >
            <PatternTallyCard
              tally={patternTally}
              onChange={(next) => { setPatternTally(next); setSaveSuccess(false); setSaveError(null); }}
            />
          </CollapsibleSection>
        )}

        {/* ── Domain Notes ───────────────────────────────────────────────────── */}
        <CollapsibleSection
          title="Domain Notes"
          sub="Overall observations connected to this domain — indicators present, absent, or ambiguous."
          open={domainNotesOpen}
          onToggle={() => setDomainNotesOpen((v) => !v)}
          marginBottom="16px"
        >
          <textarea
            value={domainNotes}
            onChange={(e) => { setDomainNotes(e.target.value); setSaveSuccess(false); setSaveError(null); }}
            placeholder="What did you observe? Separate evidence from interpretation."
            rows={5}
            style={{
              width: "100%",
              border: `1px solid ${BORDER}`,
              borderRadius: "8px",
              padding: "12px 14px",
              fontSize: "0.88rem",
              fontFamily: "inherit",
              color: TEXT_DARK,
              background: "#fff",
              resize: "vertical",
              boxSizing: "border-box",
              outline: "none",
              lineHeight: 1.65,
            }}
          />
          <VoiceDictationButton
            value={domainNotes}
            onChange={(v) => { setDomainNotes(v); setSaveSuccess(false); setSaveError(null); }}
          />
        </CollapsibleSection>

        {/* ── MTSS Lens (conditional on Big Rock Lens = MTSS) ─────────────────── */}
        {wt.bigRockLens === "mtss" && (
          <CollapsibleSection
            title="MTSS Lens"
            sub="Select any MTSS focus areas you noticed. Expand each card to view examples or add an evidence note."
            open={lensSectionOpen}
            onToggle={() => setLensSectionOpen((v) => !v)}
            marginBottom="20px"
          >
            {MTSS_LENS.map((group) => {
              const isChecked = mtssSelected.includes(group.key);
              const noteOpen  = mtssNoteOpen[group.key] ?? false;
              const exOpen    = mtssExamplesOpen[group.key] ?? false;
              const noteVal   = mtssEvidenceNotes[group.key] ?? "";
              return (
                <div
                  key={group.key}
                  style={{
                    marginBottom: "8px",
                    borderRadius: "8px",
                    border: `1px solid ${isChecked ? "#b85c38" : "#e0c4b6"}`,
                    borderLeft: `4px solid ${isChecked ? "#b85c38" : "#e0c4b6"}`,
                    backgroundColor: isChecked ? "#faf3ef" : "#fff",
                    overflow: "hidden",
                  }}
                >
                  {/* Selection row */}
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "12px",
                      padding: "12px 14px",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        setMtssSelected((prev) =>
                          e.target.checked ? [...prev, group.key] : prev.filter((k) => k !== group.key)
                        );
                        setSaveSuccess(false); setSaveError(null);
                      }}
                      style={{ width: "17px", height: "17px", accentColor: "#b85c38", flexShrink: 0, marginTop: "2px", cursor: "pointer" }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#8a3f22", lineHeight: 1.4, marginBottom: "2px" }}>
                        {group.label}
                      </div>
                      <div style={{ fontSize: "0.76rem", color: TEXT_MID, lineHeight: 1.5 }}>
                        {group.description}
                      </div>
                    </div>
                  </label>

                  {/* Examples toggle */}
                  <div style={{ borderTop: `1px solid ${isChecked ? "#e0c4b6" : "#ddd8ce"}`, padding: "0 14px 0 43px" }}>
                    <button
                      type="button"
                      onClick={() => setMtssExamplesOpen((prev) => ({ ...prev, [group.key]: !exOpen }))}
                      style={{ display: "inline-flex", alignItems: "center", gap: "3px", margin: "8px 0", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "0.72rem", fontWeight: 600, color: TEXT_MID, letterSpacing: "0.01em", fontFamily: "inherit" }}
                    >
                      {exOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      What this might look like
                    </button>
                    {exOpen && (
                      <div style={{ marginBottom: "10px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "10px 12px", fontSize: "0.76rem", lineHeight: 1.6, color: TEXT_MID }}>
                        <ul style={{ margin: 0, paddingLeft: "16px" }}>
                          {group.examples.map((ex, i) => (
                            <li key={i} style={{ marginBottom: "3px" }}>{ex}</li>
                          ))}
                        </ul>
                        {group.prompts[0] && (
                          <p style={{ margin: "8px 0 0", fontStyle: "italic", color: "#b85c38", fontSize: "0.74rem" }}>
                            ↳ {group.prompts[0]}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Per-card evidence note — only when selected */}
                  {isChecked && (
                    <div style={{ borderTop: `1px solid #e0c4b6`, padding: "0 14px" }}>
                      <button
                        type="button"
                        onClick={() => setMtssNoteOpen((prev) => ({ ...prev, [group.key]: !noteOpen }))}
                        style={{ display: "flex", alignItems: "center", gap: "5px", background: "none", border: "none", cursor: "pointer", padding: "10px 0", fontSize: "0.78rem", fontWeight: 600, color: "#b85c38", fontFamily: "inherit" }}
                      >
                        {noteOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        {noteVal ? "Edit evidence note" : "Add evidence note"}
                      </button>
                      {noteOpen && (
                        <div style={{ paddingBottom: "12px" }}>
                          <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: TEXT_DARK, marginBottom: "3px" }}>
                            What evidence or question connects to this MTSS focus area?
                          </label>
                          <p style={{ fontSize: "0.73rem", color: TEXT_MID, margin: "0 0 6px", lineHeight: 1.5 }}>
                            Name what you observed or what you want to investigate further. Be specific about context and pattern.
                          </p>
                          <textarea
                            value={noteVal}
                            onChange={(e) => {
                              setMtssEvidenceNotes((prev) => ({ ...prev, [group.key]: e.target.value }));
                              setSaveSuccess(false); setSaveError(null);
                            }}
                            placeholder="Example: Three students in the small group worked on a different, lower-rigor version of the task. Worth following up on whether this is a scaffold or a substitution."
                            rows={3}
                            style={{ width: "100%", border: "1px solid #e0c4b6", borderRadius: "6px", padding: "9px 11px", fontSize: "0.84rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", resize: "vertical", boxSizing: "border-box", outline: "none" }}
                          />
                          <VoiceDictationButton
                            value={noteVal}
                            onChange={(v) => { setMtssEvidenceNotes((prev) => ({ ...prev, [group.key]: v })); setSaveSuccess(false); setSaveError(null); }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </CollapsibleSection>
        )}

        {/* ── PLC lens card ─────── */}
        {currentPriorityLensKey === "plc" && (
          <CollapsibleSection
            title="PLC Lens Evidence"
            sub="Select any PLC focus areas you noticed. Expand each card to view examples or add an evidence note."
            open={lensSectionOpen}
            onToggle={() => setLensSectionOpen((v) => !v)}
            marginBottom="20px"
          >

            <div
              style={{
                backgroundColor: "#eef5ee",
                border: "1px solid #c4d9c4",
                borderLeft: `4px solid ${BLUE_HERO}`,
                borderRadius: "8px",
                padding: "11px 14px",
                marginBottom: "10px",
                fontSize: "0.78rem",
                color: BLUE_NAV,
                lineHeight: 1.6,
              }}
            >
              Capture what the team is using as evidence, how they are talking about students, what instructional decisions are being made, and whether the conversation reflects shared responsibility for student learning.
            </div>

            {currentPriorityLensItems.map((group) => {
              const isChecked = priorityLensSelected.includes(group.key);
              const noteOpen  = priorityLensNoteOpen[group.key] ?? false;
              const exOpen    = priorityLensExamplesOpen[group.key] ?? false;
              const noteVal   = priorityLensEvidenceNotes[group.key] ?? "";
              const accentColor = BLUE_HERO;
              const accentBorder = "#c4d9c4";
              const accentBg = "#eef5ee";
              const accentDark = BLUE_NAV;

              return (
                <div
                  key={group.key}
                  style={{
                    marginBottom: "8px",
                    borderRadius: "8px",
                    border: `1px solid ${isChecked ? accentColor : accentBorder}`,
                    borderLeft: `4px solid ${isChecked ? accentColor : accentBorder}`,
                    backgroundColor: isChecked ? accentBg : "#fff",
                    overflow: "hidden",
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "12px",
                      padding: "12px 14px",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        setPriorityLensSelected((prev) =>
                          e.target.checked ? [...prev, group.key] : prev.filter((k) => k !== group.key)
                        );
                        setSaveSuccess(false);
                        setSaveError(null);
                      }}
                      style={{
                        width: "17px",
                        height: "17px",
                        accentColor,
                        flexShrink: 0,
                        marginTop: "2px",
                        cursor: "pointer",
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.85rem", fontWeight: 700, color: accentDark, lineHeight: 1.4, marginBottom: "2px" }}>
                        {group.label}
                      </div>
                      <div style={{ fontSize: "0.76rem", color: TEXT_MID, lineHeight: 1.5 }}>
                        {group.description}
                      </div>
                    </div>
                  </label>

                  <div style={{ borderTop: `1px solid ${isChecked ? accentBorder : BORDER}`, padding: "0 14px 0 43px" }}>
                    <button
                      type="button"
                      onClick={() => setPriorityLensExamplesOpen((prev) => ({ ...prev, [group.key]: !exOpen }))}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "3px",
                        margin: "8px 0",
                        background: "none",
                        border: "none",
                        padding: 0,
                        cursor: "pointer",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        color: TEXT_MID,
                        letterSpacing: "0.01em",
                        fontFamily: "inherit",
                      }}
                    >
                      {exOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      What this might look like
                    </button>
                    {exOpen && (
                      <div style={{ marginBottom: "10px", backgroundColor: "#f5f2ec", border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "10px 12px", fontSize: "0.76rem", lineHeight: 1.6, color: TEXT_MID }}>
                        <ul style={{ margin: 0, paddingLeft: "16px" }}>
                          {group.examples.map((ex, i) => (
                            <li key={i} style={{ marginBottom: "3px" }}>{ex}</li>
                          ))}
                        </ul>
                        {group.prompts[0] && (
                          <p style={{ margin: "8px 0 0", fontStyle: "italic", color: accentColor, fontSize: "0.74rem" }}>
                            ↳ {group.prompts[0]}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {isChecked && (
                    <div style={{ borderTop: `1px solid ${accentBorder}`, padding: "0 14px" }}>
                      <button
                        type="button"
                        onClick={() => setPriorityLensNoteOpen((prev) => ({ ...prev, [group.key]: !noteOpen }))}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: "10px 0",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          color: accentColor,
                          fontFamily: "inherit",
                        }}
                      >
                        {noteOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        {noteVal ? "Edit evidence note" : "Add evidence note"}
                      </button>
                      {noteOpen && (
                        <div style={{ paddingBottom: "12px" }}>
                          <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: TEXT_DARK, marginBottom: "3px" }}>
                            What evidence or question connects to this PLC focus area?
                          </label>
                          <p style={{ fontSize: "0.73rem", color: TEXT_MID, margin: "0 0 6px", lineHeight: 1.5 }}>
                            Name what you observed or what you want to investigate further. Be specific about context, adult practice, student experience, and evidence.
                          </p>
                          <textarea
                            value={noteVal}
                            onChange={(e) => {
                              setPriorityLensEvidenceNotes((prev) => ({ ...prev, [group.key]: e.target.value }));
                              setSaveSuccess(false);
                              setSaveError(null);
                            }}
                            placeholder="Example: The team looked at common exit ticket data and noticed multilingual learners were successful with the concept when language supports were visible, but not when students had to infer the academic vocabulary on their own."
                            rows={3}
                            style={{
                              width: "100%",
                              border: `1px solid ${accentBorder}`,
                              borderRadius: "6px",
                              padding: "9px 11px",
                              fontSize: "0.84rem",
                              fontFamily: "inherit",
                              color: TEXT_DARK,
                              background: "#fff",
                              resize: "vertical",
                              boxSizing: "border-box",
                              outline: "none",
                            }}
                          />
                          <VoiceDictationButton
                            value={noteVal}
                            onChange={(v) => {
                              setPriorityLensEvidenceNotes((prev) => ({ ...prev, [group.key]: v }));
                              setSaveSuccess(false);
                              setSaveError(null);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </CollapsibleSection>
        )}

        {/* ── Student Conversation Notes ────────────────────────────────────────── */}
        <CollapsibleSection
          title="Student Conversation Notes"
          open={studentConversationOpen}
          onToggle={() => setStudentConversationOpen((v) => !v)}
          marginBottom="20px"
        >
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: studentVoiceIncluded ? "16px" : "0" }}>
              <input
                type="checkbox"
                id="studentVoiceToggle"
                checked={studentVoiceIncluded}
                onChange={(e) => { setStudentVoiceIncluded(e.target.checked); setSaveSuccess(false); setSaveError(null); }}
                style={{ width: "18px", height: "18px", accentColor: BLUE_HERO, cursor: "pointer", flexShrink: 0, marginTop: "2px" }}
              />
              <label htmlFor="studentVoiceToggle" style={{ fontSize: "0.85rem", color: TEXT_DARK, cursor: "pointer", lineHeight: 1.5 }}>
                <strong>Did you speak with students during this walkthrough?</strong>
                <br />
                <span style={{ fontSize: "0.76rem", color: TEXT_MID }}>Capture what the observer asked, what students said, and any relevant context. Use quotation marks when capturing exact student language.</span>
              </label>
            </div>
            {studentVoiceIncluded && (
              <div>
                {studentVoicePrompts.length > 0 && (
                  <div style={{ backgroundColor: "#eef5ee", border: "1px solid #c4d9c4", borderRadius: "6px", padding: "10px 14px", marginBottom: "12px", fontSize: "0.78rem", color: BLUE_NAV, lineHeight: 1.6 }}>
                    <div style={{ fontWeight: 700, marginBottom: "6px" }}>Questions you could ask a student:</div>
                    {studentVoicePrompts.map((q, i) => <div key={i} style={{ marginBottom: "3px" }}>• {q}</div>)}
                  </div>
                )}
                <textarea
                  value={studentVoiceNotes}
                  onChange={(e) => { setStudentVoiceNotes(e.target.value); setSaveSuccess(false); setSaveError(null); }}
                  placeholder="What did students say? Use their words where possible. Do not record student names."
                  rows={4}
                  style={{ width: "100%", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "10px 12px", fontSize: "0.84rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", resize: "vertical", boxSizing: "border-box", outline: "none", lineHeight: 1.6 }}
                />
                <VoiceDictationButton
                  value={studentVoiceNotes}
                  onChange={(v) => { setStudentVoiceNotes(v); setSaveSuccess(false); setSaveError(null); }}
                />
                <p style={{ fontSize: "0.73rem", color: TEXT_MID, margin: "8px 0 0", lineHeight: 1.5 }}>
                  Do not record student names. Use general terms like "several students" or "one student shared."
                </p>
                <p style={{ fontSize: "0.71rem", color: "#8a6e20", backgroundColor: "#fdf8ec", border: "1px solid #e3cf98", borderRadius: "6px", padding: "7px 10px", margin: "8px 0 0", lineHeight: 1.5 }}>
                  Voice dictation converts your speech to text in this field. Do not record students without following district policy. When capturing student voice, summarize respectfully and use direct quotes only when appropriate.
                </p>
              </div>
            )}
          </div>
        </CollapsibleSection>

        {/* ── Developmental Reflection (hidden on capture; kept for possible use elsewhere) ── */}
        {SHOW_DEVELOPMENTAL_REFLECTION && (
        <CollapsibleSection
          title="Developmental Reflection"
          open={developmentalReflectionOpen}
          onToggle={() => setDevelopmentalReflectionOpen((v) => !v)}
          status={<CompletionStatus complete={!!developmentalReflection} />}
          marginBottom="20px"
        >
          <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "14px 16px" }}>
            <p style={{ fontSize: "0.82rem", color: TEXT_DARK, marginTop: 0, marginBottom: "10px", lineHeight: 1.6 }}>
              Based on the evidence from this walkthrough, how developed did the observed practice appear in this moment?
            </p>
            <p style={{ fontSize: "0.76rem", color: "#8a6e20", marginBottom: "14px", lineHeight: 1.55, padding: "8px 12px", backgroundColor: "#fdf8ec", borderRadius: "6px", border: "1px solid #e3cf98" }}>
              This reflects the evidence gathered during this visit only. It is not a rating of the teacher or a conclusion about overall practice.
            </p>
            {DEVELOPMENTAL_REFLECTION_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                style={{ display: "flex", alignItems: "flex-start", gap: "10px", padding: "10px 12px", marginBottom: "8px", borderRadius: "8px", border: `1px solid ${developmentalReflection === opt.value ? BLUE_HERO : BORDER}`, backgroundColor: developmentalReflection === opt.value ? "#eef5ee" : "#fff", cursor: "pointer" }}
              >
                <input
                  type="radio"
                  name="devReflection"
                  value={opt.value}
                  checked={developmentalReflection === opt.value}
                  onChange={(e) => { setDevelopmentalReflection(e.target.value); setSaveSuccess(false); setSaveError(null); }}
                  style={{ width: "16px", height: "16px", accentColor: BLUE_HERO, flexShrink: 0, marginTop: "2px" }}
                />
                <div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: opt.value === "not_enough_evidence" ? AMBER : BLUE_NAV, lineHeight: 1.3 }}>{opt.label}</div>
                  <div style={{ fontSize: "0.76rem", color: TEXT_MID, marginTop: "2px", lineHeight: 1.5 }}>{opt.description}</div>
                </div>
              </label>
            ))}
            {developmentalReflection && (
              <button
                type="button"
                onClick={() => { setDevelopmentalReflection(""); setSaveSuccess(false); setSaveError(null); }}
                style={{ fontSize: "0.76rem", color: TEXT_MID, background: "none", border: "none", cursor: "pointer", padding: "4px 0", fontFamily: "inherit", textDecoration: "underline" }}
              >
                Clear selection
              </button>
            )}

            <div style={{ marginTop: "14px" }}>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: TEXT_DARK, marginBottom: "4px" }}>
                Reflection note (optional)
              </label>
              <p style={{ fontSize: "0.76rem", color: TEXT_MID, margin: "0 0 6px", lineHeight: 1.5 }}>
                What evidence from this visit shaped your developmental reflection? What additional evidence would strengthen or change it?
              </p>
              <textarea
                value={developmentalReflectionNote}
                onChange={(e) => { setDevelopmentalReflectionNote(e.target.value); setSaveSuccess(false); setSaveError(null); }}
                placeholder="The teacher consistently redirected student thinking back to the essential question, which suggested early skill development in this area. I would want to see a second visit to confirm this pattern..."
                rows={3}
                style={{ width: "100%", border: `1px solid ${BORDER}`, borderRadius: "8px", padding: "10px 12px", fontSize: "0.84rem", fontFamily: "inherit", color: TEXT_DARK, background: "#fff", resize: "vertical", boxSizing: "border-box", outline: "none", lineHeight: 1.6 }}
              />
              <VoiceDictationButton
                value={developmentalReflectionNote}
                onChange={(v) => { setDevelopmentalReflectionNote(v); setSaveSuccess(false); setSaveError(null); }}
              />
            </div>
          </div>
        </CollapsibleSection>
        )}

      </div>

      {/* ── Sticky bottom action bar ──────────────────────────────────────────── */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          backgroundColor: "#fff",
          borderTop: `2px solid ${BORDER}`,
          padding: "12px 16px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        {/* Error / success feedback */}
        {saveError && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.78rem", color: RED, padding: "0 2px" }}>
            <AlertTriangle size={13} /> {saveError}
          </div>
        )}
        {saveSuccess && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.78rem", color: GREEN, padding: "0 2px" }}>
            <CheckCheck size={13} /> Draft saved.
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving || submitting}
            style={{
              flex: 1,
              backgroundColor: "#fff",
              color: BLUE_HERO,
              fontWeight: 700,
              fontSize: "0.9rem",
              padding: "13px 10px",
              borderRadius: "8px",
              border: `2px solid ${BLUE_HERO}`,
              cursor: saving || submitting ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "7px",
              fontFamily: "inherit",
              opacity: saving || submitting ? 0.6 : 1,
            }}
          >
            {saving && <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />}
            {saving ? "Saving…" : "Save Draft"}
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || submitting}
            style={{
              flex: 2,
              backgroundColor: submitting ? "#a39b8f" : BLUE_HERO,
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.9rem",
              padding: "13px 16px",
              borderRadius: "8px",
              border: "none",
              cursor: saving || submitting ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "7px",
              fontFamily: "inherit",
            }}
          >
            {submitting && <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />}
            {submitting ? "Submitting…" : "Submit Walkthrough"}
          </button>
        </div>
      </div>
    </div>
  );
}
