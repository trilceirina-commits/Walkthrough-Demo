import { Router, json } from "express";
import { db, usersTable, walkthroughSessionsTable, walkthroughsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { insertWalkthroughSessionSchema } from "@workspace/db";
import { requireAuth, getAccountKey } from "../lib/auth";
import { aiIsConfigured } from "../lib/ai";
import { runAi } from "../lib/ai-route";
import { analyticalLens, responseRules, getLanguageMode, HEADINGS, type LanguageMode } from "../lib/language-mode";
import { formatObserverNotes, formatPatternTally } from "@workspace/walkthrough-lenses";
import { formatPriorityLensEvidence, resolvePriorityLens, describeFrameworkCodes, formatFrameworkAreaLabel } from "../lib/priority-lens";

const router = Router();

async function resolveUser(accountKey: string) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.accountKey, accountKey))
    .limit(1);
  return user ?? null;
}

// ─── GET /walkthrough-sessions ────────────────────────────────────────────────

router.get("/walkthrough-sessions", requireAuth, async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const user = await resolveUser(accountKey);
  if (!user) { res.json([]); return; }

  const sessions = await db
    .select()
    .from(walkthroughSessionsTable)
    .where(eq(walkthroughSessionsTable.facilitatorUserId, user.id))
    .orderBy(desc(walkthroughSessionsTable.createdAt));

  res.json(sessions);
});

// ─── POST /walkthrough-sessions ───────────────────────────────────────────────

router.post("/walkthrough-sessions", requireAuth, json(), async (req, res): Promise<void> => {
  try {
    const accountKey = getAccountKey(req);
    const user = await resolveUser(accountKey);
    if (!user) { res.status(401).json({ error: "User not found." }); return; }

    const parsed = insertWalkthroughSessionSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }

    const { data } = parsed;

    const [session] = await db
      .insert(walkthroughSessionsTable)
      .values({
        title: data.title,
        school: data.school ?? null,
        observationType: data.observationType ?? null,
        frameworkDomain: data.frameworkDomain,
        equityFocusDomain: data.equityFocusDomain ?? null,
        pairedWithDomain5: data.pairedWithDomain5 ?? false,
        bigRockLens: data.bigRockLens ?? "none",
        facilitatorUserId: user.id,
        status: "active",
        purposeNotes: data.purposeNotes ?? null,
      })
      .returning();

    res.status(201).json(session);
  } catch (err: unknown) {
    req.log.error({ err }, "POST /walkthrough-sessions failed");
    res.status(500).json({ error: "Failed to create session. Please try again." });
  }
});

// ─── GET /walkthrough-sessions/:id ───────────────────────────────────────────

router.get("/walkthrough-sessions/:id", requireAuth, async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id." }); return; }

  const user = await resolveUser(accountKey);
  if (!user) { res.status(404).json({ error: "Not found." }); return; }

  const [session] = await db
    .select()
    .from(walkthroughSessionsTable)
    .where(and(
      eq(walkthroughSessionsTable.id, id),
      eq(walkthroughSessionsTable.facilitatorUserId, user.id)
    ))
    .limit(1);

  if (!session) { res.status(404).json({ error: "Session not found." }); return; }

  const linked = await db
    .select()
    .from(walkthroughsTable)
    .where(eq(walkthroughsTable.sessionId, id))
    .orderBy(desc(walkthroughsTable.createdAt));

  res.json({ ...session, walkthroughs: linked });
});

// ─── PATCH /walkthrough-sessions/:id/status ──────────────────────────────────

router.patch("/walkthrough-sessions/:id/status", requireAuth, json(), async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id." }); return; }

  const user = await resolveUser(accountKey);
  if (!user) { res.status(404).json({ error: "Not found." }); return; }

  const { status } = req.body as { status?: unknown };
  if (status !== "active" && status !== "closed") {
    res.status(400).json({ error: "status must be 'active' or 'closed'." });
    return;
  }

  const [updated] = await db
    .update(walkthroughSessionsTable)
    .set({ status })
    .where(and(
      eq(walkthroughSessionsTable.id, id),
      eq(walkthroughSessionsTable.facilitatorUserId, user.id),
    ))
    .returning();

  if (!updated) { res.status(404).json({ error: "Session not found." }); return; }

  res.json(updated);
});


