/**
 * One place for every AI call in the app.
 *
 * The app talks to any provider that offers an OpenAI-compatible
 * "chat completions" endpoint. In Replit this is the built-in OpenAI
 * integration. A district deployment points the three settings below at the
 * district's own AI account instead, without changing any other code:
 *
 *   AI_BASE_URL   the provider's base URL (falls back to Replit's integration)
 *   AI_API_KEY    the district-owned key   (falls back to Replit's integration)
 *   AI_MODEL      the model name           (defaults to gpt-5.4)
 *
 * Never log prompts or responses here. Walkthrough notes are observers'
 * candid notes about real classrooms.
 */

export class AiNotConfiguredError extends Error {
  status = 503;
  constructor() {
    super("The AI features aren't set up yet. Ask the site administrator to add the AI settings.");
  }
}

export class AiProviderError extends Error {
  status = 502;
  constructor(public providerStatus: number) {
    super("AI generation failed. Please try again.");
  }
}

type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } }
  | { type: "file"; file: { filename: string; file_data: string } };

export interface ChatArgs {
  system: string;
  user: string | ContentPart[];
  maxTokens?: number;
}

function settings() {
  const baseUrl = (process.env.AI_BASE_URL ?? process.env.AI_INTEGRATIONS_OPENAI_BASE_URL ?? "").replace(/\/$/, "");
  const apiKey = process.env.AI_API_KEY ?? process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "";
  const model = process.env.AI_MODEL ?? "gpt-5.4";
  return { baseUrl, apiKey, model };
}

export function aiIsConfigured(): boolean {
  const { baseUrl, apiKey } = settings();
  return Boolean(baseUrl && apiKey);
}

export async function chatComplete({ system, user, maxTokens = 4096 }: ChatArgs): Promise<string> {
  const { baseUrl, apiKey, model } = settings();
  if (!baseUrl || !apiKey) throw new AiNotConfiguredError();

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_completion_tokens: maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    });
  } catch {
    // Network failure reaching the provider.
    throw new AiProviderError(0);
  }

  if (!res.ok) {
    // Read and discard the body without logging it; it can echo the prompt.
    await res.text().catch(() => "");
    throw new AiProviderError(res.status);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return (data.choices?.[0]?.message?.content ?? "").trim();
}
