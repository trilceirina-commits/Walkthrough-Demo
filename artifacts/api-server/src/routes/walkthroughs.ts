import { Router, json } from "express";
import { db, usersTable, walkthroughsTable, walkthroughSessionsTable, walkthroughInternalNotesTable } from "@workspace/db";
import { eq, and, isNull, desc } from "drizzle-orm";
import { insertWalkthroughSchema } from "@workspace/db";
import { requireAuth, getAccountKey } from "../lib/auth";
import { aiIsConfigured } from "../lib/ai";
import { runAi } from "../lib/ai-route";
import { MTSS_LENS, formatObserverNotes } from "@workspace/walkthrough-lenses";
import { formatPriorityLensEvidence, formatFrameworkContext, resolvePriorityLens, describeFrameworkCodes } from "../lib/priority-lens";
import { formatPatternTally } from "@workspace/walkthrough-lenses";
import { analyticalLens, responseRules, getLanguageMode, HEADINGS, type LanguageMode } from "../lib/language-mode";

const router = Router();

// ─── helpers ──────────────────────────────────────────────────────────────────

async function resolveUser(accountKey: string) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.accountKey, accountKey))
    .limit(1);
  return user ?? null;
}

async function getInternalNote(walkthroughId: number, userId: number) {
  const [note] = await db
    .select()
    .from(walkthroughInternalNotesTable)
    .where(
      and(
        eq(walkthroughInternalNotesTable.walkthroughId, walkthroughId),
        eq(walkthroughInternalNotesTable.observerUserId, userId)
      )
    )
    .limit(1);
  return note ?? null;
}

async function upsertInternalNote(
  walkthroughId: number,
  userId: number,
  notes: string | null | undefined
) {
  const existing = await getInternalNote(walkthroughId, userId);
  if (existing) {
    const [updated] = await db
      .update(walkthroughInternalNotesTable)
      .set({ notes: notes ?? null, updatedAt: new Date() })
      .where(eq(walkthroughInternalNotesTable.id, existing.id))
      .returning();
    return updated;
  }
  const [created] = await db
    .insert(walkthroughInternalNotesTable)
    .values({ walkthroughId, observerUserId: userId, notes: notes ?? null })
    .returning();
  return created;
}

// ─── POST /walkthroughs ───────────────────────────────────────────────────────

router.post("/walkthroughs", requireAuth, json(), async (req, res): Promise<void> => {
  try {
    const accountKey = getAccountKey(req);
    const user = await resolveUser(accountKey);
    if (!user) {
      res.status(401).json({ error: "User not found." });
      return;
    }

    const parsed = insertWalkthroughSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const { internalNotes, ...fields } = parsed.data;

    // If this walkthrough is being linked to a session, verify the session
    // exists, belongs to this user, and is not closed.
    if (fields.sessionId != null) {
      const [session] = await db
        .select({ id: walkthroughSessionsTable.id, status: walkthroughSessionsTable.status, facilitatorUserId: walkthroughSessionsTable.facilitatorUserId })
        .from(walkthroughSessionsTable)
        .where(eq(walkthroughSessionsTable.id, fields.sessionId))
        .limit(1);
      if (!session) {
        res.status(404).json({ error: "Session not found." });
        return;
      }
      if (session.status === "closed") {
        res.status(409).json({ error: "This session is closed. Reopen it before adding new walkthroughs." });
        return;
      }
    }

    const [walkthrough] = await db
      .insert(walkthroughsTable)
      .values({
        observerUserId: user.id,
        status: "draft",
        mode: fields.mode,
        length: fields.length,
        focusDomain: fields.focusDomain,
        pairedWithDomain5: fields.pairedWithDomain5 ?? false,
        school: fields.school ?? null,
        schoolLevel: fields.schoolLevel ?? null,
        teacherIdentifier: fields.teacherIdentifier ?? null,
        gradeLevel: fields.gradeLevel ?? null,
        subjectArea: fields.subjectArea ?? null,
        courseOrClass: fields.courseOrClass ?? null,
        observationDate: fields.observationDate ? new Date(fields.observationDate) : null,
        observationStartedAt: fields.observationStartedAt ? new Date(fields.observationStartedAt) : null,
        observationEndedAt: fields.observationEndedAt ? new Date(fields.observationEndedAt) : null,
        selectedIndicators: fields.selectedIndicators ?? [],
        selectedWatchFors: fields.selectedWatchFors ?? [],
        domainNotes: fields.domainNotes ?? null,
        evidenceNotes: fields.evidenceNotes ?? null,
        nextStepNotes: fields.nextStepNotes ?? null,
        bigRockLens: fields.bigRockLens ?? "none",
        walkthroughPayload: (fields.walkthroughPayload as Record<string, unknown>) ?? {},
        sessionId: fields.sessionId ?? null,
      })
      .returning();

    let note = null;
    if (internalNotes != null) {
      note = await upsertInternalNote(walkthrough.id, user.id, internalNotes);
    }

    res.status(201).json({ ...walkthrough, internalNotes: note?.notes ?? null });
  } catch (err: unknown) {
    req.log.error({ err }, "POST /walkthroughs failed");
    res.status(500).json({ error: "Failed to save walkthrough. Please try again." });
  }
});

// ─── GET /walkthroughs ────────────────────────────────────────────────────────

