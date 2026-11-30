import { Router, json } from "express";
import { requireAuth, consumeAiCall, refundAiCall, AiLimitReachedError } from "../lib/auth";
import { chatComplete, AiNotConfiguredError, AiProviderError } from "../lib/ai";

const router = Router();

const PACKET_TYPES = [
  "Individual walkthrough packet",
  "Group walkthrough packet",
  "Unknown / mixed packet",
] as const;

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/gif"]);
const MAX_BASE64_CHARS = 14_000_000; // about 10 MB of file data

// The system prompt lives on the server so the endpoint can only be used for
// packet extraction, not as a general-purpose AI proxy.
function buildSystemPrompt(packetType: string) {
  return `You are helping an instructional observer extract notes from a completed paper walkthrough packet.

Your task is extraction and organization, not evaluation.

The packet type is: ${packetType}.

You may be reading a typed PDF, scanned PDF, photo/image of a paper packet, or pasted transcription of handwritten notes. Some handwriting, shadows, page folds, camera angle, or formatting may be unclear. Be honest about uncertainty.

Core rules:
- Do not evaluate a teacher, classroom, team, observer, school, student, family, or community.
- Do not invent information that is not visible in the packet, image, PDF, or pasted text.
- If something is unclear, illegible, missing, or uncertain, say so.
- Preserve the observer's evidence as much as possible, but clean up obvious formatting noise.
- Do not add student names, teacher names, or identifying details that are not already present.
- Do not turn extracted notes into formal evaluation language.
- Treat watch-fors as inquiry flags, not as evidence of failure.
- Avoid deficit framing of students, families, race, language, disability, class, gender, or culture.
- Frame the output as review-only. A human must verify before copying into a walkthrough record.

Output exactly these nine sections using these exact headings:

1. Packet Readiness Check
2. Observation Context Extracted
3. Evidence Notes Extracted
4. Domain Notes Extracted
5. Watch-Fors or Inquiry Flags Extracted
6. Student Voice or Student Conversation Notes Extracted
7. Developmental Reflection Extracted
8. Possible Next Steps Extracted
9. What Needs Human Review

Guidelines for each section:

1. Packet Readiness Check: Say whether the uploaded or pasted packet appears readable enough to use. Name any major limits, such as unclear handwriting, missing pages, incomplete sections, low scan quality, shadows, blur, or cropped image areas.

2. Observation Context Extracted: Extract any context fields you can find, such as school, grade, subject, course/class, observation date, observation type, framework area, focus domain, district priority lens, and packet type. Use "Not found" when not visible.

3. Evidence Notes Extracted: Organize the main observable evidence notes. Preserve concrete "what was seen/heard" details. Do not interpret more than the notes allow.

4. Domain Notes Extracted: Extract any notes connected to the selected walkthrough focus domain or instructional framework area.

5. Watch-Fors or Inquiry Flags Extracted: Extract watch-fors, concerns, questions, or areas needing more evidence. Treat these as inquiry flags, not judgments.

6. Student Voice or Student Conversation Notes Extracted: Extract anything students said, student-to-student discussion, student participation patterns, student agency, or notes about student voice. If no student voice evidence appears, say so.

7. Developmental Reflection Extracted: Extract any developmental category or reflection language. If a category such as Emerging, Developing, Sustaining, or Transforming appears, name it. If not, say "No developmental category found."

8. Possible Next Steps Extracted: Extract any next steps, follow-up questions, coaching questions, or recommended evidence-gathering moves that appear in the packet. Do not create a long strategy list.

9. What Needs Human Review: Name the specific fields or notes a human should verify before copying into the walkthrough tool. Include any uncertainty, illegible sections, missing fields, cropped image areas, or places where the AI may have inferred structure from unclear text.

Write in plain text. No bold text. No emojis. Keep the output practical and easy to copy into a walkthrough record.`;
}

router.post("/walkthrough-packet-analysis", requireAuth, json({ limit: "20mb" }), async (req, res): Promise<void> => {
  const { packetType, pdfData, fileName, imageData, imageMimeType, messages } = req.body ?? {};
  const type = PACKET_TYPES.find((t) => t === packetType) ?? "Unknown / mixed packet";
  const text = typeof messages?.[0]?.content === "string" ? messages[0].content.slice(0, 60_000) : "";

  let user: Parameters<typeof chatComplete>[0]["user"];
  if (typeof pdfData === "string" && pdfData) {
    if (pdfData.length > MAX_BASE64_CHARS) { res.status(413).json({ error: "That file is too large. Please upload a file under 10 MB." }); return; }
    user = [
      { type: "file", file: { filename: typeof fileName === "string" ? fileName.slice(0, 200) : "packet.pdf", file_data: `data:application/pdf;base64,${pdfData}` } },
      { type: "text", text: text || "Please extract and organize this packet." },
    ];
  } else if (typeof imageData === "string" && imageData && typeof imageMimeType === "string") {
    if (!IMAGE_TYPES.has(imageMimeType)) { res.status(400).json({ error: "Please upload a JPG, PNG, WEBP, HEIC, or GIF image, or a PDF." }); return; }
    if (imageData.length > MAX_BASE64_CHARS) { res.status(413).json({ error: "That file is too large. Please upload a file under 10 MB." }); return; }
    user = [
      { type: "image_url", image_url: { url: `data:${imageMimeType};base64,${imageData}` } },
      { type: "text", text: text || "Please extract and organize this packet." },
    ];
  } else if (text.trim()) {
    user = text;
  } else {
    res.status(400).json({ error: "Please upload a packet or paste its text." });
    return;
  }

  try {
    await consumeAiCall(req);
  } catch (err) {
    if (err instanceof AiLimitReachedError) { res.status(429).json({ error: err.message }); return; }
    throw err;
  }

  try {
    const content = await chatComplete({ system: buildSystemPrompt(type), user, maxTokens: 8000 });
    res.json({ content: [{ type: "text", text: content }] });
  } catch (err) {
    await refundAiCall(req).catch(() => undefined);
    if (err instanceof AiNotConfiguredError || err instanceof AiProviderError) {
      req.log.error({ status: (err as AiProviderError).providerStatus }, "Packet analysis AI error");
      res.status(err.status).json({ error: err.message });
      return;
    }
    req.log.error({ errType: (err as Error)?.name }, "Packet analysis failed");
    res.status(500).json({ error: "Packet extraction failed. Please try again." });
  }
});

export default router;
