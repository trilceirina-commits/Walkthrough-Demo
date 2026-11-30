// ─────────────────────────────────────────────────────────────────────────────
// Walkthrough Demo: shared constants and focus-domain content
//
// PLACEHOLDER CONTENT. The domains, indicators, watch-fors, prompts, and
// examples below are a short starter set written for the demo so the app runs
// end to end. They will be replaced with the full demo content, and a district
// deployment replaces them with the district's own framework. Keep keys and
// list positions stable once real content is written, since saved
// walkthroughs and examples refer to them.
// ─────────────────────────────────────────────────────────────────────────────

import { type FrameworkDomain, FRAMEWORK_AREAS, PRIORITY_LENSES } from "@workspace/walkthrough-lenses";
import { INSTRUCTION_INDICATORS, INSTRUCTION_INDICATOR_SET_KEY } from "./instruction-indicators";
import { ENVIRONMENT_INDICATORS, ENVIRONMENT_INDICATOR_SET_KEY } from "./environment-indicators";
import { ASSESSMENT_INDICATORS, ASSESSMENT_INDICATOR_SET_KEY } from "./assessment-indicators";
import { PLANNING_INDICATORS, PLANNING_INDICATOR_SET_KEY } from "./planning-indicators";
export type { FrameworkDomain };
export { FRAMEWORK_AREAS };

// ─── Shared option arrays (used in select menus) ─────────────────────────────

export type OptionItem = { value: string; label: string };

export const MODE_OPTIONS: OptionItem[] = [
  { value: "coaching",          label: "Coaching Mode" },
  { value: "learning_walk",     label: "Learning Walk Mode" },
  { value: "admin_walkthrough", label: "Admin Walkthrough Mode" },
];

export const LENGTH_OPTIONS: OptionItem[] = [
  { value: "quick_walk",       label: "Quick Walk (10–15 min)" },
  { value: "full_observation", label: "Full Observation (20–30 min)" },
];

// ─── Label lookup helpers ─────────────────────────────────────────────────────

function makeMap(opts: OptionItem[]): Record<string, string> {
  return Object.fromEntries(opts.map((o) => [o.value, o.label]));
}

// ─── Domain content types ─────────────────────────────────────────────────────

// Domain 5 is organized around named dimensions instead of a quick-walk /
// full-observation split.
export type EquityDimension = {
  name: string;
  indicators: string[];
};

export type DomainContent = {
  key: string;
  number: number;
  title: string;
  description: string;
  // Domains 1–4: quick-walk and full-observation indicator sets.
  // Domain 5: quickWalkIndicators holds the full flattened indicator list;
  //   fullObservationAdds is []. Use equityDimensions for the structured view.
  quickWalkIndicators: string[];
  fullObservationAdds: string[];
  equityDimensions?: EquityDimension[]; // Domain 5 only
  watchFors: string[];
  embeddedEquityQuestions: string[];
  debriefPrompts: {
    coaching: string[];
    learning_walk: string[];
    admin_walkthrough: string[];
  };
  stemLanguage: {
    strengths: string[];
    growth: string[];
  };
};

export type IndicatorExamples = {
  examples: string[];
  equityQuestion: string;
};

// ─── Placeholder domain content ───────────────────────────────────────────────

