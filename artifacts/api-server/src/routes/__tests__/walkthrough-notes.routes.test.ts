import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import express from "express";
import { readFileSync } from "node:fs";
import {
  FRAMEWORK_INDICATOR_SETS,
  OBSERVER_NOTES_HEADING,
  serializeIndicatorSelections,
  restoreCaptureIndicatorState,
  formatMarkedIndicatorEvidence,
  formatObserverNotes,
  type MarkedFrameworkIndicator,
} from "@workspace/walkthrough-lenses";

const mocks = vi.hoisted(() => {
  const rows: unknown[][] = [];
  const fetch = vi.fn();
  const updates = vi.fn();
  function select() {
    const result = rows.shift() ?? [];
    const chain = {
      from: () => chain,
      where: () => chain,
      limit: async () => result,
      then: (resolve: (value: unknown[]) => unknown) => Promise.resolve(result).then(resolve),
    };
    return chain;
  }
  return { rows, fetch, updates, select };
});

vi.mock("@workspace/db", () => ({
  db: {
    select: mocks.select,
    update: () => ({
      set: (value: Record<string, unknown>) => {
        mocks.updates(value);
        return { where: () => ({ returning: async () => [{ id: 47, ...value }] }) };
      },
    }),
  },
  usersTable: {},
  walkthroughsTable: {},
  walkthroughSessionsTable: {},
  walkthroughInternalNotesTable: {},
  insertWalkthroughSchema: {
    partial: () => ({ safeParse: (data: unknown) => ({ success: true, data }) }),
  },
  insertWalkthroughSessionSchema: {},
}));
vi.mock("../../lib/auth", () => ({
  requireAuth: (_req: unknown, _res: unknown, next: () => void) => next(),
  getAccountKey: () => "code:unit-test",
  getOrCreateUser: async () => ({ id: 1 }),
  consumeAiCall: async () => undefined,
  refundAiCall: async () => undefined,
  AiLimitReachedError: class AiLimitReachedError extends Error { status = 429; },
}));

import walkthroughRouter from "../walkthroughs";
import sessionRouter from "../walkthrough-sessions";

function app() {
  const result = express();
  result.use(express.json());
  result.use((req, _res, next) => {
    req.log = { warn: vi.fn(), error: vi.fn() } as unknown as typeof req.log;
    next();
  });
  result.use(walkthroughRouter, sessionRouter);
  return result;
}

const definition = FRAMEWORK_INDICATOR_SETS.instruction[0];
const note = "I looked for student-generated questions but did not collect enough evidence to mark this look-for.";
const noted: MarkedFrameworkIndicator = {
  id: definition.id, label: definition.label, type: definition.indicatorType, state: "noted", note,
};
const walkthrough = {
  id: 47, observerUserId: 1, status: "submitted", mode: "classroom", length: "brief",
  focusDomain: "domain_2_rigorous_instruction", bigRockLens: "none",
  selectedIndicators: [noted], selectedWatchFors: [],
  walkthroughPayload: { frameworkDomain: "instruction" },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.rows.length = 0;
  vi.stubEnv("AI_INTEGRATIONS_OPENAI_BASE_URL", "https://unit-test.invalid");
  vi.stubEnv("AI_INTEGRATIONS_OPENAI_API_KEY", "unit-test");
  vi.stubGlobal("fetch", mocks.fetch);
  mocks.fetch.mockResolvedValue({
    ok: true, json: async () => ({ choices: [{ message: { content: "Grounded analysis." } }] }),
  });
});

