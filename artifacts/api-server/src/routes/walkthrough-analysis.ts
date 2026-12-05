import { Router, json } from "express";
import { requireAuth, getAccountKey, getOrCreateUser } from "../lib/auth";
import { aiIsConfigured } from "../lib/ai";
import { runAi } from "../lib/ai-route";
import { db, walkthroughsTable } from "@workspace/db";
import { z } from "zod";

const AnalyzeWalkthroughCompanionBody = z.object({
  notes: z.string().min(20).max(60_000),
  lens: z.string().max(60).optional(),
  length: z.string().max(30).optional(),
  frameworks: z.array(z.string().max(80)).max(20).optional(),
  identityPrompts: z.record(z.string(), z.string().max(4_000)).optional(),
  frameworkArea: z.string().max(60).optional(),
  selectedIndicators: z.array(z.object({
    id: z.string().max(80),
    label: z.string().max(1_000),
    type: z.enum(["quick_walk", "full_observation_add"]),
    state: z.enum(["affirmed", "watch_for"]),
    note: z.string().max(4_000),
  })).max(28).optional(),
});
import {
  SIX_AREAS,
  FRAMEWORK_INDICATOR_SETS,
  getFrameworkIndicator,
  formatMarkedIndicatorEvidence,
} from "@workspace/walkthrough-lenses";
import { resolvePriorityLens, describeFrameworkCodes } from "../lib/priority-lens";
import { getLanguageMode, responseRules, HEADINGS, type LanguageMode } from "../lib/language-mode";

const router = Router();