const DOMAINS_1_TO_4: DomainContent[] = [{"key": "domain_1_culture_belonging", "number": 1, "title": "Belonging and Relationships", "description": "The relationships, routines, and conditions that make it possible for every student to take part in challenging learning.", "quickWalkIndicators": ["Students are greeted and known by name, with names said correctly and with care.", "Students' home languages and ways of speaking are welcome in the room.", "Praise, redirection, and calling on students are spread fairly across the room."], "fullObservationAdds": ["Conflict or off-task moments are handled in ways that repair relationships and keep students in the learning.", "The teacher shows knowledge of students' lives, interests, and communities in ways that connect to the learning."], "watchFors": ["A few students are redirected repeatedly while similar behavior from others goes unaddressed.", "Some students are physically or socially outside the learning (seated apart, out of the room, or not part of any group)."], "embeddedEquityQuestions": ["Who gets a personal welcome, and who slips in unnoticed?", "What might be shaping who gets redirected, and what would we want to look at together?"], "debriefPrompts": {"coaching": ["What did you notice about which students were inside this part of the learning?", "What's one move you'd like to try next, and how will we know it helped?"], "learning_walk": ["What patterns did we see across classrooms?", "What would we want to learn more about before drawing conclusions?"], "admin_walkthrough": ["What support would help the team grow in this area?", "What evidence would we want to collect next time?"]}, "stemLanguage": {"strengths": ["I noticed students were able to...", "One strength I saw was..."], "growth": ["I'm curious what it would look like if...", "One question I'm sitting with is..."]}}, {"key": "domain_2_rigorous_instruction", "number": 2, "title": "Grade-Level Learning for Every Student", "description": "Whether every student is working on challenging, grade-level learning, with the support to get there.", "quickWalkIndicators": ["The learning goal is clear, and students can say what they are learning and why.", "The task asks students to analyze, explain, or create, not only recall.", "Scaffolds help students reach the same goal rather than a reduced one."], "fullObservationAdds": ["Students are given time to struggle productively before an adult steps in.", "Content connects to students' lives and the wider world in ways that deepen the academic work."], "watchFors": ["Some students are working on a simpler task or worksheet while others do the main learning.", "The teacher does most of the thinking and talking."], "embeddedEquityQuestions": ["Can every student, including multilingual learners and students with IEPs, say what they're learning?", "How were students sorted into these tasks, and what would it take to bring everyone into the main learning?"], "debriefPrompts": {"coaching": ["What did you notice about which students were inside this part of the learning?", "What's one move you'd like to try next, and how will we know it helped?"], "learning_walk": ["What patterns did we see across classrooms?", "What would we want to learn more about before drawing conclusions?"], "admin_walkthrough": ["What support would help the team grow in this area?", "What evidence would we want to collect next time?"]}, "stemLanguage": {"strengths": ["I noticed students were able to...", "One strength I saw was..."], "growth": ["I'm curious what it would look like if...", "One question I'm sitting with is..."]}}, {"key": "domain_3_cognitive_ownership", "number": 3, "title": "Student Thinking and Voice", "description": "Whether students own the thinking, talk with each other about ideas, and help shape the learning.", "quickWalkIndicators": ["Students talk with each other about the content in structured, purposeful ways.", "Students ask real questions and pursue their own lines of thinking.", "Students have choices in how they approach the work or show what they know."], "fullObservationAdds": ["Students use success criteria to check and improve their own work.", "Disagreement is treated as part of learning, and students respond to each other respectfully."], "watchFors": ["A small group of students carries the discussion while others stay silent.", "Student talk is routed through the teacher rather than to each other."], "embeddedEquityQuestions": ["Whose ideas shape the conversation, and whose aren't heard?", "What structures could bring more voices in?"], "debriefPrompts": {"coaching": ["What did you notice about which students were inside this part of the learning?", "What's one move you'd like to try next, and how will we know it helped?"], "learning_walk": ["What patterns did we see across classrooms?", "What would we want to learn more about before drawing conclusions?"], "admin_walkthrough": ["What support would help the team grow in this area?", "What evidence would we want to collect next time?"]}, "stemLanguage": {"strengths": ["I noticed students were able to...", "One strength I saw was..."], "growth": ["I'm curious what it would look like if...", "One question I'm sitting with is..."]}}, {"key": "domain_4_differentiation_access", "number": 4, "title": "Access and Support", "description": "Whether supports for multilingual learners, students with disabilities, and students who need more time are built in and keep the learning challenging.", "quickWalkIndicators": ["Supports for multilingual learners are part of the lesson and keep the thinking challenging.", "Accommodations for students with IEPs or 504 plans are in place and part of how the lesson runs.", "Grouping is flexible and changes with the task rather than staying fixed by label."], "fullObservationAdds": ["Students can take in information and show learning in more than one way.", "Adults check in with students across the room, not only the same few."], "watchFors": ["Students with IEPs or multilingual learners are grouped together for most of the lesson.", "Supports are handed only to students who are labeled, rather than offered to everyone."], "embeddedEquityQuestions": ["Is language support opening access, or lowering the bar?", "What would it take for support to come to students inside mixed groups?"], "debriefPrompts": {"coaching": ["What did you notice about which students were inside this part of the learning?", "What's one move you'd like to try next, and how will we know it helped?"], "learning_walk": ["What patterns did we see across classrooms?", "What would we want to learn more about before drawing conclusions?"], "admin_walkthrough": ["What support would help the team grow in this area?", "What evidence would we want to collect next time?"]}, "stemLanguage": {"strengths": ["I noticed students were able to...", "One strength I saw was..."], "growth": ["I'm curious what it would look like if...", "One question I'm sitting with is..."]}}];
const DOMAIN_5: DomainContent = {"key": "domain_5_equity_explicit", "number": 5, "title": "Patterns of Opportunity", "description": "Who has access, who is heard, and who is noticed. These are the patterns across students that show whether opportunity is shared.", "quickWalkIndicators": ["Every student can get into the main learning, with the supports they need.", "Challenging work and enrichment are open to every student, not only some.", "Students' languages, cultures, and experiences are treated as assets for learning.", "Every student has a real way to contribute ideas.", "Praise, correction, and support follow patterns that are fair across students.", "Adults check their own assumptions about who is ready for what."], "fullObservationAdds": [], "equityDimensions": [{"name": "Who Has Access", "indicators": ["Every student can get into the main learning, with the supports they need.", "Challenging work and enrichment are open to every student, not only some."]}, {"name": "Who Is Heard", "indicators": ["Students' languages, cultures, and experiences are treated as assets for learning.", "Every student has a real way to contribute ideas."]}, {"name": "Who Is Noticed", "indicators": ["Praise, correction, and support follow patterns that are fair across students.", "Adults check their own assumptions about who is ready for what."]}], "watchFors": ["Students of one group are redirected, removed, or overlooked more than others.", "The hardest thinking is reserved for students already seen as high achieving."], "embeddedEquityQuestions": ["Who had access to the most challenging thinking in this visit?", "Whose ideas and languages shaped the learning?"], "debriefPrompts": {"coaching": ["What patterns did you notice across students, and what might be shaping them?"], "learning_walk": ["What patterns of access and participation did we see across rooms?"], "admin_walkthrough": ["What school systems might be shaping the patterns we saw?"]}, "stemLanguage": {"strengths": ["I saw opportunity shared when..."], "growth": ["I wonder what would change if..."]}};

