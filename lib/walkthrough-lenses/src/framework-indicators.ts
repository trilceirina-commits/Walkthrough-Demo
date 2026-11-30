import { ENVIRONMENT_INDICATORS } from "./environment-indicators";
import { PLANNING_INDICATORS } from "./planning-indicators";
import { INSTRUCTION_INDICATORS } from "./instruction-indicators";
import { ASSESSMENT_INDICATORS } from "./assessment-indicators";
import type { FrameworkIndicator, MarkedFrameworkIndicator } from "./framework-indicator-types";

export { ENVIRONMENT_INDICATORS, ENVIRONMENT_INDICATOR_SET_KEY } from "./environment-indicators";
export { PLANNING_INDICATORS, PLANNING_INDICATOR_SET_KEY } from "./planning-indicators";
export { INSTRUCTION_INDICATORS, INSTRUCTION_INDICATOR_SET_KEY } from "./instruction-indicators";
export { ASSESSMENT_INDICATORS, ASSESSMENT_INDICATOR_SET_KEY } from "./assessment-indicators";
export type { EnvironmentIndicator } from "./environment-indicators";
export type { PlanningIndicator } from "./planning-indicators";
export type { InstructionIndicator } from "./instruction-indicators";
export type { AssessmentIndicator } from "./assessment-indicators";
export type { FrameworkIndicator, MarkedFrameworkIndicator } from "./framework-indicator-types";

export const FRAMEWORK_INDICATOR_SETS: Record<string, FrameworkIndicator[]> = {
  environment: ENVIRONMENT_INDICATORS,
  planning: PLANNING_INDICATORS,
  instruction: INSTRUCTION_INDICATORS,
  assessment: ASSESSMENT_INDICATORS,
};

export function getFrameworkIndicator(id: string): FrameworkIndicator | undefined {
  return Object.values(FRAMEWORK_INDICATOR_SETS).flat().find((indicator) => indicator.id === id);
}

export const OBSERVER_NOTES_HEADING =
  "Observer Notes (context the observer recorded on look-fors they did not mark present or flag — treat as observation and inquiry context, not as evidence of a strength or a deficiency)";

export function formatObserverNotes(
  indicators: { id: string; label: string; state: string; note?: string | null }[],
): string {
  const noted = indicators.filter((indicator) => indicator.state === "noted" && indicator.note?.trim());
  if (!noted.length) return "";
  const lines = noted.map((indicator) => {
    const definition = getFrameworkIndicator(indicator.id);
    return `- ${definition ? `${definition.code}: ` : ""}${indicator.label}\n  Evidence: ${indicator.note}`;
  });
  return `${OBSERVER_NOTES_HEADING}:\n${lines.join("\n")}`;
}

export function formatMarkedIndicatorEvidence(indicators: MarkedFrameworkIndicator[]): string {
  const markedEvidence = (["affirmed", "watch_for"] as const).flatMap((state) => {
    const marked = indicators.filter((indicator) => indicator.state === state);
    if (!marked.length) return [];
    const heading = state === "affirmed" ? "Affirmed Indicators" : "Watch-For Indicators";
    const lines = marked.map((indicator) => {
      const definition = getFrameworkIndicator(indicator.id);
      return `- ${definition ? `${definition.code}: ` : ""}${indicator.label}` +
        (indicator.note ? `\n  Evidence: ${indicator.note}` : "");
    });
    return [`${heading}:\n${lines.join("\n")}`];
  }).join("\n\n");
  return [markedEvidence, formatObserverNotes(indicators)].filter(Boolean).join("\n\n");
}