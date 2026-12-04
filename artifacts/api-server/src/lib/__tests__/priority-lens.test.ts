import { describe, expect, it } from "vitest";
import { PRIORITY_LENSES, FRAMEWORK_AREAS } from "@workspace/walkthrough-lenses";
import { SIX_AREAS } from "@workspace/walkthrough-lenses";
import { formatPriorityLensEvidence, resolvePriorityLens, formatFrameworkContext, describeFrameworkCodes } from "../priority-lens";

describe("priority lenses", () => {
  it("resolves every configured lens and ignores none or unknown values", () => {
    for (const lens of PRIORITY_LENSES) expect(resolvePriorityLens(lens.key)?.key).toBe(lens.key);
    expect(resolvePriorityLens("none")).toBeUndefined();
    expect(resolvePriorityLens("avid")).toBeUndefined();
    expect(resolvePriorityLens(null)).toBeUndefined();
  });

  it.each(PRIORITY_LENSES.map((lens) => [lens.key, lens] as const))("formats %s evidence from either payload shape", (_key, lens) => {
    const item = lens.items[0];
    const specific = formatPriorityLensEvidence({ [`${lens.key}Selected`]: [item.key], [`${lens.key}EvidenceNotes`]: { [item.key]: "Seen in the room." } }, lens.key);
    const generic = formatPriorityLensEvidence({ priorityLensSelected: [item.key], priorityLensEvidenceNotes: { [item.key]: "Seen in the room." } }, lens.key);
    for (const text of [specific, generic]) {
      expect(text).toContain(`${lens.label} Lens Evidence`);
      expect(text).toContain(item.label);
      expect(text).toContain("Seen in the room.");
      expect(text).toContain(lens.aiGuidance);
    }
  });

  it("returns null when no lens or no evidence", () => {
    expect(formatPriorityLensEvidence({}, "plc")).toBeNull();
    expect(formatPriorityLensEvidence({ priorityLensSelected: ["x"] }, "none")).toBeNull();
  });
});

describe("framework context", () => {
  it("names the selected framework area and lists every area's codes", () => {
    expect(formatFrameworkContext({ frameworkDomain: "planning" })).toContain("Selected Instructional Framework Area: Planning");
    expect(formatFrameworkContext({})).toContain("Not recorded");
    const codes = describeFrameworkCodes();
    for (const area of SIX_AREAS) expect(codes).toContain(area.title);
    expect(codes).toContain("1.1–1.5 Identity, Language, and Community Knowledge");
  });
});
