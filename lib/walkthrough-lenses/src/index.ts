// ─── Walkthrough lenses and framework areas ─────────────────────────────────
// The demo's framework is the six-area framework in six-area-framework.ts.
// FRAMEWORK_AREAS below are the traditional categories (Planning, Instruction,
// Assessment, Environment); each one shows the six-area look-fors tagged to it.
// A district deployment can add its own priority lenses and category names.

import {
  ENVIRONMENT_INDICATORS,
  PLANNING_INDICATORS,
  INSTRUCTION_INDICATORS,
  ASSESSMENT_INDICATORS,
} from "./framework-indicators";
export * from "./framework-indicators";
export * from "./capture-indicator-notes";
export * from "./six-area-framework";

export type WalkthroughLensItem = {
  key: string;
  label: string;
  description: string;
  examples: string[];
  prompts: string[];
};

// PLC / team meeting lens
export const PLC_LENS: WalkthroughLensItem[] = [
  {
    key: "collaborative_planning",
    label: "Planning From Student Evidence",
    description: "The team plans next steps from student work and shared learning goals, and names which students the plan needs to reach.",
    examples: [
      "The team looks at student work or formative data together.",
      "The conversation names what students understand and where they are getting stuck.",
      "Next steps are connected to specific students or groups who need more access.",
    ],
    prompts: ["What student evidence is the team using, and whose learning is it centering?"],
  },
  {
    key: "collective_responsibility",
    label: "Shared Responsibility for Every Student",
    description: "Team members talk about all students as their shared responsibility and look at adult practice and school systems before explaining results by pointing to students or families.",
    examples: [
      "Educators talk about 'our students' rather than sorting them by section or label.",
      "The team asks how schedules, grouping, or instruction might be shaping results.",
      "Someone pauses the conversation when an explanation blames students or families.",
    ],
    prompts: ["Where do you hear the team taking ownership of outcomes for every student?"],
  },
  {
    key: "actionable_next_steps",
    label: "Clear Next Steps",
    description: "The team leaves with a concrete move, who owns it, and how they'll know if it opened up access for students.",
    examples: [
      "A specific instructional move is agreed on.",
      "Owners and timelines are named before the meeting ends.",
      "The team decides what evidence they'll bring back next time.",
    ],
    prompts: ["What will students experience differently because of this meeting?"],
  },
];

// MTSS / problem-solving lens
export const MTSS_LENS: WalkthroughLensItem[] = [
  {
    key: "strong_tier1_access",
    label: "Strong Core Instruction for All",
    description: "Core instruction is designed so students can reach grade-level learning before anyone is referred for added support.",
    examples: [
      "Students understand the learning goal.",
      "Supports are built into the lesson for everyone.",
      "Students can take part in more than one way.",
    ],
    prompts: [
      "What evidence shows every student had access to grade-level learning?",
      "Which students were outside the core learning, and why?",
    ],
  },
  {
    key: "responsive_support",
    label: "Responsive Support During Learning",
    description: "Adults notice what students need in the moment and respond in ways that reach students with less access.",
    examples: [
      "Adults check for understanding during the lesson.",
      "Support reaches students across the room, not the same few.",
      "Students know how to ask for help.",
    ],
    prompts: ["Who received support during the lesson, and who didn't?"],
  },
  {
    key: "data_informed",
    label: "Looking at Patterns Before Labels",
    description: "Decisions about students come from patterns in instruction and access, checked before any conclusion about an individual student.",
    examples: [
      "The team looks at who is being referred or pulled out, by group.",
      "Instructional changes are tried and checked before referrals.",
      "Student strengths are part of the conversation.",
    ],
    prompts: ["What patterns in access or referrals should the team look at before deciding about individual students?"],
  },
];

export type PriorityLens = {
  key: string;
  label: string;
  description: string;
  items: WalkthroughLensItem[];
  /** Guidance given to the AI when this lens is selected. */
  aiGuidance: string;
};

// District priority lenses. A district deployment lists its own initiatives
// here; the demo ships with two common ones.
export const PRIORITY_LENSES: PriorityLens[] = [
  {
    key: "plc",
    label: "PLC",
    description: "Professional learning communities and team meetings",
    items: PLC_LENS,
    aiGuidance: "Connect PLC evidence to how the team used student evidence, shared responsibility for every student, whose voices shaped the conversation, and whether next steps will change what students experience. Do not treat the presence of PLC structures as proof of access; look at how the team used them and whose learning they centered.",
  },
  {
    key: "mtss",
    label: "MTSS",
    description: "Multi-tiered system of supports",
    items: MTSS_LENS,
    aiGuidance: "Connect MTSS evidence to who was and was not inside strong core instruction, whether in-the-moment support reached the students with the least access, and whether patterns in instruction were examined before drawing conclusions about individual students. Do not frame students as the problem to be fixed.",
  },
];

export function getPriorityLens(key: string | null | undefined): PriorityLens | undefined {
  return PRIORITY_LENSES.find((lens) => lens.key === key);
}

export type FrameworkDomain = {
  key: string;
  label: string;
  description: string;
  lookFors: { code: string; label: string }[];
};

const toLookFors = (items: { code: string; label: string }[]) =>
  items.map(({ code, label }) => ({ code, label }));

// Traditional categories. Each one is a view of the six areas: the look-fors
// tagged to that category, so leaders can see the evidence in familiar terms.
export const FRAMEWORK_AREAS: FrameworkDomain[] = [
  {
    key: "environment",
    label: "Environment",
    description: "How the room, routines, and relationships keep every student inside the learning.",
    lookFors: toLookFors(ENVIRONMENT_INDICATORS),
  },
  {
    key: "planning",
    label: "Planning",
    description: "How the lesson design gives every student the grade-level task, real choices, and work that connects to their lives.",
    lookFors: toLookFors(PLANNING_INDICATORS),
  },
  {
    key: "instruction",
    label: "Instruction",
    description: "What students and adults are doing and saying during learning, and who is doing the thinking.",
    lookFors: toLookFors(INSTRUCTION_INDICATORS),
  },
  {
    key: "assessment",
    label: "Assessment",
    description: "How the teacher and students find out what students understand, and use it during the lesson.",
    lookFors: toLookFors(ASSESSMENT_INDICATORS),
  },
];

export type AnalyticFramework = {
  key: string;
  label: string;
  description: string;
};

export const ANALYTIC_FRAMEWORKS: AnalyticFramework[] = [
  {
    key: "muhammad",
    label: "Muhammad",
    description:
      "Looks at identity, skills, intellect, criticality, and joy (Muhammad's five pursuits), and which students were invited into each",
  },
  {
    key: "hammond",
    label: "Hammond",
    description:
      "Looks at whether students did the thinking, met productive struggle with support, and were building independence",
  },
  {
    key: "ladson-billings",
    label: "Ladson-Billings",
    description: "Looks at academic success, cultural competence, and students' chances to examine real questions with evidence",
  },
  {
    key: "love",
    label: "Love",
    description: "Looks at joy, student agency, and high expectations in the learning",
  },
  {
    key: "gregory",
    label: "Gregory",
    description: "Looks at how adults respond when something goes wrong, and whether repair keeps students in the learning and protects their dignity",
  },
  {
    key: "mll",
    label: "Multilingual learners",
    description:
      "Looks at whether students could use their full language resources and whether language supports kept the thinking challenging",
  },
  {
    key: "ec",
    label: "Students with disabilities",
    description:
      "Looks at whether students with IEPs or 504 plans were inside the main learning, with supports that kept the same goal",
  },
];
export * from "./teacher-rubric";
