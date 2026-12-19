// Small shared helpers. The browser displays model results; Python does the fitting.
const $ = (id) => document.getElementById(id);
const fmt = (v, n = 1) =>
  v.toLocaleString("en-US", { minimumFractionDigits: n, maximumFractionDigits: n });
const money = (v) => "EGP " + fmt(v, 2);
const pct = (x) => fmt(100 * x, 2) + "%";
const hourText = (h) => String(h % 24).padStart(2, "0") + ":00";
const tiles = (values) =>
  Object.entries(values)
    .map(([key, v]) => "<div>" + key + "<strong>" + v + "</strong></div>")
    .join("");
const fields = {
  previous: "Previous hour",
  two_hours: "2 hours ago",
  three_hours: "3 hours ago",
  yesterday: "Yesterday, same hour",
  last_week: "Last week, same hour",
};
let db,
  model,
  rate = 2,
  page,
  playing,
  validation = false;
const current = () =>
  db.records.find((r) => r.time === $("day").value + " " + hourText(+$("hour").value));
const paths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  sliders: "M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z",
  target: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 12h.1",
  database: "M3 6c0-5 18-5 18 0s-18 5-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0",
  file: "M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h5",
  chart: "M3 3v18h18M8 16v-4m5 4V5m5 11V8",
  factory: "M3 21V3h4l1 9 6-4v5l7-4v12zM7 17h1m3 0h1m3 0h1",
  help: "M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17h.1",
  eye: "M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0",
  wallet: "M3 7v12q0 2 2 2h16V7H5C2 7 2 4 5 4l13-2v5M21 12h-6v4h6",
  trend: "M2 18l8-8 4 4 8-9M15 5h7v7",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M10 2h4l1 3 3-1 3 4-2 2 3 2-1 4-3 1v3l-4 2-2-2-3 2-4-3 1-3-4-1v-5l3-1-1-3 4-3 2 2z",
  arrow: "M3 12h17M13 5l7 7-7 7",
  download: "M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5",
  bulb: "M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 22h4",
};
document.querySelectorAll("[data-i]").forEach((el) => {
  el.innerHTML =
    '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    paths[el.dataset.i] +
    '"/></svg>';
});
async function simulate(row) {
  const response = await fetch("/api/scenario", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ row, model, rate }),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.error);
  return answer;
}
function historyRow(r) {
  const row = { timestamp: r.time };
  for (const key in fields) row[key] = r[key];
  return row;
}
function download(blob, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