router.get("/walkthroughs", requireAuth, async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const user = await resolveUser(accountKey);
  if (!user) {
    res.json([]);
    return;
  }

  const rows = await db
    .select({
      id:                   walkthroughsTable.id,
      observerUserId:       walkthroughsTable.observerUserId,
      status:               walkthroughsTable.status,
      mode:                 walkthroughsTable.mode,
      length:               walkthroughsTable.length,
      focusDomain:          walkthroughsTable.focusDomain,
      pairedWithDomain5:    walkthroughsTable.pairedWithDomain5,
      school:               walkthroughsTable.school,
      schoolLevel:          walkthroughsTable.schoolLevel,
      teacherIdentifier:    walkthroughsTable.teacherIdentifier,
      gradeLevel:           walkthroughsTable.gradeLevel,
      subjectArea:          walkthroughsTable.subjectArea,
      courseOrClass:        walkthroughsTable.courseOrClass,
      observationDate:      walkthroughsTable.observationDate,
      observationStartedAt: walkthroughsTable.observationStartedAt,
      observationEndedAt:   walkthroughsTable.observationEndedAt,
      selectedIndicators:   walkthroughsTable.selectedIndicators,
      selectedWatchFors:    walkthroughsTable.selectedWatchFors,
      domainNotes:          walkthroughsTable.domainNotes,
      evidenceNotes:        walkthroughsTable.evidenceNotes,
      nextStepNotes:        walkthroughsTable.nextStepNotes,
      aiSummary:            walkthroughsTable.aiSummary,
      bigRockLens:          walkthroughsTable.bigRockLens,
      walkthroughPayload:   walkthroughsTable.walkthroughPayload,
      sessionId:            walkthroughsTable.sessionId,
      submittedAt:          walkthroughsTable.submittedAt,
      archivedAt:           walkthroughsTable.archivedAt,
      createdAt:            walkthroughsTable.createdAt,
      updatedAt:            walkthroughsTable.updatedAt,
      sessionTitle:         walkthroughSessionsTable.title,
    })
    .from(walkthroughsTable)
    .leftJoin(walkthroughSessionsTable, eq(walkthroughsTable.sessionId, walkthroughSessionsTable.id))
    .where(
      and(
        eq(walkthroughsTable.observerUserId, user.id),
        isNull(walkthroughsTable.archivedAt)
      )
    )
    .orderBy(desc(walkthroughsTable.createdAt));

  res.json(rows);
});

// ─── GET /walkthroughs/:id ────────────────────────────────────────────────────

router.get("/walkthroughs/:id", requireAuth, async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const user = await resolveUser(accountKey);
  if (!user) {
    res.status(404).json({ error: "Not found." });
    return;
  }

  const [walkthrough] = await db
    .select()
    .from(walkthroughsTable)
    .where(
      and(
        eq(walkthroughsTable.id, id),
        eq(walkthroughsTable.observerUserId, user.id)
      )
    )
    .limit(1);

  if (!walkthrough) {
    res.status(404).json({ error: "Walkthrough not found." });
    return;
  }

  const note = await getInternalNote(walkthrough.id, user.id);

  res.json({ ...walkthrough, internalNotes: note?.notes ?? null });
});

// ─── PATCH /walkthroughs/:id ──────────────────────────────────────────────────

const patchSchema = insertWalkthroughSchema.partial();

router.patch("/walkthroughs/:id", requireAuth, json(), async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const user = await resolveUser(accountKey);
  if (!user) {
    res.status(404).json({ error: "Not found." });
    return;
  }

  const [existing] = await db
    .select()
    .from(walkthroughsTable)
    .where(
      and(
        eq(walkthroughsTable.id, id),
        eq(walkthroughsTable.observerUserId, user.id)
      )
    )
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Walkthrough not found." });
    return;
  }

  if (existing.status === "submitted") {
    res.status(403).json({ error: "Submitted walkthroughs cannot be edited." });
    return;
  }

  const { internalNotes, status: _ignoredStatus, ...fields } = parsed.data;

  const updatePayload: Record<string, unknown> = {};
  if (fields.mode !== undefined)                 updatePayload.mode = fields.mode;
  if (fields.length !== undefined)               updatePayload.length = fields.length;
  if (fields.focusDomain !== undefined)          updatePayload.focusDomain = fields.focusDomain;
  if (fields.pairedWithDomain5 !== undefined)    updatePayload.pairedWithDomain5 = fields.pairedWithDomain5;
  if (fields.school !== undefined)               updatePayload.school = fields.school;
  if (fields.schoolLevel !== undefined)          updatePayload.schoolLevel = fields.schoolLevel;
  if (fields.teacherIdentifier !== undefined)    updatePayload.teacherIdentifier = fields.teacherIdentifier;
  if (fields.gradeLevel !== undefined)           updatePayload.gradeLevel = fields.gradeLevel;
  if (fields.subjectArea !== undefined)          updatePayload.subjectArea = fields.subjectArea;
  if (fields.courseOrClass !== undefined)        updatePayload.courseOrClass = fields.courseOrClass;
  if (fields.observationDate !== undefined)      updatePayload.observationDate = fields.observationDate ? new Date(fields.observationDate) : null;
  if (fields.observationStartedAt !== undefined) updatePayload.observationStartedAt = fields.observationStartedAt ? new Date(fields.observationStartedAt) : null;
  if (fields.observationEndedAt !== undefined)   updatePayload.observationEndedAt = fields.observationEndedAt ? new Date(fields.observationEndedAt) : null;
  if (fields.selectedIndicators !== undefined)   updatePayload.selectedIndicators = fields.selectedIndicators;
  if (fields.selectedWatchFors !== undefined)    updatePayload.selectedWatchFors = fields.selectedWatchFors;
  if (fields.domainNotes !== undefined)            updatePayload.domainNotes = fields.domainNotes;
  if (fields.evidenceNotes !== undefined)          updatePayload.evidenceNotes = fields.evidenceNotes;
  if (fields.nextStepNotes !== undefined)          updatePayload.nextStepNotes = fields.nextStepNotes;
  if (fields.bigRockLens !== undefined)            updatePayload.bigRockLens = fields.bigRockLens;
  if (fields.walkthroughPayload !== undefined)     updatePayload.walkthroughPayload = fields.walkthroughPayload;

  let updated = existing;
  if (Object.keys(updatePayload).length > 0) {
    const [result] = await db
      .update(walkthroughsTable)
      .set(updatePayload)
      .where(eq(walkthroughsTable.id, id))
      .returning();
    updated = result;
  }

  let note = null;
  if (internalNotes !== undefined) {
    note = await upsertInternalNote(id, user.id, internalNotes);
  } else {
    note = await getInternalNote(id, user.id);
  }

  res.json({ ...updated, internalNotes: note?.notes ?? null });
});