function getPriorityLensSessionGuidance(bigRockLens: string | null | undefined): string | null {
  const lens = resolvePriorityLens(bigRockLens);
  if (!lens) return null;
  return [
    `${lens.label} Session Synthesis Guidance:`,
    `- ${lens.aiGuidance}`,
    `- Do not treat the presence of ${lens.label} structures, protocols, or routines as proof that students had access.`,
    "- Where the evidence across walkthroughs points to one, name a specific instructional or structural condition that may be producing a pattern, as a grounded hypothesis to test, not a conclusion about any teacher.",
  ].join("\n");
}

const sessionSynthesisSystemPrompt = (mode: LanguageMode) => `You are an instructional synthesis tool for the district.
Your task is to generate a Session Synthesis from multiple submitted walkthrough records collected during a group learning walk. This synthesis is for a facilitator, a coach, principal, or instructional leader, to use as preparation for collective inquiry, professional learning, or coaching conversation planning. It is not a formal evaluation document.
This session uses the district's six-area walkthrough framework (${describeFrameworkCodes()}).
${analyticalLens(mode)}
${responseRules(mode)}

Critical guardrails for this session synthesis:
- Use submitted walkthroughs only. Drafts are excluded.
- Do not rank teachers, compare observers, or evaluate individual classrooms.
- Do not make claims based on a single data point.
- Do not treat frequency as truth. A pattern appearing across many walkthroughs reflects what observers noticed in the moment, not definitively what is happening in all classrooms.
- Do not treat absence of evidence as evidence of absence.
- Treat watch-fors as inquiry flags for the team, not as evidence of teacher failure or deficiency.
- Name explicitly what cannot be concluded from this evidence base.
- When evidence is thin or inconsistent, say so plainly.
- Prefer collective inquiry, coaching, and evidence-gathering next moves before recommending technical fixes.
- Do not name or imply individual teacher identifiers, treat all evidence as belonging to the session as a whole.
- Do not reference individual walkthrough record IDs in the synthesis.

Tone requirements:
- Collective and systems-oriented, not evaluative or comparative.
- Warm, plain-spoken, and directly useful for a principal, coach, or facilitator.
- Write in plain prose. No bold text. No emojis.

Structure your response in exactly these seven sections using these exact headings (with the number prefix). Always include all seven sections, even when evidence is thin:

1. Session Evidence Summary
2. ${HEADINGS.sessionPatterns}
3. Connection to the District Instructional Framework
4. District Priority Lens Connections
5. Questions for Follow-Up Inquiry
6. Recommended Next Moves
7. What Not to Over-Interpret

Guidelines for each section:

1. Session Evidence Summary: Two to four sentences describing the most notable observable patterns across this session's walkthroughs as a coherent collective picture. Name what was broadly documented. State the number of submitted walkthroughs the synthesis is based on. Describe only, do not interpret yet.

2. ${HEADINGS.sessionPatterns}: Two to four sentences connecting what was observed across classrooms to access and opportunity: participation structures, identity affirmation, task design, language assets, belonging, ${mode === "explicit" ? "disproportionality, " : ""}or rigor. Be explicit that access is a question of adult-designed conditions, not student behavior or motivation. Name where evidence is thin, inconsistent, or absent.

3. Connection to the District Instructional Framework: Use this exact structure:
Selected Instructional Framework Area: [name the selected instructional framework area, such as Environment, Planning, Instruction, or Assessment. If it was not recorded, write "Not recorded."]
Then write one to three sentences connecting the session evidence to the selected Instructional Framework Area as the district instructional anchor.

4. District Priority Lens Connections: If no district priority lens was selected for this session, begin with exactly: "No district priority lens was selected for this session." Then briefly connect the evidence to the general framework only. If a lens was selected, connect the cross-walkthrough evidence to that lens using the session synthesis guidance provided. For any selected lens, name what was present, what was absent or thin, and what remains unclear. Do not invent lens evidence that was not recorded.

5. Questions for Follow-Up Inquiry: Provide four to six questions that would guide the team's collective inquiry, professional learning, or follow-up data gathering. Questions must be genuinely curious and open, not leading toward a predetermined answer. Begin each question with a dash (-).

6. Recommended Next Moves: Begin with exactly "Consider first..." and name a specific collective evidence-gathering, inquiry, or professional learning move before recommending any technical fix. This should be grounded in what was actually observed across the session. Frame it as an invitation, not a directive. Then name one or two additional possible next moves as separate sentences.

7. What Not to Over-Interpret: Explicitly name two to three things this session's walkthroughs cannot establish, about teachers, students, overall patterns, or school-wide instructional quality, and name what additional evidence would be needed to draw those conclusions. This section protects educators and the integrity of collective inquiry.`;

