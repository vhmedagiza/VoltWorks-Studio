// Replay only shows meter readings available before the selected hour.
let revealed = false,
  revision = 0;
function timeline() {
  if (page !== "overview") return;
  const day = db.records.filter((r) => r.time.startsWith($("day").value));
  if (day.length !== 24) return;
  const h = +$("hour").value,
    end = h + (revealed ? 1 : 0);
  const width = $("timeline").clientWidth,
    right = width - 14,
    bottom = 162;
  const max = Math.max(
    ...day.map((r) => r.yesterday),
    ...day.slice(0, end).map((r) => r.actual),
    day[h].forecast,
  );
  const top = Math.max(100, Math.ceil(max / 100) * 100);
  const x = (i) => 37 + (i * (right - 37)) / 23,
    y = (v) => bottom - (v / top) * 143;
  const path = (key, n) =>
    day
      .slice(0, n)
      .map((r, i) => (i ? "L" : "M") + x(i) + " " + y(r[key]))
      .join(" ");
  let svg =
    '<svg role="img" aria-label="Hourly meter readings and selected forecast" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#36d6b6" stop-opacity=".24"/><stop offset="1" stop-color="#36d6b6" stop-opacity=".01"/></linearGradient></defs>';
  for (let i = 0; i <= 4; i++) {
    const v = (top * i) / 4;
    svg +=
      '<path d="M37 ' +
      y(v) +
      " H" +
      right +
      '" stroke="var(--grid)"/><text x="0" y="' +
      (y(v) + 4) +
      '" font-size="11" fill="var(--soft)">' +
      v +
      "</text>";
  }
  for (let i = 0; i <= 23; i += width < 480 ? 6 : 4)
    svg +=
      '<text x="' +
      x(i) +
      '" y="182" font-size="11" text-anchor="middle" fill="var(--soft)">' +
      hourText(i) +
      "</text>";
  svg +=
    '<path fill="none" stroke="var(--reference)" stroke-width="2" stroke-dasharray="5 5" d="' +
    path("yesterday", 24) +
    '"/>';
  if (end) {
    svg +=
      '<path fill="url(#wash)" d="' +
      path("actual", end) +
      "L" +
      x(end - 1) +
      ' 162H37Z"/><path d="' +
      path("actual", end) +
      '" fill="none" stroke="var(--actual)" stroke-width="3" stroke-linejoin="round"/>';
    svg +=
      '<circle cx="' +
      x(end - 1) +
      '" cy="' +
      y(day[end - 1].actual) +
      '" r="4" fill="var(--actual)"/>';
  }
  svg += '<path stroke="var(--predict)" stroke-dasharray="4 3" d="M' + x(h) + ' 10V162"/>';
  if (h)
    svg +=
      '<path d="M' +
      x(h - 1) +
      " " +
      y(day[h - 1].actual) +
      "L" +
      x(h) +
      " " +
      y(day[h].forecast) +
      '" stroke="var(--predict)" stroke-width="2" stroke-dasharray="3 2"/>';
  svg +=
    '<circle cx="' +
    x(h) +
    '" cy="' +
    y(day[h].forecast) +
    '" r="10" fill="#ed8f5444"/><circle cx="' +
    x(h) +
    '" cy="' +
    y(day[h].forecast) +
    '" r="6" fill="var(--predict)" stroke="var(--panel)" stroke-width="2"/>';
  day.forEach((r, i) => {
    const tooltip =
      hourText(i) +
      " · Yesterday " +
      fmt(r.yesterday) +
      (i < end ? " · Actual " + fmt(r.actual) : "") +
      (i === h ? " · Forecast " + fmt(r.forecast) : "") +
      " kWh";
    svg +=
      '<rect x="' +
      (x(i) - (right - 37) / 46) +
      '" width="' +
      (right - 37) / 23 +
      '" height="166" fill="transparent"><title>' +
      tooltip +
      "</title></rect>";
  });
  $("timeline").innerHTML = svg + "</svg>";
}
function stop() {
  clearInterval(playing);
  playing = null;
  $("play").textContent = "▶";
}
function overview() {
  const r = current(),
    h = +$("hour").value,
    diff = r.forecast - r.previous;
  $("hourLabel").textContent = hourText(h);
  $("time").textContent = hourText(h) + " – " + hourText(h + 1);
  $("kwh").textContent = fmt(r.forecast);
  $("badge").textContent = r[model] ? "High use expected" : "Normal use expected";
  $("badge").className = r[model] ? "high" : "";
  $("bill").textContent = money(r.forecast * rate);
  $("rateText").textContent = money(rate) + " per kWh";
  $("delta").textContent = (diff > 0 ? "+" : "") + fmt(diff) + " kWh";
  $("last").textContent = "Last hour · " + fmt(r.previous) + " kWh";
  $("accuracy").textContent = pct(db.scores[model].Accuracy);
  $("which").textContent = model + " · test set";
  $("threshold").textContent = "High use ≥ " + fmt(db.limit, 3) + " kWh";
  $("level").style.width = Math.min(100, (r.forecast / (2 * db.limit)) * 100) + "%";
  $("level").style.background = r.forecast >= db.limit ? "var(--predict)" : "var(--actual)";
  $("reveal").firstChild.nodeValue = revealed ? "Hide actual " : "Reveal actual ";
  $("result").textContent = revealed
    ? "Meter " +
      fmt(r.actual) +
      " kWh  ·  Error " +
      fmt(Math.abs(r.forecast - r.actual)) +
      " kWh"
    : "";
  $("prev").disabled = h === 0;
  $("next").disabled = h === 23;
  timeline();
  const id = ++revision;
  simulate(historyRow(r))
    .then((s) => {
      if (id !== revision) return;
      $("adviceTitle").textContent = s.advice[0];
      $("advice").textContent = s.advice[1];
    })
    .catch(() => {
      $("advice").textContent = "Reconnect to the local app for shift notes.";
    });
}
function selectHour(h) {
  $("hour").value = h;
  revealed = false;
  overview();
}
$("reveal").onclick = () => {
  stop();
  revealed = !revealed;
  overview();
};
$("hour").oninput = () => {
  stop();
  selectHour(+$("hour").value);
};
$("prev").onclick = () => {
  stop();
  selectHour(+$("hour").value - 1);
};
$("next").onclick = () => {
  stop();
  selectHour(+$("hour").value + 1);
};
$("timeline").onclick = (e) => {
  const rect = $("timeline").getBoundingClientRect();
  stop();
  selectHour(Math.round(((e.clientX - rect.left - 37) * 23) / (rect.width - 51)));
};
$("play").onclick = () => {
  if (playing) return stop();
  if (+$("hour").value === 23) selectHour(0);
  $("play").textContent = "Ⅱ";
  playing = setInterval(() => {
    selectHour(+$("hour").value + 1);
    if (+$("hour").value === 23) stop();
  }, 1600);
};
window.addEventListener("resize", timeline);