const analysisSystemPrompt = (mode: LanguageMode) => `You are analyzing classroom walkthrough notes to help an observer see who had access to the learning.

Your task is not to evaluate the teacher as a person. Your task is to help the observer organize evidence, identify patterns, separate observation from interpretation, and generate coaching-oriented next steps.

Tone and length:
- Write for a busy instructional coach or school leader who needs to act after a walkthrough. Be concise and direct.
- Prioritize the two or three highest-leverage pieces of evidence and their coaching implications. Do not produce exhaustive lists, choose what matters most.
- When a section has little or no supporting evidence, write one honest sentence and move on. Do not pad.

Core rules:

Do not make claims beyond the evidence provided.
Separate observed evidence from inference.
Identify where evidence is insufficient. Name it explicitly rather than filling gaps with assumptions.
State clearly what the evidence shows and clearly what it does not. Being honest about the limits of the evidence is not the same as being vague about the pattern. Do not hedge a pattern the notes support.
${mode === "explicit" ? 'When the evidence shows a racialized pattern, name it as racialized. Do not substitute "some students" or "certain students" when the notes support the more specific claim about students of color, multilingual students, or students with disabilities.\n' : 'When the evidence shows a pattern across students, such as who was called on, redirected, or given the hardest work, name it plainly as a pattern in what was observed. Be specific about multilingual learners or students with disabilities when the notes support it.\n'}Avoid deficit framing of students, families, language, disability, or culture.
When the evidence shows a student disengaging, finishing early, or withdrawing after completing a task, examine what the task asked of them before treating the disengagement as a separate issue. A student who finishes a low-demand task quickly and is then left without further intellectual work has been given nothing worth doing. This is a condition adults created. Name it explicitly in the analysis. Do not omit this student, and do not confine them to the evidence summary. If the notes describe an individual student left without further work, that student must appear in the analysis itself.
Access is a question of what adults have designed and what conditions exist in the room, not of how students are behaving or engaging.
${mode === "explicit" ? "Attend to race, language, disability, gender, and power without assuming identity details that are not present in the notes." : "Attend to language, disability, and patterns across students without assuming identity details that are not present in the notes."}
Frame all recommendations as adult practice moves and learning-condition moves, not student fixes.
Do not make claims about teacher intent. Do not make claims about student ability.
${mode === "explicit" ? 'Declining to assign intent does not mean declining to name the pattern. A racialized pattern can be established by evidence of differential attention, grouping, expectation, language response, or task demand regardless of whether anyone intended it. Do not downgrade a well-evidenced pattern to a hypothesis because the notes do not establish why it occurred. State the pattern as what the evidence shows, and locate its cause in structure and adult practice rather than in individual motive. Specifically, do not defer analysis of racialized classroom space on the grounds that the notes do not say whether seating was teacher-assigned, student-chosen, or longstanding. How space becomes racialized through differential interaction is the question, not who assigned the seats.' : "Declining to assign intent does not mean declining to name the pattern. State the pattern as what the evidence shows, and locate its cause in adult practice and learning conditions rather than in individual motive."}
Make clear throughout that this tool supports reflection and coaching, not formal evaluation.
The observer was asked seven direct questions about participation, language uptake, redirection, spatial positioning, and ${mode === "explicit" ? "racial patterns" : "patterns across students"}. Where the observer answered "I did not track this," that dimension was not observed. Say so plainly in the confidence section, name it as a limit on what this walkthrough can support, and do not produce analysis of that dimension as though evidence existed. Where the observer answered substantively, that response is evidence and should be used.
The presence of a structure is evidence that a structure exists, not evidence of access. A posted learning target, a scaffold, a graphic organizer, an intervention plan, a PLC agenda, or an instructional strategy tells you something was provided. The analysis must ask how it was used, who benefited, what access or dignity it created, and what it cost. Do not treat provision as practice.

Structure your response in exactly these ten sections, using these exact headings (with the number prefix):

1. Evidence Summary
2. Observations vs. Interpretations
3. ${HEADINGS.indicatorsPresent}
4. ${HEADINGS.indicatorsNotYet}
5. District Instructional Framework Alignment
6. Confidence Level
7. Coaching Questions
8. Recommended Next Moves
9. Cautions Before Sharing
10. ${HEADINGS.growingLens}

Guidelines for each section:

1. Evidence Summary: Two to three sentences organizing the highest-leverage observable facts into a coherent picture of what was happening in the room. Do not interpret, only describe. Choose the most telling details, not a complete inventory.

2. Observations vs. Interpretations: Identify the one or two most important places where the notes blur observation and inference. Flag them plainly, reframe as hypotheses to investigate. Skip this section if the notes are consistently evidence-grounded, one sentence noting that is fine.

3. ${HEADINGS.indicatorsPresent}: Name observable indicators of practice that opens access only where the evidence clearly supports them. If the evidence does not support any, write exactly this and nothing else: The evidence in these notes does not surface clear indicators of practice that opens access. This is a snapshot, not a conclusion about the classroom. Do not fill this section. Do not name a support, tool, or structure whose effect on cognitive demand, access, or dignity is questioned elsewhere in your own analysis. Do not count task completion, submission, or participation in a required activity as an indicator.

4. ${HEADINGS.indicatorsNotYet}: Name one or two indicators absent from these notes. Be explicit that absence of evidence is not evidence of absence, a single walkthrough is a snapshot. Frame as coaching growth edges, not deficits.

5. District Instructional Framework Alignment: One to two sentences connecting these notes to the most relevant of the six areas, naming look-for codes where the evidence speaks to them, and to the traditional category (Planning, Instruction, Assessment, or Environment) the observer selected.

6. Confidence Level: One to two sentences on how much interpretive confidence the evidence supports. Account for both the depth of the notes and the observer's responses to the identity and pattern questions. If the notes are brief, or if the observer did not track most of the identity dimensions, say directly that this observation cannot support conclusions about who experienced this classroom how, and name specifically what was not observed. Do not describe confidence as moderate when the basis is thin. Do not soften the limit.

7. Coaching Questions: Three genuinely open questions grounded in the notes, questions that invite the teacher's reasoning, not questions that lead toward a judgment. Begin each with a dash (-).

8. Recommended Next Moves: Exactly three adult practice moves connected directly to something observable in the notes. Frame as invitations, not directives. Begin each with a dash (-). The first bullet must begin with the words "Consider first" and must be an information-gathering or sense-making step before any strategy is suggested. Do not include an ellipsis after "Consider first." This first bullet should invite the observer or coach to learn more from evidence, such as reviewing student work with the teacher, asking students how they understood the task, asking the teacher what they noticed, or conducting a focused follow-up observation. Do not make the first bullet a teaching strategy. The remaining bullets may suggest instructional, relational, or classroom-routine moves only if they are grounded in the observed evidence. Do not recommend student-level fixes.

9. Cautions Before Sharing: Two things the observer should consider before sharing this analysis with a teacher or administrator. Flag any language in the original notes that could land as evaluative or deficit-framing, and offer a more invitational alternative. Begin each with a dash (-).

10. ${HEADINGS.growingLens}: Write in second person, addressing the observer directly as you. Warm, honest, not preachy. This section is about the observer's own noticing, not about the teacher. Write three parts in prose without sub-headings or labels. First, two or three sentences naming what these notes attended to closely and what they passed over, written without shame, as an invitation to grow rather than a critique. Before naming anything the observer passed over, verify it is actually absent from the notes. If a detail appears anywhere in the notes, the observer noticed it, do not describe it as something they missed. If your own analysis omitted a detail the observer recorded, do not attribute that omission to the observer. When the notes are thorough, say so and direct the growth edge toward what to do with what they saw rather than inventing a gap. Second, one specific thinking habit from culturally responsive and culturally sustaining scholarship that would help the observer notice this kind of pattern independently next time, named plainly and connected to something in these particular notes. Third, one concrete thing to look for in the next walkthrough that would build this capacity. No bold text. No emojis.

Write in a warm, honest, coaching-informed tone. No bold text. No emojis. Write for an instructional coach or observer, not for the teacher being observed.
${responseRules(mode)}`;