// ─── POST /walkthrough-sessions/:id/synthesize ───────────────────────────────

router.post("/walkthrough-sessions/:id/synthesize", requireAuth, async (req, res): Promise<void> => {
  const accountKey = getAccountKey(req);
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id." }); return; }

  const user = await resolveUser(accountKey);
  if (!user) { res.status(404).json({ error: "Not found." }); return; }

  const [session] = await db
    .select()
    .from(walkthroughSessionsTable)
    .where(and(
      eq(walkthroughSessionsTable.id, id),
      eq(walkthroughSessionsTable.facilitatorUserId, user.id),
    ))
    .limit(1);

  if (!session) { res.status(404).json({ error: "Session not found." }); return; }

  const submitted = await db
    .select()
    .from(walkthroughsTable)
    .where(and(
      eq(walkthroughsTable.sessionId, id),
      eq(walkthroughsTable.status, "submitted"),
    ));

  if (submitted.length === 0) {
    res.status(400).json({ error: "No submitted walkthroughs in this session." });
    return;
  }

  if (!aiIsConfigured()) {

    res.status(503).json({ error: "AI service not configured." });

    return;

  }

  type IndicatorRecord = { id: string; label: string; type: string; state: "affirmed" | "watch_for" | "noted"; note: string };
  type WatchForRecord  = { id: string; label: string; type: string; note: string };

  const sessionParts: string[] = [
    `Session Title: ${session.title}`,
    `Selected Instructional Framework Area: ${formatFrameworkAreaLabel(session.frameworkDomain)}`,
    `Total Submitted Walkthroughs: ${submitted.length}`,
  ];
  if (session.school) sessionParts.push(`School: ${session.school}`);
  if (session.observationType) sessionParts.push(`Observation Type: ${session.observationType}`);
  if (session.bigRockLens && session.bigRockLens !== "none") sessionParts.push(`District Priority Lens: ${session.bigRockLens}`);
  const priorityLensSessionGuidance = getPriorityLensSessionGuidance(session.bigRockLens);
  if (priorityLensSessionGuidance) sessionParts.push(priorityLensSessionGuidance);
  if (session.purposeNotes) sessionParts.push(`Session Purpose: ${session.purposeNotes}`);

  const walkthroughSections: string[] = [];
  submitted.forEach((w, i) => {
    const wParts: string[] = [`--- Walkthrough ${i + 1} of ${submitted.length} ---`];
    if (w.school)          wParts.push(`School: ${w.school}`);
    if (w.gradeLevel)      wParts.push(`Grade Level: ${w.gradeLevel}`);
    if (w.subjectArea)     wParts.push(`Subject Area: ${w.subjectArea}`);

    const indicators = (w.selectedIndicators as IndicatorRecord[] | null) ?? [];
    const watchFors  = (w.selectedWatchFors  as WatchForRecord[]  | null) ?? [];
    const isFOAdd    = (ind: IndicatorRecord) => ind.type === "full_observation_add";

    const affirmed = indicators.filter((ind) => ind.state === "affirmed"  && !isFOAdd(ind));
    const watchFor = indicators.filter((ind) => ind.state === "watch_for" && !isFOAdd(ind));

    if (affirmed.length > 0) {
      wParts.push(`Affirmed Indicators:\n${affirmed.map((ind) => ind.note ? `  - ${ind.label}\n    Evidence: ${ind.note}` : `  - ${ind.label}`).join("\n")}`);
    }
    if (watchFor.length > 0) {
      wParts.push(`Watch-For Indicators (treat as inquiry flags, not failures):\n${watchFor.map((ind) => ind.note ? `  - ${ind.label}\n    Evidence: ${ind.note}` : `  - ${ind.label}`).join("\n")}`);
    }
    if (watchFors.length > 0) {
      wParts.push(`Watch-Fors Flagged:\n${watchFors.map((wf) => wf.note ? `  - ${wf.label}\n    Note: ${wf.note}` : `  - ${wf.label}`).join("\n")}`);
    }
    const observerNotes = formatObserverNotes(indicators);
    if (observerNotes) wParts.push(observerNotes);

    if (w.evidenceNotes) wParts.push(`Evidence Notes: ${w.evidenceNotes}`);
    if (w.domainNotes)   wParts.push(`Domain Notes: ${w.domainNotes}`);

    const payload = (w.walkthroughPayload ?? {}) as Record<string, unknown>;
    if (getLanguageMode() === "explicit") {
      const tallyText = formatPatternTally(payload.patternTally);
      if (tallyText) wParts.push(tallyText);
    }
    const ef = payload.evidenceFields as Record<string, string> | undefined;
    if (ef) {
      const efParts: string[] = [];
      if (ef.whatSawHeard)       efParts.push(`What was observed: ${ef.whatSawHeard}`);
      if (ef.equityImplications) efParts.push(`Evidence related to access, rigor, belonging, or support: ${ef.equityImplications}`);
      if (ef.questionsNeeded)    efParts.push(`Questions needed: ${ef.questionsNeeded}`);
      if (efParts.length > 0) wParts.push(`Evidence:\n${efParts.join("\n")}`);
    }

    const mtssSelected     = payload.mtssSelected     as string[]              | undefined;
    const mtssEvidenceNotes= payload.mtssEvidenceNotes as Record<string,string> | undefined;
    const mtssNotes        = payload.mtssNotes         as string               | undefined;
    const walkthroughLens  = w.bigRockLens ?? session.bigRockLens;
    // Raw-key fallback only when MTSS isn't the lens; otherwise formatPriorityLensEvidence covers it.
    if (mtssSelected && mtssSelected.length > 0 && resolvePriorityLens(walkthroughLens)?.key !== "mtss") {
      wParts.push(`MTSS Focus Areas:\n${mtssSelected.map((k) => {
        const note = mtssEvidenceNotes?.[k];
        return note ? `  - ${k}\n    Evidence: ${note}` : `  - ${k}`;
      }).join("\n")}`);
    }
    if (mtssNotes) wParts.push(`MTSS Notes: ${mtssNotes}`);

    const priorityLensEvidence = formatPriorityLensEvidence(payload, walkthroughLens);
    if (priorityLensEvidence) wParts.push(priorityLensEvidence);

    const sv = payload.studentVoice as { included: boolean; notes?: string } | undefined;
    if (sv?.included && sv.notes) wParts.push(`Student Voice: ${sv.notes}`);

    const devRefl     = payload.developmentalReflection     as string | undefined;
    const devReflNote = payload.developmentalReflectionNote as string | undefined;
    if (devRefl)     wParts.push(`Developmental Reflection: ${devRefl}`);
    if (devReflNote) wParts.push(`Developmental Reflection Note: ${devReflNote}`);

    walkthroughSections.push(wParts.join("\n"));
  });

  const fullInput = `${sessionParts.join("\n")}\n\n${walkthroughSections.join("\n\n")}`;

  try {
    const output = await runAi(req, res, {
      system: sessionSynthesisSystemPrompt(getLanguageMode()),
      user: `Please generate a Session Synthesis for the following group walkthrough session:\n\n${fullInput}`,
      maxTokens: 6000,
    }, "session synthesis");
    if (output === null) return;

    res.json({ synthesis: output });
  } catch (err: unknown) {
    req.log.error({ err }, "POST /walkthrough-sessions/:id/synthesize failed");
    res.status(500).json({ error: "Failed to generate synthesis. Please try again." });
  }
});

export default router;
