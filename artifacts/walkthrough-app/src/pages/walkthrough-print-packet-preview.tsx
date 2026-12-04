import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, FileText, Printer, Settings } from "lucide-react";
import {
  BIG_ROCK_LENS_OPTIONS,
  FRAMEWORK_AREAS,
  LENGTH_OPTIONS,
  OBSERVATION_TYPE_OPTIONS,
} from "../data/walkthrough-content";
import { DEFAULT_FOCUS_AREA, FOCUS_AREA_OPTIONS } from "../data/walkthrough-focus";

const BLUE_NAV = "#1a3869";
const BLUE_HERO = "#1d5296";
const BORDER = "#cbd5e1";
const TEXT_DARK = "#1e293b";
const TEXT_MID = "#475569";
const TEXT_LIGHT = "#64748b";
const GREEN = "#2e7d32";
const GREEN_BG = "#f0f7f0";
const GREEN_BORDER = "#a5d6a7";
const AMBER_BG = "#fffbeb";
const AMBER_BORDER = "#fde68a";
const AMBER_TEXT = "#92400e";

type BlankPacketSetup = {
  mode: string;
  length: string;
  schoolLevel: string;
  focusArea: string;
  frameworkDomain: string;
  bigRockLens: string;
};

const initialSetup: BlankPacketSetup = {
  mode: "classroom_instruction",
  length: "quick_walk",
  schoolLevel: "",
  focusArea: DEFAULT_FOCUS_AREA,
  frameworkDomain: "instruction",
  bigRockLens: "none",
};

const SCHOOL_LEVEL_OPTIONS = [
  { value: "", label: "Leave blank / write in later" },
  { value: "elementary", label: "Elementary" },
  { value: "middle", label: "Middle" },
  { value: "high", label: "High" },
  { value: "district", label: "District / Central Office" },
  { value: "other", label: "Other" },
];

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label
      style={{
        display: "block",
        fontSize: "0.74rem",
        color: TEXT_DARK,
        fontWeight: 850,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: "6px",
      }}
    >
      {children}
    </label>
  );
}

function selectStyle() {
  return {
    width: "100%",
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    padding: "10px 11px",
    fontSize: "0.88rem",
    color: TEXT_DARK,
    backgroundColor: "#fff",
    fontFamily: "inherit",
  } as const;
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <section
      style={{
        backgroundColor: "#fff",
        border: `1px solid ${BORDER}`,
        borderRadius: "12px",
        padding: "22px",
        boxShadow: "0 10px 24px rgba(15, 23, 42, 0.05)",
      }}
    >
      {children}
    </section>
  );
}

