// PLACEHOLDER CONTENT for the Walkthrough Demo.
// This is a short starter set written fresh for the demo so the app runs end
// to end. It will be replaced with the full demo content, and in a district
// deployment with that district's own framework. Keep ids stable once real
// content is written, since saved walkthroughs refer to them.

import type { IndicatorExamples, IndicatorItem } from "./framework-indicator-types";

export const PLANNING_INDICATOR_SET_KEY = "planning_framework_indicators";

export type PlanningIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export const PLANNING_INDICATORS: PlanningIndicator[] = [
  {
    id: "planning_p1",
    code: "P1",
    label: "The lesson is built around a clear, grade-level learning goal that every student is expected to reach.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "The goal is posted or stated in student-friendly language.",
        "Supports help students reach the same goal rather than a smaller one.",
        "Students can say what they are learning and why.",
      ],
      equityQuestion: "Is every student working toward the same grade-level goal, or are some given a reduced version?",
    },
  },
  {
    id: "planning_p2",
    code: "P2",
    label: "Supports for multilingual learners and students with disabilities are planned into the lesson from the start, not added after students struggle.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Language supports like sentence frames, visuals, and partner talk are built into the task.",
        "Accommodations are part of how the lesson runs, not a separate activity.",
        "Students have more than one way to take in and show learning.",
      ],
      equityQuestion: "Which students did the plan anticipate, and which students is the lesson still catching up to?",
    },
  },
  {
    id: "planning_p3",
    code: "P3",
    label: "Tasks connect to what students already know and care about, in a way that deepens the learning rather than decorating it.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "The task draws on students' experiences, communities, or interests as a starting point for thinking.",
        "Students have choice in how they approach or show the work.",
        "The connection supports the academic goal instead of replacing it.",
      ],
      equityQuestion: "Whose experiences does this task treat as useful for the learning?",
    },
  },
];
