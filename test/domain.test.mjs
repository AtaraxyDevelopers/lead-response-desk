import test from "node:test";
import assert from "node:assert/strict";
import { config, example, analyze } from "../src/domain.mjs";
import { validateState } from "../src/lib.mjs";
test("Documented sample results match independently specified expectations", () => {
  const report = analyze(example.records, example.settings, config.asOf);
  for (const [label, value] of [
    ["Unanswered leads", 1],
    ["Overdue leads", 1],
    ["Pending value", "2400.00"],
  ])
    assert.equal(
      report.metrics.find((m) => m.label === label).value,
      value,
      label,
    );
});
test("Business edge cases", () => {
  (function edge(records, s, analyze) {
    const r = { ...records[0], received: "2026-11-14" };
    assert.equal(analyze([r], s, "2026-11-15").metrics[1].value, 0);
    r.received = "2026-11-16";
    assert.equal(analyze([r], s, "2026-11-15").metrics[1].value, 0);
  })(example.records, example.settings, analyze, validateState);
});