describe("capture notes independent of indicator marking", () => {
  it("saves only marked or non-blank noted indicators, preserving their raw notes", () => {
    const indicators = [...FRAMEWORK_INDICATOR_SETS.instruction, ...FRAMEWORK_INDICATOR_SETS.planning].slice(0, 5);
    const saved = serializeIndicatorSelections(indicators, {
      [indicators[0].id]: "affirmed", [indicators[1].id]: "watch_for",
    }, {
      [indicators[2].id]: `  ${note}  `, [indicators[3].id]: " \n\t ",
    });
    expect(saved.map((item) => item.state)).toEqual(["affirmed", "watch_for", "noted"]);
    expect(saved[2].note).toBe(`  ${note}  `);
    expect(saved.map((item) => item.id)).not.toContain(indicators[3].id);
    expect(saved.map((item) => item.id)).not.toContain(indicators[4].id);
  });

  it.each(Object.keys(FRAMEWORK_INDICATOR_SETS))("round-trips an unmarked note in %s", (area) => {
    const indicator = FRAMEWORK_INDICATOR_SETS[area][0];
    const firstSave = serializeIndicatorSelections([indicator], {}, { [indicator.id]: note });
    const loaded = JSON.parse(JSON.stringify(firstSave)) as MarkedFrameworkIndicator[];
    const restoredState = restoreCaptureIndicatorState(loaded[0].state);
    expect(restoredState).toBe("unmarked");
    expect(loaded[0].note).toBe(note);
    expect(serializeIndicatorSelections([indicator], { [indicator.id]: restoredState }, {
      [indicator.id]: loaded[0].note,
    })).toEqual(firstSave);
  });

  it("keeps marked states on restore and omits a noted entry after its note is cleared", () => {
    expect(restoreCaptureIndicatorState("affirmed")).toBe("affirmed");
    expect(restoreCaptureIndicatorState("watch_for")).toBe("watch_for");
    expect(restoreCaptureIndicatorState(undefined)).toBe("unmarked");
    expect(serializeIndicatorSelections([definition], {}, { [definition.id]: "" })).toEqual([]);
    expect(serializeIndicatorSelections([definition], { [definition.id]: "affirmed" }, {}))
      .toEqual([{ ...noted, state: "affirmed", note: "" }]);
  });

  it("wires save/restore helpers into capture and leaves the note editor ungated with dictation", () => {
    const source = readFileSync(new URL("../../../../walkthrough-app/src/pages/walkthrough-capture.tsx", import.meta.url), "utf8");
    const noteSection = source.slice(source.indexOf("{/* Notes are available"), source.indexOf("// ─── Watch-for chip"));
    expect(noteSection).not.toContain("{isMarked &&");
    expect(noteSection).toContain('"Add observation note"');
    expect(noteSection).toContain('"Edit observation note"');
    expect(noteSection).toContain("<VoiceDictationButton value={note} onChange={onNoteChange} />");
    expect(source).toContain("newStates[ind.id] = restoreCaptureIndicatorState(saved?.state)");
    expect(source).toContain("const selectedIndicators: SavedIndicator[] = serializeIndicatorSelections(");
    expect(source).toContain('newNotes[ind.id]  = saved?.note  ?? ""');
  });

  it("preserves noted records through the PATCH save and GET restore endpoints", async () => {
    mocks.rows.push([{ id: 1 }], [{ ...walkthrough, status: "draft" }], []);
    const saved = await request(app()).patch("/walkthroughs/47").send({ selectedIndicators: [noted] });
    expect(saved.status).toBe(200);
    expect(mocks.updates.mock.calls[0][0].selectedIndicators).toEqual([noted]);
    mocks.rows.push([{ id: 1 }], [{ ...walkthrough, ...saved.body }], []);
    const restored = await request(app()).get("/walkthroughs/47");
    expect(restored.status).toBe(200);
    expect(restored.body.selectedIndicators).toEqual([noted]);
    expect(restoreCaptureIndicatorState(restored.body.selectedIndicators[0].state)).toBe("unmarked");
  });
});

