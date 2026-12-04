import React from "react";
import { getFrameworkIndicator } from "@workspace/walkthrough-lenses";

export type ObserverNoteIndicator = {
  id: string;
  label: string;
  state: string;
  note?: string | null;
  sourceLabel?: string;
};

export const OBSERVER_NOTES_DESCRIPTION =
  "Observations recorded on look-fors the observer did not mark present or flag. These are observation and inquiry context, not evidence of a strength or concern.";

export function getObserverNotes(indicators: ObserverNoteIndicator[]): ObserverNoteIndicator[] {
  return indicators.filter((indicator) => indicator.state === "noted" && indicator.note?.trim());
}

function indicatorLabel(indicator: ObserverNoteIndicator): string {
  const code = getFrameworkIndicator(indicator.id)?.code;
  return code ? `${code}: ${indicator.label}` : indicator.label;
}

/** Read-only presentation of already-saved neutral notes, including extended look-fors. */
export function ObserverNotesSection({
  indicators,
  variant = "detail",
}: {
  indicators: ObserverNoteIndicator[];
  variant?: "detail" | "print";
}) {
  const notes = getObserverNotes(indicators);
  if (!notes.length) return null;

  if (variant === "print") {
    return (
      <section className="section" aria-label="Observer Notes">
        <h3 className="section-title">Observer Notes</h3>
        <p className="section-text">{OBSERVER_NOTES_DESCRIPTION}</p>
        {notes.map((indicator, index) => (
          <div className="look-for" key={`${indicator.sourceLabel ?? ""}:${indicator.id}:${index}`}
            style={{ breakInside: "avoid", marginBottom: "12px" }}>
            {indicator.sourceLabel && <p className="section-text">{indicator.sourceLabel}</p>}
            <p className="look-for-title" style={{ fontSize: "13px", fontWeight: 700, lineHeight: 1.5, margin: "0 0 6px" }}>
              {indicatorLabel(indicator)}
            </p>
            <div className="evidence-label" style={{ fontSize: "11px", fontWeight: 700, marginBottom: "6px" }}>
              Observation note
            </div>
            <div className="notes-box" style={{ minHeight: 92 }}>
              <div className="saved-note">{indicator.note}</div>
            </div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section aria-label="Observer Notes" style={{ marginBottom: "12px" }}>
      <h3 style={{ fontSize: "0.72rem", fontWeight: 700, color: "#5a4e3a", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 6px" }}>
        Observer Notes
      </h3>
      <p style={{ fontSize: "0.76rem", color: "#5a4e3a", margin: "0 0 10px", lineHeight: 1.5 }}>
        {OBSERVER_NOTES_DESCRIPTION}
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {notes.map((indicator, index) => (
          <div key={`${indicator.sourceLabel ?? ""}:${indicator.id}:${index}`}
            style={{ backgroundColor: "#f5f2ec", border: "1px solid #ddd8ce", borderLeft: "3px solid #6b6560", borderRadius: "6px", padding: "9px 12px", overflowWrap: "anywhere" }}>
            {indicator.sourceLabel && (
              <p style={{ fontSize: "0.72rem", color: "#5a4e3a", margin: "0 0 4px" }}>{indicator.sourceLabel}</p>
            )}
            <p style={{ fontSize: "0.82rem", color: "#1a1a1a", margin: 0, lineHeight: 1.55 }}>
              {indicatorLabel(indicator)}
            </p>
            <p style={{ fontSize: "0.76rem", color: "#5a4e3a", margin: "5px 0 0", lineHeight: 1.5, fontStyle: "italic", whiteSpace: "pre-wrap" }}>
              Observation note: {indicator.note}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
