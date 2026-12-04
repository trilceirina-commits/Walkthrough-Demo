// Environment look-fors: the six-area framework's look-fors tagged to Environment.
// Derived from six-area-framework.ts, so edit content there, not here.

import type { IndicatorExamples, IndicatorItem } from "./framework-indicator-types";
import { lookForsForCategory } from "./six-area-framework";

export const ENVIRONMENT_INDICATOR_SET_KEY = "environment_framework_indicators";

export type EnvironmentIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export const ENVIRONMENT_INDICATORS: EnvironmentIndicator[] = lookForsForCategory("environment").map((lf) => ({
  id: `environment_${lf.code.replace(".", "_")}`,
  code: lf.code,
  label: lf.text,
  indicatorType: lf.indicatorType,
  examples: { examples: lf.examples, equityQuestion: lf.question },
}));
