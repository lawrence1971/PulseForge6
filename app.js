const setOptions = [1, 2, 3, 4, 5, 6, "2-3", "3-4", "4-5", "5-6"];
const repOptions = [
  6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
  "6-8", "8-10", "10-12", "12-15", "15-20", "20-30", "25-30", "10 each leg", "12 each leg", "15 each leg", "30 sec", "45 sec", "60 sec",
];

const exerciseOptions = [
  "Incline Push-ups",
  "Push-ups",
  "Bench Dips",
  "Dumbbell Chest Press",
  "Dumbbell Shoulder Press",
  "Sit-ups",
  "Squats",
  "Lunges",
  "Glute Bridges",
  "Dumbbell Goblet Squats",
  "Leg Raises",
  "Rows",
  "Dumbbell Curls",
  "Plank",
  "Walk / Cardio",
];

const mealOptions = ["Breakfast", "Snack 1", "Lunch", "Snack 2", "Dinner", "Snack 3", "Custom Meal"];
const bodyOptions = ["Body Check", "Weigh In", "Measurements"];

const weeklyWorkoutPlan = {
  Monday: [
    ["Incline Push-ups", "3 sets x 12", "#49e38b"],
    ["Push-ups", "3 sets x 8-10", "#35b9ff"],
    ["Bench Dips", "3 sets x 10-12", "#ffca54"],
    ["Dumbbell Chest Press", "3 sets x 10-12", "#ff6f61"],
    ["Dumbbell Shoulder Press", "3 sets x 10-12", "#a78bfa"],
    ["Sit-ups", "3 sets x 25-30", "#49e38b"],
  ],
  Tuesday: [
    ["Squats", "4 sets x 12-15", "#49e38b"],
    ["Lunges", "3 sets x 10 each leg", "#35b9ff"],
    ["Glute Bridges", "3 sets x 15-20", "#ffca54"],
    ["Dumbbell Goblet Squats", "3 sets x 12-15", "#ff6f61"],
    ["Leg Raises", "3 sets x 12-15", "#a78bfa"],
    ["Sit-ups", "3 sets x 25-30", "#49e38b"],
  ],
  Wednesday: [
    ["Rows", "3 sets x 10-12", "#35b9ff"],
    ["Dumbbell Curls", "3 sets x 10-12", "#a78bfa"],
    ["Plank", "3 sets x 30-60 sec", "#ffca54"],
    ["Walk / Cardio", "1 set x 20-30 min", "#ff6f61"],
    ["Sit-ups", "3 sets x 25-30", "#49e38b"],
  ],
  Thursday: [
    ["Push-ups", "4 sets x 8-12", "#35b9ff"],
    ["Bench Dips", "3 sets x 10-12", "#ffca54"],
    ["Dumbbell Shoulder Press", "3 sets x 10-12", "#a78bfa"],
    ["Incline Push-ups", "3 sets x 12-15", "#49e38b"],
    ["Sit-ups", "3 sets x 25-30", "#49e38b"],
  ],
  Friday: [
    ["Squats", "4 sets x 12-15", "#49e38b"],
    ["Glute Bridges", "3 sets x 15-20", "#ffca54"],
    ["Leg Raises", "3 sets x 12-15", "#a78bfa"],
    ["Dumbbell Goblet Squats", "3 sets x 12-15", "#ff6f61"],
    ["Sit-ups", "3 sets x 25-30", "#49e38b"],
  ],
};

const macros = [
  { name: "Calories", actual: 1923, goal: 2600, pct: 74, color: "#35b9ff" },
  { name: "Protein", actual: 101.5, goal: 150, pct: 68, color: "#49e38b" },
  { name: "Carbs", actual: 219.5, goal: 160, pct: 137, color: "#ffca54" },
  { name: "Fat", actual: 60, goal: 85, pct: 71, color: "#ff6f61" },
];