// ─── POST /walkthroughs/:id/summarize ────────────────────────────────────────


const coachingGuideSystemPrompt = (mode: LanguageMode) => `You are a coaching and professional learning support tool for instructional observers.
Your task is to generate a Coaching Conversation Guide from submitted walkthrough notes. This guide is for the observer, a coach, principal, or instructional leader, to use as preparation for a coaching conversation with a teacher or team. It is not a formal evaluation document.
This walkthrough uses the district's six-area walkthrough framework (${describeFrameworkCodes()}). Treat the look-for codes as the core evidence structure, and apply the analytical lens below to interpret what was observed in terms of access, belonging, rigor, student voice, adult practice, and learning conditions.
${analyticalLens(mode)}
${responseRules(mode)}

Tone requirements:
- Focused, humane, useful, and non-evaluative.
- Warm but not fluffy. Plain-spoken enough for a principal or coach to actually use.
- Do not make claims about teacher intent.
- Do not make claims about student ability.
- Do not use deficit language about students, families, teachers, language, disability, poverty, or culture.
- Do not imply that a single student comment proves a pattern.
- Do not imply that a single observation proves overall instructional quality.
- ${mode === "explicit" ? "Use explicit language where appropriate: access, belonging, rigor, race, language, disability, disproportionality, student voice, and adult practice." : "Use plain access and opportunity language: access, belonging, rigor, language, student voice, and adult practice."}
- Do not use compliance language.
- Do not sound like a formal evaluation write-up.
- Write in plain prose. No bold text. No emojis.

Structure your response in exactly these seven sections using these exact headings (with the number prefix). Always include all seven sections, even when evidence is thin:

1. Conversation Purpose
2. Evidence to Name
3. Appreciative Noticing
4. Reflective Questions
5. Collaborative Next Move
6. Evidence to Gather Next
7. What to Avoid Over-Interpreting

Guidelines for each section:

1. Conversation Purpose: One to two sentences framing this as a learning and coaching conversation, not an evaluation. Use language like: "This conversation is anchored in the Instructional Framework Area of [Environment/Planning/Instruction/Assessment]." Connect the recorded evidence to that framework area.

2. Evidence to Name: Name 2–4 specific, descriptive pieces of evidence from the walkthrough that could be shared with the teacher or team. Keep this factual and non-judgmental. Do not editorialize. If student voice was documented, include one student voice data point if relevant. When the selected Instructional Framework Area is present, connect at least one evidence point to that area using plain language.

3. Appreciative Noticing: Name one possible strength or promising practice from the evidence, but only if it is directly supported by the notes. If the evidence is too thin to name a genuine strength, say so plainly: "The evidence from this visit does not yet surface a specific strength to name, gathering more would be worthwhile before making this move." Do not invent strengths.

4. Reflective Questions: Provide 3–5 coaching questions that would help the teacher or team reflect on student experience, access, belonging, rigor, responsive support, and adult practice. Questions must feel genuinely curious, not like a disguised accusation or a leading question toward a predetermined conclusion. Begin each question with a dash (-).

5. Collaborative Next Move: Begin with the word "Consider" (for example, "Consider studying...") and name a specific evidence-gathering, inquiry, or collaborative planning move before any technical fix. This move should be grounded in what was actually observed. Frame it as an invitation, not a directive.

6. Evidence to Gather Next: Name what additional evidence would help before drawing stronger conclusions from this walkthrough. Be specific. This may include student voice, student work samples, PLC planning notes, intervention data, additional observation, or teacher self-reflection. Begin each item with a dash (-).

7. What to Avoid Over-Interpreting: Explicitly name one to two things this single walkthrough cannot establish, about the teacher, students, patterns, or overall instructional quality. Name what additional evidence would be needed to draw those conclusions. This section protects both the teacher and the integrity of the coaching relationship.`;

