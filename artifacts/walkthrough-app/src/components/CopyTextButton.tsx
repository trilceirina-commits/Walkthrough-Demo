import { useState, useEffect, useRef } from "react";

interface CopyTextButtonProps {
  text: string;
  label?: string;
}

export function CopyTextButton({ text, label = "Copy" }: CopyTextButtonProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
    };
  }, []);

  async function handleCopy() {
    setCopyError(false);
    if (!navigator?.clipboard?.writeText) {
      setCopyError(true);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", gap: "3px" }}>
      <button
        type="button"
        onClick={() => void handleCopy()}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          padding: "5px 12px",
          borderRadius: "6px",
          border: `1.5px solid ${copied ? "#a5d6a7" : "#cbd5e1"}`,
          backgroundColor: copied ? "#f0fdf4" : "#f8fafc",
          color: copied ? "#2e7d32" : "#475569",
          fontSize: "0.75rem",
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "inherit",
          lineHeight: 1.4,
          userSelect: "none",
          transition: "border-color 0.15s, background-color 0.15s, color 0.15s",
        }}
      >
        {copied ? (
          <>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2 6l3 3 5-5" stroke="#2e7d32" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Copied
          </>
        ) : (
          <>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <rect x="4" y="1" width="7" height="8" rx="1.2" stroke="#475569" strokeWidth="1.4" />
              <rect x="1" y="3.5" width="7" height="8" rx="1.2" stroke="#475569" strokeWidth="1.4" fill="#f8fafc" />
            </svg>
            {label}
          </>
        )}
      </button>
      {copyError && (
        <span style={{ fontSize: "0.69rem", color: "#b91c1c", lineHeight: 1.45, maxWidth: "220px" }}>
          Could not copy text. Please select and copy manually.
        </span>
      )}
    </div>
  );
}