const plan = [
  { day: "Monday", title: "Push + Sit-ups", tags: ["Chest", "Shoulders", "Triceps", "Sit-ups"], color: "#35b9ff" },
  { day: "Tuesday", title: "Legs + Core", tags: ["Squats", "Lunges", "Glutes", "Sit-ups"], color: "#49e38b" },
  { day: "Wednesday", title: "Pull + Sit-ups", tags: ["Rows", "Curls", "Back", "Sit-ups"], color: "#a78bfa" },
  { day: "Thursday", title: "Push Volume + Sit-ups", tags: ["Dips", "Press", "Core", "Sit-ups"], color: "#ff6f61" },
  { day: "Friday", title: "Legs + Sit-ups", tags: ["Goblet Squats", "Bridges", "Raises", "Sit-ups"], color: "#ffca54" },
  { day: "Weekend", title: "Recovery + Steps", tags: ["Walk", "Mobility", "Body Check"], color: "#35b9ff" },
];

let logMode = "workout";
let entries = JSON.parse(localStorage.getItem("pulseforgeEntries") || "[]");
let deferredInstallPrompt = null;
const dataVersion = "2026-06-11-fresh-start-today-v1";

if (localStorage.getItem("pulseforgeDataVersion") !== dataVersion) {
  localStorage.removeItem("pulseforgeEntries");
  localStorage.removeItem("pulseforgeLastSaved");
  localStorage.setItem("pulseforgeDataVersion", dataVersion);
  entries = [];
}

function toDateValue(date) {
  const copy = new Date(date);
  copy.setMinutes(copy.getMinutes() - copy.getTimezoneOffset());
  return copy.toISOString().slice(0, 10);
}

