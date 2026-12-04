import { FOCUS_AREA_OPTIONS } from "../../data/walkthrough-focus";
import { MAX_FOCUS_AREAS } from "../../data/walkthrough-content";

const SAGE = "#3a6e3a";
const BORDER = "#ddd8ce";
const TEXT_MID = "#5a4e3a";

/**
 * Pick one to MAX_FOCUS_AREAS of the six focus areas. Selected areas keep the
 * order they were chosen in; the first one is treated as the primary area.
 */
export function FocusAreaPicker({
  value,
  onChange,
  showError,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  showError?: boolean;
}) {
  const atMax = value.length >= MAX_FOCUS_AREAS;
  const toggle = (key: string) => {
    if (value.includes(key)) onChange(value.filter((k) => k !== key));
    else if (!atMax) onChange([...value, key]);
  };

  return (
    <div>
      <div className="wt-option-row" role="group" aria-label="Focus areas">
        {FOCUS_AREA_OPTIONS.map((area) => {
          const checked = value.includes(area.key);
          const disabled = !checked && atMax;
          return (
            <label
              key={area.key}
              title={area.description}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                padding: "11px 13px",
                borderRadius: 8,
                border: `1px solid ${checked ? SAGE : showError && value.length === 0 ? "#c62828" : BORDER}`,
                background: checked ? "#eef5ee" : "#fff",
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.5 : 1,
                fontSize: "0.85rem",
                lineHeight: 1.4,
                color: "#1a1a1a",
                fontWeight: checked ? 600 : 400,
              }}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(area.key)}
                style={{ marginTop: 3, accentColor: SAGE }}
              />
              <span>{area.label}</span>
            </label>
          );
        })}
      </div>
      <p style={{ fontSize: "0.74rem", color: TEXT_MID, margin: "8px 0 0", lineHeight: 1.5 }}>
        {value.length === 0
          ? `Pick one area, or up to ${MAX_FOCUS_AREAS} if you want a wider look.`
          : value.length === 1
            ? FOCUS_AREA_OPTIONS.find((a) => a.key === value[0])?.description
            : `${value.length} areas selected. Each one gets its own look-fors and watch-fors on the capture screen, so a quick walk with several areas works best when you mark only what you actually see.`}
      </p>
    </div>
  );
}
