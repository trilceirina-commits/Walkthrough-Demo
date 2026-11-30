import { useEffect, useState, type FormEvent } from "react";
import { PRODUCT_NAME } from "../lib/product";

type CodeRow = {
  id: number;
  label: string;
  expiresAt: string;
  maxAiCalls: number;
  aiCallsUsed: number;
  revokedAt: string | null;
  createdAt: string;
};

const NAVY = "#1a3869";

export default function AdminCodes() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [codes, setCodes] = useState<CodeRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function loadCodes() {
    const res = await fetch("/api/admin/codes", { credentials: "include" });
    if (res.status === 401) { setSignedIn(false); return; }
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setError(body.error ?? "Couldn't load codes.");
      setSignedIn(false);
      return;
    }
    setCodes(await res.json());
    setSignedIn(true);
  }

  useEffect(() => { void loadCodes(); }, []);

  return (
    <main style={{ minHeight: "100dvh", background: "#f5f7fa", padding: "40px 16px", fontFamily: "'Open Sans', Arial, sans-serif" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <h1 style={{ color: NAVY, fontSize: "1.5rem", fontWeight: 700, marginBottom: 8 }}>{PRODUCT_NAME}: access codes</h1>
        {error && <p role="alert" style={{ color: "#b42318", marginBottom: 16 }}>{error}</p>}
        {signedIn === null && <p>Loading…</p>}
        {signedIn === false && <AdminSignIn onSignedIn={() => { setError(null); void loadCodes(); }} />}
        {signedIn && <CodeManager codes={codes} reload={loadCodes} />}
      </div>
    </main>
  );
}

function AdminSignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/sign-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password }),
    });
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) { setError(body.error ?? "Sign-in failed."); return; }
    onSignedIn();
  }
  return (
    <form onSubmit={submit} style={card}>
      <label htmlFor="admin-pw" style={label}>Admin password</label>
      <input id="admin-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={input} />
      {error && <p role="alert" style={{ color: "#b42318", margin: "8px 0" }}>{error}</p>}
      <button type="submit" style={button}>Sign in</button>
    </form>
  );
}

function CodeManager({ codes, reload }: { codes: CodeRow[]; reload: () => Promise<void> }) {
  const [labelText, setLabelText] = useState("");
  const [days, setDays] = useState(7);
  const [maxAiCalls, setMaxAiCalls] = useState(25);
  const [newCode, setNewCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function create(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ label: labelText, days, maxAiCalls }),
    });
    const body = (await res.json().catch(() => ({}))) as { code?: string; error?: string };
    if (!res.ok || !body.code) { setError(body.error ?? "Couldn't create the code."); return; }
    setNewCode(body.code);
    setLabelText("");
    await reload();
  }

  async function revoke(id: number) {
    await fetch(`/api/admin/codes/${id}/revoke`, { method: "POST", credentials: "include" });
    await reload();
  }

  async function signOut() {
    await fetch("/api/admin/sign-out", { method: "POST", credentials: "include" });
    window.location.reload();
  }

  return (
    <>
      <form onSubmit={create} style={card}>
        <h2 style={{ color: NAVY, fontWeight: 700, marginBottom: 12 }}>Create a code</h2>
        <label htmlFor="code-label" style={label}>Who is it for?</label>
        <input id="code-label" value={labelText} onChange={(e) => setLabelText(e.target.value)} placeholder="For example, Riverbend district team" style={input} />
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div>
            <label htmlFor="code-days" style={label}>Days it works</label>
            <input id="code-days" type="number" min={1} max={90} value={days} onChange={(e) => setDays(Number(e.target.value))} style={{ ...input, width: 120 }} />
          </div>
          <div>
            <label htmlFor="code-ai" style={label}>AI drafts allowed</label>
            <input id="code-ai" type="number" min={0} max={500} value={maxAiCalls} onChange={(e) => setMaxAiCalls(Number(e.target.value))} style={{ ...input, width: 120 }} />
          </div>
        </div>
        {error && <p role="alert" style={{ color: "#b42318", margin: "8px 0" }}>{error}</p>}
        <button type="submit" disabled={!labelText.trim()} style={button}>Create code</button>
        {newCode && (
          <div style={{ marginTop: 16, padding: 16, borderRadius: 10, background: "#eef6ee", border: "1px solid #b7dcb9" }}>
            <p style={{ fontWeight: 600, marginBottom: 6 }}>Copy this code now. It can't be shown again.</p>
            <p style={{ fontFamily: "monospace", fontSize: "1.3rem", letterSpacing: "0.05em" }}>{newCode}</p>
          </div>
        )}
      </form>

      <div style={card}>
        <h2 style={{ color: NAVY, fontWeight: 700, marginBottom: 12 }}>Codes</h2>
        {codes.length === 0 && <p>No codes yet.</p>}
        {codes.map((c) => {
          const expired = new Date(c.expiresAt).getTime() <= Date.now();
          const status = c.revokedAt ? "Turned off" : expired ? "Expired" : "Active";
          return (
            <div key={c.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderTop: "1px solid #e2e8f0", flexWrap: "wrap" }}>
              <div>
                <p style={{ fontWeight: 600 }}>{c.label}</p>
                <p style={{ color: "#64748b", fontSize: "0.85rem" }}>
                  {status} · works until {new Date(c.expiresAt).toLocaleDateString()} · {c.aiCallsUsed} of {c.maxAiCalls} AI drafts used
                </p>
              </div>
              {status === "Active" && (
                <button type="button" onClick={() => void revoke(c.id)} style={{ ...button, background: "#fff", color: NAVY, border: `1px solid ${NAVY}` }}>Turn off</button>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => void signOut()} style={{ ...button, background: "transparent", color: NAVY, border: `1px solid ${NAVY}` }}>Sign out of admin</button>
    </>
  );
}

const card = { background: "#fff", borderRadius: 14, padding: "24px", border: "1px solid #e2e8f0", marginBottom: 20 } as const;
const label = { display: "block", fontWeight: 600, color: NAVY, margin: "8px 0 6px" } as const;
const input = { width: "100%", border: "1px solid #cbd5e1", borderRadius: 8, padding: "10px 12px", marginBottom: 8 } as const;
const button = { backgroundColor: NAVY, color: "#fff", fontWeight: 600, padding: "10px 20px", borderRadius: 8, border: "none", cursor: "pointer", marginTop: 8 } as const;
