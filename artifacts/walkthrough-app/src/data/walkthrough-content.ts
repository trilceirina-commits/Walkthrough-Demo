// ─────────────────────────────────────────────────────────────────────────────
// Walkthrough Demo: shared constants and focus-domain content
//
// The six focus areas come from the six-area framework in
// @workspace/walkthrough-lenses (six-area-framework.ts). Edit content there.
// Keep keys and list positions stable once districts save walkthroughs, since
// saved walkthroughs and examples refer to them.
// ─────────────────────────────────────────────────────────────────────────────

import { type FrameworkDomain, FRAMEWORK_AREAS, PRIORITY_LENSES, SIX_AREAS, ALL_SIX_AREA_LOOK_FORS, FRAMEWORK_LANGUAGE_MODE, EXPLICIT_OBSERVER_REFLECTION, lookForsForCategory, type FrameworkCategory } from "@workspace/walkthrough-lenses";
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

// Optional: an area can be organized around named dimensions instead of a quick-walk /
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
  // Areas with dimensions: quickWalkIndicators holds the full flattened list;
  //   fullObservationAdds is []. None of the six areas use dimensions today.
  quickWalkIndicators: string[];
  fullObservationAdds: string[];
  equityDimensions?: EquityDimension[]; // optional, unused by the six areas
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

const debriefFor = (reflection: string): DomainContent["debriefPrompts"] => ({
  coaching: [reflection, "What's one move you'd like to try next, and how will we know it helped?"],
  learning_walk: ["What patterns did we see across rooms in this area?", "What would we want to learn more about before drawing conclusions?"],
  admin_walkthrough: ["What support would help teachers grow in this area?", "What evidence would we want to collect next time?"],
});

const SIX_AREA_DOMAINS: DomainContent[] = SIX_AREAS.map((area) => ({
  key: area.key,
  number: area.number,
  title: area.title,
  description: area.description,
  quickWalkIndicators: area.quickWalk.map((lf) => lf.text),
  fullObservationAdds: area.fullObservation.map((lf) => lf.text),
  watchFors: area.watchFors.map((wf) => wf.text),
  embeddedEquityQuestions: FRAMEWORK_LANGUAGE_MODE === "explicit" ? [area.reflection, EXPLICIT_OBSERVER_REFLECTION] : [area.reflection],
  debriefPrompts: debriefFor(area.reflection),
  stemLanguage: {
    strengths: ["I noticed students were able to...", "One strength I saw was..."],
    growth: ["I'm curious what it would look like if...", "One question I'm sitting with is..."],
  },
}));

export const INDICATOR_EXAMPLES: Record<string, IndicatorExamples[]> = Object.fromEntries(
  SIX_AREAS.map((area) => [area.key, area.quickWalk.map((lf) => ({ examples: lf.examples, equityQuestion: lf.question }))]),
);

export const FULL_OBS_EXAMPLES: Record<string, IndicatorExamples[]> = Object.fromEntries(
  SIX_AREAS.map((area) => [area.key, area.fullObservation.map((lf) => ({ examples: lf.examples, equityQuestion: lf.question }))]),
);

export const WATCH_FOR_EXAMPLES: Record<string, IndicatorExamples[]> = Object.fromEntries(
  SIX_AREAS.map((area) => [area.key, area.watchFors.map((wf) => ({ examples: [wf.example], equityQuestion: area.reflection }))]),
);

export const DOMAIN_OPTIONS: OptionItem[] = SIX_AREA_DOMAINS.map((d) => ({
  value: d.key,
  label: `Focus Area ${d.number}: ${d.title}`,
}));

export const MODE_LABEL: Record<string, string> = makeMap(MODE_OPTIONS);
export const LENGTH_LABEL: Record<string, string> = makeMap(LENGTH_OPTIONS);


// ─── Registry ─────────────────────────────────────────────────────────────────

export const WALKTHROUGH_DOMAINS: Record<string, DomainContent> = Object.fromEntries(
  SIX_AREA_DOMAINS.map((d) => [d.key, d]),
);

// Walkthroughs saved before the six focus areas used these keys. They map to
// the closest area so older drafts still open.
const LEGACY_FOCUS_KEYS: Record<string, string> = {
  domain_1_culture_belonging: "area_5_joy_relationships",
  domain_2_rigorous_instruction: "area_2_rigor_struggle",
  domain_3_cognitive_ownership: "area_3_voice_coconstruction",
  domain_4_differentiation_access: "area_2_rigor_struggle",
  domain_5_equity_explicit: "area_6_rightful_presence",
};

export function resolveFocusAreaKey(key: string): string | undefined {
  if (WALKTHROUGH_DOMAINS[key]) return key;
  return LEGACY_FOCUS_KEYS[key];
}