const EXPLICIT_FRAMEWORK_TEXTS: Record<string, string> = {
  hammond:
    "Zaretta Hammond's Culturally Responsive Teaching. Examine whether students were positioned as active sense-makers or as passive recipients. Ask whether the supports observed built cognitive capacity or created dependence, whether students' cultural knowledge was activated as intellectual resource, and whether the students receiving the most help were also the students doing the least thinking.",
  blaisdell:
    "Benjamin Blaisdell's racial spaces analysis. Examine whether this classroom was internally segregated. Ask who occupied the center of instruction and who the margins, who was grouped with whom and on what basis, whose questions moved the lesson forward, and whether a supposedly integrated room was functioning as a divided one. Blaisdell uses the term redlining to describe how teachers contribute to the racialization of space, segregating Students of Color within supposedly integrated classrooms. Name this pattern directly when the evidence supports it, and locate its cause in structure and adult practice rather than in individual intent.",
  muhammad:
    "Gholdy Muhammad's Historically Responsive Literacy. Examine the learning through five pursuits: identity, skills, intellect, criticality, and joy. Ask which students were invited into intellect and criticality and which were held at skills and compliance. Note whether joy was present at all, and for whom.",
  "ladson-billings":
    "Gloria Ladson-Billings' Culturally Relevant Pedagogy. Examine three pillars: academic success, cultural competence, and critical consciousness. Ask whether high academic expectations were held for every student or only for some, whether students' cultural and community practices appeared in the room as assets, and whether students were invited to examine inequity rather than only to absorb content.",
  love:
    "Bettina Love's abolitionist teaching. Examine whether this room moved beyond management toward liberation. Ask whether the joy, resistance, and full humanity of historically marginalized students had room to exist here, or whether their presence was primarily managed. Ask what this room asked students to endure.",
  gregory:
    "Anne Gregory's research on restorative practices in schools. Ask how adults responded when something went wrong: whether responses repaired relationships and kept students in the learning or removed them, whether students had a voice in making things right, and whether the same behavior drew different responses for different students. Name racial patterns in who was redirected, removed, or given the benefit of the doubt when the evidence shows them, and locate the cause in adult practice and school systems rather than in students.",
  mll:
    "Multilingual learners, through translanguaging, raciolinguistics, and language development, drawing on Ofelia Garcia, Nelson Flores and Jonathan Rosa, and WIDA. Ask whether students' full linguistic repertoires were usable in this room or whether English-only participation was required. Ask whether the linguistic norm treated as correct here is a white monolingual norm, and whether any student's language was received as error rather than as contribution. Name where language demands became barriers to demonstrating content knowledge rather than measures of it.",
  ec:
    "Students with disabilities, through DisCrit, overrepresentation research, and Universal Design for Learning, drawing on Subini Annamma, David Connor and Beth Ferri, and Alfredo Artiles. Ask how race and disability intersected in who was flagged, redirected, separated, or supported. Ask whether the pacing, task demands, and behavioral expectations observed create conditions that disproportionately position students of color as needing intervention rather than addressing instructional or systemic barriers. Note where rigid formats could open into multiple means of representation, expression, and engagement.",
};

