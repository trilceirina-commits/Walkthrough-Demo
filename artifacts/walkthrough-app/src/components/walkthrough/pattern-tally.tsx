import { PATTERN_TALLY_COLUMNS, PATTERN_TALLY_ROWS, type PatternTally } from "@workspace/walkthrough-lenses";

const NAVY = "#1a3869";
const BORDER = "#e2e8f0";
const TEXT_MID = "#475569";

/**
 * Explicit mode only. A quick count of who is called on, praised for thinking,
 * redirected, and given the hardest work, by the observer's perception of each
 * student's race. Never records names.
 */
export function PatternTallyCard({
  tally,
  onChange,
}: {
  tally: PatternTally;
  onChange: (next: PatternTally) => void;
}) {
  const count = (row: string, col: string) => tally[row]?.[col] ?? 0;
  const bump = (row: string, col: string, delta: number) => {
    const nextValue = Math.max(0, count(row, col) + delta);
    onChange({ ...tally, [row]: { ...(tally[row] ?? {}), [col]: nextValue } });
  };

  return (
    <div>
      <p style={{ fontSize: "0.82rem", color: TEXT_MID, lineHeight: 1.6, margin: "0 0 12px" }}>
        Tap + each time it happens. Counts reflect your perception of students' race, and no names are recorded. One visit is a snapshot, so bring the counts to the debrief as a question, not a finding.
      </p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 640, fontSize: "0.8rem" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "6px 8px", borderBottom: `1px solid ${BORDER}`, color: NAVY }}>What happened</th>
              {PATTERN_TALLY_COLUMNS.map((col) => (
                <th key={col.key} style={{ padding: "6px 8px", borderBottom: `1px solid ${BORDER}`, color: NAVY, fontWeight: 700 }}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PATTERN_TALLY_ROWS.map((row) => (
              <tr key={row.key}>
                <td style={{ padding: "8px", borderBottom: `1px solid ${BORDER}`, fontWeight: 600, color: "#1e293b" }}>{row.label}</td>
                {PATTERN_TALLY_COLUMNS.map((col) => (
                  <td key={col.key} style={{ padding: "6px 4px", borderBottom: `1px solid ${BORDER}`, textAlign: "center" }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        aria-label={`Remove one: ${row.label}, ${col.label}`}
                        onClick={() => bump(row.key, col.key, -1)}
                        style={{ width: 26, height: 26, borderRadius: 6, border: `1px solid ${BORDER}`, background: "#fff", cursor: "pointer" }}
                      >
                        -
                      </button>
                      <span style={{ minWidth: 18, fontWeight: 700, color: NAVY }}>{count(row.key, col.key)}</span>
                      <button
                        type="button"
                        aria-label={`Add one: ${row.label}, ${col.label}`}
                        onClick={() => bump(row.key, col.key, 1)}
                        style={{ width: 26, height: 26, borderRadius: 6, border: `1px solid ${NAVY}`, background: "#eef2ff", color: NAVY, cursor: "pointer", fontWeight: 700 }}
                      >
                        +
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
