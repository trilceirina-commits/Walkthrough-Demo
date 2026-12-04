// Instruction look-fors: the six-area framework's look-fors tagged to Instruction.
// Derived from six-area-framework.ts, so edit content there, not here.

import type { IndicatorExamples, IndicatorItem } from "./framework-indicator-types";
import { lookForsForCategory } from "./six-area-framework";

export const INSTRUCTION_INDICATOR_SET_KEY = "instruction_framework_indicators";

export type InstructionIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export const INSTRUCTION_INDICATORS: InstructionIndicator[] = lookForsForCategory("instruction").map((lf) => ({
  id: `instruction_${lf.code.replace(".", "_")}`,
  code: lf.code,
  label: lf.text,
  indicatorType: lf.indicatorType,
  examples: { examples: lf.examples, equityQuestion: lf.question },
}));