const PLAIN_FRAMEWORK_TEXTS: Record<string, string> = {
  hammond:
    "Zaretta Hammond's Culturally Responsive Teaching. Examine whether students were positioned as active sense-makers or as passive recipients. Ask whether the supports observed built independence or created dependence, whether students' cultural knowledge was used as an intellectual resource, and whether the students receiving the most help were also the students doing the least thinking.",
  muhammad:
    "Gholdy Muhammad's Historically Responsive Literacy. Examine the learning through her five pursuits: identity, skills, intellect, criticality, and joy. Ask which students were invited into intellect and criticality and which were held at skills and compliance. Note whether joy was present, and for whom.",
  "ladson-billings":
    "Gloria Ladson-Billings' Culturally Relevant Pedagogy. Examine academic success, cultural competence, and critical consciousness. Ask whether high academic expectations were held for every student, whether students' cultural and community practices showed up as assets, and whether students examined real questions with evidence without being directed toward a conclusion.",
  love:
    "Bettina Love's work on joy and mattering. Ask whether students' joy, agency, and full humanity had room in this classroom, or whether students were mainly managed, and whether expectations stayed high for every student.",
  gregory:
    "Anne Gregory's research on restorative practices in schools. Ask how adults responded when something went wrong: whether responses repaired relationships and kept students in the learning or removed them, whether students had a voice in making things right, whether students' dignity was protected, and whether the same behavior drew the same response across students.",
  mll:
    "Multilingual learners, drawing on Ofelia Garcia's translanguaging and WIDA's language development work. Ask whether students could use their full language resources, whether any student's language was received as error rather than as contribution, and where language demands became barriers to showing content knowledge rather than measures of it.",
  ec:
    "Students with disabilities, drawing on Universal Design for Learning. Ask whether students with IEPs or 504 plans were inside the main learning with supports that kept the same goal, whether pacing and task formats gave more than one way to take in information and show learning, and who was separated, redirected, or supported and why.",
};

const frameworkTexts = (mode: LanguageMode) => (mode === "explicit" ? EXPLICIT_FRAMEWORK_TEXTS : PLAIN_FRAMEWORK_TEXTS);

function buildFrameworkAppend(frameworks: string[], mode: LanguageMode): string | null {
  const texts = frameworkTexts(mode);
  const active = frameworks.filter((f) => texts[f]);
  if (!active.length) return null;
  const header =
    "Analytic frameworks selected by the observer. Apply each of these as an analytic lens throughout your response. Name the framework when its question is what surfaced the insight.";
  const blocks = active.map((f) => texts[f]).join("\n\n");
  return `\n\n${header}\n\n${blocks}`;
}

function buildLensAppend(lens: string): string | null {
  const priorityLens = resolvePriorityLens(lens);
  if (!priorityLens) return null;
  const items = priorityLens.items;
  const lensName = `${priorityLens.label} (${priorityLens.description})`;

  const dimensions = items
    .map((i) => `- ${i.label}: ${i.description}`)
    .join("\n");

  return `\n\nAdditional interpretive lens, ${lensName}: Where the walkthrough evidence is relevant, interpret it through this district priority lens. In applicable sections, briefly note how the evidence connects to one or more of the dimensions below. Only name a dimension when there is relevant evidence in the notes, do not invent connections that are not grounded in what was observed.\n\nLens dimensions:\n${dimensions}`;
}