export const INDICATOR_EXAMPLES: Record<string, IndicatorExamples[]> = {"domain_1_culture_belonging": [{"examples": ["The teacher greets students by name as they enter.", "Students' names are pronounced the way they say them.", "Adults check in briefly with students who seem off."], "equityQuestion": "Who gets a personal welcome, and who slips in unnoticed?"}, {"examples": ["Students use home languages with peers to make sense of the work.", "The teacher responds to the idea a student shares before the grammar.", "Materials or displays include more than one language."], "equityQuestion": "Which ways of speaking are treated as smart here, and which get corrected?"}, {"examples": ["The teacher calls on a wide range of students.", "Redirection is calm and private.", "Students who are quiet are invited in without being put on the spot."], "equityQuestion": "Whose behavior gets noticed and corrected, and whose gets the benefit of the doubt?"}], "domain_2_rigorous_instruction": [{"examples": ["The goal is posted in student-friendly language.", "Students can explain the goal in their own words."], "equityQuestion": "Can every student, including multilingual learners and students with IEPs, say what they're learning?"}, {"examples": ["Students compare, justify, or build an argument.", "The teacher waits for students to reason before giving answers."], "equityQuestion": "Who is getting the challenging version of the work, and who is getting something easier?"}, {"examples": ["Sentence frames, visuals, or models support the grade-level task.", "Students who need support are still doing the main task."], "equityQuestion": "Is support opening up the challenge or replacing it?"}], "domain_3_cognitive_ownership": [{"examples": ["Partners or groups have a clear discussion task.", "Students build on or question each other's ideas."], "equityQuestion": "Whose ideas shape the conversation, and whose aren't heard?"}, {"examples": ["Students ask questions that move the learning forward.", "The teacher follows up on a student's question."], "equityQuestion": "Whose questions are treated as worth pursuing?"}, {"examples": ["Students choose a strategy, text, or way to show learning.", "Students explain why they made a choice."], "equityQuestion": "Who gets to make meaningful choices in this room?"}], "domain_4_differentiation_access": [{"examples": ["Visuals, sentence frames, or partner talk support language.", "Multilingual learners do the same grade-level task with support."], "equityQuestion": "Is language support opening access, or lowering the bar?"}, {"examples": ["A student uses an accommodation without it being called out.", "Co-teachers or support staff work with mixed groups."], "equityQuestion": "Are students with disabilities inside the main learning or alongside it?"}, {"examples": ["Groups are formed for this task.", "Students work with different peers across the lesson."], "equityQuestion": "How were these groups formed, and who ends up together every time?"}], "domain_5_equity_explicit": [{"examples": ["Look for who is inside the main learning and who is outside it."], "equityQuestion": "Who is inside the learning, and who isn't?"}, {"examples": ["Look for who is inside the main learning and who is outside it."], "equityQuestion": "Who is inside the learning, and who isn't?"}, {"examples": ["Look for who is inside the main learning and who is outside it."], "equityQuestion": "Who is inside the learning, and who isn't?"}, {"examples": ["Look for who is inside the main learning and who is outside it."], "equityQuestion": "Who is inside the learning, and who isn't?"}, {"examples": ["Look for who is inside the main learning and who is outside it."], "equityQuestion": "Who is inside the learning, and who isn't?"}, {"examples": ["Look for who is inside the main learning and who is outside it."], "equityQuestion": "Who is inside the learning, and who isn't?"}]};

