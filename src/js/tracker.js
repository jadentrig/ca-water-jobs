const BASE = "/ca-water-jobs";
const STORE = "cwj_job_tracker_v1";

const APP_CHECKS = [
  "Resume tailored to the classification",
  "Supplemental questionnaire completed",
  "Transcripts or certificates attached",
  "Driver license class confirmed",
  "Certifications held listed",
  "Exam dates noted",
];

const CERT_CHECKS = [
  "High school diploma / GED or accepted substitute",
  "Specialized training course for D2 or T2",
  "Exam application submitted",
  "Exam fee paid",
  "Prometric appointment scheduled",
  "Certification application after passing",
];

function emptyState() {
  return {
    apps: [],
    appChecks: Object.fromEntries(APP_CHECKS.map((item) => [item, false])),
    certChecks: Object.fromEntries(CERT_CHECKS.map((item) => [item, false])),
  };
}

function load() {
  try {
    return { ...emptyState(), ...JSON.parse(localStorage.getItem(STORE) || "{}") };
  } catch {
    return emptyState();
  }
}

function save(state) {
  localStorage.setItem(STORE, JSON.stringify(state));
}

function uid() {
  return `app_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function download(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toCsv(state) {
  const header = ["agency", "role", "status", "applied_on", "deadline", "link", "notes"];
  const rows = state.apps.map((app) => header.map((key) => `"${String(app[key] || "").replaceAll('"', '""')}"`).join(","));
  return [header.join(","), ...rows].join("\n");
}

function icsDate(value) {
  return String(value || "").replaceAll("-", "");
}

function toIcs(state) {
  const events = state.apps.filter((app) => app.deadline).map((app) => {
    const stamp = icsDate(app.deadline);
    return [
      "BEGIN:VEVENT",
      `UID:${app.id}@ca-water-jobs`,
      `DTSTAMP:${stamp}T090000`,
      `DTSTART;VALUE=DATE:${stamp}`,
      `SUMMARY:${(app.agency || "Water agency")} deadline`,
      `DESCRIPTION:${(app.role || "")} ${app.status || ""} ${app.notes || ""}`.trim(),
      "END:VEVENT",
    ].join("\r\n");
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CA Water Jobs//Tracker//EN", ...events, "END:VCALENDAR"].join("\r\n");
}

function daysUntil(dateStr) {
  if (!dateStr) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  const diff = Math.round((target - today) / 86400000);
  if (Number.isNaN(diff)) return "";
  if (diff === 0) return "Deadline is today";
  if (diff > 0) return `${diff} day${diff === 1 ? "" : "s"} left`;
  return `${Math.abs(diff)} day${Math.abs(diff) === 1 ? "" : "s"} past`;
}

function renderChecks(rootId, items, values, onChange) {
  const root = document.getElementById(rootId);
  root.innerHTML = items.map((item) => `<li><label><input type="checkbox" data-check="${item}" ${values[item] ? "checked" : ""}> ${item}</label></li>`).join("");
  root.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => onChange(input.dataset.check, input.checked));
  });
}

function renderApps(state, agencies) {
  const root = document.getElementById("app-list");
  if (!state.apps.length) {
    root.innerHTML = "<p class='note'>No applications saved yet. Add one from the verified directory.</p>";
    return;
  }
  root.innerHTML = state.apps.map((app) => `<article class="panel">
    <h3>${app.agency}</h3>
    <p class="meta">${app.role || "Role not set"} · ${app.status}</p>
    <p class="small">${app.deadline ? `${app.deadline} · ${daysUntil(app.deadline)}` : "No deadline set"}</p>
    <p>${app.notes || ""}</p>
    ${app.link ? `<p><a href="${app.link}" rel="noopener noreferrer">Application link</a></p>` : ""}
    <div class="row-actions">
      <button class="secondary" data-edit="${app.id}">Edit</button>
      <button class="secondary" data-del="${app.id}">Remove</button>
    </div>
  </article>`).join("");
  root.querySelectorAll("[data-del]").forEach((button) => {
    button.addEventListener("click", () => {
      state.apps = state.apps.filter((app) => app.id !== button.dataset.del);
      save(state);
      renderApps(state, agencies);
    });
  });
  root.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => fillForm(state.apps.find((app) => app.id === button.dataset.edit)));
  });
}

function fillForm(app) {
  document.getElementById("app-id").value = app.id;
  document.getElementById("app-agency").value = app.agency;
  document.getElementById("app-role").value = app.role || "";
  document.getElementById("app-status").value = app.status;
  document.getElementById("app-applied").value = app.applied_on || "";
  document.getElementById("app-deadline").value = app.deadline || "";
  document.getElementById("app-link").value = app.link || "";
  document.getElementById("app-notes").value = app.notes || "";
}

async function init() {
  const response = await fetch(`${BASE}/data/districts.json`);
  const data = await response.json();
  const agencies = data.districts;
  const select = document.getElementById("app-agency");
  select.innerHTML = agencies.map((agency) => `<option value="${agency.name}">${agency.name}</option>`).join("");
  const state = load();

  renderChecks("app-checks", APP_CHECKS, state.appChecks, (key, value) => {
    state.appChecks[key] = value;
    save(state);
  });
  renderChecks("cert-checks", CERT_CHECKS, state.certChecks, (key, value) => {
    state.certChecks[key] = value;
    save(state);
  });
  renderApps(state, agencies);

  document.getElementById("app-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = document.getElementById("app-id").value || uid();
    const record = {
      id,
      agency: select.value,
      role: document.getElementById("app-role").value.trim(),
      status: document.getElementById("app-status").value,
      applied_on: document.getElementById("app-applied").value,
      deadline: document.getElementById("app-deadline").value,
      link: document.getElementById("app-link").value.trim(),
      notes: document.getElementById("app-notes").value.trim(),
    };
    const index = state.apps.findIndex((app) => app.id === id);
    if (index >= 0) state.apps[index] = record;
    else state.apps.unshift(record);
    save(state);
    document.getElementById("app-form").reset();
    document.getElementById("app-id").value = "";
    renderApps(state, agencies);
  });

  document.getElementById("export-csv").addEventListener("click", () => download("ca-water-applications.csv", toCsv(state), "text/csv"));
  document.getElementById("export-ics").addEventListener("click", () => download("ca-water-deadlines.ics", toIcs(state), "text/calendar"));
  document.getElementById("export-json").addEventListener("click", () => download("ca-water-tracker.json", JSON.stringify(state, null, 2), "application/json"));
  document.getElementById("import-json").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const incoming = JSON.parse(await file.text());
    Object.assign(state, emptyState(), incoming);
    save(state);
    renderChecks("app-checks", APP_CHECKS, state.appChecks, (key, value) => {
      state.appChecks[key] = value;
      save(state);
    });
    renderChecks("cert-checks", CERT_CHECKS, state.certChecks, (key, value) => {
      state.certChecks[key] = value;
      save(state);
    });
    renderApps(state, agencies);
  });
}

init().catch((error) => {
  document.getElementById("app-list").innerHTML = `<p class="flag">Tracker could not start. ${error.message}</p>`;
});
