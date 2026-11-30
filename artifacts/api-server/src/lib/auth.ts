import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { db, usersTable, accessCodesTable, type AccessCode } from "@workspace/db";
import { and, eq, isNull, lt, sql } from "drizzle-orm";

// ─── Demo access ──────────────────────────────────────────────────────────────
// The demo has no accounts. A person enters an access code, the server checks
// it, and a signed cookie remembers which code they used. Every code opens its
// own workspace (a row in users), so walkthroughs made under one code are never
// visible under another.

export const ACCESS_COOKIE = "wt_access";
export const ADMIN_COOKIE = "wt_admin";
const COOKIE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 14;

export function hashCode(code: string): string {
  return createHash("sha256").update(normalizeCode(code)).digest("hex");
}

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Readable codes like WALK-7KQ2-M9XD, without easily confused characters. */
export function generateCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  return `WALK-${chars.slice(0, 4).join("")}-${chars.slice(4).join("")}`;
}

export function cookieOptions(maxAge = COOKIE_MAX_AGE_MS) {
  return {
    httpOnly: true,
    signed: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge,
    path: "/",
  };
}

export async function findUsableCode(codeId: number): Promise<AccessCode | null> {
  const [code] = await db.select().from(accessCodesTable)
    .where(eq(accessCodesTable.id, codeId)).limit(1);
  if (!code || code.revokedAt || code.expiresAt.getTime() <= Date.now()) return null;
  return code;
}

export async function findCodeByPlaintext(plaintext: string): Promise<AccessCode | null> {
  if (!normalizeCode(plaintext)) return null;
  const [code] = await db.select().from(accessCodesTable)
    .where(eq(accessCodesTable.codeHash, hashCode(plaintext))).limit(1);
  if (!code || code.revokedAt || code.expiresAt.getTime() <= Date.now()) return null;
  return code;
}

function accountKeyFor(codeId: number): string {
  return `code:${codeId}`;
}

/** Requires a valid access code cookie. Sets req.accountKey and req.accessCodeId. */
export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const raw = req.signedCookies?.[ACCESS_COOKIE];
  const codeId = Number(raw);
  if (!raw || !Number.isInteger(codeId)) {
    res.status(401).json({ error: "Please enter an access code to continue." });
    return;
  }
  try {
    const code = await findUsableCode(codeId);
    if (!code) {
      res.clearCookie(ACCESS_COOKIE, { path: "/" });
      res.status(401).json({ error: "This access code has expired. Please ask for a new one." });
      return;
    }
    const accountKey = accountKeyFor(code.id);
    await getOrCreateUser(accountKey, code.label);
    (req as any).accountKey = accountKey;
    (req as any).accessCodeId = code.id;
    next();
  } catch (err) {
    next(err);
  }
}

/** The signed-in workspace's account key. Only valid after requireAuth. */
export function getAccountKey(req: Request): string {
  return (req as any).accountKey as string;
}

export async function getOrCreateUser(accountKey: string, displayName?: string | null) {
  await db.insert(usersTable)
    .values({ accountKey, displayName: displayName ?? null })
    .onConflictDoNothing();
  const [user] = await db.select().from(usersTable)
    .where(eq(usersTable.accountKey, accountKey)).limit(1);
  return user;
}

export class AiLimitReachedError extends Error {
  status = 429;
  constructor() {
    super("This access code has used all of its AI drafts. Please ask for a new code to keep trying the AI features.");
  }
}

/**
 * Counts one AI call against the access code. Throws AiLimitReachedError when
 * the code has none left. Call this right before calling the AI provider, and
 * call refundAiCall if the provider fails, so people aren't charged for errors.
 */
export async function consumeAiCall(req: Request): Promise<void> {
  const codeId = (req as any).accessCodeId as number | undefined;
  if (!codeId) throw new AiLimitReachedError();
  const updated = await db.update(accessCodesTable)
    .set({ aiCallsUsed: sql`${accessCodesTable.aiCallsUsed} + 1` })
    .where(and(
      eq(accessCodesTable.id, codeId),
      isNull(accessCodesTable.revokedAt),
      lt(accessCodesTable.aiCallsUsed, accessCodesTable.maxAiCalls),
    ))
    .returning({ id: accessCodesTable.id });
  if (updated.length === 0) throw new AiLimitReachedError();
}

export async function refundAiCall(req: Request): Promise<void> {
  const codeId = (req as any).accessCodeId as number | undefined;
  if (!codeId) return;
  await db.update(accessCodesTable)
    .set({ aiCallsUsed: sql`GREATEST(${accessCodesTable.aiCallsUsed} - 1, 0)` })
    .where(eq(accessCodesTable.id, codeId));
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export function adminPasswordMatches(attempt: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !attempt) return false;
  const a = createHash("sha256").update(attempt).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!process.env.ADMIN_PASSWORD) {
    res.status(503).json({ error: "ADMIN_PASSWORD is not set." });
    return;
  }
  if (req.signedCookies?.[ADMIN_COOKIE] !== "1") {
    res.status(401).json({ error: "Admin sign-in required." });
    return;
  }
  next();
}