describe("neutral observer-note formatting", () => {
  it("keeps noted labels and notes out of the affirmed and watch-for groups", () => {
    const affirmed = { ...noted, id: "affirmed-test", label: "Affirmed label", state: "affirmed" as const, note: "Affirmed evidence" };
    const watchFor = { ...noted, id: "watch-test", label: "Watch-for label", state: "watch_for" as const, note: "Inquiry evidence" };
    const text = formatMarkedIndicatorEvidence([affirmed, watchFor, noted]);
    const [markedText, neutralText] = text.split(OBSERVER_NOTES_HEADING);
    expect(markedText).toContain("Affirmed Indicators:\n- Affirmed label\n  Evidence: Affirmed evidence");
    expect(markedText).toContain("Watch-For Indicators:\n- Watch-for label\n  Evidence: Inquiry evidence");
    expect(markedText).not.toContain(note);
    expect(markedText).not.toContain(definition.label);
    expect(neutralText).toContain(`${definition.code}: ${definition.label}\n  Evidence: ${note}`);
  });

  it("leaves legacy marked-only formatter output exactly unchanged", () => {
    const affirmed = { ...noted, state: "affirmed" as const };
    const watchFor = { ...noted, state: "watch_for" as const };
    expect(formatMarkedIndicatorEvidence([affirmed, watchFor])).toBe(
      `Affirmed Indicators:\n- ${definition.code}: ${definition.label}\n  Evidence: ${note}\n\n` +
      `Watch-For Indicators:\n- ${definition.code}: ${definition.label}\n  Evidence: ${note}`,
    );
    expect(formatMarkedIndicatorEvidence([])).toBe("");
    expect(formatObserverNotes([affirmed, watchFor])).toBe("");
    expect(formatObserverNotes([{ ...noted, note: " \n " }])).toBe("");
  });
});

const routes = [
  ["/walkthroughs/47/summarize", { outputType: "observer_reflection" }],
  ["/walkthroughs/47/summarize", { outputType: "coaching_conversation_guide" }],
  ["/walkthroughs/47/follow-up-draft", {}],
  ["/walkthrough-sessions/47/synthesize", {}],
] as const;

describe("neutral notes reach every saved-walkthrough analysis path", () => {
  it.each(routes.flatMap(([path, body]) => ["quick_walk", "full_observation_add"].map((type) => ({ path, body, type }))))(
    "sends $type noted evidence only as context through $path ($body)", async ({ path, body, type }) => {
      const saved = { ...walkthrough, selectedIndicators: [{ ...noted, type }] };
      mocks.rows.push([{ id: 1 }]);
      if (path.includes("sessions")) {
        mocks.rows.push([{ id: 47, title: "Neutral notes test", frameworkDomain: "instruction", bigRockLens: "none" }], [saved]);
      } else {
        mocks.rows.push([saved], []);
      }
      const response = await request(app()).post(path).send(body);
      expect(response.status).toBe(200);
      const { messages } = JSON.parse(mocks.fetch.mock.calls[0][1].body);
      const text = messages[1].content as string;
      expect(text).toContain(OBSERVER_NOTES_HEADING);
      expect(text).toContain(`${definition.code}: ${definition.label}\n  Evidence: ${note}`);
      expect(text).not.toContain("Affirmed Indicators:");
      expect(text).not.toContain("Watch-For Indicators");
      expect(text).not.toContain("[Watch-For]");
      expect(messages[0].content).not.toMatch(/AVID|WICOR/);
    },
  );

  it.each(routes)("does not add a neutral heading to an old record through %s (%j)", async (path, body) => {
    const saved = { ...walkthrough, selectedIndicators: [{ ...noted, state: "affirmed" }] };
    mocks.rows.push([{ id: 1 }]);
    if (path.includes("sessions")) {
      mocks.rows.push([{ id: 47, title: "Legacy test", frameworkDomain: "instruction", bigRockLens: "none" }], [saved]);
    } else {
      mocks.rows.push([saved], []);
    }
    const response = await request(app()).post(path).send(body);
    expect(response.status).toBe(200);
    const { messages } = JSON.parse(mocks.fetch.mock.calls[0][1].body);
    expect(messages[1].content).not.toContain(OBSERVER_NOTES_HEADING);
    expect(messages[1].content).toContain("Affirmed Indicators:");
    expect(messages[1].content).toContain(note);
  });
});
