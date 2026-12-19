const titles = {
  overview: "Shift overview",
  lab: "Scenario lab",
  game: "Beat the model",
  models: "Model scores",
  data: "Data quality",
  batch: "CSV forecasts",
};
function render() {
  stop();
  const hash = location.hash.slice(1);
  page = Object.hasOwn(titles, hash) ? hash : "overview";
  $("title").textContent = titles[page];
  document.querySelectorAll("section").forEach((s) => (s.hidden = s.id !== page));
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + page));
  document.querySelector(".picker").style.display = ["overview", "lab"].includes(page)
    ? "flex"
    : "none";
  $("backDay").disabled = $("day").value === $("day").min;
  $("nextDay").disabled = $("day").value === $("day").max;
  if (page === "overview") overview();
  if (page === "models") renderModels();
  if (page === "data") renderData();
  if (page === "lab") resetLab();
  if (page === "game" && !round) startGame();
  if (page === "batch") $("exportInfo").textContent = model + " · " + money(rate) + " per kWh";
}
async function start() {
  db = await (await fetch("/api/dashboard")).json();
  model = db.winner;
  for (const name of Object.keys(db.scores)) {
    $("model").add(new Option(name, name));
    $("classifier").add(new Option(name, name));
  }
  for (let h = 0; h < 24; h++)
    $("labHour").add(new Option(hourText(h) + " – " + hourText(h + 1), h));
  $("loading").hidden = true;
  $("day").onchange = () => {
    if (!$("day").value || !$("day").validity.valid) $("day").value = "2018-11-12";
    revealed = false;
    render();
  };
  $("backDay").onclick = () => {
    $("day").stepDown();
    $("day").onchange();
  };
  $("nextDay").onclick = () => {
    $("day").stepUp();
    $("day").onchange();
  };
  $("settings").onclick = () => {
    stop();
    $("classifier").value = model;
    $("rate").value = rate;
    $("config").showModal();
  };
  $("options").onsubmit = (e) => {
    e.preventDefault();
    rate = +$("rate").value;
    model = $("classifier").value;
    $("config").close();
    if (page === "lab") runLab();
    else render();
  };
  $("help").onclick = () => {
    stop();
    $("guide").showModal();
  };
  document
    .querySelectorAll("[data-close]")
    .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  window.onhashchange = () => {
    render();
    window.scrollTo(0, 0);
  };
  render();
}
start().catch((error) => {
  $("loading").hidden = false;
  $("loading").textContent = "Unable to load the dashboard. Restart python app.py and refresh.";
  console.error(error);
});
