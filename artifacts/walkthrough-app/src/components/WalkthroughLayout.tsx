import type { ReactNode } from "react";
import { Link } from "wouter";
import { useAccess, useSignOut } from "../lib/access";
import { PRODUCT_NAME } from "../lib/product";

export function WalkthroughLayout({ children }: { children: ReactNode }) {
  const signOut = useSignOut();
  const { data } = useAccess();
  const remaining = data?.signedIn ? data.aiDraftsRemaining : null;
  return (
    <div style={{ minHeight: "100dvh", background: "#fdfaf5", fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <header style={{ position: "sticky", top: 0, zIndex: 10, background: "rgba(253, 250, 245, 0.9)", backdropFilter: "blur(8px)", borderBottom: "1px solid #ddd8ce", padding: "14px 20px", boxShadow: "0 1px 2px rgba(42, 31, 26, 0.05)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/walkthrough-tool" style={{ color: "#1a1a1a", fontFamily: "'DM Serif Display', Georgia, serif", fontSize: "1.3rem", textDecoration: "none" }}>
            {PRODUCT_NAME}
          </Link>
          <nav aria-label="Walkthrough navigation" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18, fontSize: "0.85rem", fontWeight: 600 }}>
            <Link href="/walkthrough-tool" style={{ color: "#3a6e3a", textDecoration: "none" }}>Tools</Link>
            <Link href="/walkthrough-reflections" style={{ color: "#3a6e3a", textDecoration: "none" }}>My walkthroughs</Link>
            <Link href="/walkthrough-sessions" style={{ color: "#3a6e3a", textDecoration: "none" }}>Group sessions</Link>
            {remaining !== null && (
              <span style={{ color: "#6b6560", fontWeight: 500 }}>{remaining} AI {remaining === 1 ? "draft" : "drafts"} left</span>
            )}
            <button type="button" onClick={() => void signOut()}
              style={{ border: "1px solid #ddd8ce", background: "transparent", color: "#3a6e3a", padding: "7px 12px", borderRadius: 6, cursor: "pointer", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "inherit" }}>Sign out</button>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
