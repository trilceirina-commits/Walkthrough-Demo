import { Link } from "wouter";
import type { ReactNode } from "react";

const BLUE_HERO  = "#1d5296";
const BLUE_NAV   = "#1a3869";
const BLUE_LIGHT = "#d0daea";

interface WorkspacePageProps {
  title: string;
  subtitle?: string;
  accentColor?: string;
  guidance?: ReactNode;
  privacyNotice?: string;
  actions?: ReactNode;
  backHref?: string;
  backLabel?: string;
  children: ReactNode;
}

/**
 * WorkspacePage — for tools and reflection pages.
 * Compact colored header, two-column layout with a left guidance panel
 * and a main work area. Accepts an optional privacy/save notice.
 */
export function WorkspacePage({
  title,
  subtitle,
  accentColor = BLUE_HERO,
  guidance,
  privacyNotice,
  actions,
  backHref,
  backLabel,
  children,
}: WorkspacePageProps) {
  return (
    <div style={{ background: "#f5f7fa", minHeight: "100%" }}>
      {/* Compact header */}
      <div style={{ backgroundColor: "#fff", borderBottom: `3px solid ${accentColor}`, padding: "20px 40px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "24px" }}>
          <div>
            {backHref && (
              <Link
                href={backHref}
                style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: "#6b7c99", fontSize: "0.78rem", fontWeight: 600, textDecoration: "none", marginBottom: "6px" }}
              >
                ← {backLabel ?? "Back"}
              </Link>
            )}
            <h1 style={{ fontFamily: "'DM Serif Display', serif", color: BLUE_NAV, fontSize: "1.4rem", fontWeight: 400, margin: 0, lineHeight: 1.3 }}>
              {title}
            </h1>
            {subtitle && (
              <p style={{ color: "#5a6e8c", fontSize: "0.82rem", marginTop: "4px", marginBottom: 0, lineHeight: 1.5 }}>
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div style={{ flexShrink: 0 }}>{actions}</div>}
        </div>
      </div>

      {/* Two-column layout */}
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "32px 40px",
          display: "grid",
          gridTemplateColumns: guidance ? "260px 1fr" : "1fr",
          gap: "28px",
          alignItems: "start",
        }}
      >
        {guidance && (
          <div
            style={{
              backgroundColor: "#fff",
              border: `1px solid ${BLUE_LIGHT}`,
              borderTop: `3px solid ${accentColor}`,
              borderRadius: "8px",
              padding: "24px 20px",
              position: "sticky",
              top: "24px",
            }}
          >
            {guidance}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
          {privacyNotice && (
            <div
              style={{
                backgroundColor: "#f0f5ff",
                border: "1px solid #c7d7f5",
                borderLeft: `4px solid ${accentColor}`,
                borderRadius: "6px",
                padding: "12px 16px",
                marginBottom: "20px",
                fontSize: "0.82rem",
                color: BLUE_NAV,
                lineHeight: 1.6,
              }}
            >
              {privacyNotice}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