const summarySystemPrompt = (mode: LanguageMode, hasLens: boolean) => `You are a coaching and reflection support tool for instructional observers.
Your task is to generate a concise Observer Reflection from submitted walkthrough notes.

This is a professional learning and coaching support, not a formal evaluation instrument. It is written for the observer's own reflection, not for the teacher being observed.
This walkthrough uses the district's six-area walkthrough framework (${describeFrameworkCodes()}). Treat the look-for codes as the core evidence structure, and apply the analytical lens below to interpret what was observed in terms of access, belonging, rigor, student voice, adult practice, and learning conditions.
${analyticalLens(mode)}
${responseRules(mode)}

Tone requirements:
- Focused, humane, useful, and non-evaluative.
- Do not make claims about teacher intent.
- Do not make claims about student ability.
- Do not use deficit language about students, families, teachers, language, disability, poverty, or culture.
- Do not imply that a single student comment proves a pattern.
- Do not imply that a single observation proves overall instructional quality.
- ${mode === "explicit" ? "Use explicit language where appropriate: access, belonging, rigor, race, language, disability, disproportionality, student voice, and adult practice." : "Use plain access and opportunity language: access, belonging, rigor, language, student voice, and adult practice."}
- Stay grounded in the notes provided. Do not fill gaps with assumptions or invented strengths.
- Write in plain prose. No bold text. No emojis.

Structure your response in exactly these ${hasLens ? "six" : "five"} sections using these exact headings (with the number prefix). Always include every section, even when evidence is thin:

1. Evidence Summary
2. ${HEADINGS.noticing}
3. Connection to the District Instructional Framework
${hasLens ? "4. Connection to the District Priority Lens\n5. Recommended Next Move\n6. What Not to Over-Interpret" : "4. Recommended Next Move\n5. What Not to Over-Interpret"}

Guidelines for each section:

1. Evidence Summary: Two to three sentences describing the most telling observable facts as a coherent picture. Describe only, do not interpret. Focus on what was directly documented, not a complete inventory of every note. If Student Conversation Notes are included, add one sentence on what students said, using their words in quotation marks.

2. ${HEADINGS.noticing}: Two to three sentences connecting what was observed to access and opportunity: participation structures, identity affirmation, task design, language assets, belonging, or rigor. Be explicit that access is a question of adult-designed conditions, not student behavior or motivation. Name where evidence is thin or absent.${mode === "explicit" ? " If a pattern tally is included, name the counts plainly (for example, \"three of the four redirections went to Black students\") and treat them as a question to bring to the debrief, not a conclusion." : ""}

3. Connection to the District Instructional Framework: Use this exact structure:
Framework Category: [the selected category, such as Environment, Planning, Instruction, or Assessment. If it was not recorded, write "Not recorded."]
Then write one to three sentences connecting the recorded evidence to that category as the district instructional anchor. Do not list the observation type or any setting codes.

${hasLens ? `4. Connection to the District Priority Lens: If no District Priority Lens was selected for this walkthrough, begin with exactly: "No district priority lens was selected for this walkthrough." Then briefly connect the evidence to the general instructional framework only, do not use lens-specific language. If a lens was selected, connect the evidence (where present) to that lens using the Priority Lens AI Guidance included with the walkthrough. If evidence for the selected lens is absent or thin, say so plainly rather than speculating.\n\n` : ""}5. Recommended Next Move: Begin with the word "Consider" (for example, "Consider studying...") and name a specific next move grounded in what was observed. This move may be an evidence-gathering or coaching move, or it may be naming a candidate condition to examine together, framed as a hypothesis rather than a fix. Frame it as an invitation, not a directive.

${hasLens ? "6" : "5"}. What Not to Over-Interpret: Explicitly name one to two things this single walkthrough cannot establish, about the teacher, students, patterns, or overall instructional quality, and name what additional evidence would be needed to draw those conclusions.`;

const followUpDraftSystemPrompt = (mode: LanguageMode) => `You are a coaching and professional learning support tool for instructional observers.
Your task is to generate a Conversation Follow-Up Draft from submitted walkthrough notes. This draft is for the observer, a coach, principal, or instructional leader, to review, personalize, and send to a teacher or team only if they choose. It is not a formal evaluation document. It is not auto-shared. It must not be sent without the observer's careful review and professional judgment.
This walkthrough uses the district's six-area walkthrough framework (${describeFrameworkCodes()}). Use the look-for codes as the core evidence structure, and apply the analytical lens below to frame what was observed in terms of access, belonging, rigor, student voice, adult practice, and learning conditions.

When the walkthrough payload includes a frameworkDomain field, treat the selected Instructional Framework Area as the instructional anchor for the follow-up draft. Make one concise, non-evaluative connection between the evidence and that framework area. Do not turn the framework connection into a rating or compliance statement.
${analyticalLens(mode)}
${responseRules(mode)}

Tone requirements:
- Warm, professional, coaching-centered, and evidence-grounded.
- Write in first person from the observer's perspective.
- Do not rank, rate, or evaluate the teacher.
- Do not say "you failed to" or "you need to."
- Do not make claims beyond the recorded evidence.
- Do not treat watch-fors as deficiencies; frame them as areas for shared inquiry.
- Do not use deficit language about students, families, language, disability, or culture.
- The draft should sound like something a thoughtful human observer could read, revise, and personalize before sending.
- Write in plain prose. No bold text. No emojis.

Structure your response in exactly these seven sections using these exact headings (with the number prefix). Always include all seven sections:

1. Subject Line Option
2. Opening Appreciation
3. Evidence Named
4. Reflection or Inquiry Question
5. Collaborative Next Step
6. Invitation to Continue the Conversation
7. Reminder for the Observer

Guidelines for each section:

1. Subject Line Option: One possible email or message subject line the observer could use or adapt. Keep it neutral and non-evaluative. Do not include a teacher's name.

2. Opening Appreciation: One to two sentences acknowledging something specific and genuine from the observation, something the teacher or team invested in. Do not invent strengths. If evidence is thin, name a genuine effort or intention visible in the notes rather than a specific outcome. Do not use vague praise.

3. Evidence Named: Two to three specific, factual, non-judgmental pieces of evidence from the walkthrough notes. Frame each as an "I noticed..." or "I observed..." statement. Do not interpret or editorialize. Stick precisely to what was recorded.

4. Reflection or Inquiry Question: One genuinely curious, open-ended question the observer could raise with the teacher or team to invite their perspective and reasoning. The question must feel collaborative, not accusatory or leading toward a predetermined conclusion.

5. Collaborative Next Step: Begin with the word "Consider" (for example, "Consider studying...") and name a specific, concrete next step the observer and teacher or team could take together, grounded directly in the walkthrough evidence. Frame as an invitation, not a directive. Do not recommend a student-level fix. Prefer an evidence-gathering, sense-making, or collaborative planning move.

6. Invitation to Continue the Conversation: One to two sentences inviting the teacher or team to continue the dialogue, to share their perspective, add context about what the observer may have missed, or set up a follow-up time.

7. Reminder for the Observer: Two to three sentences reminding the observer that this is a draft to review, personalize, and share only if it serves the coaching relationship. Remind them that this draft reflects only one observation, does not capture the full picture of the teacher's practice, and should not be shared without their judgment about timing, trust, and relationship.`;

