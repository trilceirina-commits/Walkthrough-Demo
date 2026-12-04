import { SIX_AREAS } from "@workspace/walkthrough-lenses";
import { resolveFocusAreaKey } from "./walkthrough-content";

/** The six focus areas, as options for setup forms. */
export const FOCUS_AREA_OPTIONS = SIX_AREAS.map((area) => ({
  key: area.key,
  label: `${area.number}. ${area.title}`,
  description: area.description,
}));

/** Used only when an older record or link has no usable focus area. */
export const DEFAULT_FOCUS_AREA = "area_2_rigor_struggle";

/** A stored or linked focus key, mapped to one of the six areas. */
export function focusAreaOrDefault(key: string | null | undefined): string {
  return resolveFocusAreaKey(key ?? "") ?? DEFAULT_FOCUS_AREA;
}
