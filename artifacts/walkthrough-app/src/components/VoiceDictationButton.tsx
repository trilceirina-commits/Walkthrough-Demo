import { useState, useRef, useEffect } from "react";

// ── Web Speech API type declarations (not in lib.dom.d.ts for all envs) ───────
interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}
interface SpeechRecognitionResultList {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent {
  readonly results: SpeechRecognitionResultList;
  readonly resultIndex: number;
}
interface SpeechRecognitionErrorEvent {
  readonly error: string;
}
interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionClass(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"] ?? null) as SpeechRecognitionConstructor | null;
}

// ── Props ─────────────────────────────────────────────────────────────────────
interface VoiceDictationButtonProps {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}

// ── Component ─────────────────────────────────────────────────────────────────
export function VoiceDictationButton({ value, onChange, disabled = false }: VoiceDictationButtonProps) {
  const SpeechRecognition = getSpeechRecognitionClass();
  const supported = SpeechRecognition !== null;

  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [permError, setPermError] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const valueRef = useRef(value);
  useEffect(() => { valueRef.current = value; }, [value]);

  // Stop cleanly if component unmounts while listening
  useEffect(() => {
    return () => { recognitionRef.current?.abort(); };
  }, []);

  function startListening() {
    if (!SpeechRecognition || disabled) return;
    setPermError(false);
    setInterim("");

    const r = new SpeechRecognition();
    r.continuous = false;
    r.interimResults = true;
    r.lang = "en-US";

    r.onresult = (e: SpeechRecognitionEvent) => {
      let finalText = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          finalText += e.results[i][0].transcript;
        } else {
          interimText += e.results[i][0].transcript;
        }
      }
      setInterim(interimText);
      if (finalText) {
        const current = valueRef.current;
        const trimmed = finalText.trim();
        const appended = current.trimEnd() ? `${current.trimEnd()} ${trimmed}` : trimmed;
        onChange(appended);
        setInterim("");
      }
    };

    r.onerror = (e: SpeechRecognitionErrorEvent) => {
      if (e.error === "not-allowed") setPermError(true);
      setListening(false);
      setInterim("");
    };

    r.onend = () => {
      setListening(false);
      setInterim("");
    };

    recognitionRef.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  if (!supported) return null;

  return (
    <div style={{ marginTop: "6px" }}>
      <button
        type="button"
        onClick={listening ? stopListening : startListening}
        disabled={disabled}
        title={listening ? "Stop dictation" : "Tap to dictate — speech will be appended to this field"}
        aria-label={listening ? "Stop voice dictation" : "Start voice dictation"}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          padding: "4px 10px",
          borderRadius: "6px",
          border: `1.5px solid ${listening ? "#c62828" : "#cbd5e1"}`,
          backgroundColor: listening ? "#fff5f5" : "#f8fafc",
          color: listening ? "#c62828" : "#64748b",
          fontSize: "0.71rem",
          fontWeight: 600,
          cursor: disabled ? "not-allowed" : "pointer",
          fontFamily: "inherit",
          lineHeight: 1.4,
          userSelect: "none",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: "7px",
            height: "7px",
            borderRadius: "50%",
            flexShrink: 0,
            backgroundColor: listening ? "#c62828" : "#94a3b8",
            animation: listening ? "voicePulse 1.1s ease-in-out infinite" : "none",
          }}
        />
        {listening ? "Listening…" : "Dictate"}
      </button>

      <span style={{
        display: "block",
        marginTop: "3px",
        fontSize: "0.68rem",
        color: "#94a3b8",
        lineHeight: 1.45,
      }}>
        Pause ended dictation? Tap Dictate again to continue.
      </span>

      {interim && (
        <span style={{
          display: "block",
          marginTop: "3px",
          fontSize: "0.69rem",
          color: "#64748b",
          fontStyle: "italic",
          lineHeight: 1.45,
        }}>
          {interim}
        </span>
      )}

      {permError && (
        <span style={{
          display: "block",
          marginTop: "3px",
          fontSize: "0.69rem",
          color: "#c62828",
          lineHeight: 1.45,
        }}>
          Microphone permission denied. Check your browser settings.
        </span>
      )}
    </div>
  );
}
