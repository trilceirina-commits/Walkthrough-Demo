// Stored equity-focus keys remain unchanged; observers select the framework area.
const FOCUS_BY_FRAMEWORK: Record<string, string> = {
  environment: "domain_1_culture_belonging",
  planning: "domain_2_rigorous_instruction",
  instruction: "domain_2_rigorous_instruction",
  assessment: "domain_3_cognitive_ownership",
};

export function focusForFramework(frameworkArea: string): string {
  const focus = FOCUS_BY_FRAMEWORK[frameworkArea];
  if (!focus) throw new Error(`No focus domain for framework area: ${frameworkArea}`);
  return focus;
}