// Planning look-fors: the six-area framework's look-fors tagged to Planning.
// Derived from six-area-framework.ts, so edit content there, not here.

import type { IndicatorExamples, IndicatorItem } from "./framework-indicator-types";
import { lookForsForCategory } from "./six-area-framework";

export const PLANNING_INDICATOR_SET_KEY = "planning_framework_indicators";

export type PlanningIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export const PLANNING_INDICATORS: PlanningIndicator[] = lookForsForCategory("planning").map((lf) => ({
  id: `planning_${lf.code.replace(".", "_")}`,
  code: lf.code,
  label: lf.text,
  indicatorType: lf.indicatorType,
  examples: { examples: lf.examples, equityQuestion: lf.question },
}));
