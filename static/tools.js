// Scenario and CSV forms call the same Python prediction functions.
function resetLab() {
  const r = current();
  $("labHour").value = $("hour").value;
  $("inputs").innerHTML = Object.keys(fields)
    .map(
      (key) =>
        "<label>" +
        fields[key] +
        ' · kWh<input id="' +
        key +
        '" type="number" min="0" max="10000" step="any" required value="' +
        r[key] +
        '"></label>',
    )
    .join("");
  runLab();
}
let labRevision = 0;
async function runLab() {
  const row = historyRow(current()),
    id = ++labRevision;
  for (const key in fields) row[key] = +$(key).value;
  try {
    const out = await simulate(row);
    if (id !== labRevision) return;
    $("simAmount").textContent = fmt(out.energy) + " kWh";
    $("simAlert").textContent = model + " · " + (out.high ? "High use" : "Normal use");
    $("simCost").textContent = money(out.cost) + " at the current example price";
    const diff = out.energy - current().forecast;
    $("change").textContent =
      Math.abs(diff) < 0.05
        ? "Same amount as the original estimate."
        : fmt(Math.abs(diff)) +
          " kWh " +
          (diff > 0 ? "above" : "below") +
          " the original estimate of " +
          fmt(current().forecast) +
          " kWh.";
    $("simNote").textContent = out.advice.join(" · ");
  } catch (error) {
    $("simNote").textContent = error.message;
  }
}
$("scenario").onsubmit = (e) => {
  e.preventDefault();
  runLab();
};
$("reset").onclick = resetLab;
$("labHour").onchange = () => {
  $("hour").value = $("labHour").value;
  revealed = false;
  resetLab();
};
$("batchForm").onsubmit = async (e) => {
  e.preventDefault();
  const data = new FormData();
  data.append("file", $("file").files[0]);
  data.append("rate", rate);
  data.append("model", model);
  $("batchStatus").textContent = "Calculating…";
  try {
    const response = await fetch("/api/export", { method: "POST", body: data });
    if (!response.ok) throw new Error((await response.json()).error);
    download(await response.blob(), "voltworks-predictions.csv");
    $("batchStatus").textContent =
      "Predictions exported. High_use = True means a high-use alert.";
  } catch (err) {
    $("batchStatus").textContent = err.message;
  }
};

// A student guesses first. The meter and model stay hidden until submission.
let round, wins, losses, ties;
function newRound() {
  round = db.records[Math.floor(Math.random() * db.records.length)];
  $("round").textContent = round.time.slice(0, 10) + "  ·  " + round.time.slice(11);
  $("clues").innerHTML = tiles(
    Object.fromEntries(Object.keys(fields).map((k) => [fields[k], fmt(round[k]) + " kWh"])),
  );
  $("score").textContent = "You " + wins + "   /   Model " + losses + "   /   Ties " + ties;
  $("guessForm").hidden = false;
  $("guess").value = "";
  $("answer").hidden = true;
}
function startGame() {
  wins = losses = ties = 0;
  newRound();
}
$("guessForm").onsubmit = (e) => {
  e.preventDefault();
  const yours = +Math.abs(round.actual - Number($("guess").value)).toFixed(2);
  const machine = +Math.abs(round.actual - round.forecast).toFixed(2);
  if (yours < machine) wins++;
  else if (yours > machine) losses++;
  else ties++;
  $("answer").hidden = false;
  $("guessForm").hidden = true;
  $("won").textContent =
    (yours < machine ? "You win" : yours > machine ? "Model wins" : "Tie") +
    " · Meter " +
    fmt(round.actual, 2) +
    " kWh";
  $("dist").textContent =
    "Your guess " +
    fmt(+$("guess").value, 2) +
    " (error " +
    fmt(yours, 2) +
    "). Model " +
    fmt(round.forecast, 2) +
    " (error " +
    fmt(machine, 2) +
    "). All values in kWh.";
  $("score").textContent = "You " + wins + "   /   Model " + losses + "   /   Ties " + ties;
};
$("newGame").onclick = startGame;
$("again").onclick = newRound;
