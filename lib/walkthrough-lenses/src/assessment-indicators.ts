// Assessment look-fors: the six-area framework's look-fors tagged to Assessment.
// Derived from six-area-framework.ts, so edit content there, not here.

import type { IndicatorExamples, IndicatorItem } from "./framework-indicator-types";
import { lookForsForCategory } from "./six-area-framework";

export const ASSESSMENT_INDICATOR_SET_KEY = "assessment_framework_indicators";

export type AssessmentIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export const ASSESSMENT_INDICATORS: AssessmentIndicator[] = lookForsForCategory("assessment").map((lf) => ({
  id: `assessment_${lf.code.replace(".", "_")}`,
  code: lf.code,
  label: lf.text,
  indicatorType: lf.indicatorType,
  examples: { examples: lf.examples, equityQuestion: lf.question },
}));
