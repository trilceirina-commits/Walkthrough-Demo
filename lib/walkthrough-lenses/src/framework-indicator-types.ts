export type IndicatorItem = {
  id: string;
  label: string;
  indicatorType: "quick_walk" | "full_observation_add";
};

export type IndicatorExamples = {
  examples: string[];
  equityQuestion: string;
};

export type FrameworkIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export type MarkedFrameworkIndicator = {
  id: string;
  label: string;
  type: IndicatorItem["indicatorType"];
  state: "affirmed" | "watch_for" | "noted";
  note: string;
};