export const FULL_OBS_EXAMPLES: Record<string, IndicatorExamples[]> = {"domain_1_culture_belonging": [{"examples": ["The teacher talks with a student privately and they rejoin the work.", "Students know how to make things right with each other."], "equityQuestion": "Who gets removed or excluded when things go wrong, and who gets a second chance?"}, {"examples": ["Examples draw on students' neighborhoods or interests.", "A student's expertise is invited into the lesson."], "equityQuestion": "Whose lives does the teacher seem to know well, and whose less so?"}], "domain_2_rigorous_instruction": [{"examples": ["Wait time is long enough for many students to think.", "The teacher asks a question back instead of giving the answer."], "equityQuestion": "Who is given time to work through challenge, and who is rescued early?"}, {"examples": ["A real-world problem or community issue anchors the task.", "Students bring their own knowledge into the analysis."], "equityQuestion": "Whose world does this content connect to?"}], "domain_3_cognitive_ownership": [{"examples": ["Students look at a checklist or exemplar and revise.", "Students give each other specific feedback."], "equityQuestion": "Who is trusted to judge their own progress?"}, {"examples": ["Students disagree with reasons.", "The teacher treats disagreement as useful."], "equityQuestion": "How is disagreement received, and does that differ by student?"}], "domain_4_differentiation_access": [{"examples": ["Content is presented through text, visuals, and talk.", "Students can show learning by speaking, drawing, or writing."], "equityQuestion": "Who is the lesson designed for, and who has to adapt to it?"}, {"examples": ["The teacher circulates to every group.", "Support reaches students who don't ask for it."], "equityQuestion": "Who gets adult attention, and who doesn't?"}]};

