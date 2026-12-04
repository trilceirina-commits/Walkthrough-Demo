import { useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAccess, ACCESS_QUERY_KEY } from "../lib/access";
import { PRODUCT_NAME, DISTRICT_NAME } from "../lib/product";

const NAVY = "#1a3869";

export function AccessGate({ children }: { children: ReactNode }) {
  const { data, isLoading, error, refetch } = useAccess();

  if (isLoading) {
    return <CenteredMessage>Checking your access code…</CenteredMessage>;
  }
  if (error) {
    return (
      <CenteredMessage>
        <p>We couldn't reach the server. Please try again in a moment.</p>
        <button type="button" onClick={() => void refetch()} style={buttonStyle}>Try again</button>
      </CenteredMessage>
    );
  }
  if (!data?.signedIn) return <AccessCodeForm />;
  return <>{children}</>;
}

function AccessCodeForm() {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/access/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(body.error ?? "That code didn't work. Check it and try again.");
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ACCESS_QUERY_KEY });
    } catch {
      setError("We couldn't reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={{ minHeight: "100dvh", background: "#f5f7fa", padding: "48px 16px", fontFamily: "'Open Sans', Arial, sans-serif" }}>
      <div style={{ maxWidth: 460, margin: "0 auto", background: "#fff", borderRadius: 14, padding: "36px 32px", border: "1px solid #e2e8f0" }}>
        <h1 style={{ color: NAVY, fontSize: "1.6rem", fontWeight: 700, marginBottom: 12 }}>{PRODUCT_NAME}</h1>
        <p style={{ color: "#475569", lineHeight: 1.65, marginBottom: 24 }}>
          Enter the access code you were given to try the walkthrough tool. The demo is set up for {DISTRICT_NAME}, a fictional North Carolina district. Everything you create stays in your own workspace, and this demo is for practice only, so please don't enter student names or other identifying information.
        </p>
        <form onSubmit={submit}>
          <label htmlFor="access-code" style={{ display: "block", fontWeight: 600, color: NAVY, marginBottom: 8 }}>Access code</label>
          <input
            id="access-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            placeholder="WALK-XXXX-XXXX"
            style={{ width: "100%", border: "1px solid #cbd5e1", borderRadius: 8, padding: "12px 14px", fontSize: "1rem", marginBottom: 16 }}
          />
          {error && <p role="alert" style={{ color: "#b42318", marginBottom: 16 }}>{error}</p>}
          <button type="submit" disabled={submitting || !code.trim()} style={{ ...buttonStyle, width: "100%", opacity: submitting || !code.trim() ? 0.7 : 1 }}>
            {submitting ? "Checking…" : "Continue"}
          </button>
        </form>
      </div>
    </main>
  );
}

function CenteredMessage({ children }: { children: ReactNode }) {
  return (
    <div role="status" style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", gap: 16, alignItems: "center", justifyContent: "center", color: NAVY, fontFamily: "'Open Sans', Arial, sans-serif", textAlign: "center", padding: 24 }}>
      {children}
    </div>
  );
}

const buttonStyle = {
  backgroundColor: NAVY,
  color: "#fff",
  fontWeight: 600,
  padding: "12px 24px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
} as const;