export const DOMAIN_LABEL: Record<string, string> = {
  ...makeMap(DOMAIN_OPTIONS),
  ...Object.fromEntries(
    Object.entries(LEGACY_FOCUS_KEYS).map(([oldKey, newKey]) => [oldKey, makeMap(DOMAIN_OPTIONS)[newKey]]),
  ),
};

export function getDomainContent(key: string): DomainContent | undefined {
  const resolved = resolveFocusAreaKey(key);
  return resolved ? WALKTHROUGH_DOMAINS[resolved] : undefined;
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
// Depth of read scales with time available.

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

export function getSelectableIndicatorSetKey(domain: DomainContent, _frameworkArea: string): string {
  return domain.key;
}

export function getSelectableIndicators(
  domain: DomainContent,
  length: string,
  _frameworkArea: string
): IndicatorItem[] {
  return getIndicatorsForLength(domain, length);
}

export function getWatchFors(domain: DomainContent): WatchForItem[] {
  return domain.watchFors.map((label, i) => ({
    id: `${domain.key}_wf_${i}`,
    label,
  }));
}

// ─── Multiple focus areas ───────────────────────────────────────────────────
// A walkthrough can look at up to MAX_FOCUS_AREAS areas. They are stored
// comma-separated in the same focus field, so single-area records still work.

export const MAX_FOCUS_AREAS = 3;

export function parseFocusAreas(value: string | null | undefined): string[] {
  const keys = (value ?? "")
    .split(",")
    .map((k) => resolveFocusAreaKey(k.trim()))
    .filter((k): k is string => !!k);
  return [...new Set(keys)];
}

export function getFocusDomains(value: string | null | undefined): DomainContent[] {
  return parseFocusAreas(value).map((k) => WALKTHROUGH_DOMAINS[k]).filter(Boolean);
}

export function focusAreasLabel(value: string | null | undefined): string {
  const domains = getFocusDomains(value);
  if (!domains.length) return value || "—";
  return domains.map((d) => `${d.number}. ${d.title}`).join("; ");
}

/**
 * A short, readable title for a walkthrough's focus: "Instruction Walkthrough"
 * for category walks, "Instruction: Focus Areas 2, 3" when both were picked,
 * "Focus Areas 1, 3" for several areas, or the area's full name for one.
 */
export function walkthroughFocusTitle(focusDomain: string | null | undefined, payload: unknown): string {
  const p = (payload && typeof payload === "object" ? payload : {}) as Record<string, unknown>;
  const category = FRAMEWORK_AREAS.find((fa) => fa.key === p.frameworkDomain)?.label;
  const organizeBy = getOrganizeBy(p);
  const domains = getFocusDomains(focusDomain);
  const numbers = domains.map((d) => d.number).join(", ");
  if (organizeBy === "framework" && category) return `${category} Walkthrough`;
  if (organizeBy === "category_and_areas" && category) return `${category}: Focus Area${domains.length > 1 ? "s" : ""} ${numbers}`;
  if (domains.length > 1) return `Focus Areas ${numbers}`;
  return focusAreasLabel(focusDomain);
}

export function getIndicatorsForAreas(domains: DomainContent[], length: string): IndicatorItem[] {
  return domains.flatMap((d) => getIndicatorsForLength(d, length));
}

export function getWatchForsForAreas(domains: DomainContent[]): WatchForItem[] {
  return domains.flatMap((d) => getWatchFors(d));
}

/** Items whose ids belong to this area (ids start with the area key). */
export function itemsForArea<T extends { id: string }>(items: T[], areaKey: string): T[] {
  return items.filter((item) => item.id.startsWith(`${areaKey}_`));
}

// ─── Organize by traditional framework category ──────────────────────────────
// Leaders can organize a walk by Planning, Instruction, Assessment, or
// Environment instead of by focus area. The look-fors are the same six-area
// look-fors, pulled by their category tags; ids match focus-area mode, so
// saved selections, examples, and watch-fors still line up by area.

// focus_areas: every look-for in the chosen areas (older walkthroughs).
// framework: every look-for tagged to the category, across all six areas.
// category_and_areas: look-fors tagged to the category inside the chosen areas.
export type OrganizeBy = "focus_areas" | "framework" | "category_and_areas";

export function getOrganizeBy(payload: Record<string, unknown> | null | undefined): OrganizeBy {
  const v = payload?.organizeBy;
  return v === "framework" || v === "category_and_areas" ? v : "focus_areas";
}

/** How many look-fors each area has in the category. */
export function frameworkCountsByArea(category: string): Record<string, number> {
  const cat = asCategory(category);
  if (!cat) return {};
  return lookForsForCategory(cat).reduce<Record<string, number>>((acc, lf) => {
    acc[lf.areaKey] = (acc[lf.areaKey] ?? 0) + 1;
    return acc;
  }, {});
}

const FRAMEWORK_CATEGORIES = ["planning", "instruction", "assessment", "environment"] as const;

function asCategory(value: string): FrameworkCategory | null {
  return (FRAMEWORK_CATEGORIES as readonly string[]).includes(value) ? (value as FrameworkCategory) : null;
}

// A quick walk shows six look-fors for the category, one from each focus area.
// A full observation shows every look-for tagged to the category.
export const QUICK_WALK_CORE: Record<FrameworkCategory, string[]> = {
  planning:    ["1.2", "2.1", "3.3", "4.1", "5.5", "6.5"],
  instruction: ["1.1", "2.3", "3.1", "4.2", "5.3", "6.2"],
  assessment:  ["1.1", "2.5", "3.3", "4.2", "5.3", "6.5"],
  environment: ["1.3", "2.4", "3.5", "4.2", "5.2", "6.3"],
};

/** Six-area look-fors tagged to the category, with focus-area ids. Quick walks get the core six. */
export function getFrameworkIndicators(category: string, length = "full_observation"): IndicatorItem[] {
  const cat = asCategory(category);
  if (!cat) return [];
  const core = new Set(QUICK_WALK_CORE[cat]);
  const tagged = new Map(lookForsForCategory(cat).map((lf) => [lf.text, lf.code]));
  return SIX_AREA_DOMAINS.flatMap((d) => getIndicatorsForLength(d, "full_observation")).filter((ind) => {
    const code = tagged.get(ind.label);
    if (!code) return false;
    return length === "quick_walk" ? core.has(code) : true;
  });
}

export function frameworkLookForCount(category: string, length: string): number {
  return getFrameworkIndicators(category, length).length;
}

/** The focus areas that have at least one look-for tagged to the category. */
export function frameworkAreaKeys(category: string): string[] {
  const cat = asCategory(category);
  if (!cat) return [];
  return [...new Set(lookForsForCategory(cat).map((lf) => lf.areaKey))];
}

/** The indicator list the capture page uses, in whichever organization the walk was set up with. */
export function getCaptureIndicators(
  focusDomain: string,
  length: string,
  payload: Record<string, unknown> | null | undefined,
): IndicatorItem[] {
  const frameworkDomain = typeof payload?.frameworkDomain === "string" ? payload.frameworkDomain : "";
  const organizeBy = getOrganizeBy(payload);
  if (organizeBy === "framework" && asCategory(frameworkDomain)) {
    return getFrameworkIndicators(frameworkDomain, length);
  }
  if (organizeBy === "category_and_areas" && asCategory(frameworkDomain)) {
    const areas = new Set(parseFocusAreas(focusDomain));
    return getFrameworkIndicators(frameworkDomain).filter((ind) => [...areas].some((a) => ind.id.startsWith(`${a}_`)));
  }
  return getIndicatorsForAreas(getFocusDomains(focusDomain), length);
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

// Each look-for shows its code when the observer's chosen category matches
// one of the look-for's tagged categories (the crosswalk).
export const CURATED_FRAMEWORK_ALIGNMENT: FrameworkAlignmentMap = Object.fromEntries(
  FRAMEWORK_AREAS.map((category) => [
    category.key,
    Object.fromEntries(
      SIX_AREAS.map((area) => [
        area.key,
        Object.fromEntries(
          ALL_SIX_AREA_LOOK_FORS
            .filter((lf) => lf.areaKey === area.key && (lf.categories as string[]).includes(category.key))
            .map((lf) => [lf.text, [lf.code]]),
        ),
      ]),
    ),
  ]),
);

export function getAlignedFrameworkCodes(
  indicatorLabel: string,
  frameworkDomain: string,
  domainKey?: string
): string[] {
  return (domainKey && CURATED_FRAMEWORK_ALIGNMENT[frameworkDomain]?.[domainKey]?.[indicatorLabel]) || [];
}

// ─── Student voice questions by focus area ───────────────────────────────────
// Every question asks about the student's own experience, never about classmates.

export const STUDENT_VOICE_QUESTIONS: Record<string, string[]> = {
  area_1_identity_language: [
    "Do you ever get to talk about your family or things you love in this class?",
    "What languages do you speak, and do you ever use them when you're working here?",
  ],
  area_2_rigor_struggle: [
    "When you get stuck, what do you do?",
    "What's something hard you figured out in this class?",
  ],
  area_3_voice_coconstruction: [
    "How do you get to share your thinking in this class?",
    "Has anything you said or asked ever changed what the class did?",
  ],
  area_4_critical_thinking: [
    "What are you learning, and where might it matter outside of school?",
    "Do you ever get to disagree or come up with your own answer here?",
  ],
  area_5_joy_relationships: [
    "What's your favorite part of this class?",
    "Does your teacher know things about you outside of school?",
  ],
  area_6_rightful_presence: [
    "What makes you feel like you belong in this class?",
    "When you make a mistake or have a rough moment here, what usually happens next?",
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
