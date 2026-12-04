import { useRef, useState } from "react";
import {
  AlertTriangle,
  Clipboard,
  FileImage,
  FileText,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { Link } from "wouter";

const BLUE_HERO = "#0051BA";
const BLUE_NAV = "#2f4f2f";
const GREEN = "#3a6e3a";
const GREEN_BG = "#eef5ee";
const GREEN_BORDER = "#c4d9c4";
const RED = "#b91c1c";
const RED_BG = "#fef2f2";
const TEXT_DARK = "#111827";
const TEXT_MID = "#5a4e3a";
const TEXT_LIGHT = "#6b6560";
const BORDER = "#dbe3ef";
const BG = "#f5f2ec";

const SECTION_KEYS = [
  "1. Packet Readiness Check",
  "2. Observation Context Extracted",
  "3. Evidence Notes Extracted",
  "4. Domain Notes Extracted",
  "5. Watch-Fors or Inquiry Flags Extracted",
  "6. Student Voice or Student Conversation Notes Extracted",
  "7. Developmental Reflection Extracted",
  "8. Possible Next Steps Extracted",
  "9. What Needs Human Review",
];

type PendingFile = {
  data: string;
  fileName: string;
  mimeType: string;
  kind: "pdf" | "image";
};

function parseSections(raw: string): Record<string, string> {
  const result: Record<string, string> = {};

  SECTION_KEYS.forEach((key, index) => {
    const start = raw.indexOf(key);
    if (start === -1) return;

    const nextStarts = SECTION_KEYS
      .slice(index + 1)
      .map((nextKey) => raw.indexOf(nextKey))
      .filter((position) => position !== -1);

    const end = nextStarts.length > 0 ? Math.min(...nextStarts) : raw.length;
    result[key] = raw.slice(start + key.length, end).trim();
  });

  return result;
}


function FormattedExtraction({
  sections,
  raw,
  onCopySection,
  copiedSectionKey,
}: {
  sections: Record<string, string>;
  raw: string;
  onCopySection: (heading: string, body: string) => void;
  copiedSectionKey: string | null;
}) {
  const hasSections = Object.keys(sections).length > 0;

  if (!hasSections) {
    return (
      <div
        style={{
          backgroundColor: "#fff",
          border: `1px solid ${BORDER}`,
          borderRadius: "10px",
          padding: "18px 20px",
          fontSize: "0.86rem",
          lineHeight: 1.8,
          color: TEXT_DARK,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {raw}
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#fff",
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        padding: "18px 20px",
      }}
    >
      {SECTION_KEYS.map((key, index) => {
        const body = sections[key];
        if (!body) return null;

        return (
          <div
            key={key}
            style={{
              marginBottom: index < SECTION_KEYS.length - 1 ? "18px" : 0,
              paddingBottom: index < SECTION_KEYS.length - 1 ? "18px" : 0,
              borderBottom: index < SECTION_KEYS.length - 1 ? `1px solid ${BORDER}` : "none",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                marginBottom: "7px",
              }}
            >
              <div
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  color: BLUE_HERO,
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                }}
              >
                {key}
              </div>
              <button
                type="button"
                onClick={() => onCopySection(key, body)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  backgroundColor: copiedSectionKey === key ? GREEN : "#fff",
                  color: copiedSectionKey === key ? "#fff" : BLUE_HERO,
                  border: `1px solid ${copiedSectionKey === key ? GREEN : BORDER}`,
                  borderRadius: "7px",
                  padding: "5px 8px",
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                <Clipboard size={12} />
                {copiedSectionKey === key ? "Copied" : "Copy"}
              </button>
            </div>
            <div
              style={{
                color: TEXT_DARK,
                fontSize: "0.86rem",
                lineHeight: 1.85,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {body}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function WalkthroughPacketUpload() {
  const [packetType, setPacketType] = useState("Individual walkthrough packet");
  const [pasteText, setPasteText] = useState("");
  const [pendingFile, setPendingFile] = useState<PendingFile | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rawOutput, setRawOutput] = useState<string | null>(null);
  const [sections, setSections] = useState<Record<string, string> | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedSectionKey, setCopiedSectionKey] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasInput = !!pendingFile || pasteText.trim().length > 0;

  const clearExtractionState = () => {
    setError(null);
    setRawOutput(null);
    setSections(null);
    setCopied(false);
    setCopiedSectionKey(null);
  };

  const readAsBase64 = (file: File, kind: PendingFile["kind"]) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = String(ev.target?.result ?? "").split(",")[1];
      if (!base64) {
        setError("The file could not be read. Please try another file or paste the packet text.");
        return;
      }

      setPendingFile({
        data: base64,
        fileName: file.name,
        mimeType: file.type || (kind === "pdf" ? "application/pdf" : "image/jpeg"),
        kind,
      });
      setPasteText("");
    };
    reader.onerror = () => setError("The file could not be read. Please try again.");
    reader.readAsDataURL(file);
  };

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    clearExtractionState();

    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === "application/pdf" || lowerName.endsWith(".pdf");
    const isImage =
      file.type.startsWith("image/") ||
      lowerName.endsWith(".jpg") ||
      lowerName.endsWith(".jpeg") ||
      lowerName.endsWith(".png");
    const isText =
      file.type.startsWith("text/") ||
      lowerName.endsWith(".txt") ||
      lowerName.endsWith(".md");

    if (isPdf) {
      readAsBase64(file, "pdf");
    } else if (isImage) {
      readAsBase64(file, "image");
    } else if (isText) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPasteText(String(ev.target?.result ?? ""));
        setPendingFile(null);
      };
      reader.onerror = () => setError("The text file could not be read. Please try again.");
      reader.readAsText(file);
    } else {
      setError("Please upload a PDF, JPG, PNG, TXT, or MD file.");
    }

    event.target.value = "";
  };

  const clearFile = () => {
    setPendingFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const resetAll = () => {
    setPacketType("Individual walkthrough packet");
    setPasteText("");
    setPendingFile(null);
    setIsExtracting(false);
    setError(null);
    setRawOutput(null);
    setSections(null);
    setCopied(false);
    setCopiedSectionKey(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const runExtraction = async () => {
    if (!hasInput) {
      setError("Please upload a PDF, image, or paste packet text before extracting.");
      return;
    }

    setError(null);
    setIsExtracting(true);
    setRawOutput(null);
    setSections(null);
    setCopied(false);
    setCopiedSectionKey(null);

    const userContent = pendingFile
      ? `Please extract and organize the completed ${packetType} from this uploaded ${pendingFile.kind === "pdf" ? "PDF" : "image/photo"}.`
      : `Please extract and organize the completed ${packetType} from this pasted packet text:\n\n${pasteText.trim()}`;

    const requestBody = pendingFile
      ? pendingFile.kind === "pdf"
        ? {
            packetType,
            pdfData: pendingFile.data,
            fileName: pendingFile.fileName,
            messages: [{ role: "user", content: userContent }],
          }
        : {
            packetType,
            imageData: pendingFile.data,
            imageMimeType: pendingFile.mimeType,
            fileName: pendingFile.fileName,
            messages: [{ role: "user", content: userContent }],
          }
      : {
          packetType,
          messages: [{ role: "user", content: userContent }],
        };

    try {
      const response = await fetch("/api/walkthrough-packet-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = (await response.json()) as {
        content?: { type?: string; text?: string }[];
        error?: string | { message?: string };
      };

      if (!response.ok || data.error) {
        const message =
          typeof data.error === "string"
            ? data.error
            : data.error?.message ?? "Packet extraction failed.";
        throw new Error(message);
      }

      const raw = data.content?.[0]?.text?.trim() ?? "";
      if (!raw) throw new Error("The AI returned an empty extraction. Please try again.");

      const parsed = parseSections(raw);
      setRawOutput(raw);
      setSections(parsed);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsExtracting(false);
    }
  };

  const copyOutput = async () => {
    if (!rawOutput) return;

    try {
      await navigator.clipboard.writeText(rawOutput);
      setCopied(true);
      setCopiedSectionKey(null);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Could not copy automatically. You can still select and copy the text manually.");
    }
  };

  const copySection = async (heading: string, body: string) => {
    try {
      await navigator.clipboard.writeText(`${heading}\n\n${body}`);
      setCopied(false);
      setCopiedSectionKey(heading);
      window.setTimeout(() => setCopiedSectionKey(null), 1600);
    } catch {
      setError("Could not copy that section automatically. You can still select and copy the text manually.");
    }
  };

  return (
    <div style={{ backgroundColor: BG, minHeight: "100%", padding: "28px 24px 42px" }}>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div style={{ maxWidth: "1120px", margin: "0 auto" }}>
        <div style={{ marginBottom: "18px" }}>
          <Link
            href="/walkthrough-tool"
            style={{
              color: BLUE_HERO,
              fontSize: "0.82rem",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            ← Back to Walkthrough Tool
          </Link>
        </div>

        <section
          style={{
            backgroundColor: "#fff",
            border: `1px solid ${BORDER}`,
            borderRadius: "14px",
            padding: "24px",
            marginBottom: "18px",
            boxShadow: "0 10px 24px rgba(42, 31, 26, 0.05)",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "18px", flexWrap: "wrap" }}>
            <div style={{ maxWidth: "760px" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: "#eef5ee",
                  color: BLUE_HERO,
                  border: "1px solid #c4d9c4",
                  borderRadius: "999px",
                  padding: "6px 11px",
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  marginBottom: "12px",
                }}
              >
                <Upload size={13} />
                Paper Packet Extraction
              </div>

              <h1 style={{ margin: "0 0 8px", color: BLUE_NAV, fontSize: "1.65rem", lineHeight: 1.2 }}>
                Upload Paper Walkthrough Packet
              </h1>

              <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.93rem", lineHeight: 1.75 }}>
                Upload a completed paper walkthrough packet as a PDF or photo, or paste packet text. The AI will organize what it can read into reviewable sections. This page does not save anything to the database.
              </p>
            </div>

            <button
              type="button"
              onClick={resetAll}
              style={{
                backgroundColor: "#fff",
                color: TEXT_MID,
                border: `1px solid ${BORDER}`,
                borderRadius: "8px",
                padding: "9px 13px",
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Reset
            </button>
          </div>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 360px) minmax(0, 1fr)", gap: "18px", alignItems: "start" }}>
          <aside
            style={{
              backgroundColor: "#fff",
              border: `1px solid ${BORDER}`,
              borderRadius: "12px",
              padding: "18px",
            }}
          >
            <label
              style={{
                display: "block",
                color: TEXT_DARK,
                fontSize: "0.78rem",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: "7px",
              }}
            >
              Packet type
            </label>

            <select
              value={packetType}
              onChange={(event) => setPacketType(event.target.value)}
              style={{
                width: "100%",
                border: `1px solid ${BORDER}`,
                borderRadius: "8px",
                padding: "10px 11px",
                color: TEXT_DARK,
                fontSize: "0.86rem",
                marginBottom: "18px",
                backgroundColor: "#fff",
              }}
            >
              <option>Individual walkthrough packet</option>
              <option>Group walkthrough packet</option>
              <option>Unknown / mixed packet</option>
            </select>

            <div
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `1.5px dashed ${BORDER}`,
                borderRadius: "10px",
                padding: "18px",
                textAlign: "center",
                cursor: "pointer",
                backgroundColor: "#f5f2ec",
                marginBottom: "12px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginBottom: "8px" }}>
                <FileText size={24} style={{ color: BLUE_HERO }} />
                <FileImage size={24} style={{ color: BLUE_HERO }} />
              </div>
              <p style={{ margin: "0 0 4px", color: TEXT_DARK, fontWeight: 800, fontSize: "0.86rem" }}>
                Upload PDF, image, or text file
              </p>
              <p style={{ margin: 0, color: TEXT_LIGHT, fontSize: "0.76rem", lineHeight: 1.5 }}>
                Supports PDF, JPG, PNG, TXT, and MD files.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,.jpg,.jpeg,.png,text/plain,application/pdf,image/jpeg,image/png"
                onChange={handleFile}
                style={{ display: "none" }}
              />
            </div>

            {pendingFile && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: GREEN_BG,
                  border: `1px solid ${GREEN_BORDER}`,
                  borderRadius: "8px",
                  padding: "9px 10px",
                  marginBottom: "14px",
                }}
              >
                {pendingFile.kind === "image" ? (
                  <FileImage size={15} style={{ color: GREEN, flexShrink: 0 }} />
                ) : (
                  <FileText size={15} style={{ color: GREEN, flexShrink: 0 }} />
                )}
                <span style={{ flex: 1, color: GREEN, fontSize: "0.8rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {pendingFile.fileName}
                </span>
                <span style={{ color: TEXT_LIGHT, fontSize: "0.7rem", textTransform: "uppercase", flexShrink: 0 }}>
                  {pendingFile.kind}
                </span>
                <button
                  type="button"
                  onClick={clearFile}
                  aria-label="Remove file"
                  style={{ border: "none", background: "transparent", cursor: "pointer", color: TEXT_MID, padding: 0 }}
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <label
              style={{
                display: "block",
                color: TEXT_DARK,
                fontSize: "0.78rem",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: "7px",
              }}
            >
              Or paste packet text
            </label>

            <textarea
              value={pasteText}
              onChange={(event) => {
                setPasteText(event.target.value);
                if (event.target.value.trim()) setPendingFile(null);
              }}
              placeholder="Paste typed or transcribed paper packet notes here..."
              rows={10}
              style={{
                width: "100%",
                resize: "vertical",
                border: `1px solid ${BORDER}`,
                borderRadius: "8px",
                padding: "11px",
                color: TEXT_DARK,
                fontSize: "0.84rem",
                lineHeight: 1.65,
                fontFamily: "inherit",
                boxSizing: "border-box",
                marginBottom: "14px",
              }}
            />

            {error && (
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "8px",
                  backgroundColor: RED_BG,
                  border: `1px solid ${RED}`,
                  borderRadius: "8px",
                  color: RED,
                  padding: "10px 11px",
                  fontSize: "0.8rem",
                  lineHeight: 1.5,
                  marginBottom: "14px",
                }}
              >
                <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "2px" }} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={runExtraction}
              disabled={isExtracting || !hasInput}
              style={{
                width: "100%",
                border: "none",
                borderRadius: "9px",
                padding: "11px 14px",
                backgroundColor: isExtracting || !hasInput ? "#a39b8f" : BLUE_HERO,
                color: "#fff",
                fontWeight: 800,
                fontSize: "0.88rem",
                cursor: isExtracting || !hasInput ? "not-allowed" : "pointer",
                display: "inline-flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "8px",
              }}
            >
              {isExtracting ? (
                <>
                  <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                  Extracting packet...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Extract Packet Notes
                </>
              )}
            </button>

            <p style={{ margin: "12px 0 0", color: TEXT_LIGHT, fontSize: "0.74rem", lineHeight: 1.6 }}>
              Do not upload student names, student ID numbers, or sensitive student information. This tool is for organizing adult observation notes for review.
            </p>
          </aside>

          <main
            style={{
              backgroundColor: "#fff",
              border: `1px solid ${BORDER}`,
              borderRadius: "12px",
              padding: "18px",
              minHeight: "520px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "14px",
                marginBottom: "14px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <h2 style={{ margin: "0 0 5px", color: BLUE_NAV, fontSize: "1.05rem" }}>
                  Extracted Packet Notes
                </h2>
                <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.82rem", lineHeight: 1.55 }}>
                  Review carefully before copying into a walkthrough record.
                </p>
              </div>

              {rawOutput && (
                <button
                  type="button"
                  onClick={copyOutput}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    backgroundColor: copied ? GREEN : "#fff",
                    color: copied ? "#fff" : BLUE_HERO,
                    border: `1px solid ${copied ? GREEN : BLUE_HERO}`,
                    borderRadius: "8px",
                    padding: "8px 12px",
                    fontWeight: 800,
                    fontSize: "0.78rem",
                    cursor: "pointer",
                  }}
                >
                  <Clipboard size={14} />
                  {copied ? "Copied" : "Copy All"}
                </button>
              )}
            </div>

            <div
              style={{
                backgroundColor: "#eef5ee",
                border: "1px solid #c4d9c4",
                borderLeft: `4px solid ${BLUE_HERO}`,
                borderRadius: "8px",
                padding: "11px 13px",
                marginBottom: "14px",
                color: BLUE_NAV,
                fontSize: "0.78rem",
                lineHeight: 1.65,
              }}
            >
              This is a review-only extraction. AI may misread handwriting, skip faint marks, crop image edges, or infer structure from the packet layout. Verify the output before using it for reflection, coaching, or documentation.
            </div>

            {isExtracting ? (
              <div
                style={{
                  minHeight: "360px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  color: TEXT_MID,
                  gap: "10px",
                }}
              >
                <Loader2 size={28} style={{ animation: "spin 1s linear infinite", color: BLUE_HERO }} />
                <div style={{ fontWeight: 800, color: TEXT_DARK }}>Reading the packet...</div>
                <div style={{ maxWidth: "420px", fontSize: "0.84rem", lineHeight: 1.65 }}>
                  This may take a minute. The tool is organizing the packet into evidence sections while preserving uncertainty where the notes are unclear.
                </div>
              </div>
            ) : rawOutput ? (
              <FormattedExtraction
                sections={sections ?? {}}
                raw={rawOutput}
                onCopySection={copySection}
                copiedSectionKey={copiedSectionKey}
              />
            ) : (
              <div
                style={{
                  minHeight: "360px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  border: `1px dashed ${BORDER}`,
                  borderRadius: "10px",
                  backgroundColor: "#f5f2ec",
                  color: TEXT_MID,
                  padding: "24px",
                }}
              >
                <FileText size={34} style={{ color: BLUE_HERO, marginBottom: "10px" }} />
                <h3 style={{ margin: "0 0 6px", color: TEXT_DARK, fontSize: "1rem" }}>
                  No packet extracted yet
                </h3>
                <p style={{ margin: 0, maxWidth: "460px", fontSize: "0.84rem", lineHeight: 1.65 }}>
                  Upload a PDF, image, or text file, or paste packet text, then select Extract Packet Notes. The output will appear here for review and copying.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
