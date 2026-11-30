// PLACEHOLDER CONTENT for the Walkthrough Demo.
// This is a short starter set written fresh for the demo so the app runs end
// to end. It will be replaced with the full demo content, and in a district
// deployment with that district's own framework. Keep ids stable once real
// content is written, since saved walkthroughs refer to them.

import type { IndicatorExamples, IndicatorItem } from "./framework-indicator-types";

export const ENVIRONMENT_INDICATOR_SET_KEY = "environment_framework_indicators";

export type EnvironmentIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export const ENVIRONMENT_INDICATORS: EnvironmentIndicator[] = [
  {
    id: "environment_e1",
    code: "E1",
    label: "Students can find and use what they need (materials, supports, tools, and spaces) without having to ask permission or wait for an adult.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Supplies, reference charts, and language supports are within reach for every table.",
        "Students move to get what they need as part of the routine.",
        "Supports are offered to the whole room, not handed only to a few students.",
      ],
      equityQuestion: "Who can get to what they need on their own here, and who has to wait or ask?",
    },
  },
  {
    id: "environment_e2",
    code: "E2",
    label: "The walls and materials show the students in this room and their communities as people whose knowledge matters to the learning.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Student work and student thinking are on display, not only finished or 'best' work.",
        "Texts, images, and examples connect to students' languages and communities.",
        "Displays are current and connected to what the class is learning now.",
      ],
      equityQuestion: "Whose lives and knowledge are visible in this space, and whose are missing?",
    },
  },
  {
    id: "environment_e3",
    code: "E3",
    label: "Students treat mistakes and questions as a normal part of learning, and they take academic risks in front of each other.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Students share unfinished thinking out loud.",
        "Wrong answers lead to more thinking rather than correction alone.",
        "Students ask each other and the teacher genuine questions.",
      ],
      equityQuestion: "Who is taking risks out loud, and who seems to be holding back?",
    },
  },
];