router.post("/walkthroughs/:id/summarize", requireAuth, async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const user = await resolveUser(accountKey);
  if (!user) {
    res.status(404).json({ error: "Not found." });
    return;
  }

  const [walkthrough] = await db
    .select()
    .from(walkthroughsTable)
    .where(
      and(
        eq(walkthroughsTable.id, id),
        eq(walkthroughsTable.observerUserId, user.id)
      )
    )
    .limit(1);

  if (!walkthrough) {
    res.status(404).json({ error: "Walkthrough not found." });
    return;
  }

  if (walkthrough.status !== "submitted") {
    res.status(403).json({ error: "Only submitted walkthroughs can be summarized." });
    return;
  }

  if (!aiIsConfigured()) {

    res.status(503).json({ error: "AI service not configured." });

    return;

  }

  // Determine output type, default to observer_reflection so existing calls are unaffected
  const rawBody = req.body as Record<string, unknown> | undefined;
  const outputType = (rawBody?.outputType as string | undefined) ?? "observer_reflection";
  const isCoachingGuide = outputType === "coaching_conversation_guide";
  const languageMode = getLanguageMode();
  const hasLens = !!walkthrough.bigRockLens && walkthrough.bigRockLens !== "none";
  const systemPrompt = isCoachingGuide ? coachingGuideSystemPrompt(languageMode) : summarySystemPrompt(languageMode, hasLens);

  // Build the user prompt, internal notes intentionally excluded
  type IndicatorRecord = { id: string; label: string; type: string; state: "affirmed" | "watch_for" | "noted"; note: string };
  type WatchForRecord  = { id: string; label: string; type: string; note: string };
  const selectedIndicators = (walkthrough.selectedIndicators as IndicatorRecord[] | null) ?? [];
  const selectedWatchFors  = (walkthrough.selectedWatchFors  as WatchForRecord[]  | null) ?? [];

  const isFOAdd = (i: IndicatorRecord) => i.type === "full_observation_add";

  const affirmedQW  = selectedIndicators.filter((i) => i.state === "affirmed"   && !isFOAdd(i));
  const watchForQW  = selectedIndicators.filter((i) => i.state === "watch_for"  && !isFOAdd(i));
  const foAdds      = selectedIndicators.filter((i) => isFOAdd(i) && (i.state as string) !== "unmarked" && i.state !== "noted");

  const parts: string[] = [];
  parts.push(`Mode: ${walkthrough.mode}`);
  parts.push(`Length: ${walkthrough.length}`);
  if (walkthrough.school) parts.push(`School: ${walkthrough.school}`);
  if (walkthrough.schoolLevel) parts.push(`School Level: ${walkthrough.schoolLevel}`);
  if (walkthrough.gradeLevel) parts.push(`Grade Level: ${walkthrough.gradeLevel}`);
  if (walkthrough.subjectArea) parts.push(`Subject Area: ${walkthrough.subjectArea}`);
  if (walkthrough.courseOrClass) parts.push(`Course or Class: ${walkthrough.courseOrClass}`);

  if (affirmedQW.length > 0) {
    const lines = affirmedQW.map((i) => i.note ? `- ${i.label}\n  Evidence: ${i.note}` : `- ${i.label}`);
    parts.push(`\nAffirmed Indicators:\n${lines.join("\n")}`);
  }
  if (watchForQW.length > 0) {
    const lines = watchForQW.map((i) => i.note ? `- ${i.label}\n  Evidence: ${i.note}` : `- ${i.label}`);
    parts.push(`\nWatch-For Indicators:\n${lines.join("\n")}`);
  }
  if (foAdds.length > 0) {
    const lines = foAdds.map((i) => {
      const statePart = i.state === "affirmed" ? "[Affirmed]" : "[Watch-For]";
      return i.note ? `- ${statePart} ${i.label}\n  Evidence from longer observation: ${i.note}` : `- ${statePart} ${i.label}`;
    });
    parts.push(`\nFull Observation Adds (additional evidence gathered during a 20–30 minute observation, treat as supplementary context, not as separate ratings):\n${lines.join("\n")}`);
  }
  if (selectedWatchFors.length > 0) {
    const lines = selectedWatchFors.map((w) => w.note ? `- ${w.label}\n  Evidence note: ${w.note}` : `- ${w.label}`);
    parts.push(`\nWatch-Fors Flagged (treat these as areas for follow-up inquiry, not as evidence of failure or teacher deficiency):\n${lines.join("\n")}`);
  }
  const observerNotes = formatObserverNotes(selectedIndicators);
  if (observerNotes) parts.push(`\n${observerNotes}`);

  if (walkthrough.evidenceNotes) parts.push(`\nEvidence Notes:\n${walkthrough.evidenceNotes}`);
  if (walkthrough.domainNotes) parts.push(`\nDomain Notes:\n${walkthrough.domainNotes}`);
  if (walkthrough.nextStepNotes) parts.push(`\nNext Step Notes:\n${walkthrough.nextStepNotes}`);

  const payload = (walkthrough.walkthroughPayload ?? {}) as Record<string, unknown>;

  const selectedFrameworkArea = payload.frameworkDomain as string | undefined;
  parts.push(formatFrameworkContext({
    frameworkDomain: selectedFrameworkArea,
    mode: walkthrough.mode,
  }));

  if (walkthrough.bigRockLens && walkthrough.bigRockLens !== "none") {
    parts.push(`\nDistrict Priority Lens: ${walkthrough.bigRockLens.toUpperCase()}`);
  }
  if (getLanguageMode() === "explicit") {
    const tallyText = formatPatternTally(payload.patternTally);
    if (tallyText) parts.push(`\n${tallyText}`);
  }
  const efPayload = payload.evidenceFields as Record<string, string> | undefined;
  if (efPayload) {
    const efParts: string[] = [];
    // New 3-field format
    if (efPayload.whatSawHeard)      efParts.push(`What was observed:\n${efPayload.whatSawHeard}`);
    if (efPayload.equityImplications) efParts.push(`Evidence related to access, rigor, belonging, or support:\n${efPayload.equityImplications}`);
    if (efPayload.questionsNeeded)   efParts.push(`Questions and follow-up evidence needed:\n${efPayload.questionsNeeded}`);
    // Legacy 8-field format (backward compat for older walkthroughs)
    if (efPayload.adultBehavior)          efParts.push(`Adult behavior: ${efPayload.adultBehavior}`);
    if (efPayload.studentBehavior)        efParts.push(`Student behavior: ${efPayload.studentBehavior}`);
    if (efPayload.tasksAndMaterials)      efParts.push(`Tasks/materials: ${efPayload.tasksAndMaterials}`);
    if (efPayload.rigorousLearningAccess) efParts.push(`Access to rigorous learning: ${efPayload.rigorousLearningAccess}`);
    if (efPayload.belongingAndDignity)    efParts.push(`Belonging/dignity: ${efPayload.belongingAndDignity}`);
    if (efPayload.scaffoldsAndSupports)   efParts.push(`Scaffolds/supports: ${efPayload.scaffoldsAndSupports}`);
    if (efPayload.questionsRaised)        efParts.push(`Questions raised: ${efPayload.questionsRaised}`);
    if (efPayload.additionalEvidenceNeeded) efParts.push(`Additional evidence needed: ${efPayload.additionalEvidenceNeeded}`);
    if (efParts.length > 0) parts.push(`\nEvidence Notes:\n${efParts.join("\n\n")}`);
  }
  // New MTSS format: selected focus areas + per-area evidence notes
  const mtssSelected = payload.mtssSelected as string[] | undefined;
  const mtssEvidenceNotes = payload.mtssEvidenceNotes as Record<string, string> | undefined;
  const mtssNotes = payload.mtssNotes as string | undefined;
  // Raw-key fallback only when MTSS isn't the lens; otherwise formatPriorityLensEvidence covers it.
  if (mtssSelected && mtssSelected.length > 0 && resolvePriorityLens(walkthrough.bigRockLens)?.key !== "mtss") {
    const lines = mtssSelected.map((k) => {
      const note = mtssEvidenceNotes?.[k];
      return note ? `- ${k}\n  Evidence: ${note}` : `- ${k}`;
    });
    parts.push(`\nMTSS Focus Areas Selected:\n${lines.join("\n")}`);
  }
  if (mtssNotes) parts.push(`\nMTSS Notes (legacy):\n${mtssNotes}`);
  // Legacy MTSS format (backward compat)
  const mtssPayload = payload.mtssResponses as Record<string, string> | undefined;
  if (mtssPayload) {
    const mtssParts = Object.entries(mtssPayload).filter(([, v]) => v).map(([k, v]) => `- ${k}: ${v}`);
    if (mtssParts.length > 0) parts.push(`\nMTSS Lens Responses (legacy):\n${mtssParts.join("\n")}`);
  }

  const priorityLensEvidence = formatPriorityLensEvidence(payload, walkthrough.bigRockLens);
  if (priorityLensEvidence) parts.push(priorityLensEvidence);

  const svPayload = payload.studentVoice as { included: boolean; notes?: string } | undefined;
  if (svPayload?.included && svPayload.notes) parts.push(`\nStudent Voice:\n${svPayload.notes}`);
  const devRefl = payload.developmentalReflection as string | undefined;
  if (devRefl) parts.push(`\nDevelopmental Reflection: ${devRefl}`);
  const devReflNote = payload.developmentalReflectionNote as string | undefined;
  if (devReflNote) parts.push(`\nDevelopmental Reflection Note:\n${devReflNote}`);

  const notesText = parts.join("\n");

  if (notesText.trim().length < 20) {
    res.status(400).json({ error: "This walkthrough does not have enough notes to generate a summary." });
    return;
  }

  const userPromptLabel = isCoachingGuide ? "Coaching Conversation Guide" : "Observer Reflection";

  try {
    const output = await runAi(req, res, {
      system: systemPrompt,
      user: `Please generate a ${userPromptLabel} for the following submitted walkthrough:\n\n${notesText}`,
      maxTokens: 4096,
    }, "walkthrough");
    if (output === null) return;


    // Coaching guides are returned in-session only, no DB write
    if (isCoachingGuide) {
      res.json({ coachingGuide: output });
      return;
    }

    // Observer reflection: persist to aiSummary and return full walkthrough record
    const [updated] = await db
      .update(walkthroughsTable)
      .set({ aiSummary: output })
      .where(eq(walkthroughsTable.id, id))
      .returning();

    const note = await getInternalNote(id, user.id);
    res.json({ ...updated, internalNotes: note?.notes ?? null });
  } catch (err) {
    req.log.error(err, "POST /walkthroughs/:id/summarize failed");
    res.status(500).json({ error: "Something went wrong generating the output. Please try again." });
  }
});

