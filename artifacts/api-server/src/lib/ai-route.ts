import type { Request, Response } from "express";
import { consumeAiCall, refundAiCall, AiLimitReachedError } from "./auth";
import { chatComplete, AiNotConfiguredError, AiProviderError, type ChatArgs } from "./ai";

/**
 * Runs one AI call for a route: counts it against the access code, calls the
 * provider, and refunds the count if the provider fails. Returns the text, or
 * null when an error response has already been sent.
 */
export async function runAi(req: Request, res: Response, args: ChatArgs, label: string): Promise<string | null> {
  try {
    await consumeAiCall(req);
  } catch (err) {
    if (err instanceof AiLimitReachedError) {
      res.status(429).json({ error: err.message });
      return null;
    }
    throw err;
  }
  try {
    const output = await chatComplete(args);
    if (!output) {
      await refundAiCall(req).catch(() => undefined);
      res.status(502).json({ error: "AI returned an empty response. Please try again." });
      return null;
    }
    return output;
  } catch (err) {
    await refundAiCall(req).catch(() => undefined);
    if (err instanceof AiNotConfiguredError || err instanceof AiProviderError) {
      req.log.error({ status: err instanceof AiProviderError ? err.providerStatus : undefined }, `AI error (${label})`);
      res.status(err.status).json({ error: err.message });
      return null;
    }
    throw err;
  }
}
