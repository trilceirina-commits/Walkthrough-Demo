import { describe, it } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FRAMEWORK_INDICATOR_SETS } from "@workspace/walkthrough-lenses";
import {
  getObserverNotes,
  ObserverNotesSection,
  OBSERVER_NOTES_DESCRIPTION,
  type ObserverNoteIndicator,
} from "./observer-notes-section";

const definition = FRAMEWORK_INDICATOR_SETS.instruction[0];
const noted: ObserverNoteIndicator = {
  id: definition.id, label: definition.label, state: "noted",
  note: "Observed context, not a rating.\nA second line of evidence.",
};
const render = (indicators: ObserverNoteIndicator[], variant: "detail" | "print") =>
  renderToStaticMarkup(React.createElement(ObserverNotesSection, { indicators, variant }));

describe("saved observer-note presentation", () => {
  for (const variant of ["detail", "print"] as const) {
    it(`${variant}: renders a neutral heading, code, saved label and complete raw note`, () => {
      const html = render([noted], variant);
      assert.ok(html.includes("Observer Notes"));
      assert.ok(html.includes(OBSERVER_NOTES_DESCRIPTION));
      const escapedLabel = renderToStaticMarkup(React.createElement(
        React.Fragment, null, `${definition.code}: ${definition.label}`,
      ));
      assert.ok(html.includes(escapedLabel));
      assert.ok(html.includes(noted.note!));
      assert.ok(!html.includes("Affirming evidence"));
      assert.ok(!html.includes("Watch-for / inquiry flag"));
    });

    it(`${variant}: does not render or reclassify affirmed/watch-for indicators`, () => {
      const marked = [
        { ...noted, state: "affirmed", label: "Existing affirmed label", note: "Existing affirmed note" },
        { ...noted, state: "watch_for", label: "Existing watch-for label", note: "Existing inquiry note" },
      ];
      assert.equal(render(marked, variant), "");
      const html = render([...marked, noted], variant);
      for (const indicator of marked) {
        assert.ok(!html.includes(indicator.label));
        assert.ok(!html.includes(indicator.note));
      }
      assert.ok(html.includes(noted.note!));
    });

    it(`${variant}: adds no section to legacy records or empty notes`, () => {
      for (const selections of [
        [], [{ ...noted, state: "unmarked" }], [{ ...noted, note: " \n\t " }],
        [{ ...noted, note: null }], [{ ...noted, note: undefined }],
      ]) assert.equal(render(selections, variant), "");
    });

    it(`${variant}: keeps each session note with its walkthrough source, not a frequency count`, () => {
      const html = render([
        { ...noted, sourceLabel: "Walkthrough #101" },
        { ...noted, sourceLabel: "Walkthrough #102", note: "Distinct neutral context" },
      ], variant);
      assert.ok(html.includes("Walkthrough #101"));
      assert.ok(html.includes("Walkthrough #102"));
      assert.ok(html.includes("Distinct neutral context"));
      assert.ok(!html.includes("Noted in"));
    });

    it(`${variant}: escapes saved content and preserves labels for historical IDs`, () => {
      const html = render([{ ...noted, id: "historical-indicator", label: "Saved <label>", note: "<script>saved observation</script>" }], variant);
      assert.ok(html.includes("Saved &lt;label&gt;"));
      assert.ok(html.includes("&lt;script&gt;saved observation&lt;/script&gt;"));
      assert.ok(!html.includes("<script>"));
    });
  }

  it("filters noted entries without changing saved indicators or notes", () => {
    const input = [
      { ...noted, state: "affirmed" },
      { ...noted, state: "watch_for" },
      noted,
      { ...noted, note: " " },
    ];
    const before = JSON.stringify(input);
    assert.deepEqual(getObserverNotes(input), [noted]);
    assert.equal(JSON.stringify(input), before);
  });
});