export const WATCH_FOR_EXAMPLES: Record<string, IndicatorExamples[]> = {"domain_1_culture_belonging": [{"examples": ["The same students are named for behavior several times.", "Similar behavior from different students gets different responses."], "equityQuestion": "What might be shaping who gets redirected, and what would we want to look at together?"}, {"examples": ["A student works alone at the edge of the room while others collaborate.", "A student is out of the room for most of the visit."], "equityQuestion": "Who is outside the learning, and how did that come to be?"}], "domain_2_rigorous_instruction": [{"examples": ["A group works on a separate packet during the main lesson.", "The 'support' version asks for less thinking."], "equityQuestion": "How were students sorted into these tasks, and what would it take to bring everyone into the main learning?"}, {"examples": ["Students mostly copy or fill in blanks.", "Questions have one-word answers."], "equityQuestion": "Where could more of the thinking shift to students?"}], "domain_3_cognitive_ownership": [{"examples": ["The same few hands go up.", "Some students never speak during the visit."], "equityQuestion": "What structures could bring more voices in?"}, {"examples": ["Every student comment goes back to the teacher.", "Students rarely respond to a peer directly."], "equityQuestion": "What would it look like for students to talk to each other?"}], "domain_4_differentiation_access": [{"examples": ["One table holds most students with support plans.", "The same students always work with the support adult."], "equityQuestion": "What would it take for support to come to students inside mixed groups?"}, {"examples": ["Only some students get the graphic organizer.", "Supports are announced as being 'for' certain students."], "equityQuestion": "How might offering supports to everyone change who uses them?"}], "domain_5_equity_explicit": [{"examples": ["Redirection falls mostly on a few students who share an identity.", "Some students are not called on during the visit."], "equityQuestion": "What patterns are we seeing, and what would we want to look at together?"}, {"examples": ["Extension questions go to the same few students.", "Some groups only get practice tasks."], "equityQuestion": "How is challenge distributed, and how could it be shared?"}]};

export const DOMAIN_OPTIONS: OptionItem[] = [...DOMAINS_1_TO_4, DOMAIN_5].map((d) => ({
  value: d.key,
  label: `Domain ${d.number}: ${d.title}`,
}));

export const MODE_LABEL: Record<string, string> = makeMap(MODE_OPTIONS);
export const LENGTH_LABEL: Record<string, string> = makeMap(LENGTH_OPTIONS);
export const DOMAIN_LABEL: Record<string, string> = makeMap(DOMAIN_OPTIONS);

// ─── Registry ─────────────────────────────────────────────────────────────────

export const WALKTHROUGH_DOMAINS: Record<string, DomainContent> = Object.fromEntries(
  [...DOMAINS_1_TO_4, DOMAIN_5].map((d) => [d.key, d]),
);

export function getDomainContent(key: string): DomainContent | undefined {
  return WALKTHROUGH_DOMAINS[key];
}

// ─── Indicator / watch-for item types ────────────────────────────────────────

export type IndicatorItem = {
  id: string;
  label: string;
  indicatorType: "quick_walk" | "full_observation_add";
};

export type WatchForItem = {
  id: string;
  label: string;
};

// ─── Length-aware indicator list ─────────────────────────────────────────────
// quick_walk → quick walk indicators only
// full_observation → quick walk indicators + full observation adds
// Domain 5: all equity dimension indicators are in quickWalkIndicators;
//   fullObservationAdds is []. Depth of read scales with time available.