export default function WalkthroughPrintPacketPreview() {
  const [setup, setSetup] = useState<BlankPacketSetup>(initialSetup);

  const selectedFramework = useMemo(
    () => FRAMEWORK_AREAS.find((item) => item.key === setup.frameworkDomain),
    [setup.frameworkDomain]
  );

  const selectedLength = useMemo(
    () => LENGTH_OPTIONS.find((item) => item.value === setup.length),
    [setup.length]
  );

  const setField = <K extends keyof BlankPacketSetup>(key: K, value: BlankPacketSetup[K]) => {
    setSetup((prev) => ({ ...prev, [key]: value }));
  };

  const buildPrintUrl = () => {
    const params = new URLSearchParams();
    params.set("mode", setup.mode);
    params.set("length", setup.length);
    params.set("frameworkDomain", setup.frameworkDomain);
    params.set("focusDomain", setup.focusArea);
    params.set("pairedWithDomain5", "false");
    params.set("bigRockLens", setup.bigRockLens);
    if (setup.schoolLevel) params.set("schoolLevel", setup.schoolLevel);

    return `/walkthrough-blank-packet/print?${params.toString()}`;
  };

  const openPacket = () => {
    window.open(buildPrintUrl(), "_blank", "noopener,noreferrer");
  };

  return (
    <div
      style={{
        backgroundColor: "#f5f7fa",
        minHeight: "100vh",
        fontFamily: "Open Sans, Arial, sans-serif",
        color: TEXT_DARK,
      }}
    >
      <header
        style={{
          backgroundColor: "#fff",
          borderBottom: `3px solid ${BLUE_HERO}`,
          padding: "22px clamp(16px, 5vw, 48px)",
        }}
      >
        <div
          style={{
            maxWidth: "1040px",
            margin: "0 auto",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "18px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <Link
              href="/walkthrough-tool"
              style={{
                color: TEXT_LIGHT,
                textDecoration: "none",
                fontSize: "0.82rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <ArrowLeft size={14} />
              Back to Walkthrough Tool
            </Link>

            <h1
              style={{
                margin: "8px 0 0",
                color: BLUE_NAV,
                fontFamily: "DM Serif Display, Georgia, serif",
                fontSize: "clamp(1.5rem, 3vw, 2.15rem)",
                fontWeight: 400,
                lineHeight: 1.15,
              }}
            >
              Printable Blank Walkthrough Packet
            </h1>

            <p
              style={{
                color: TEXT_MID,
                margin: "8px 0 0",
                maxWidth: "760px",
                lineHeight: 1.65,
                fontSize: "0.92rem",
              }}
            >
              Choose the walkthrough criteria first, then generate a blank paper packet for offline evidence collection. Nothing is saved to the database.
            </p>
          </div>

          <button
            type="button"
            onClick={openPacket}
            style={{
              border: "none",
              backgroundColor: BLUE_NAV,
              color: "#fff",
              borderRadius: "8px",
              padding: "11px 18px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            <Printer size={16} />
            Generate Blank Packet
          </button>
        </div>
      </header>

      <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "28px clamp(16px, 4vw, 32px) 56px" }}>
        <div
          style={{
            backgroundColor: GREEN_BG,
            border: `1px solid ${GREEN_BORDER}`,
            borderLeft: `4px solid ${GREEN}`,
            borderRadius: "10px",
            padding: "14px 16px",
            marginBottom: "18px",
            color: "#1f5f25",
            fontSize: "0.84rem",
            lineHeight: 1.65,
          }}
        >
          <strong style={{ display: "block", marginBottom: "3px" }}>
            Use this when wifi is weak, paper is easier, or observers need a print-first option.
          </strong>
          The generated packet includes the selected framework look-fors, access and opportunity indicators, and blank note spaces. After completing the packet by hand, users can return to the walkthrough tool and use Upload Paper Packet to extract the notes for review.
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.4fr) minmax(280px, 0.8fr)",
            gap: "18px",
            alignItems: "start",
          }}
        >
          <Card>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "#eef5ff",
                color: BLUE_HERO,
                border: "1px solid #c7d7f5",
                borderRadius: "999px",
                padding: "6px 11px",
                fontSize: "0.75rem",
                fontWeight: 800,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                marginBottom: "16px",
              }}
            >
              <Settings size={13} />
              Packet Setup
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div>
                <FieldLabel>Observation mode</FieldLabel>
                <select value={setup.mode} onChange={(event) => setField("mode", event.target.value)} style={selectStyle()}>
                  {OBSERVATION_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel>Visit length</FieldLabel>
                <select value={setup.length} onChange={(event) => setField("length", event.target.value)} style={selectStyle()}>
                  {LENGTH_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel>School level</FieldLabel>
                <select value={setup.schoolLevel} onChange={(event) => setField("schoolLevel", event.target.value)} style={selectStyle()}>
                  {SCHOOL_LEVEL_OPTIONS.map((option) => (
                    <option key={option.value || "blank"} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel>Focus area</FieldLabel>
                <select
                  value={setup.focusArea}
                  onChange={(event) => setField("focusArea", event.target.value)}
                  style={selectStyle()}
                >
                  {FOCUS_AREA_OPTIONS.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel>Framework area</FieldLabel>
                <select
                  value={setup.frameworkDomain}
                  onChange={(event) => setField("frameworkDomain", event.target.value)}
                  style={selectStyle()}
                >
                  {FRAMEWORK_AREAS.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <FieldLabel>Optional district priority lens</FieldLabel>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "9px" }}>
                  {BIG_ROCK_LENS_OPTIONS.map((option) => {
                    const disabled = !!option.disabled;
                    const selected = setup.bigRockLens === option.value;

                    return (
                      <label
                        key={option.value}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "9px",
                          border: `1px solid ${selected ? BLUE_HERO : BORDER}`,
                          backgroundColor: selected ? "#f0f5ff" : "#fff",
                          borderRadius: "8px",
                          padding: "10px 12px",
                          color: disabled ? TEXT_LIGHT : TEXT_DARK,
                          fontSize: "0.85rem",
                          cursor: disabled ? "not-allowed" : "pointer",
                          opacity: disabled ? 0.65 : 1,
                        }}
                      >
                        <input
                          type="radio"
                          name="bigRockLens"
                          value={option.value}
                          checked={selected}
                          disabled={disabled}
                          onChange={(event) => setField("bigRockLens", event.target.value)}
                          style={{ accentColor: BLUE_HERO }}
                        />
                        <span>{option.label}</span>
                        {option.comingSoon && (
                          <span style={{ marginLeft: "auto", fontSize: "0.68rem", color: TEXT_LIGHT }}>Coming soon</span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "20px",
              }}
            >
              <button
                type="button"
                onClick={openPacket}
                style={{
                  border: "none",
                  backgroundColor: BLUE_HERO,
                  color: "#fff",
                  borderRadius: "8px",
                  padding: "12px 18px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  fontWeight: 850,
                  cursor: "pointer",
                }}
              >
                <Printer size={16} />
                Generate Blank Packet
              </button>
            </div>
          </Card>

          <aside style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <Card>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    backgroundColor: "#eef5ff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <FileText size={18} style={{ color: BLUE_HERO }} />
                </div>
                <div>
                  <h2 style={{ margin: "0 0 6px", color: BLUE_NAV, fontSize: "1rem" }}>
                    Packet summary
                  </h2>
                  <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.84rem", lineHeight: 1.65 }}>
                    {selectedLength?.label ?? setup.length}
                    <br />
                    {selectedFramework?.label ?? setup.frameworkDomain}
                    <br />
                  </p>
                </div>
              </div>
            </Card>

            <div
              style={{
                backgroundColor: AMBER_BG,
                border: `1px solid ${AMBER_BORDER}`,
                borderLeft: `4px solid #d97706`,
                borderRadius: "10px",
                padding: "14px 16px",
                color: AMBER_TEXT,
                fontSize: "0.82rem",
                lineHeight: 1.65,
              }}
            >
              <strong style={{ display: "block", marginBottom: "3px" }}>Privacy reminder</strong>
              This packet is designed for evidence collection without student names or sensitive student information. Use general descriptors, role codes, or initials where needed.
            </div>

            <div
              style={{
                backgroundColor: "#fff",
                border: `1px solid ${BORDER}`,
                borderRadius: "10px",
                padding: "14px 16px",
                color: TEXT_MID,
                fontSize: "0.82rem",
                lineHeight: 1.65,
              }}
            >
              After the observation, open <Link href="/walkthrough-packet-upload" style={{ color: BLUE_HERO, fontWeight: 800 }}>Upload Paper Packet</Link> to extract handwritten or transcribed notes for review.
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
