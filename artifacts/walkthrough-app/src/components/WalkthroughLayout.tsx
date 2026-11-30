import type { ReactNode } from "react";
import { Link } from "wouter";
import { useAccess, useSignOut } from "../lib/access";
import { PRODUCT_NAME } from "../lib/product";

export function WalkthroughLayout({ children }: { children: ReactNode }) {
  const signOut = useSignOut();
  const { data } = useAccess();
  const remaining = data?.signedIn ? data.aiDraftsRemaining : null;
  return (
    <div style={{ minHeight: "100dvh", background: "#f5f7fa", fontFamily: "'Open Sans', Arial, sans-serif" }}>
      <header style={{ background: "#1a3869", color: "#fff", padding: "16px 20px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/walkthrough-tool" style={{ color: "#fff", fontWeight: 700, textDecoration: "none" }}>
            {PRODUCT_NAME}
          </Link>
          <nav aria-label="Walkthrough navigation" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18, fontSize: "0.85rem" }}>
            <Link href="/walkthrough-tool" style={{ color: "#fff" }}>Tools</Link>
            <Link href="/walkthrough-reflections" style={{ color: "#fff" }}>My walkthroughs</Link>
            <Link href="/walkthrough-sessions" style={{ color: "#fff" }}>Group sessions</Link>
            {remaining !== null && (
              <span style={{ color: "#c8dff5" }}>{remaining} AI {remaining === 1 ? "draft" : "drafts"} left</span>
            )}
            <button type="button" onClick={() => void signOut()}
              style={{ border: "1px solid #91a7c3", background: "transparent", color: "#fff", padding: "7px 12px", borderRadius: 6, cursor: "pointer" }}>Sign out</button>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
