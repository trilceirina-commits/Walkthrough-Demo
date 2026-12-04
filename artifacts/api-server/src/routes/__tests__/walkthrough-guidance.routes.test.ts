import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import express from "express";
import {
  FRAMEWORK_INDICATOR_SETS,
  PLC_LENS,
  type FrameworkIndicator,
  type MarkedFrameworkIndicator,
} from "@workspace/walkthrough-lenses";

const mocks = vi.hoisted(() => {
  const rows: unknown[][] = [];
  const values = vi.fn();
  const fetch = vi.fn();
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
  return { rows, values, fetch, select };
});

vi.mock("@workspace/db", () => ({
  db: {
    select: mocks.select,
    insert: () => ({
      values: (value: unknown) => {
        mocks.values(value);
        return { returning: async () => [{ id: 47 }] };
      },
    }),
    update: () => ({ set: () => ({ where: () => ({ returning: async () => [{ id: 47 }] }) }) }),
  },
  usersTable: {},
  walkthroughsTable: {},
  walkthroughSessionsTable: {},
  walkthroughInternalNotesTable: {},
  insertWalkthroughSchema: { partial: () => ({}) },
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
import companionRouter from "../walkthrough-analysis";

function app() {
  const result = express();
  result.use(express.json());
  result.use((req, _res, next) => {
    req.log = { warn: vi.fn(), error: vi.fn() } as unknown as typeof req.log;
    next();
  });
  result.use(walkthroughRouter, sessionRouter, companionRouter);
  return result;
}

function mark(indicator: FrameworkIndicator, state: MarkedFrameworkIndicator["state"] = "affirmed"): MarkedFrameworkIndicator {
  return { id: indicator.id, label: indicator.label, type: indicator.indicatorType, state, note: "Students explained their reasoning to a partner." };
}
const instructionIndicator = FRAMEWORK_INDICATOR_SETS.instruction[0];
const marked = mark(instructionIndicator);
const plcItem = PLC_LENS[0];
const walkthrough = {
  id: 47,
  status: "submitted",
  focusDomain: "domain_2_rigorous_instruction",
  mode: "classroom",
  length: "brief",
  bigRockLens: "plc",
  selectedIndicators: [marked],
  selectedWatchFors: [],
  evidenceNotes: "Students explained their reasoning to partners.",
  walkthroughPayload: {
    frameworkDomain: "instruction",
    priorityLensSelected: [plcItem.key],
    priorityLensEvidenceNotes: { [plcItem.key]: "Team reviewed exit tickets together." },
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.rows.length = 0;
  vi.stubEnv("AI_INTEGRATIONS_OPENAI_BASE_URL", "https://unit-test.invalid");
  vi.stubEnv("AI_INTEGRATIONS_OPENAI_API_KEY", "unit-test");
  vi.stubGlobal("fetch", mocks.fetch);
  mocks.fetch.mockResolvedValue({
    ok: true,
    json: async () => ({ choices: [{ message: { content: "Grounded analysis." } }] }),
  });
});

describe("saved walkthrough and session AI inputs", () => {
  it.each([
    ["/walkthroughs/47/summarize", { outputType: "observer_reflection" }],
    ["/walkthroughs/47/summarize", { outputType: "coaching_conversation_guide" }],
    ["/walkthroughs/47/follow-up-draft", {}],
    ["/walkthrough-sessions/47/synthesize", {}],
  ])("sends marked indicators, framework area, and priority lens evidence through %s (%j)", async (path, body) => {
    mocks.rows.push([{ id: 1 }]);
    if (path.includes("sessions")) {
      mocks.rows.push([{ id: 47, title: "Unit test", frameworkDomain: "instruction", bigRockLens: "plc" }], [walkthrough]);
    } else {
      mocks.rows.push([walkthrough], []);
    }
    const response = await request(app()).post(path).send(body);
    expect(response.status).toBe(200);
    const input = JSON.parse(mocks.fetch.mock.calls[0][1].body) as { messages: { role: string; content: string }[] };
    const system = input.messages.find((message) => message.role === "system")!.content;
    const evidence = input.messages.find((message) => message.role === "user")!.content;
    expect(system).toContain("1.1–1.5 Identity, Language, and Community Knowledge");
    expect(system).not.toMatch(/equity (lens|leader)|equity-framed|Equity-Centered|critical race|liberatory/i);
    expect(system).not.toContain("Equity Focus Domain");
    expect(evidence).not.toContain("Equity Focus Domain:");
    expect(evidence).not.toContain("Focus Domain:");
    expect(evidence).toContain("Selected Instructional Framework Area: Instruction");
    expect(evidence).toContain(marked.label);
    expect(evidence).toContain(marked.note);
    expect(evidence).toContain(`PLC Lens Evidence`);
    expect(evidence).toContain(plcItem.label);
    expect(evidence).toContain("Team reviewed exit tickets together.");
    expect(`${system}\n${evidence}`).not.toMatch(/AVID|WICOR/);
  });
});

describe("Companion marked indicators", () => {
  const input = {
    notes: "Students explained their reasoning to partners during discussion.",
    lens: "plc",
    length: "brief",
    frameworks: ["hammond"],
    identityPrompts: { "1": "I did not track this" },
    frameworkArea: "instruction",
    selectedIndicators: [marked],
  };

  it("sends and saves marked statements and notes alongside all existing inputs", async () => {
    mocks.rows.push([{ id: 1 }]);
    const response = await request(app()).post("/walkthrough-analysis").send(input);
    expect(response.status).toBe(200);
    expect(response.body.walkthroughId).toBe(47);
    const call = JSON.parse(mocks.fetch.mock.calls[0][1].body);
    const text = call.messages[1].content as string;
    expect(text).toContain(input.notes);
    expect(text).toContain(marked.label);
    expect(text).toContain(marked.note);
    expect(text).toContain(instructionIndicator.code);
    expect(text).toContain(input.identityPrompts["1"]);
    expect(call.messages[0].content).toContain("Zaretta Hammond");
    expect(call.messages[0].content).toContain(plcItem.label);
    expect(call.messages[0].content).not.toMatch(/AVID|WICOR|Okun/);
    expect(call.messages[0].content).toContain("BRIEF RESPONSE MODE");
    expect(mocks.values.mock.calls[0][0].selectedIndicators).toEqual([marked]);
    expect(mocks.values.mock.calls[0][0].walkthroughPayload.identityPrompts).toEqual(input.identityPrompts);
  });

  it("preserves compatibility with notes-only input", async () => {
    mocks.rows.push([{ id: 1 }]);
    const response = await request(app()).post("/walkthrough-analysis").send({ notes: input.notes });
    expect(response.status).toBe(200);
    expect(JSON.parse(mocks.fetch.mock.calls[0][1].body).messages[1].content).toContain(input.notes);
    expect(mocks.values.mock.calls[0][0].selectedIndicators).toEqual([]);
  });

  it.each([
    [{ ...marked, id: "unknown" }],
    [{ ...marked, state: "unmarked" }],
    [marked, marked],
    [mark(FRAMEWORK_INDICATOR_SETS.environment[0])],
  ])("rejects invalid, unmarked, duplicate, or wrong-area selections before invoking AI (%j)", async (selectedIndicators) => {
    const response = await request(app()).post("/walkthrough-analysis").send({ ...input, selectedIndicators });
    expect(response.status).toBe(400);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.values).not.toHaveBeenCalled();
  });
});
