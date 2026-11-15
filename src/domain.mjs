import { round, sum, ratio, days, money, metric, notice } from "./lib.mjs";
export const config = {
  slug: "lead-response-desk",
  title: "Lead Response Desk",
  description:
    "Give every incoming inquiry an owner and a timely first response.",
  scope:
    "A local planning workspace. Review suggestions before acting; no automatic messages or financial transactions.",
  method:
    "Response age uses UTC calendar days. Only new leads without a first response are overdue. Value is potential revenue, not a forecast.",
  port: 4411,
  asOf: "2026-11-15",
  fields: [
    {
      key: "name",
      label: "Customer / business name",
      type: "text",
    },
    {
      key: "email",
      label: "Customer email",
      type: "email",
    },
    {
      key: "owner",
      label: "Owner",
      type: "text",
    },
    {
      key: "received",
      label: "Received date",
      type: "date",
    },
    {
      key: "contacted",
      label: "First response date (optional)",
      type: "date",
      optional: true,
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: ["new", "contacted", "qualified", "closed"],
    },
    {
      key: "amount",
      label: "Amount",
      type: "number",
      min: 0,
      max: 100000000,
    },
  ],
  settings: [
    {
      key: "currency",
      label: "Currency code (one currency per workspace)",
      type: "text",
      maxLength: 3,
    },
    {
      key: "targetDays",
      label: "First response target (days)",
      type: "number",
      min: 0,
      max: 30,
    },
  ],
  actions: [
    {
      label: "Mark contacted",
      patch: {
        status: "contacted",
        contacted: "$date",
      },
      when: {
        status: ["new"],
      },
    },
  ],
  document: false,
};
config.validate = function validate(records) {
  for (const r of records) {
    if (r.contacted && r.contacted < r.received)
      throw new Error("First response cannot precede receipt");
    if (r.status === "new" && r.contacted)
      throw new Error("A new lead cannot already have a response date");
  }
};
export const example = {
  schemaVersion: 1,
  project: "lead-response-desk",
  settings: {
    currency: "USD",
    targetDays: 1,
  },
  records: [
    {
      id: "lead-1",
      name: "Maple Studio",
      email: "buyer@example.com",
      owner: "Amina",
      received: "2026-11-10",
      contacted: "",
      status: "new",
      amount: 2400,
    },
    {
      id: "lead-2",
      name: "River Foods",
      email: "team@example.com",
      owner: "Bilal",
      received: "2026-11-14",
      contacted: "2026-11-14",
      status: "qualified",
      amount: 6000,
    },
  ],
};
export function analyze(records, s, asOf) {
  const pending = records.filter((r) => r.status === "new" && !r.contacted);
  const overdue = pending.filter((r) => days(asOf, r.received) > s.targetDays);
  return {
    metrics: [
      metric("Unanswered leads", pending.length),
      metric("Overdue leads", overdue.length),
      metric(
        "Pending value",
        money(sum(pending.map((r) => r.amount))),
        s.currency,
      ),
    ],
    notices: overdue.map((r) =>
      notice(
        r.id,
        `${r.name}: ${r.owner} should follow up; ${Math.floor(days(asOf, r.received))} days since receipt.`,
        "warning",
      ),
    ),
    columns: ["Customer", "Owner", "Status", "Age (days)", "Potential value"],
    rows: records.map((r) => ({
      id: r.id,
      Customer: r.name,
      Owner: r.owner,
      Status: r.status,
      "Age (days)": Math.max(0, Math.floor(days(asOf, r.received))),
      "Potential value": money(r.amount),
    })),
  };
}
