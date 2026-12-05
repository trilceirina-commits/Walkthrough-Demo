import { FRAMEWORK_LANGUAGE_MODE, type FrameworkLanguageMode } from "./six-area-framework";
import {
  RUBRIC_EXPLICIT_NEW,
  RUBRIC_EXPLICIT_OVERRIDES,
  RUBRIC_PLAIN,
  type RubricLookFor,
} from "./teacher-rubric-content";

export * from "./teacher-rubric-content";

/** Every rubric look-for for the language mode, keyed by code ("1.1"). */
export function buildTeacherRubric(mode: FrameworkLanguageMode): Record<string, RubricLookFor> {
  if (mode === "plain") return RUBRIC_PLAIN;
  const out: Record<string, RubricLookFor> = {};
  for (const [code, lf] of Object.entries(RUBRIC_PLAIN)) {
    const override = RUBRIC_EXPLICIT_OVERRIDES[code];
    out[code] = override ? { ...lf, text: override.text, levels: override.levels } : lf;
  }
  return { ...out, ...RUBRIC_EXPLICIT_NEW };
}

/** The rubric this deployment uses, in its language mode. */
export const TEACHER_RUBRIC: Record<string, RubricLookFor> = buildTeacherRubric(FRAMEWORK_LANGUAGE_MODE);
