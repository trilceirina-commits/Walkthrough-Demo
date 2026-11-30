// PLACEHOLDER CONTENT for the Walkthrough Demo.
// This is a short starter set written fresh for the demo so the app runs end
// to end. It will be replaced with the full demo content, and in a district
// deployment with that district's own framework. Keep ids stable once real
// content is written, since saved walkthroughs refer to them.

import type { IndicatorExamples, IndicatorItem } from "./framework-indicator-types";

export const ASSESSMENT_INDICATOR_SET_KEY = "assessment_framework_indicators";

export type AssessmentIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export const ASSESSMENT_INDICATORS: AssessmentIndicator[] = [
  {
    id: "assessment_a1",
    code: "A1",
    label: "The teacher checks what students understand during the lesson and changes the next move based on what they see.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Quick checks happen throughout, not only at the end.",
        "The teacher regroups, reteaches, or extends based on what students show.",
        "Students see that their thinking changes what happens next.",
      ],
      equityQuestion: "Whose understanding did the teacher check, and whose was assumed?",
    },
  },
  {
    id: "assessment_a2",
    code: "A2",
    label: "Students have more than one way to show what they know, and the way they show it isn't a barrier to the learning itself.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Students can show understanding through talk, drawing, writing, or demonstration.",
        "Language demands match what the task is actually assessing.",
        "Feedback focuses on the learning goal.",
      ],
      equityQuestion: "Is this task measuring the learning, or measuring something else that gets in the way?",
    },
  },
  {
    id: "assessment_a3",
    code: "A3",
    label: "Students reflect on their own learning and know what to do next.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Students use success criteria to look at their own work.",
        "Students can name a next step for themselves.",
        "Feedback is specific and something students can act on.",
      ],
      equityQuestion: "Who gets to judge their own progress here, and who only hears a judgment from an adult?",
    },
  },
];
