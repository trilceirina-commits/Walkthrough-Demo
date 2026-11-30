import type { ReactNode } from "react";

const DEFAULT_NAV_BLUE = "#1a3869";
const DEFAULT_GREEN = "#4caf50";
const DEFAULT_TEXT_DARK = "#333333";
const DEFAULT_TEXT_MID = "#555555";
const DEFAULT_GRAY_BG = "#f0f4f8";
const DEFAULT_BORDER = "#d8e2ee";

export interface VisualSupportTheme {
  navBlue?: string;
  green?: string;
  textDark?: string;
  textMid?: string;
  grayBg?: string;
  border?: string;
}

function resolveTheme(theme?: VisualSupportTheme) {
  return {
    navBlue: theme?.navBlue ?? DEFAULT_NAV_BLUE,
    green: theme?.green ?? DEFAULT_GREEN,
    textDark: theme?.textDark ?? DEFAULT_TEXT_DARK,
    textMid: theme?.textMid ?? DEFAULT_TEXT_MID,
    grayBg: theme?.grayBg ?? DEFAULT_GRAY_BG,
    border: theme?.border ?? DEFAULT_BORDER,
  };
}

export interface ProcessStep {
  number: number;
  title: string;
  description: string;
}

export function ProcessStepList({
  steps,
  activeStep,
  theme,
}: {
  steps: ProcessStep[];
  activeStep: number;
  theme?: VisualSupportTheme;
}) {
  const colors = resolveTheme(theme);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: "10px",
        marginBottom: "18px",
      }}
    >
      {steps.map((step) => {
        const isActive = step.number === activeStep;
        const isComplete = step.number < activeStep;

        return (
          <div
            key={step.number}
            style={{
              backgroundColor: isActive || isComplete ? "#ffffff" : "#f1f5f9",
              border: isActive ? `2px solid ${colors.navBlue}` : `1px solid ${colors.border}`,
              borderRadius: "12px",
              padding: "12px 14px",
              boxShadow: isActive ? "0 10px 22px rgba(26, 56, 105, 0.12)" : "none",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "7px" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "26px",
                  height: "26px",
                  borderRadius: "999px",
                  backgroundColor: isComplete ? colors.green : isActive ? colors.navBlue : "#cbd5e0",
                  color: "#ffffff",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {step.number}
              </span>
              <span style={{ color: colors.navBlue, fontWeight: 800, fontSize: "0.84rem", lineHeight: 1.25 }}>
                {step.title}
              </span>
            </div>
            <p style={{ color: colors.textMid, fontSize: "0.76rem", lineHeight: 1.45, margin: 0 }}>
              {step.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export interface GuidanceCard {
  cue: string;
  title: string;
  body: string;
}

export function GuidanceCardRow({
  cards,
  theme,
}: {
  cards: GuidanceCard[];
  theme?: VisualSupportTheme;
}) {
  const colors = resolveTheme(theme);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 280px))",
        justifyContent: "center",
        gap: "18px",
        margin: "0 auto 28px",
        maxWidth: "920px",
      }}
    >
      {cards.map((card) => (
        <div
          key={card.title}
          style={{
            backgroundColor: colors.grayBg,
            border: `1px solid ${colors.border}`,
            borderTop: `4px solid ${colors.green}`,
            borderRadius: "12px",
            padding: "18px 20px",
            minHeight: "190px",
            boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              borderRadius: "999px",
              backgroundColor: "#ffffff",
              border: `1px solid ${colors.border}`,
              color: colors.green,
              fontSize: "0.68rem",
              fontWeight: 800,
              letterSpacing: "0.12em",
              lineHeight: 1,
              marginBottom: "12px",
              padding: "7px 10px",
              textTransform: "uppercase",
            }}
          >
            {card.cue}
          </div>
          <p style={{ color: colors.navBlue, fontWeight: 800, fontSize: "0.92rem", lineHeight: 1.35, marginBottom: "8px" }}>
            {card.title}
          </p>
          <p style={{ color: colors.textMid, fontSize: "0.84rem", lineHeight: 1.65, margin: 0 }}>
            {card.body}
          </p>
        </div>
      ))}
    </div>
  );
}

export interface SelectedSummaryItem {
  id: string;
  question: string;
  selectedLabel: string;
  selectedDescription?: string;
}

export function SelectedSummaryBox({
  title = "Your direction so far",
  description = "Review the choices below before moving forward. These selections shape the next step.",
  items,
  theme,
}: {
  title?: string;
  description?: string;
  items: SelectedSummaryItem[];
  theme?: VisualSupportTheme;
}) {
  const colors = resolveTheme(theme);

  if (items.length === 0) return null;

  return (
    <div
      style={{
        marginTop: "22px",
        backgroundColor: "#f8fafc",
        border: `1px solid ${colors.border}`,
        borderRadius: "10px",
        padding: "16px 18px",
      }}
    >
      <p
        style={{
          color: colors.navBlue,
          fontWeight: 800,
          fontSize: "0.78rem",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginBottom: "8px",
        }}
      >
        {title}
      </p>
      <p style={{ color: colors.textMid, fontSize: "0.8rem", lineHeight: 1.55, marginBottom: "12px" }}>
        {description}
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {items.map((item, index) => (
          <div
            key={item.id}
            style={{
              backgroundColor: "#ffffff",
              borderLeft: `3px solid ${colors.green}`,
              borderRadius: "0 8px 8px 0",
              padding: "11px 13px",
            }}
          >
            <p style={{ color: colors.navBlue, fontWeight: 700, fontSize: "0.8rem", lineHeight: 1.45, marginBottom: "5px" }}>
              {index + 1}. {item.question}
            </p>
            <p style={{ color: colors.textDark, fontWeight: 800, fontSize: "0.82rem", marginBottom: item.selectedDescription ? "4px" : 0 }}>
              {item.selectedLabel}
            </p>
            {item.selectedDescription && (
              <p style={{ color: colors.textMid, fontSize: "0.78rem", lineHeight: 1.5, margin: 0 }}>
                {item.selectedDescription}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CollapsibleSupportSection({
  eyebrow = "Optional",
  title,
  description,
  open,
  onToggle,
  children,
  theme,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  theme?: VisualSupportTheme;
}) {
  const colors = resolveTheme(theme);

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        border: `1px solid ${colors.border}`,
        borderRadius: "12px",
        marginTop: "24px",
        overflow: "hidden",
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: "100%",
          backgroundColor: open ? "#f8fafc" : "#ffffff",
          border: "none",
          borderBottom: open ? `1px solid ${colors.border}` : "none",
          cursor: "pointer",
          fontFamily: "inherit",
          padding: "18px 20px",
          textAlign: "left",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px" }}>
          <div>
            <p
              style={{
                color: colors.green,
                fontWeight: 800,
                fontSize: "0.72rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                marginBottom: "6px",
              }}
            >
              {eyebrow}
            </p>
            <h3 style={{ color: colors.navBlue, fontWeight: 800, fontSize: "1rem", marginBottom: "4px" }}>
              {title}
            </h3>
            <p style={{ color: colors.textMid, fontSize: "0.82rem", lineHeight: 1.5, margin: 0 }}>
              {description}
            </p>
          </div>
          <span
            style={{
              color: colors.navBlue,
              fontWeight: 800,
              fontSize: "1.2rem",
              flexShrink: 0,
            }}
          >
            {open ? "−" : "+"}
          </span>
        </div>
      </button>

      {open && <div style={{ padding: "22px 24px 26px" }}>{children}</div>}
    </div>
  );
}

export function StarterPromptList({
  prompts,
  selectedPrompt,
  onSelectPrompt,
  prefix = "I want to",
  theme,
}: {
  prompts: string[];
  selectedPrompt?: string;
  onSelectPrompt: (prompt: string) => void;
  prefix?: string;
  theme?: VisualSupportTheme;
}) {
  const colors = resolveTheme(theme);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onSelectPrompt(prompt)}
          style={{
            textAlign: "left",
            backgroundColor: selectedPrompt === prompt ? "#e8f0fb" : colors.grayBg,
            border: `1px solid ${selectedPrompt === prompt ? colors.navBlue : "#d0daea"}`,
            borderRadius: "8px",
            padding: "13px 16px",
            fontSize: "0.86rem",
            color: colors.navBlue,
            lineHeight: 1.55,
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "background-color 0.1s",
          }}
          onMouseEnter={(e) => {
            if (selectedPrompt !== prompt) e.currentTarget.style.backgroundColor = "#e8f0fb";
          }}
          onMouseLeave={(e) => {
            if (selectedPrompt !== prompt) e.currentTarget.style.backgroundColor = colors.grayBg;
          }}
        >
          <span style={{ color: colors.green, fontWeight: 700, marginRight: "8px" }}>→</span>
          {prefix} {prompt}
        </button>
      ))}
    </div>
  );
}

export function GuidedStepCard({
  number,
  title,
  helper,
  children,
  theme,
}: {
  number: number;
  title: string;
  helper: string;
  children: ReactNode;
  theme?: VisualSupportTheme;
}) {
  const colors = resolveTheme(theme);

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        border: `1px solid ${colors.border}`,
        borderRadius: "12px",
        padding: "18px 20px",
        marginBottom: "16px",
      }}
    >
      <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", marginBottom: "12px" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "28px",
            height: "28px",
            borderRadius: "999px",
            backgroundColor: colors.navBlue,
            color: "#ffffff",
            fontSize: "0.78rem",
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          {number}
        </span>
        <div>
          <p style={{ color: colors.navBlue, fontWeight: 800, fontSize: "0.9rem", lineHeight: 1.35, marginBottom: "4px" }}>
            {title}
          </p>
          <p style={{ color: colors.textMid, fontSize: "0.8rem", lineHeight: 1.55, margin: 0 }}>
            {helper}
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}