export function getIndicatorsForLength(
  domain: DomainContent,
  length: string
): IndicatorItem[] {
  const items: IndicatorItem[] = domain.quickWalkIndicators.map((label, i) => ({
    id: `${domain.key}_qw_${i}`,
    label,
    indicatorType: "quick_walk",
  }));

  if (length === "full_observation") {
    domain.fullObservationAdds.forEach((label, i) => {
      items.push({
        id: `${domain.key}_fo_${i}`,
        label,
        indicatorType: "full_observation_add",
      });
    });
  }

  return items;
}

export function getSelectableIndicatorSetKey(domain: DomainContent, frameworkArea: string): string {
  if (frameworkArea === "environment" && domain.key === "domain_1_culture_belonging") {
    return ENVIRONMENT_INDICATOR_SET_KEY;
  }
  if (frameworkArea === "assessment" && domain.key === "domain_3_cognitive_ownership") {
    return ASSESSMENT_INDICATOR_SET_KEY;
  }
  if (frameworkArea === "planning" && domain.key === "domain_2_rigorous_instruction") {
    return PLANNING_INDICATOR_SET_KEY;
  }
  return frameworkArea === "instruction" && domain.key === "domain_2_rigorous_instruction"
    ? INSTRUCTION_INDICATOR_SET_KEY
    : domain.key;
}

export function getSelectableIndicators(
  domain: DomainContent,
  length: string,
  frameworkArea: string
): IndicatorItem[] {
  const setKey = getSelectableIndicatorSetKey(domain, frameworkArea);
  if (setKey === ENVIRONMENT_INDICATOR_SET_KEY) return ENVIRONMENT_INDICATORS;
  if (setKey === ASSESSMENT_INDICATOR_SET_KEY) return ASSESSMENT_INDICATORS;
  if (setKey === PLANNING_INDICATOR_SET_KEY) return PLANNING_INDICATORS;
  return setKey === INSTRUCTION_INDICATOR_SET_KEY
    ? INSTRUCTION_INDICATORS
    : getIndicatorsForLength(domain, length);
}

export function getWatchFors(domain: DomainContent): WatchForItem[] {
  return domain.watchFors.map((label, i) => ({
    id: `${domain.key}_wf_${i}`,
    label,
  }));
}

// ─── Observation types ────────────────────────────────────────────────────────

export const OBSERVATION_TYPE_OPTIONS: OptionItem[] = [
  { value: "classroom_instruction",  label: "Classroom Instruction" },
  { value: "plc_team_meeting",       label: "PLC / Team Meeting" },
  { value: "mtss_problem_solving",   label: "MTSS / Problem-Solving Meeting" },
  { value: "schoolwide_environment", label: "Schoolwide Environment Walkthrough" },
  { value: "artifact_review",        label: "Artifact Review" },
];

// Merge observation types into MODE_LABEL so display helpers work everywhere.
Object.assign(MODE_LABEL, makeMap(OBSERVATION_TYPE_OPTIONS));

// ─── Instructional framework areas ────────────────────────────────────────────

export const FRAMEWORK_DOMAIN_LABEL: Record<string, string> = Object.fromEntries(
  FRAMEWORK_AREAS.map((d) => [d.key, d.label])
);

// ─── District priority lens ───────────────────────────────────────────────────
// Options come from the district's priority lenses in @workspace/walkthrough-lenses.

export type BigRockLensOption = OptionItem & { disabled?: boolean; comingSoon?: boolean };

export const BIG_ROCK_LENS_OPTIONS: BigRockLensOption[] = [
  { value: "none", label: "None" },
  ...PRIORITY_LENSES.map((lens) => ({ value: lens.key, label: lens.label })),
];

export type { WalkthroughLensItem as MtssPromptGroup } from "@workspace/walkthrough-lenses";
export { MTSS_LENS } from "@workspace/walkthrough-lenses";

// ─── Framework alignment helper ───────────────────────────────────────────────
// Display-only: shows which framework look-for codes an indicator connects to.
// Framework indicator sets map to their own codes. Domain indicators map to
// nothing until curated alignment is written with the real content.

