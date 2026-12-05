import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Plus, ArrowRight } from "lucide-react";
import { LENGTH_LABEL, walkthroughFocusTitle } from "../data/walkthrough-content";

// ─── Brand ────────────────────────────────────────────────────────────────────
const NAVY      = "#2f4f2f";
const SAGE      = "#3a6e3a";
const SAGE_BG   = "#eef5ee";
const BORDER    = "#ddd8ce";
const TEXT_DARK = "#1a1a1a";
const TEXT_MID  = "#5a4e3a";

type RecentRow = {
  id: number;
  status: string;
  length: string;
  focusDomain: string;
  school: string | null;
  teacherIdentifier: string | null;
  createdAt: string;
  walkthroughPayload?: Record<string, unknown> | null;
};

// Everything else on the old landing page now lives where people look for it:
// My walkthroughs and Group sessions are in the top menu, How This Works is on
// the capture page, and the six focus areas are in the evidence guides.
const MORE_TOOLS: { title: string; description: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Quick analysis",
    description: "Paste what you saw and heard and get an analysis back, with no setup.",
    links: [{ label: "Open", href: "/walkthrough-companion" }],
  },
  {
    title: "Paper packets",
    description: "Print a blank packet for a walk without a device, then upload it when you're back.",
    links: [
      { label: "Print", href: "/walkthrough-print-packet-preview" },
      { label: "Upload", href: "/walkthrough-packet-upload" },
    ],
  },
  {
    title: "Teacher reflection rubric",
    description: "The same look-fors, written for teachers to reflect on privately. Share the link with your staff.",
    links: [{ label: "Open", href: "/walkthrough-rubrics" }],
  },
  {
    title: "Evidence guides",
    description: "The six focus areas, their look-fors, and examples of what each can look like.",
    links: [{ label: "Open", href: "/walkthrough-evidence-guides" }],
  },
];

function formatDate(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function WalkthroughTool() {
  const [recent, setRecent] = useState<RecentRow[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/walkthroughs")
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: RecentRow[]) => {
        if (cancelled) return;
        const sorted = [...(Array.isArray(rows) ? rows : [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setRecent(sorted.slice(0, 3));
      })
      .catch(() => { if (!cancelled) setRecent([]); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div style={{ minHeight: "100%", fontFamily: "'DM Sans', Arial, sans-serif", overflowX: "hidden" }}>
      <div style={{ maxWidth: "880px", margin: "0 auto", padding: "40px clamp(16px, 5vw, 48px) 56px", boxSizing: "border-box" }}>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <h1 style={{ fontFamily: "'DM Serif Display', serif", color: NAVY, fontSize: "clamp(1.6rem, 3.4vw, 2.2rem)", fontWeight: 400, margin: 0, lineHeight: 1.2 }}>
          Classroom Walkthroughs
        </h1>
        <p style={{ color: TEXT_MID, fontSize: "0.95rem", margin: "10px 0 28px", lineHeight: 1.65, maxWidth: "640px" }}>
          A coaching tool, not an evaluation. Notice what students are getting access to, write down what you see and hear, and bring questions to the conversation.
        </p>

        {/* ── Start ──────────────────────────────────────────────────────── */}
        <Link
          href="/walkthrough-tool/new"
          style={{
            display: "flex", alignItems: "center", gap: 18, textDecoration: "none",
            background: "#fff", border: `1px solid #c4d9c4`, borderLeft: `6px solid ${SAGE}`,
            borderRadius: 14, padding: "24px 28px", marginBottom: 32,
          }}
        >
          <span style={{ width: 52, height: 52, borderRadius: 12, background: SAGE_BG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Plus size={26} style={{ color: SAGE }} />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontFamily: "'DM Serif Display', serif", fontSize: "1.35rem", color: NAVY }}>Start a walkthrough</span>
            <span style={{ display: "block", color: TEXT_MID, fontSize: "0.88rem", lineHeight: 1.6, marginTop: 4 }}>
              Pick a framework category and go. A quick walk gives you six look-fors, one from each focus area.
            </span>
          </span>
          <ArrowRight size={22} style={{ color: SAGE, flexShrink: 0 }} />
        </Link>

        {/* ── Pick up where you left off ─────────────────────────────────── */}
        {recent && recent.length > 0 && (
          <section style={{ marginBottom: 36 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontSize: "1.1rem", color: NAVY }}>Pick up where you left off</h2>
              <Link href="/walkthrough-reflections" style={{ color: SAGE, fontSize: "0.85rem", fontWeight: 600, textDecoration: "none" }}>See all</Link>
            </div>
            <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
              {recent.map((row, i) => {
                const isDraft = row.status === "draft";
                const meta = [LENGTH_LABEL[row.length]?.replace(/\s*\(.*\)$/, ""), row.school, row.teacherIdentifier ? `Teacher: ${row.teacherIdentifier}` : null, formatDate(row.createdAt)].filter(Boolean).join(" · ");
                return (
                  <div key={row.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderTop: i ? `1px solid ${BORDER}` : "none", flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ fontWeight: 700, color: TEXT_DARK, fontSize: "0.92rem" }}>
                        {walkthroughFocusTitle(row.focusDomain, row.walkthroughPayload)}
                        <span style={{ marginLeft: 8, fontSize: "0.7rem", fontWeight: 700, color: isDraft ? "#8a6e20" : SAGE, background: isDraft ? "#fdf8ec" : SAGE_BG, borderRadius: 999, padding: "2px 8px", verticalAlign: "middle" }}>
                          {isDraft ? "Draft" : "Submitted"}
                        </span>
                      </div>
                      <div style={{ color: TEXT_MID, fontSize: "0.8rem", marginTop: 3 }}>{meta}</div>
                    </div>
                    <Link
                      href={isDraft ? `/walkthrough-tool/${row.id}/capture` : `/walkthroughs/${row.id}/reflection`}
                      style={{ color: isDraft ? "#fff" : SAGE, background: isDraft ? SAGE : "transparent", border: `1px solid ${isDraft ? SAGE : BORDER}`, borderRadius: 8, padding: "8px 14px", fontSize: "0.82rem", fontWeight: 700, textDecoration: "none" }}
                    >
                      {isDraft ? "Continue" : "View"}
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── More tools ─────────────────────────────────────────────────── */}
        <section>
          <h2 style={{ margin: "0 0 10px", fontSize: "1.1rem", color: NAVY }}>More tools</h2>
          <div className="wt-option-row">
            {MORE_TOOLS.map((tool) => (
              <div key={tool.title} style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
                <div style={{ fontWeight: 700, color: TEXT_DARK, fontSize: "0.92rem" }}>{tool.title}</div>
                <p style={{ color: TEXT_MID, fontSize: "0.8rem", lineHeight: 1.55, margin: "4px 0 10px" }}>{tool.description}</p>
                <div style={{ display: "flex", gap: 14 }}>
                  {tool.links.map((link) => (
                    <Link key={link.href} href={link.href} style={{ color: SAGE, fontSize: "0.84rem", fontWeight: 700, textDecoration: "none" }}>
                      {link.label} →
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
