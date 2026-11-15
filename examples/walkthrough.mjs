import assert from "node:assert/strict";
import { config, example, analyze } from "../src/domain.mjs";
import { validateState } from "../src/lib.mjs";
// Record the first response to the unanswered lead.
// This changes a copy of fictional data; no files or external services are changed.
const workspace = structuredClone(example);
Object.assign(workspace.records[0], {
  status: "contacted",
  contacted: "2026-11-15",
});
const valid = validateState(workspace, config);
const report = analyze(valid.records, valid.settings, config.asOf);
const actual = report.metrics.find(
  (metric) => metric.label === "Unanswered leads",
).value;
assert.equal(actual, 0);
console.log("Unanswered leads: " + actual);
