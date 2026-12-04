import { describe, expect, it } from "vitest";
import { buildSixAreas, formatPatternTally } from "@workspace/walkthrough-lenses";

const codes = (mode: "plain" | "explicit") =>
  buildSixAreas(mode).flatMap((a) => [...a.quickWalk, ...a.fullObservation].map((lf) => lf.code));

describe("explicit-mode framework", () => {
  it("keeps plain mode at 30 look-fors with no race-specific wording", () => {
    const plain = buildSixAreas("plain");
    expect(codes("plain")).toHaveLength(30);
    const text = JSON.stringify(plain);
    expect(text).not.toMatch(/\bwhite students\b|students of color|racism/i);
  });

  it("adds 4.6 and 5.6 and rewrites race-conscious look-fors", () => {
    const explicit = buildSixAreas("explicit");
    expect(codes("explicit")).toHaveLength(32);
    expect(codes("explicit")).toEqual(expect.arrayContaining(["4.6", "5.6"]));
    const lf63 = explicit.flatMap((a) => a.quickWalk).find((lf) => lf.code === "6.3")!;
    expect(lf63.text).toBe("The same behavior gets the same response, whatever the student's race.");
    const area6 = explicit.find((a) => a.number === 6)!;
    expect(area6.watchFors.length).toBe(6);
  });

  it("formats a tally for the AI and skips empty counts", () => {
    expect(formatPatternTally({})).toBe("");
    const text = formatPatternTally({ redirected: { black: 3, white: 1, latine: 0 } });
    expect(text).toContain("- Redirected: Black 3, White 1");
    expect(text).not.toContain("Latine");
    expect(text).toContain("no names recorded");
  });
});
