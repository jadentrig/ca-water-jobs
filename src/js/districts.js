const BASE = "/ca-water-jobs";

function regionGroup(region) {
  const value = region.toLowerCase();
  if (value.includes("antelope valley") || value.includes("high desert") || value.includes("morongo") || value.includes("joshua tree") || value.includes("victorville")) {
    return "Antelope Valley / High Desert";
  }
  if (value.includes("statewide investor-owned")) return "Statewide investor-owned";
  if (value.includes("orange county")) return "Orange County";
  if (value.includes("inland empire") && value.includes("san diego")) return "Inland Empire / Desert";
  if (value.includes("inland empire") || value.includes("coachella")) return "Inland Empire / Desert";
  if (value.includes("san diego")) return "San Diego";
  if (value.includes("bay area") || value.includes("norcal")) return "Bay Area / NorCal";
  if (value.includes("central valley") || value.includes("sacramento")) return "Central Valley / Sacramento";
  if (value.includes("la county")) return "LA County";
  return region;
}

function needsBrowserCheck(entry) {
  const text = `${entry.verification || ""} ${entry.notes || ""}`.toLowerCase();
  return /403|429|bot protection|recheck|cloudflare|rate-limited/.test(text);
}

function matches(haystack, query) {
  return haystack.toLowerCase().includes(query);
}

function agencyCard(agency) {
  const flag = needsBrowserCheck(agency)
    ? `<p class="flag">Manual browser check flagged in the verified dataset. Automated fetch notes: ${escapeHtml(agency.verification)}</p>`
    : "";
  const notes = agency.notes ? `<p class="small">${escapeHtml(agency.notes)}</p>` : "";
  const roles = (agency.typical_entry_roles || []).map((role) => `<li>${escapeHtml(role)}</li>`).join("");
  return `<article class="agency" data-region="${escapeHtml(regionGroup(agency.region))}" data-search="${escapeHtml(`${agency.name} ${agency.region} ${agency.type} ${(agency.typical_entry_roles || []).join(" ")}`)}">
    <p class="kicker">${escapeHtml(agency.type)}</p>
    <h3>${escapeHtml(agency.name)}</h3>
    <p class="meta">${escapeHtml(agency.region)}</p>
    ${flag}
    <p>Typical entry roles from the verified notes:</p>
    <ul class="roles">${roles}</ul>
    <p><a href="${escapeHtml(agency.careers_url)}" rel="noopener noreferrer">Official careers page</a>
      ${agency.apply_portal && agency.apply_portal !== agency.careers_url ? ` · <a href="${escapeHtml(agency.apply_portal)}" rel="noopener noreferrer">Apply portal</a>` : ""}</p>
    <p class="small">Links checked: ${escapeHtml(agency.verified_on || "2026-12-22")}. ${escapeHtml(agency.verification)}</p>
    ${notes}
  </article>`;
}

function boardCard(board) {
  const flag = needsBrowserCheck(board)
    ? `<p class="flag">Manual browser check flagged in the verified dataset. ${escapeHtml(board.verification)}</p>`
    : "";
  return `<article class="board" data-search="${escapeHtml(`${board.name} ${board.scope}`)}">
    <p class="kicker">${escapeHtml(board.status)}</p>
    <h3>${escapeHtml(board.name)}</h3>
    <p class="meta">${escapeHtml(board.scope)}</p>
    ${flag}
    <p><a href="${escapeHtml(board.url)}" rel="noopener noreferrer">Open job board</a></p>
    <p class="small">${escapeHtml(board.verification)}</p>
  </article>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function init() {
  const root = document.getElementById("directory");
  if (!root) return;
  const response = await fetch(`${BASE}/data/districts.json`);
  const data = await response.json();
  const agencies = data.districts;
  const boards = data.aggregators.filter((item) => {
    const status = String(item.status || "").toLowerCase();
    return status.startsWith("active") && !status.includes("closed");
  }).slice(0, 6);

  const regionSelect = document.getElementById("region-filter");
  const searchInput = document.getElementById("directory-search");
  const countEl = document.getElementById("directory-count");
  const listEl = document.getElementById("agency-list");
  const boardEl = document.getElementById("board-list");

  const groups = [...new Set(agencies.map((item) => regionGroup(item.region)))];
  const preferred = [
    "Antelope Valley / High Desert",
    "LA County",
    "Statewide investor-owned",
    "Inland Empire / Desert",
    "Orange County",
    "San Diego",
    "Bay Area / NorCal",
    "Central Valley / Sacramento",
  ];
  preferred.filter((name) => groups.includes(name)).forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    regionSelect.appendChild(option);
  });

  function render() {
    const query = searchInput.value.trim().toLowerCase();
    const region = regionSelect.value;
    const filtered = agencies.filter((agency) => {
      const group = regionGroup(agency.region);
      const blob = `${agency.name} ${agency.region} ${agency.type} ${(agency.typical_entry_roles || []).join(" ")}`;
      return (!region || group === region) && (!query || matches(blob, query));
    });
    listEl.innerHTML = filtered.map(agencyCard).join("") || `<p class="note">No agencies match that search.</p>`;
    countEl.textContent = `${filtered.length} of ${agencies.length} verified agencies`;
  }

  boardEl.innerHTML = boards.map(boardCard).join("");
  searchInput.addEventListener("input", render);
  regionSelect.addEventListener("change", render);
  render();
}

init().catch((error) => {
  const listEl = document.getElementById("agency-list");
  if (listEl) listEl.innerHTML = `<p class="flag">The directory data could not be loaded. ${escapeHtml(error.message)}</p>`;
});
