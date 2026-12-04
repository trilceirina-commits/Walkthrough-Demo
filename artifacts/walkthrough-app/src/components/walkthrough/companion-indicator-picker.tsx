import {
  FRAMEWORK_AREAS,
  FRAMEWORK_INDICATOR_SETS,
  type MarkedFrameworkIndicator,
} from "@workspace/walkthrough-lenses";

type Props = {
  area: string;
  indicators: MarkedFrameworkIndicator[];
  onAreaChange: (area: string) => void;
  onIndicatorsChange: (indicators: MarkedFrameworkIndicator[]) => void;
};

export function CompanionIndicatorPicker({ area, indicators, onAreaChange, onIndicatorsChange }: Props) {
  const definitions = FRAMEWORK_INDICATOR_SETS[area] ?? [];
  return (
    <section className="space-y-3 rounded-lg border border-[#ddd8ce] p-4">
      <label htmlFor="companion-framework-area" className="block text-sm font-semibold text-[#1a1a1a]">
        Instructional Framework Area
      </label>
      <select
        id="companion-framework-area"
        value={area}
        onChange={(event) => onAreaChange(event.target.value)}
        className="w-full rounded border border-[#ddd8ce] bg-white p-2 text-sm"
      >
        <option value="">Choose an area to mark indicators (optional)</option>
        {FRAMEWORK_AREAS.map((domain) => (
          <option key={domain.key} value={domain.key}>{domain.label}</option>
        ))}
      </select>
      <p className="text-sm text-[#5a4e3a]">
        Mark only what you observed and add evidence notes. Your marked statements and notes will be included in the analysis.
      </p>
      {definitions.map((definition) => {
        const marked = indicators.find((item) => item.id === definition.id);
        function update(state: string, note = marked?.note ?? "") {
          const other = indicators.filter((item) => item.id !== definition.id);
          onIndicatorsChange(state === "unmarked" ? other : [...other, {
            id: definition.id,
            label: definition.label,
            type: definition.indicatorType,
            state: state as MarkedFrameworkIndicator["state"],
            note,
          }]);
        }
        return (
          <div key={definition.id} className="space-y-2 border-t border-[#ddd8ce] pt-3">
            <label htmlFor={`mark-${definition.id}`} className="block text-sm text-[#1a1a1a]">
              <strong>{definition.code}</strong> — {definition.label}
            </label>
            <select
              id={`mark-${definition.id}`}
              value={marked?.state ?? "unmarked"}
              onChange={(event) => update(event.target.value)}
              className="rounded border border-[#ddd8ce] bg-white p-2 text-sm"
            >
              <option value="unmarked">Not marked</option>
              <option value="affirmed">Affirmed</option>
              <option value="watch_for">Watch-for / inquiry</option>
            </select>
            {marked && (
              <div>
                <label htmlFor={`note-${definition.id}`} className="block text-xs text-[#5a4e3a]">Evidence note</label>
                <textarea
                  id={`note-${definition.id}`}
                  value={marked.note}
                  onChange={(event) => update(marked.state, event.target.value)}
                  rows={2}
                  className="w-full rounded border border-[#ddd8ce] p-2 text-sm"
                  placeholder="What did you see or hear?"
                />
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}