function friendlyDate(value) {
  const date = new Date(`${value}T12:00:00`);
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function weekdayLabel(value) {
  const date = new Date(`${value}T12:00:00`);
  const today = toDateValue(new Date());
  const yesterday = toDateValue(new Date(Date.now() - 86400000));
  const tomorrow = toDateValue(new Date(Date.now() + 86400000));
  if (value === today) return "Today";
  if (value === yesterday) return "Yesterday";
  if (value === tomorrow) return "Tomorrow";
  return date.toLocaleDateString(undefined, { weekday: "long" });
}

function setEntryDate(value) {
  document.querySelector("#entryDate").value = value;
  document.querySelector("#entryWeekday").textContent = weekdayLabel(value);
  renderMoves();
}

function optionHtml(values, selected) {
  return values.map((value) => `<option ${String(value) === String(selected) ? "selected" : ""}>${value}</option>`).join("");
}

function datalistHtml(values) {
  return values.map((value) => `<option value="${value}"></option>`).join("");
}

function renderMoves() {
  const list = document.querySelector("#todayMoves");
  const dateValue = document.querySelector("#entryDate")?.value || toDateValue(new Date());
  const weekday = new Date(`${dateValue}T12:00:00`).toLocaleDateString(undefined, { weekday: "long" });
  const plannedMoves = weeklyWorkoutPlan[weekday] || [["Sit-ups", "3 sets x 25-30", "#49e38b"], ["Walk / Cardio", "1 set x 20-30 min", "#35b9ff"]];
  const planItem = plan.find((item) => item.day === weekday);
  document.querySelector("#sessionTitle").textContent = planItem?.title || "Recovery + Sit-ups";
  document.querySelector(".accent-panel .pill").textContent = `${plannedMoves.length} moves`;
  list.innerHTML = plannedMoves.map(([name, detail, color], index) => `
    <div class="movement">
      <span class="move-icon" style="background:${color}">${index + 1}</span>
      <div>
        <strong>${name}</strong>
        <small>${detail}</small>
      </div>
      <span class="badge">ready</span>
    </div>
  `).join("");
}

function renderMacros() {
  const macroGrid = document.querySelector("#macroGrid");
  const progressRows = document.querySelector("#progressRows");
  const rows = macros.map((macro) => `
    <div class="macro">
      <div>
        <strong>${macro.name}</strong>
        <small>${macro.actual} / ${macro.goal} (${macro.pct}%)</small>
      </div>
      <span class="bar" aria-label="${macro.name} ${macro.pct}%"><i style="--value:${macro.pct}%; --color:${macro.color}"></i></span>
    </div>
  `).join("");
  macroGrid.innerHTML = rows;
  progressRows.innerHTML = macros.map((macro) => `
    <div class="progress-row">
      <header><span>${macro.name}</span><span>${macro.pct}%</span></header>
      <span class="bar"><i style="--value:${macro.pct}%; --color:${macro.color}"></i></span>
    </div>
  `).join("");
}

function renderPlan() {
  document.querySelector("#planList").innerHTML = plan.map((item) => `
    <article class="plan-card">
      <header>
        <div>
          <p class="eyebrow" style="color:${item.color}">${item.day}</p>
          <h2>${item.title}</h2>
        </div>
        <span class="badge">planned</span>
      </header>
      <div class="chips">${item.tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}</div>
    </article>
  `).join("");
}

function renderTimeline() {
  const allEntries = [...entries].slice(0, 12);
  document.querySelector("#entryCount").textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;
  if (!allEntries.length) {
    document.querySelector("#timeline").innerHTML = `<div class="empty-log">No entries yet. Pick today’s date, choose an exercise or meal, then save your first log.</div>`;
    return;
  }
  document.querySelector("#timeline").innerHTML = allEntries.map((entry) => `
    <article class="timeline-item">
      <div>
        <small>${friendlyDate(entry.date || toDateValue(new Date()))} · ${entry.type}</small>
        <strong>${entry.name}</strong>
        <small>${entry.meta}</small>
      </div>
      <span class="badge">${entry.status}</span>
    </article>
  `).join("");
}

function setMode(mode) {
  logMode = mode;
  document.querySelectorAll("[data-log-mode]").forEach((button) => {
    button.classList.toggle("segment-active", button.dataset.logMode === mode);
  });
  document.querySelectorAll(".workout-fields").forEach((el) => el.classList.toggle("hidden", mode !== "workout"));
  document.querySelectorAll(".meal-fields").forEach((el) => el.classList.toggle("hidden", mode !== "meal"));
  document.querySelectorAll(".body-fields").forEach((el) => el.classList.toggle("hidden", mode !== "body"));
  const select = document.querySelector("#entryName");
  const options = mode === "meal" ? mealOptions : mode === "body" ? bodyOptions : exerciseOptions;
  document.querySelector("#entryNameLabel").textContent = mode === "meal" ? "Meal" : mode === "body" ? "Body Entry" : "Exercise";
  document.querySelector("#entryOptions").innerHTML = datalistHtml(options);
  select.value = options[0];
}

function saveEntry(event) {
  event.preventDefault();
  const name = document.querySelector("#entryName").value || "Entry";
  const date = document.querySelector("#entryDate").value || toDateValue(new Date());
  let meta = "";
  let status = "";

  if (logMode === "workout") {
    meta = `${document.querySelector("#setsSelect").value} x ${document.querySelector("#repsSelect").value}`;
    status = document.querySelector("#completionSelect").value;
  } else if (logMode === "meal") {
    const calories = Number(document.querySelector("#caloriesInput").value || 0);
    const protein = Number(document.querySelector("#proteinInput").value || 0);
    const carbs = Number(document.querySelector("#carbsInput").value || 0);
    const fat = Number(document.querySelector("#fatInput").value || 0);
    meta = `${calories} cal | P ${protein} C ${carbs} F ${fat}`;
    status = `${Math.round((calories / 2600) * 100)}%`;
  } else {
    meta = `${document.querySelector("#bodyWeightInput").value} lb | Waist ${document.querySelector("#waistInput").value}`;
    status = "saved";
    document.querySelector("#weightValue").textContent = `${document.querySelector("#bodyWeightInput").value} lb`;
  }

  entries.unshift({ type: logMode[0].toUpperCase() + logMode.slice(1), name, meta, status, date });
  entries = entries.slice(0, 25);
  localStorage.setItem("pulseforgeEntries", JSON.stringify(entries));
  localStorage.setItem("pulseforgeLastSaved", new Date().toISOString());
  updateStorageStatus();
  renderTimeline();
  activateTab("log");
}

function updateStorageStatus() {
  const status = document.querySelector("#storageStatus");
  const count = entries.length;
  const lastSaved = localStorage.getItem("pulseforgeLastSaved");
  status.textContent = lastSaved
    ? `${count} local ${count === 1 ? "entry" : "entries"} saved on this device`
    : "Saved locally on this device";
}

function exportLocalData() {
  const payload = {
    app: "PulseForge",
    version: "1.0.0",
    exportedAt: new Date().toISOString(),
    entries,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pulseforge-local-data-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function clearLocalData() {
  const approved = window.confirm("Clear workout, meal, and body entries stored on this device?");
  if (!approved) return;
  entries = [];
  localStorage.removeItem("pulseforgeEntries");
  localStorage.removeItem("pulseforgeLastSaved");
  renderTimeline();
  updateStorageStatus();
}

async function installApp() {
  const installButton = document.querySelector("#installButton");
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.textContent = "Installed";
    return;
  }
  installButton.textContent = "Use Share > Add";
  setTimeout(() => {
    installButton.textContent = "Install";
  }, 2600);
}

function registerOfflineApp() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("./service-worker.js").catch(() => {
    document.querySelector("#storageStatus").textContent = "Local storage active; offline cache pending";
  });
}

function activateTab(screen) {
  document.querySelectorAll(".screen").forEach((el) => el.classList.toggle("screen-active", el.dataset.screen === screen));
  document.querySelectorAll("[data-tab]").forEach((el) => el.classList.toggle("tab-active", el.dataset.tab === screen));
  if (location.hash.slice(1) !== screen) {
    history.replaceState(null, "", `#${screen}`);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function init() {
  setEntryDate(toDateValue(new Date()));
  document.querySelector("#entryOptions").innerHTML = datalistHtml(exerciseOptions);
  document.querySelector("#entryName").value = exerciseOptions[0];
  document.querySelector("#setsSelect").innerHTML = optionHtml(setOptions, 3);
  document.querySelector("#repsSelect").innerHTML = optionHtml(repOptions, "10-12");
  document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => activateTab(button.dataset.tab)));
  document.querySelectorAll("[data-log-mode]").forEach((button) => button.addEventListener("click", () => setMode(button.dataset.logMode)));
  document.querySelectorAll("[data-action='openQuickLog']").forEach((button) => button.addEventListener("click", () => activateTab("log")));
  document.querySelector("#entryForm").addEventListener("submit", saveEntry);
  document.querySelector("#entryDate").addEventListener("change", (event) => setEntryDate(event.target.value));
  document.querySelectorAll("[data-date-shift]").forEach((button) => {
    button.addEventListener("click", () => {
      const shift = Number(button.dataset.dateShift);
      setEntryDate(toDateValue(new Date(Date.now() + shift * 86400000)));
    });
  });
  document.querySelector("#exportButton").addEventListener("click", exportLocalData);
  document.querySelector("#clearButton").addEventListener("click", clearLocalData);
  document.querySelector("#installButton").addEventListener("click", installApp);
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    document.querySelector("#installButton").textContent = "Install";
  });
  window.addEventListener("appinstalled", () => {
    document.querySelector("#installButton").textContent = "Installed";
  });
  renderMoves();
  renderMacros();
  renderPlan();
  renderTimeline();
  updateStorageStatus();
  registerOfflineApp();
  setMode("workout");
  const launchScreen = location.hash.replace("#", "");
  if (["today", "log", "progress", "plan"].includes(launchScreen)) {
    activateTab(launchScreen);
  }
}

init();
