import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

vi.mock("@workspace/db", () => ({ db: {}, usersTable: {}, accessCodesTable: {} }));

import { generateCode, hashCode, normalizeCode, adminPasswordMatches } from "../auth";

describe("access codes", () => {
  it("generates readable codes without easily confused characters", () => {
    for (let i = 0; i < 200; i += 1) {
      const code = generateCode();
      expect(code).toMatch(/^WALK-[A-HJ-KM-NP-Z2-9]{4}-[A-HJ-KM-NP-Z2-9]{4}$/);
      expect(code.slice(5)).not.toMatch(/[01IOL]/);
    }
  });

  it("matches codes regardless of case, spaces, or dashes, and never stores plaintext", () => {
    const code = "WALK-7KQ2-M9XD";
    expect(normalizeCode(" walk 7kq2 m9xd ")).toBe("WALK7KQ2M9XD");
    expect(hashCode("walk-7kq2-m9xd")).toBe(hashCode(code));
    expect(hashCode(code)).not.toContain("7KQ2");
    expect(hashCode(code)).toHaveLength(64);
  });
});

describe("admin password", () => {
  beforeEach(() => vi.stubEnv("ADMIN_PASSWORD", "correct horse"));
  afterEach(() => vi.unstubAllEnvs());

  it("accepts only the exact password and rejects when unset", () => {
    expect(adminPasswordMatches("correct horse")).toBe(true);
    expect(adminPasswordMatches("correct horse ")).toBe(false);
    expect(adminPasswordMatches("")).toBe(false);
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect(adminPasswordMatches("")).toBe(false);
  });
});
