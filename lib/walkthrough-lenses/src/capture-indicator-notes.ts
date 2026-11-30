import type { IndicatorItem, MarkedFrameworkIndicator } from "./framework-indicator-types";

export type CaptureIndicatorState = "unmarked" | "affirmed" | "watch_for";

/** Keep marking separate from a neutral note; omit unmarked, empty entries. */
export function serializeIndicatorSelections(
  indicators: IndicatorItem[],
  states: Record<string, CaptureIndicatorState>,
  notes: Record<string, string>,
): MarkedFrameworkIndicator[] {
  return indicators.flatMap((indicator) => {
    const state = states[indicator.id] ?? "unmarked";
    const note = notes[indicator.id] ?? "";
    if (state === "unmarked" && !note.trim()) return [];
    return [{
      id: indicator.id,
      label: indicator.label,
      type: indicator.indicatorType,
      state: state === "unmarked" ? "noted" as const : state,
      note,
    }];
  });
}

export function restoreCaptureIndicatorState(
  state: MarkedFrameworkIndicator["state"] | undefined,
): CaptureIndicatorState {
  return state === "affirmed" || state === "watch_for" ? state : "unmarked";
}
