// PLACEHOLDER CONTENT for the Walkthrough Demo.
// This is a short starter set written fresh for the demo so the app runs end
// to end. It will be replaced with the full demo content, and in a district
// deployment with that district's own framework. Keep ids stable once real
// content is written, since saved walkthroughs refer to them.

import type { IndicatorExamples, IndicatorItem } from "./framework-indicator-types";

export const INSTRUCTION_INDICATOR_SET_KEY = "instruction_framework_indicators";

export type InstructionIndicator = IndicatorItem & {
  code: string;
  examples: IndicatorExamples;
};

export const INSTRUCTION_INDICATORS: InstructionIndicator[] = [
  {
    id: "instruction_i1",
    code: "I1",
    label: "Students do most of the thinking: they analyze, explain, argue, or create, and that work is spread across the whole room.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Students explain their reasoning before the teacher confirms an answer.",
        "The task asks for more than recall.",
        "Many students, not only a few, are doing the heavy thinking.",
      ],
      equityQuestion: "Who is doing the thinking in this room, and is that shared across all students?",
    },
  },
  {
    id: "instruction_i2",
    code: "I2",
    label: "Students talk with each other about the content in structured ways, and every student has a way into the conversation.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Partner or small-group talk has a clear purpose and structure.",
        "Students build on or respectfully question each other's ideas.",
        "Quieter students and multilingual learners have a supported way to contribute.",
      ],
      equityQuestion: "Whose voices shaped the discussion, and whose were not heard?",
    },
  },
  {
    id: "instruction_i3",
    code: "I3",
    label: "Scaffolds keep the thinking challenging rather than doing the thinking for students, and they are pulled back as students grow.",
    indicatorType: "quick_walk",
    examples: {
      examples: [
        "Models and supports show how to think, without giving away the answer.",
        "Students use supports by choice and stop using them as they gain confidence.",
        "Support is offered without lowering what is expected.",
      ],
      equityQuestion: "Are supports opening up the challenge, or quietly replacing it for some students?",
    },
  },
];