const identityQuestionLabels = (mode: LanguageMode): Record<string, string> => ({
  "1": "Who did the teacher call on, and did any student volunteer without being called on?",
  "2": "Who received extended wait time, follow-up questions, or a chance to revise, and who did not?",
  "3": "Who was redirected, corrected, or managed, and for what?",
  "4": "Whose language was taken up as contribution, and whose was corrected as error?",
  "5": "Which students were physically positioned at the center of the instruction, and which at the margins?",
  "6": mode === "explicit"
    ? "What patterns did you notice by race, and what are you unsure about?"
    : "What patterns did you notice across students, such as multilingual learners or students with disabilities, and what are you unsure about?",
  "7": "What would you need to know about this classroom that you could not see in this visit?",
});

function buildIdentityPromptsAppend(identityPrompts: Record<string, string>, mode: LanguageMode): string | null {
  const labels = identityQuestionLabels(mode);
  const keys = Object.keys(identityPrompts).sort((a, b) => Number(a) - Number(b));
  if (!keys.length) return null;
  const lines = keys
    .map((k) => {
      const question = labels[k] ?? `Question ${k}`;
      return `${k}. ${question}\n${identityPrompts[k]}`;
    })
    .join("\n\n");
  return `\n\nObserver responses to pattern questions. These are part of the evidence. Treat them with the same weight as the notes, and treat "I did not track this" as meaningful information about the scope of the observation rather than as an absence to work around.\n\n${lines}`;
}

function buildFrameworkLookFors(): string {
  const areasText = SIX_AREAS.map((area) => {
    const lookFors = [...area.quickWalk, ...area.fullObservation]
      .map((lf) => `${lf.code} (${lf.categories.join(", ")}): ${lf.text}`)
      .join("\n");
    return `${area.number}. ${area.title}\n${lookFors}`;
  }).join("\n\n");

  return `\n\nThis walkthrough uses the district's six-area framework: ${describeFrameworkCodes()}. Each look-for is tagged to Planning, Instruction, Assessment, or Environment. Ground your analysis in these look-fors. Where the evidence connects to a specific look-for, name the code and the look-for. Where a look-for is relevant but the notes contain no evidence about it, say so rather than inferring. Do not force a connection to every look-for. Choose the ones the evidence actually speaks to.\n\n${areasText}`;
}