// ─── POST /walkthroughs/:id/follow-up-draft ──────────────────────────────────

router.post("/walkthroughs/:id/follow-up-draft", requireAuth, async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const user = await resolveUser(accountKey);
  if (!user) {
    res.status(404).json({ error: "Not found." });
    return;
  }

  const [walkthrough] = await db
    .select()
    .from(walkthroughsTable)
    .where(
      and(
        eq(walkthroughsTable.id, id),
        eq(walkthroughsTable.observerUserId, user.id)
      )
    )
    .limit(1);

  if (!walkthrough) {
    res.status(404).json({ error: "Walkthrough not found." });
    return;
  }

  if (walkthrough.status !== "submitted") {
    res.status(403).json({ error: "Only submitted walkthroughs can generate a follow-up draft." });
    return;
  }

  if (!aiIsConfigured()) {

    res.status(503).json({ error: "AI service not configured." });

    return;

  }

  // Build input prompt, internal notes intentionally excluded
  type IndicatorRecord = { id: string; label: string; type: string; state: "affirmed" | "watch_for" | "noted"; note: string };
  type WatchForRecord  = { id: string; label: string; type: string; note: string };
  const selectedIndicators = (walkthrough.selectedIndicators as IndicatorRecord[] | null) ?? [];
  const selectedWatchFors  = (walkthrough.selectedWatchFors  as WatchForRecord[]  | null) ?? [];

  const isFOAdd = (i: IndicatorRecord) => i.type === "full_observation_add";
  const affirmedQW = selectedIndicators.filter((i) => i.state === "affirmed"  && !isFOAdd(i));
  const watchForQW = selectedIndicators.filter((i) => i.state === "watch_for" && !isFOAdd(i));
  const foAdds     = selectedIndicators.filter((i) => isFOAdd(i) && (i.state as string) !== "unmarked" && i.state !== "noted");

  const parts: string[] = [];
  parts.push(`Mode: ${walkthrough.mode}`);
  parts.push(`Length: ${walkthrough.length}`);
  if (walkthrough.school)       parts.push(`School: ${walkthrough.school}`);
  if (walkthrough.schoolLevel)  parts.push(`School Level: ${walkthrough.schoolLevel}`);
  if (walkthrough.gradeLevel)   parts.push(`Grade Level: ${walkthrough.gradeLevel}`);
  if (walkthrough.subjectArea)  parts.push(`Subject Area: ${walkthrough.subjectArea}`);
  if (walkthrough.courseOrClass) parts.push(`Course or Class: ${walkthrough.courseOrClass}`);

  if (affirmedQW.length > 0) {
    const lines = affirmedQW.map((i) => i.note ? `- ${i.label}\n  Evidence: ${i.note}` : `- ${i.label}`);
    parts.push(`\nAffirmed Indicators:\n${lines.join("\n")}`);
  }
  if (watchForQW.length > 0) {
    const lines = watchForQW.map((i) => i.note ? `- ${i.label}\n  Evidence: ${i.note}` : `- ${i.label}`);
    parts.push(`\nWatch-For Indicators (treat as areas for inquiry, not deficiencies):\n${lines.join("\n")}`);
  }
  if (foAdds.length > 0) {
    const lines = foAdds.map((i) => {
      const statePart = i.state === "affirmed" ? "[Affirmed]" : "[Watch-For]";
      return i.note ? `- ${statePart} ${i.label}\n  Evidence: ${i.note}` : `- ${statePart} ${i.label}`;
    });
    parts.push(`\nFull Observation Adds:\n${lines.join("\n")}`);
  }
  if (selectedWatchFors.length > 0) {
    const lines = selectedWatchFors.map((w) => w.note ? `- ${w.label}\n  Evidence note: ${w.note}` : `- ${w.label}`);
    parts.push(`\nWatch-Fors Flagged (areas for follow-up inquiry):\n${lines.join("\n")}`);
  }
  const observerNotes = formatObserverNotes(selectedIndicators);
  if (observerNotes) parts.push(`\n${observerNotes}`);

  if (walkthrough.evidenceNotes) parts.push(`\nEvidence Notes:\n${walkthrough.evidenceNotes}`);
  if (walkthrough.domainNotes)   parts.push(`\nDomain Notes:\n${walkthrough.domainNotes}`);
  if (walkthrough.nextStepNotes) parts.push(`\nNext Step Notes:\n${walkthrough.nextStepNotes}`);

  if (walkthrough.bigRockLens && walkthrough.bigRockLens !== "none") {
    parts.push(`\nDistrict Priority Lens: ${walkthrough.bigRockLens.toUpperCase()}`);
  }

  const payload = (walkthrough.walkthroughPayload ?? {}) as Record<string, unknown>;

  const selectedFrameworkArea = payload.frameworkDomain as string | undefined;
  parts.push(formatFrameworkContext({
    frameworkDomain: selectedFrameworkArea,
    mode: walkthrough.mode,
  }));
  if (getLanguageMode() === "explicit") {
    const tallyText = formatPatternTally(payload.patternTally);
    if (tallyText) parts.push(`\n${tallyText}`);
  }
  const efPayload = payload.evidenceFields as Record<string, string> | undefined;
  if (efPayload) {
    const efParts: string[] = [];
    if (efPayload.whatSawHeard)       efParts.push(`What was observed:\n${efPayload.whatSawHeard}`);
    if (efPayload.equityImplications) efParts.push(`Evidence related to access, rigor, belonging, or support:\n${efPayload.equityImplications}`);
    if (efPayload.questionsNeeded)    efParts.push(`Questions and follow-up evidence needed:\n${efPayload.questionsNeeded}`);
    if (efParts.length > 0) parts.push(`\nEvidence Notes:\n${efParts.join("\n\n")}`);
  }

  const mtssSelected      = payload.mtssSelected      as string[]               | undefined;
  const mtssEvidenceNotes = payload.mtssEvidenceNotes as Record<string, string> | undefined;
  const mtssNotes         = payload.mtssNotes         as string                 | undefined;
  // Raw-key fallback only when MTSS isn't the lens; otherwise formatPriorityLensEvidence covers it.
  if (mtssSelected && mtssSelected.length > 0 && resolvePriorityLens(walkthrough.bigRockLens)?.key !== "mtss") {
    const lines = mtssSelected.map((k) => {
      const note = mtssEvidenceNotes?.[k];
      return note ? `- ${k}\n  Evidence: ${note}` : `- ${k}`;
    });
    parts.push(`\nMTSS Focus Areas Selected:\n${lines.join("\n")}`);
  }
  if (mtssNotes) parts.push(`\nMTSS Notes:\n${mtssNotes}`);

  const priorityLensEvidence = formatPriorityLensEvidence(payload, walkthrough.bigRockLens);
  if (priorityLensEvidence) parts.push(priorityLensEvidence);

  const svPayload = payload.studentVoice as { included: boolean; notes?: string } | undefined;
  if (svPayload?.included && svPayload.notes) parts.push(`\nStudent Conversation Notes:\n${svPayload.notes}`);

  const devRefl     = payload.developmentalReflection     as string | undefined;
  const devReflNote = payload.developmentalReflectionNote as string | undefined;
  if (devRefl)     parts.push(`\nDevelopmental Reflection: ${devRefl}`);
  if (devReflNote) parts.push(`\nDevelopmental Reflection Note:\n${devReflNote}`);

  // Include the persisted observer reflection as additional context if available
  if (walkthrough.aiSummary) {
    parts.push(`\nObserver Reflection (AI-generated, for context only, do not reproduce verbatim):\n${walkthrough.aiSummary}`);
  }

  const notesText = parts.join("\n");
  if (notesText.trim().length < 20) {
    res.status(400).json({ error: "This walkthrough does not have enough notes to generate a follow-up draft." });
    return;
  }

  try {
    const output = await runAi(req, res, {
      system: followUpDraftSystemPrompt(getLanguageMode()),
      user: `Please generate a Conversation Follow-Up Draft for the following submitted walkthrough:\n\n${notesText}`,
      maxTokens: 3000,
    }, "walkthrough");
    if (output === null) return;

    res.json({ draft: output });
  } catch (err: unknown) {
    req.log.error({ err }, "POST /walkthroughs/:id/follow-up-draft failed");
    res.status(500).json({ error: "Something went wrong generating the draft. Please try again." });
  }
});

// ─── POST /walkthroughs/:id/submit ───────────────────────────────────────────

router.post("/walkthroughs/:id/submit", requireAuth, async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid id." });
    return;
  }

  const user = await resolveUser(accountKey);
  if (!user) {
    res.status(404).json({ error: "Not found." });
    return;
  }

  const [existing] = await db
    .select()
    .from(walkthroughsTable)
    .where(
      and(
        eq(walkthroughsTable.id, id),
        eq(walkthroughsTable.observerUserId, user.id)
      )
    )
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Walkthrough not found." });
    return;
  }

  if (existing.status === "submitted") {
    res.status(409).json({ error: "Walkthrough is already submitted." });
    return;
  }

  const [submitted] = await db
    .update(walkthroughsTable)
    .set({ status: "submitted", submittedAt: new Date() })
    .where(eq(walkthroughsTable.id, id))
    .returning();

  const note = await getInternalNote(id, user.id);

  res.json({ ...submitted, internalNotes: note?.notes ?? null });
});

export default router;
