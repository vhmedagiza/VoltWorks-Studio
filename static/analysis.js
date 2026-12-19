function renderModels() {
  const sets = validation ? db.validation : db.scores;
  const columns = ["Accuracy", "Precision", "Recall", "F1"];
  const names = Object.keys(sets).sort((a, b) => sets[b].F1 - sets[a].F1);
  $("model").value = model;
  $("choiceText").textContent =
    db.winner +
    " was selected by validation F1. Change the active model to compare alerts. High use means at least " +
    fmt(db.limit, 3) +
    " kWh.";
  $("test").classList.toggle("selected", !validation);
  $("valid").classList.toggle("selected", validation);
  let table =
    "<tr><th>Model</th>" + columns.map((k) => "<th>" + k + "</th>").join("") + "</tr>";
  for (const name of names) {
    table += "<tr><td>" + name + (name === model ? " ✓" : "") + "</td>";
    for (const k of columns) {
      const best = Math.max(...names.map((n) => sets[n][k]));
      table +=
        '<td class="' +
        (best === sets[name][k] ? "best" : "") +
        '">' +
        pct(sets[name][k]) +
        "</td>";
    }
    table += "</tr>";
  }
  $("table").innerHTML = table;
  $("scoresOut").onclick = () => {
    const lines = [
      "Model," + columns.join(","),
      ...names.map((n) => n + "," + columns.map((k) => sets[n][k]).join(",")),
    ];
    download(
      new Blob([lines.join("\n")], { type: "text/csv" }),
      validation ? "validation.csv" : "test.csv",
    );
  };
  const counts = [0, 0, 0, 0];
  db.records.forEach((r) => counts[2 * Number(r.actual >= db.limit) + Number(r[model])]++);
  const [tn, fp, fn, tp] = counts;
  $("byModel").textContent = model + " · November–December test";
  $("matrix").innerHTML = tiles({
    "Correct alerts": tp,
    "Missed highs": fn,
    "False alarms": fp,
    "Correct normals": tn,
  });
  $("baseline").textContent =
    "Always guessing normal would score " +
    pct((tn + fp) / db.records.length) +
    " accuracy, missing all " +
    (tp + fn) +
    " high-use hours.";
  const { forecast, previous } = db.errors;
  $("energyScores").innerHTML = tiles({
    "Linear MAE": fmt(forecast.MAE, 2) + " kWh",
    "Repeat last MAE": fmt(previous.MAE, 2) + " kWh",
    RMSE: fmt(forecast.RMSE, 2) + " kWh",
    "R²": fmt(forecast.R2, 3),
  });
  $("why").textContent =
    "Linear regression reduced average absolute error (MAE) by " +
    pct(1 - forecast.MAE / previous.MAE) +
    " compared with repeating the last reading. RMSE penalizes bigger misses. R² compares squared errors with the test mean, not classification accuracy.";
}
$("valid").onclick = () => {
  validation = true;
  renderModels();
};
$("test").onclick = () => {
  validation = false;
  renderModels();
};
$("model").onchange = () => {
  model = $("model").value;
  renderModels();
};
function renderData() {
  const a = db.audit;
  $("audit").innerHTML = tiles({
    "Raw rows": fmt(a.readings, 0),
    "Missing cells": a.missing,
    "Exact duplicates": a.duplicates,
    "Clock reversals": a.reversals,
  });
  $("clocks").innerHTML = [
    "Before · Jan 1, 23:45 → Jan 1, 00:00",
    "After · Jan 1, 23:45 → Jan 2, 00:00",
  ]
    .map((t) => "<div>" + t + "</div>")
    .join("");
  $("fixed").textContent =
    "After repair, all 35,039 gaps are 15 minutes. Summing four readings produces 8,760 hours with the same total of " +
    fmt(a.energy, 2) +
    " kWh.";
  const max = Math.max(...db.monthly);
  const names = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  $("bars").innerHTML = db.monthly
    .map(
      (v, i) =>
        '<div class="' +
        (v === max ? "peak" : "") +
        '" style="height:' +
        (v / max) * 100 +
        '%" title="' +
        fmt(v / 1000) +
        ' MWh">' +
        names[i] +
        "<br>" +
        fmt(v / 1000, 0) +
        "</div>",
    )
    .join("");
  $("monthly").textContent =
    names[db.monthly.indexOf(max)] +
    " had the highest monthly total at " +
    fmt(max / 1000, 2) +
    " MWh. One MWh equals 1,000 kWh.";
}
