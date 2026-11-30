import { Router, json } from "express";
import { db, accessCodesTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import {
  ACCESS_COOKIE,
  ADMIN_COOKIE,
  adminPasswordMatches,
  cookieOptions,
  findCodeByPlaintext,
  findUsableCode,
  generateCode,
  hashCode,
  requireAdmin,
} from "../lib/auth";

const router = Router();

// Simple in-memory limit on code and password guesses, per IP address.
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function tooManyAttempts(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

// ─── Access codes (visitors) ──────────────────────────────────────────────────

router.post("/access/redeem", json(), async (req, res): Promise<void> => {
  if (tooManyAttempts(req.ip ?? "unknown")) {
    res.status(429).json({ error: "Too many tries. Please wait a few minutes and try again." });
    return;
  }
  const code = typeof req.body?.code === "string" ? req.body.code : "";
  const found = await findCodeByPlaintext(code);
  if (!found) {
    res.status(401).json({ error: "That code didn't work. Check it and try again, or ask for a new one." });
    return;
  }
  const remainingMs = found.expiresAt.getTime() - Date.now();
  res.cookie(ACCESS_COOKIE, String(found.id), cookieOptions(Math.min(remainingMs, 1000 * 60 * 60 * 24 * 14)));
  res.json({ ok: true });
});

router.get("/access/me", async (req, res): Promise<void> => {
  const codeId = Number(req.signedCookies?.[ACCESS_COOKIE]);
  const code = Number.isInteger(codeId) ? await findUsableCode(codeId) : null;
  if (!code) {
    res.json({ signedIn: false });
    return;
  }
  res.json({
    signedIn: true,
    label: code.label,
    expiresAt: code.expiresAt,
    aiDraftsRemaining: Math.max(code.maxAiCalls - code.aiCallsUsed, 0),
  });
});

router.post("/access/sign-out", (_req, res) => {
  res.clearCookie(ACCESS_COOKIE, { path: "/" });
  res.json({ ok: true });
});

// ─── Admin ────────────────────────────────────────────────────────────────────

router.post("/admin/sign-in", json(), (req, res) => {
  if (tooManyAttempts(`admin:${req.ip ?? "unknown"}`)) {
    res.status(429).json({ error: "Too many tries. Please wait a few minutes and try again." });
    return;
  }
  if (!process.env.ADMIN_PASSWORD) {
    res.status(503).json({ error: "ADMIN_PASSWORD is not set." });
    return;
  }
  if (!adminPasswordMatches(typeof req.body?.password === "string" ? req.body.password : "")) {
    res.status(401).json({ error: "That password didn't work." });
    return;
  }
  res.cookie(ADMIN_COOKIE, "1", cookieOptions(1000 * 60 * 60 * 8));
  res.json({ ok: true });
});

router.post("/admin/sign-out", (_req, res) => {
  res.clearCookie(ADMIN_COOKIE, { path: "/" });
  res.json({ ok: true });
});

router.get("/admin/codes", requireAdmin, async (_req, res): Promise<void> => {
  const codes = await db.select({
    id: accessCodesTable.id,
    label: accessCodesTable.label,
    expiresAt: accessCodesTable.expiresAt,
    maxAiCalls: accessCodesTable.maxAiCalls,
    aiCallsUsed: accessCodesTable.aiCallsUsed,
    revokedAt: accessCodesTable.revokedAt,
    createdAt: accessCodesTable.createdAt,
  }).from(accessCodesTable).orderBy(desc(accessCodesTable.createdAt));
  res.json(codes);
});

const createCodeBody = z.object({
  label: z.string().trim().min(1).max(120),
  days: z.number().int().min(1).max(90).default(7),
  maxAiCalls: z.number().int().min(0).max(500).default(25),
});

router.post("/admin/codes", requireAdmin, json(), async (req, res): Promise<void> => {
  const parsed = createCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please give the code a label, a number of days (1 to 90), and an AI draft limit." });
    return;
  }
  const plaintext = generateCode();
  const [created] = await db.insert(accessCodesTable).values({
    codeHash: hashCode(plaintext),
    label: parsed.data.label,
    expiresAt: new Date(Date.now() + parsed.data.days * 24 * 60 * 60 * 1000),
    maxAiCalls: parsed.data.maxAiCalls,
  }).returning();
  // The plaintext code is returned once and never stored.
  res.status(201).json({ id: created.id, code: plaintext, label: created.label, expiresAt: created.expiresAt });
});

router.post("/admin/codes/:id/revoke", requireAdmin, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: "Invalid code." }); return; }
  await db.update(accessCodesTable).set({ revokedAt: new Date() }).where(eq(accessCodesTable.id, id));
  res.json({ ok: true });
});

export default router;
