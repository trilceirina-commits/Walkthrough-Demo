import { getPriorityLens, FRAMEWORK_AREAS, SIX_AREAS, type PriorityLens } from "@workspace/walkthrough-lenses";

/** Finds the district priority lens saved on a walkthrough, if any. */
export function resolvePriorityLens(value: string | null | undefined): PriorityLens | undefined {
  const normalized = (value ?? "").trim().toLowerCase();
  if (!normalized || normalized === "none") return undefined;
  return getPriorityLens(normalized);
}

/**
 * Formats the evidence an observer recorded under the selected priority lens,
 * plus that lens's AI guidance. Returns null when no lens or no evidence.
 */
export function formatPriorityLensEvidence(
  payload: Record<string, unknown>,
  bigRockLens: string | null | undefined,
): string | null {
  const lens = resolvePriorityLens(bigRockLens);
  if (!lens) return null;

  const selected =
    (payload[`${lens.key}Selected`] as string[] | undefined) ??
    (payload.priorityLensSelected as string[] | undefined) ??
    [];
  const evidenceNotes =
    (payload[`${lens.key}EvidenceNotes`] as Record<string, string> | undefined) ??
    (payload.priorityLensEvidenceNotes as Record<string, string> | undefined) ??
    {};

  const keys = selected.length > 0 ? selected : Object.keys(evidenceNotes);
  if (keys.length === 0) return null;

  const lines = keys.map((key) => {
    const item = lens.items.find((entry) => entry.key === key);
    const note = evidenceNotes[key];
    const parts = [`- ${item?.label ?? key}`];
    if (item?.description) parts.push(`  Focus description: ${item.description}`);
    if (note) parts.push(`  Evidence: ${note}`);
    return parts.join("\n");
  });

  return `\n${lens.label} Lens Evidence:\n${lines.join("\n")}\n\nPriority Lens AI Guidance:\n${lens.aiGuidance}`;
}

export function formatFrameworkAreaLabel(value: string | null | undefined): string {
  const key = (value ?? "").trim().toLowerCase();
  if (!key) return "Not recorded";
  return FRAMEWORK_AREAS.find((area) => area.key === key || area.label.toLowerCase() === key)?.label ?? value ?? "Not recorded";
}

export function formatFrameworkContext(args: { frameworkDomain?: string | null; mode?: string | null }): string {
  return [
    "\nRequired Instructional Framework Section Language:",
    `Framework Category: ${formatFrameworkAreaLabel(args.frameworkDomain)}`,
    args.mode ? `Setting: ${args.mode.replace(/_/g, " ")} (context only; do not repeat this line in the output)` : "",
    "In any instructional framework section, use the framework category above as the instructional anchor before explaining the evidence connection.",
  ].filter(Boolean).join("\n");
}

/** One entry per area of the six-area framework, with its look-for codes, for AI prompts. */
export function describeFrameworkCodes(): string {
  return SIX_AREAS.map((area) => {
    const codes = [...area.quickWalk, ...area.fullObservation].map((lf) => lf.code);
    return `${codes[0]}–${codes[codes.length - 1]} ${area.title}`;
  }).join("; ");
}
