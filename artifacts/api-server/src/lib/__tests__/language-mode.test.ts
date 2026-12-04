import { afterEach, describe, expect, it } from "vitest";
import { analyticalLens, cleanAiOutput, getLanguageMode, responseRules } from "../language-mode";

const original = process.env.LANGUAGE_MODE;
afterEach(() => {
  if (original === undefined) delete process.env.LANGUAGE_MODE;
  else process.env.LANGUAGE_MODE = original;
});

describe("language mode", () => {
  it("defaults to plain and only turns explicit on for the exact value", () => {
    delete process.env.LANGUAGE_MODE;
    expect(getLanguageMode()).toBe("plain");
    process.env.LANGUAGE_MODE = "explict";
    expect(getLanguageMode()).toBe("plain");
    process.env.LANGUAGE_MODE = " Explicit ";
    expect(getLanguageMode()).toBe("explicit");
  });

  it("keeps plain-mode guidance free of the words the plain rules avoid", () => {
    const plain = analyticalLens("plain");
    expect(plain).not.toMatch(/\bequit(y|able)\b/i);
    expect(plain).not.toMatch(/white supremacy|critical race|systemic|\brace\b/i);
    expect(responseRules("plain")).toContain("Do not use the words equity");
  });

  it("names race directly in explicit mode", () => {
    expect(analyticalLens("explicit")).toContain("race");
    expect(responseRules("explicit")).toContain("racialized patterns");
  });

  it("cleans AI output: no em dashes, and no equity wording in plain mode", () => {
    expect(cleanAiOutput("Students talked — a lot.", "explicit")).toBe("Students talked, a lot.");
    expect(cleanAiOutput("Equity matters. The task was equitable.", "plain")).toBe("Access and opportunity matters. The task was fair.");
    expect(cleanAiOutput("Equity matters.", "explicit")).toBe("Equity matters.");
  });
});