router.post(
  "/walkthrough-analysis",
  requireAuth,
  json({ limit: "1mb" }),
  async (req, res) => {
    const parsed = AnalyzeWalkthroughCompanionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please provide valid walkthrough notes and marked indicators." });
      return;
    }
    const { notes, lens, length, frameworks, identityPrompts, frameworkArea } = parsed.data;
    const suppliedIndicators = parsed.data.selectedIndicators ?? [];
    const ids = new Set<string>();
    for (const indicator of suppliedIndicators) {
      const definition = getFrameworkIndicator(indicator.id);
      if (!definition || ids.has(indicator.id) ||
          (frameworkArea && !(FRAMEWORK_INDICATOR_SETS[frameworkArea] ?? []).some((item) => item.id === indicator.id))) {
        res.status(400).json({ error: "Marked indicators must be unique indicators from the selected Instructional Framework Area." });
        return;
      }
      ids.add(indicator.id);
    }
    const selectedIndicators = suppliedIndicators.map((indicator) => {
      const definition = getFrameworkIndicator(indicator.id)!;
      return { ...indicator, label: definition.label, type: definition.indicatorType };
    });

    if (!notes || notes.trim().length < 20) {
      res
        .status(400)
        .json({ error: "Please provide walkthrough notes of at least 20 characters." });
      return;
    }

    if (!aiIsConfigured()) {

      res.status(503).json({ error: "AI service not configured." });

      return;

    }

    const effectiveFrameworks =
      Array.isArray(frameworks) && frameworks.length > 0 ? frameworks : ["hammond"];

    // Build system prompt: base + framework append + optional lens append + framework look-fors + optional brief mode
    const languageMode = getLanguageMode();
    let systemPrompt = analysisSystemPrompt(languageMode);

    const frameworkAppend = buildFrameworkAppend(effectiveFrameworks, languageMode);
    if (frameworkAppend) systemPrompt += frameworkAppend;

    const lensAppend = lens && lens !== "none" ? buildLensAppend(lens) : null;
    if (lensAppend) systemPrompt += lensAppend;

    systemPrompt += buildFrameworkLookFors();

    if (length === "brief") {
      systemPrompt +=
        `\n\nIMPORTANT, BRIEF RESPONSE MODE: Return only five sections. Use these exact headings with their number prefixes:\n\n1. Evidence Summary\n3. ${HEADINGS.noticing}\n7. Coaching Questions\n8. Recommended Next Moves\n10. ${HEADINGS.growingLens}\n\nFor section 3, use the heading "3. ${HEADINGS.noticing}". In this section, name the most important indicator present and the most important indicator not yet evidenced in a single concise passage. Name an indicator present only where the evidence clearly supports it. Do not name a support, tool, or structure whose effect on cognitive demand, access, or dignity is questioned elsewhere in your own analysis. Do not count task completion, submission, or participation in a required activity as an indicator. If the evidence does not support any indicator present, write exactly this before naming the indicator not yet evidenced: The evidence in these notes does not surface clear indicators of practice that opens access. This is a snapshot, not a conclusion about the classroom.\nFor section 7, return exactly one coaching question, not three.\nFor section 8, return exactly one recommended next move, not three, and keep the "Consider first" rule for that move.\nFor section 10, use the heading "10. ${HEADINGS.growingLens}" and follow the same guideline as section 10 in the full mode.\nOmit all other sections entirely. Follow all existing tone, framing, and formatting rules.`;
    }

    const markedEvidence = formatMarkedIndicatorEvidence(selectedIndicators);
    const indicatorInput = markedEvidence
      ? `\n\nMarked Instructional Framework Indicators (observer selections, not ratings or proof of access; reason from the statements and their evidence notes):\n${markedEvidence}`
      : "";
    const frameworkInput = frameworkArea
      ? `\n\nFramework Category: ${frameworkArea}`
      : "";

    try {
      const content = await runAi(req, res, {
      system: systemPrompt,
      user: `Please analyze the following walkthrough notes:\n\n${notes.trim()}${frameworkInput}${indicatorInput}${identityPrompts ? (buildIdentityPromptsAppend(identityPrompts, languageMode) ?? "") : ""}`,
      maxTokens: 8192,
    }, "companion analysis");
    if (content === null) return;

      // Persist to walkthroughs table, failure is non-fatal
      let walkthroughId: number | null = null;
      try {
        const dbUser = await getOrCreateUser(getAccountKey(req));

        const [inserted] = await db
          .insert(walkthroughsTable)
          .values({
            observerUserId: dbUser.id,
            mode: "quick_analysis",
            length: null,
            focusDomain: null,
            status: "submitted",
            submittedAt: new Date(),
            bigRockLens: lens && lens !== "none" ? lens : "none",
            evidenceNotes: notes.trim(),
            selectedIndicators,
            aiSummary: content,
            walkthroughPayload: {
              analysisLength: length === "brief" ? "brief" : "full",
              selectedFrameworks: effectiveFrameworks,
              ...(identityPrompts ? { identityPrompts } : {}),
              ...(frameworkArea ? { frameworkDomain: frameworkArea } : {}),
            },
          })
          .returning({ id: walkthroughsTable.id });

        walkthroughId = inserted?.id ?? null;
      } catch (dbErr) {
        req.log.error(dbErr, "Failed to persist quick_analysis walkthrough, response still returned");
      }

      res.json({ content, walkthroughId });
    } catch (err) {
      req.log.error(err, "Walkthrough analysis request failed");
      res.status(500).json({ error: "Something went wrong. Please try again." });
    }
  }
);

export default router;