type FrameworkAlignmentMap = Record<string, Record<string, Record<string, string[]>>>;

export const CURATED_FRAMEWORK_ALIGNMENT: FrameworkAlignmentMap = {
  environment: { [ENVIRONMENT_INDICATOR_SET_KEY]: Object.fromEntries(ENVIRONMENT_INDICATORS.map(({ label, code }) => [label, [code]])) },
  planning: { [PLANNING_INDICATOR_SET_KEY]: Object.fromEntries(PLANNING_INDICATORS.map(({ label, code }) => [label, [code]])) },
  instruction: { [INSTRUCTION_INDICATOR_SET_KEY]: Object.fromEntries(INSTRUCTION_INDICATORS.map(({ label, code }) => [label, [code]])) },
  assessment: { [ASSESSMENT_INDICATOR_SET_KEY]: Object.fromEntries(ASSESSMENT_INDICATORS.map(({ label, code }) => [label, [code]])) },
};

export function getAlignedFrameworkCodes(
  indicatorLabel: string,
  frameworkDomain: string,
  domainKey?: string
): string[] {
  return (domainKey && CURATED_FRAMEWORK_ALIGNMENT[frameworkDomain]?.[domainKey]?.[indicatorLabel]) || [];
}

// ─── Student voice questions by framework area (placeholder) ──────────────────

export const STUDENT_VOICE_QUESTIONS: Record<string, string[]> = {
  environment: [
    "What makes you feel like you belong in this class?",
    "When you make a mistake here, what usually happens?",
  ],
  planning: [
    "What are you learning today, and why does it matter?",
    "Do you get to make choices about how you do your work?",
  ],
  instruction: [
    "When you get stuck, what do you do?",
    "Whose ideas do you hear most in this class?",
  ],
  assessment: [
    "How do you know if you're understanding the work?",
    "Do you get more than one way to show what you know?",
  ],
};

// ─── Contextual examples by observation type ──────────────────────────────────
// Keys match OBSERVATION_TYPE_OPTIONS values. Empty in the placeholder content,
// so every indicator falls back to the default examples above.

export type ObservationTypeKey =
  | "default"
  | "classroom_instruction"
  | "plc_team_meeting"
  | "mtss_problem_solving"
  | "schoolwide_environment"
  | "artifact_review";

export type ContextualExamplesByObservationType = Partial<Record<ObservationTypeKey, IndicatorExamples>>;

export const CONTEXTUAL_INDICATOR_EXAMPLES: Record<string, ContextualExamplesByObservationType[]> = {};
export const CONTEXTUAL_FULL_OBS_EXAMPLES: Record<string, ContextualExamplesByObservationType[]> = {};
export const CONTEXTUAL_WATCH_FOR_EXAMPLES: Record<string, ContextualExamplesByObservationType[]> = {};

// ─── Developmental reflection options ─────────────────────────────────────────

export type DevelopmentalReflectionOption = {
  value: string;
  label: string;
  description: string;
};

export const DEVELOPMENTAL_REFLECTION_OPTIONS: DevelopmentalReflectionOption[] = [
  {
    value: "launching",
    label: "Launching",
    description: "The practice is beginning to appear, but inconsistently or with significant gaps in implementation.",
  },
  {
    value: "developing",
    label: "Developing",
    description: "The practice is visible and intentional, but not yet consistent across the full learning community.",
  },
  {
    value: "integrating",
    label: "Integrating",
    description: "The practice appears consistently integrated into instruction, routines, and student experience.",
  },
  {
    value: "sustaining_transforming",
    label: "Sustaining / Transforming",
    description: "The practice is deeply embedded and generating new learning or change beyond this classroom.",
  },
  {
    value: "not_enough_evidence",
    label: "Not enough evidence",
    description: "This visit did not produce sufficient evidence to characterize the developmental stage of this practice.",
  },
];
