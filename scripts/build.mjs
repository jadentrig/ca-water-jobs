import { mkdir, readFile, writeFile, cp, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AFFILIATES_ENABLED, SITE } from "../src/data/config.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");
const BASE = SITE.base;
const ORIGIN = SITE.origin;

const pages = [
  { path: "/", file: "index.html", title: "CA Water Jobs & Exam Hub", description: "Find verified California water agency career pages, study SWRCB D1/T1 and D2/T2 exams, practice operator math, and track applications in your browser." },
  { path: "/districts/", file: "districts/index.html", title: "California water agency directory · CA Water Jobs", description: "Search 41 verified California water agency career pages by region, plus six active water job boards. Links checked Dec 2026." },
  { path: "/exams/", file: "exams/index.html", title: "SWRCB D1/T1 and D2/T2 exams · CA Water Jobs", description: "Plain-English SWRCB D1, D2, T1, and T2 eligibility, official fees, exam links, and a water operator formula reference." },
  { path: "/tools/math-calculator/", file: "tools/math-calculator/index.html", title: "CA water operator math calculator", description: "Interactive pounds, flow, detention time, pressure, tank volume, CT, and unit conversion calculator with step-by-step solutions." },
  { path: "/tools/practice-quiz/", file: "tools/practice-quiz/index.html", title: "D1/D2 and T1/T2 practice quiz", description: "Unofficial SWRCB-style practice questions weighted by official topic areas, with explanations and local score tracking." },
  { path: "/tools/job-tracker/", file: "tools/job-tracker/index.html", title: "Water district job tracker", description: "Private browser-only application tracker and certification checklist with CSV and calendar export." },
  { path: "/about/", file: "about/index.html", title: "About · CA Water Jobs", description: "About the California Water Jobs and Operator Exam Hub, an unofficial study and career directory." },
  { path: "/privacy/", file: "privacy/index.html", title: "Privacy · CA Water Jobs", description: "Privacy policy covering GitHub Pages hosting, localStorage tools, the Abacus counter, and future advertising." },
  { path: "/disclosure/", file: "disclosure/index.html", title: "Disclosure · CA Water Jobs", description: "FTC affiliate and advertising disclosure. Affiliate links stay off until real program IDs are added." },
  { path: "/contact/", file: "contact/index.html", title: "Contact · CA Water Jobs", description: "Contact the CA Water Jobs hub through the public GitHub issue tracker." },
];

function href(pathname) {
  return pathname === "/" ? `${BASE}/` : `${BASE}${pathname}`;
}

function nav(current) {
  const items = [
    ["/", "Home"],
    ["/districts/", "Districts"],
    ["/exams/", "Exams"],
    ["/tools/math-calculator/", "Math"],
    ["/tools/practice-quiz/", "Quiz"],
    ["/tools/job-tracker/", "Tracker"],
  ];
  return items.map(([pathname, label]) => {
    const currentAttr = current === pathname ? ' aria-current="page"' : "";
    return `<a href="${href(pathname)}"${currentAttr}>${label}</a>`;
  }).join("");
}

function footerNav() {
  return [
    ["/about/", "About"],
    ["/privacy/", "Privacy"],
    ["/disclosure/", "Disclosure"],
    ["/contact/", "Contact"],
  ].map(([pathname, label]) => `<a href="${href(pathname)}">${label}</a>`).join("");
}

function affiliateBox() {
  if (!AFFILIATES_ENABLED) return "";
  return `<aside class="panel"><p>Affiliate recommendations would appear here after real IDs are added. See the <a href="${href("/disclosure/")}">disclosure</a>.</p></aside>`;
}

function layout({ title, description, canonicalPath, current, body, extraHead = "", extraScripts = "" }) {
  const canonical = canonicalPath === "/" ? `${ORIGIN}/` : `${ORIGIN}${canonicalPath}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="${BASE}/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${BASE}/css/site.css">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:type" content="website">
  ${extraHead}
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="${href("/")}">CA Water Jobs &amp; Exam Hub</a>
      <nav class="nav" aria-label="Site">${nav(current)}</nav>
    </div>
  </header>
  <main id="content" class="wrap">
    ${body}
    ${affiliateBox()}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <p>Unofficial study and career directory. Not affiliated with the SWRCB or any water agency. Links checked: ${SITE.linksChecked}.</p>
      <nav class="nav" aria-label="Footer">${footerNav()}</nav>
    </div>
  </footer>
  <script type="module" src="${BASE}/js/analytics.js"></script>
  ${extraScripts}
</body>
</html>
`;
}

function homeBody() {
  return `
    <p class="kicker">California water careers</p>
    <h1>Get hired at a California water agency</h1>
    <p class="lede">Use verified career-page links, study the SWRCB operator exams, practice the math, and keep applications in this browser. Job listings themselves stay on the official agency sites.</p>
    <div class="grid">
      <a class="card" href="${href("/districts/")}"><span class="kicker">Directory</span><h2>41 verified agencies</h2><p>Search and filter official career pages, with Antelope Valley and High Desert agencies included.</p></a>
      <a class="card" href="${href("/exams/")}"><span class="kicker">Certification</span><h2>D1/T1 and D2/T2 exams</h2><p>Eligibility, $62 and $81 exam fees, official SWRCB links, and the formula sheet.</p></a>
      <a class="card" href="${href("/tools/math-calculator/")}"><span class="kicker">Math</span><h2>Operator calculator</h2><p>Pounds, flow, detention time, pressure, tank volume, CT, and unit conversions with worked steps.</p></a>
      <a class="card" href="${href("/tools/practice-quiz/")}"><span class="kicker">Practice</span><h2>Exam-style quiz</h2><p>Original questions weighted by SWRCB topic areas, with explanations and local score history.</p></a>
      <a class="card" href="${href("/tools/job-tracker/")}"><span class="kicker">Private tool</span><h2>Job tracker</h2><p>Track applications and certification tasks in localStorage, then export CSV or a calendar file.</p></a>
    </div>
    <div class="disclaimer">
      <p>This site is not affiliated with the State Water Resources Control Board or any water district. Always confirm openings, fees, and eligibility on the official pages.</p>
    </div>`;
}

function districtsBody() {
  return `
    <p class="kicker">Verified directory</p>
    <h1>California water agency career pages</h1>
    <p class="lede">Forty-one agencies and utilities from the verified December 2026 dataset, plus six active job boards. This page links out. It does not copy job listings.</p>
    <p class="note">Links checked: ${SITE.linksChecked}. Recheck official pages before you apply. Agencies flagged in the dataset for a manual browser check are marked below.</p>
    <div class="filters">
      <div>
        <label for="directory-search">Search agencies</label>
        <input id="directory-search" type="search" placeholder="Palmdale, operator, San Diego…">
      </div>
      <div>
        <label for="region-filter">Region</label>
        <select id="region-filter">
          <option value="">All regions</option>
        </select>
      </div>
    </div>
    <p id="directory-count" class="small"></p>
    <div id="directory">
      <div id="agency-list"></div>
      <h2>Active job boards</h2>
      <p>These six boards were listed as active in the verified dataset. Closed boards are omitted.</p>
      <div id="board-list"></div>
    </div>
    <div class="disclaimer"><p>Not affiliated with any listed agency. Openings change daily, so use the official career page for current bulletins.</p></div>`;
}

function examsBody() {
  return `
    <p class="kicker">SWRCB Drinking Water Operator Certification</p>
    <h1>D1/T1 and D2/T2 exam guide</h1>
    <p class="lede">The Drinking Water Operator Certification Program moved to the State Water Board in 2014. Passing an exam is not the same as being certified.</p>
    <p>Official program page: <a href="https://www.waterboards.ca.gov/drinking_water/certlic/occupations/DWopcert.html">SWRCB DWOCP</a>.</p>
    <h2>Eligibility to sit the exam</h2>
    <p>From the official applications revised 7/2026:</p>
    <ul>
      <li><a href="https://www.waterboards.ca.gov/drinking_water/certlic/occupations/documents/opcert/2014/dw_dis_exam_app.pdf">Distribution exam application</a></li>
      <li><a href="https://www.waterboards.ca.gov/drinking_water/certlic/occupations/documents/opcert/treatment_exam.pdf">Treatment exam application</a></li>
      <li><a href="https://www.waterboards.ca.gov/drinking_water/certlic/occupations/documents/opcert/distribution_qualifications.pdf">Distribution minimum requirements</a></li>
    </ul>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Grade</th><th>Minimum qualifications to take the exam</th></tr></thead>
        <tbody>
          <tr><td>D1</td><td>High school diploma / GED*</td></tr>
          <tr><td>D2</td><td>High school diploma / GED* and one specialized training course (36 hours, 3.6 CEU, or 3 college semester units) in water supply principles</td></tr>
          <tr><td>T1</td><td>High school diploma / GED*</td></tr>
          <tr><td>T2</td><td>High school diploma / GED* and one specialized training course covering fundamentals of drinking water treatment</td></tr>
        </tbody>
      </table>
    </div>
    <p class="small">*The diploma requirement can also be met by completing the State Water Board’s Basic Small Water Systems Operations course, or by 1 year operating a facility that required understanding of piping systems with pumps, valves, and storage tanks (distribution), or of chemical feeds, hydraulic systems, and pumps (treatment).</p>
    <h2>Exam fees</h2>
    <p>Official, nonrefundable fees from the 7/2026 applications:</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Grade</th><th>Exam</th><th>Re-exam</th></tr></thead>
        <tbody>
          <tr><td>1</td><td>$62</td><td>$37</td></tr>
          <tr><td>2</td><td>$81</td><td>$56</td></tr>
        </tbody>
      </table>
    </div>
    <p>Exams are computer-based through Prometric, per CWEA’s CBT FAQ and third-party exam guides cited in the research notes.</p>
    <h2>What the exams cover</h2>
    <p>Official Expected Range of Knowledge:</p>
    <ul>
      <li><a href="https://www.waterboards.ca.gov/drinking_water/certlic/occupations/documents/opcert/2016/dist_range_of_know.pdf">Distribution D1/D2 topic weights</a></li>
      <li><a href="https://www.waterboards.ca.gov/drinking_water/certlic/occupations/documents/opcert/treat_range_of_know.pdf">Treatment T1/T2 topic weights</a></li>
    </ul>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Distribution category</th><th>D1</th><th>D2</th></tr></thead>
        <tbody>
          <tr><td>Disinfection</td><td>15</td><td>20</td></tr>
          <tr><td>Distribution System Design / Hydraulics</td><td>20</td><td>20</td></tr>
          <tr><td>Equipment Operation / Maintenance / Inspections</td><td>20</td><td>20</td></tr>
          <tr><td>Drinking Water Regulations / Management / Safety</td><td>15</td><td>10</td></tr>
          <tr><td>Water Mains and Piping</td><td>20</td><td>20</td></tr>
          <tr><td>Water Quality / Water Source</td><td>10</td><td>10</td></tr>
        </tbody>
      </table>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Treatment category</th><th>T1</th><th>T2</th></tr></thead>
        <tbody>
          <tr><td>Source Water</td><td>25</td><td>25</td></tr>
          <tr><td>Water Treatment Processes</td><td>25</td><td>25</td></tr>
          <tr><td>Operation/Maintenance</td><td>20</td><td>20</td></tr>
          <tr><td>Laboratory Procedures</td><td>15</td><td>15</td></tr>
          <tr><td>Regulations/Administrative Duties</td><td>15</td><td>15</td></tr>
        </tbody>
      </table>
    </div>
    <h2>Formula reference</h2>
    <p>Equivalents and core formulas follow the official SWRCB <a href="https://www.waterboards.ca.gov/water_issues/programs/operator_certification/docs/opcert_formulasheet.pdf">Equivalents and Formulae Sheet</a> (rev. Jan 2014). This page explains them in original language and does not reproduce the PDF.</p>
    <ul>
      <li>1 gallon of water = 8.34 lb</li>
      <li>1 ft³ = 7.48 gal</li>
      <li>1 ft of water = 0.43 psi; 1 psi = 2.31 ft of water</li>
      <li>1 MGD = 694 gpm = 1.547 ft³/sec</li>
      <li>1 mg/L = 1 ppm; π = 3.14</li>
      <li>Area of a circle = 0.785 × diameter²</li>
      <li>Volume = area × depth</li>
      <li>Q (ft³/sec) = velocity (ft/sec) × area (ft²)</li>
      <li>lbs/day = 8.34 × Q (MGD) × concentration (mg/L)</li>
      <li>Chlorine demand = dosage − residual</li>
    </ul>
    <p>The calculator uses 0.433 psi per foot by default and can switch to the sheet’s rounded 0.43 value. Practice the steps on the <a href="${href("/tools/math-calculator/")}">math calculator</a>.</p>
    <div class="disclaimer"><p>Unofficial study notes. Confirm every requirement on the SWRCB pages before you apply.</p></div>`;
}

function calculatorBody() {
  return `
    <p class="kicker">Study tool</p>
    <h1>CA water operator math calculator</h1>
    <p class="lede">Each tab shows the formula, the arithmetic, and the units. Factors follow the SWRCB equivalents used on the exam sheet.</p>
    <div class="tabs" role="tablist">
      <button type="button" data-tab="pounds" aria-selected="true">Pounds</button>
      <button type="button" data-tab="flow" aria-selected="false">Flow</button>
      <button type="button" data-tab="dt" aria-selected="false">Detention time</button>
      <button type="button" data-tab="psi" aria-selected="false">Pressure / head</button>
      <button type="button" data-tab="tank" aria-selected="false">Tank volume</button>
      <button type="button" data-tab="ct" aria-selected="false">CT</button>
      <button type="button" data-tab="conv" aria-selected="false">Conversions</button>
    </div>

    <section class="panel" data-panel="pounds">
      <h2>Pounds formula</h2>
      <p>lbs/day = Flow (MGD) × Dose (mg/L) × 8.34. For a chemical that is not pure, divide by the decimal strength.</p>
      <div class="calc-grid">
        <div><label for="pounds-solve">Solve for</label><select id="pounds-solve"><option value="lbs">Pounds/day</option><option value="mgd">Flow (MGD)</option><option value="dose">Dose (mg/L)</option></select></div>
        <div><label for="pounds-mgd">Flow (MGD)</label><input id="pounds-mgd" type="number" step="any" value="2"></div>
        <div><label for="pounds-dose">Dose (mg/L)</label><input id="pounds-dose" type="number" step="any" value="1.5"></div>
        <div><label for="pounds-lbs">Feed (lb/day)</label><input id="pounds-lbs" type="number" step="any" value="25.02"></div>
        <div><label for="pounds-strength">Chemical strength (%)</label><input id="pounds-strength" type="number" step="any" value="100"></div>
      </div>
      <div class="row-actions"><button type="button" id="pounds-go">Calculate pounds</button></div>
      <div id="pounds-out"></div>
    </section>

    <section class="panel hidden" data-panel="flow">
      <h2>Flow: Q = A × V</h2>
      <p>With area in ft² and velocity in ft/sec, Q is in ft³/sec. Multiply by 7.48 to get gal/sec. Circle area uses 0.785 × D².</p>
      <div class="calc-grid">
        <div><label for="flow-solve">Solve for</label><select id="flow-solve"><option value="q">Flow Q</option><option value="v">Velocity</option><option value="a">Area</option></select></div>
        <div><label for="flow-diameter">Pipe diameter (inches, optional)</label><input id="flow-diameter" type="number" step="any" value="12"></div>
        <div><label for="flow-area">Area (ft², if no diameter)</label><input id="flow-area" type="number" step="any" value=""></div>
        <div><label for="flow-velocity">Velocity (ft/sec)</label><input id="flow-velocity" type="number" step="any" value="2"></div>
        <div><label for="flow-q">Flow (ft³/sec)</label><input id="flow-q" type="number" step="any" value="1.57"></div>
      </div>
      <div class="row-actions"><button type="button" id="flow-go">Calculate flow</button></div>
      <div id="flow-out"></div>
    </section>

    <section class="panel hidden" data-panel="dt">
      <h2>Detention time</h2>
      <p>DT (hr) = Volume (gal) ÷ Flow (gal/hr), or DT (hr) = [Volume (MG) ÷ Flow (MGD)] × 24.</p>
      <div class="calc-grid">
        <div><label for="dt-mode">Units</label><select id="dt-mode"><option value="gph">Gallons and gal/hr</option><option value="mgd">MG and MGD</option></select></div>
        <div><label for="dt-gal">Volume (gal)</label><input id="dt-gal" type="number" step="any" value="500000"></div>
        <div><label for="dt-gph">Flow (gal/hr)</label><input id="dt-gph" type="number" step="any" value="50000"></div>
        <div><label for="dt-mg">Volume (MG)</label><input id="dt-mg" type="number" step="any" value="0.5"></div>
        <div><label for="dt-mgd">Flow (MGD)</label><input id="dt-mgd" type="number" step="any" value="2"></div>
      </div>
      <div class="row-actions"><button type="button" id="dt-go">Calculate detention time</button></div>
      <div id="dt-out"></div>
    </section>

    <section class="panel hidden" data-panel="psi">
      <h2>Pressure and head</h2>
      <p>PSI = Head (ft) × 0.433. Head (ft) = psi × 2.31. The official sheet rounds 1 ft of water to 0.43 psi.</p>
      <div class="calc-grid">
        <div><label for="psi-solve">Solve for</label><select id="psi-solve"><option value="psi">PSI</option><option value="head">Head (ft)</option></select></div>
        <div><label for="psi-head">Head (ft)</label><input id="psi-head" type="number" step="any" value="100"></div>
        <div><label for="psi-psi">Pressure (psi)</label><input id="psi-psi" type="number" step="any" value="43.3"></div>
        <div><label><input id="psi-official" type="checkbox"> Use official sheet factor 0.43</label></div>
      </div>
      <div class="row-actions"><button type="button" id="psi-go">Calculate pressure</button></div>
      <div id="psi-out"></div>
    </section>

    <section class="panel hidden" data-panel="tank">
      <h2>Tank volume</h2>
      <p>Cylinder: V (ft³) = 0.785 × D² × H. Rectangle: V = L × W × H. Gallons = ft³ × 7.48.</p>
      <div class="calc-grid">
        <div><label for="tank-shape">Shape</label><select id="tank-shape"><option value="cylinder">Cylinder</option><option value="rect">Rectangle</option></select></div>
      </div>
      <div class="calc-grid" id="tank-cyl">
        <div><label for="tank-d">Diameter (ft)</label><input id="tank-d" type="number" step="any" value="20"></div>
        <div><label for="tank-h">Height (ft)</label><input id="tank-h" type="number" step="any" value="16"></div>
      </div>
      <div class="calc-grid hidden" id="tank-rect">
        <div><label for="tank-l">Length (ft)</label><input id="tank-l" type="number" step="any" value="10"></div>
        <div><label for="tank-w">Width (ft)</label><input id="tank-w" type="number" step="any" value="8"></div>
        <div><label for="tank-rh">Height (ft)</label><input id="tank-rh" type="number" step="any" value="6"></div>
      </div>
      <div class="row-actions"><button type="button" id="tank-go">Calculate volume</button></div>
      <div id="tank-out"></div>
    </section>

    <section class="panel hidden" data-panel="ct">
      <h2>CT and chlorine dose</h2>
      <p>CT (mg·min/L) = Residual C (mg/L) × Contact time T (min). Contact time can be adjusted by a baffling factor. Dose = demand + residual.</p>
      <div class="calc-grid">
        <div><label for="ct-c">Residual C (mg/L)</label><input id="ct-c" type="number" step="any" value="1.2"></div>
        <div><label for="ct-t">Contact time T (min)</label><input id="ct-t" type="number" step="any" value="30"></div>
        <div><label for="ct-b">Baffling factor</label><input id="ct-b" type="number" step="any" value="1"></div>
        <div><label for="ct-demand">Demand (mg/L, optional)</label><input id="ct-demand" type="number" step="any" value="0.8"></div>
      </div>
      <div class="row-actions"><button type="button" id="ct-go">Calculate CT</button></div>
      <div id="ct-out"></div>
    </section>

    <section class="panel hidden" data-panel="conv">
      <h2>Unit conversions</h2>
      <div class="calc-grid">
        <div><label for="conv-kind">Conversion</label>
          <select id="conv-kind">
            <option value="mgd-gpm">MGD to gpm</option>
            <option value="gpm-mgd">gpm to MGD</option>
            <option value="ft3-gal">ft³ to gallons</option>
            <option value="gal-ft3">Gallons to ft³</option>
            <option value="psi-ft">psi to feet of head</option>
            <option value="ft-psi">Feet of head to psi</option>
            <option value="mgd-cfs">MGD to ft³/sec</option>
          </select>
        </div>
        <div><label for="conv-value">Value</label><input id="conv-value" type="number" step="any" value="1"></div>
      </div>
      <div class="row-actions"><button type="button" id="conv-go">Convert</button></div>
      <div id="conv-out"></div>
    </section>`;
}

function quizBody() {
  return `
    <p class="kicker">Unofficial practice</p>
    <h1>D1/D2 and T1/T2 practice quiz</h1>
    <p class="lede">Original exam-style questions weighted toward the official SWRCB topic mix. These are not actual SWRCB exam questions.</p>
    <div class="panel">
      <div class="calc-grid">
        <div><label for="quiz-exam">Exam track</label><select id="quiz-exam"><option>D1</option><option>D2</option><option>T1</option><option>T2</option></select></div>
        <div><label for="quiz-mode">Mode</label><select id="quiz-mode"><option value="quick">10-question quick quiz</option><option value="full">Timed mock exam</option><option value="math">Math-only drill</option><option value="category">Category drill</option></select></div>
        <div><label for="quiz-category">Category</label><select id="quiz-category"></select></div>
      </div>
      <div class="row-actions"><button type="button" id="quiz-start">Start quiz</button></div>
    </div>
    <div id="quiz-stage" class="panel"><p>Choose a track and start. Scores stay in this browser.</p></div>
    <div class="panel" id="quiz-history"></div>`;
}

function trackerBody() {
  return `
    <p class="kicker">Browser-only</p>
    <h1>Job tracker and certification checklist</h1>
    <p class="lede">Applications, dates, and checklist marks stay in localStorage on this device. Nothing is uploaded.</p>
    <form id="app-form" class="panel">
      <input type="hidden" id="app-id">
      <div class="calc-grid">
        <div><label for="app-agency">Agency</label><select id="app-agency"></select></div>
        <div><label for="app-role">Role</label><input id="app-role" placeholder="Water Utility Worker"></div>
        <div><label for="app-status">Status</label>
          <select id="app-status">
            <option>interested</option>
            <option>applied</option>
            <option>test</option>
            <option>interview</option>
            <option>offer</option>
          </select>
        </div>
        <div><label for="app-applied">Applied on</label><input id="app-applied" type="date"></div>
        <div><label for="app-deadline">Deadline</label><input id="app-deadline" type="date"></div>
        <div><label for="app-link">Link</label><input id="app-link" type="url" placeholder="https://"></div>
      </div>
      <label for="app-notes">Notes</label>
      <textarea id="app-notes" rows="3"></textarea>
      <div class="row-actions"><button type="submit">Save application</button></div>
    </form>
    <div id="app-list"></div>
    <section class="panel">
      <h2>Application checklist</h2>
      <ul class="checklist" id="app-checks"></ul>
    </section>
    <section class="panel">
      <h2>Certification planner</h2>
      <ul class="checklist" id="cert-checks"></ul>
    </section>
    <div class="row-actions">
      <button type="button" id="export-csv">Export CSV</button>
      <button type="button" id="export-ics">Export .ics calendar</button>
      <button type="button" class="secondary" id="export-json">Export JSON</button>
      <label class="btn secondary" for="import-json">Import JSON</label>
      <input id="import-json" type="file" accept="application/json" hidden>
    </div>`;
}

function aboutBody() {
  return `
    <div class="prose">
      <h1>About</h1>
      <p>CA Water Jobs &amp; Exam Hub is a free static site for people who want to work for a California water agency and study for the SWRCB drinking water operator exams.</p>
      <p>The directory uses only the verified career-page dataset checked on December 22, 2026. It links to official pages and does not republish job bulletins.</p>
      <p>Exam notes, fees, and formulas come from the official SWRCB pages and applications cited on the <a href="${href("/exams/")}">exams page</a>. Practice questions are original and unofficial.</p>
      <p>The math calculator, quiz, and job tracker run in the browser. Application notes never leave the device unless you export a file yourself.</p>
      <p>This project is not affiliated with the State Water Resources Control Board, Prometric, CWEA, or any water district.</p>
    </div>`;
}

function privacyBody() {
  return `
    <div class="prose">
      <h1>Privacy</h1>
      <p>This policy covers <code>https://jadentrig.github.io/ca-water-jobs/</code>.</p>
      <h2>What this site is</h2>
      <p>The hub is a static site on GitHub Pages. There is no account, login, or server-side form.</p>
      <h2>Hosting logs</h2>
      <p>GitHub Pages serves the files. GitHub may keep standard web logs such as IP address, browser type, and the page requested. This project does not copy those logs.</p>
      <h2>Browser storage</h2>
      <p>The practice quiz stores scores in <code>localStorage</code>. The job tracker stores applications and checklists in <code>localStorage</code>. The visit counter uses <code>sessionStorage</code> so the same page is counted once per browser session. Clearing site data removes those records.</p>
      <h2>Visit counter</h2>
      <p>Pages load a privacy-friendly Abacus counter in the browser under the namespace <code>jadentrig-ca-water-jobs</code>. The counter receives a page key, not a name or email. It is used only to see that the site is being opened.</p>
      <h2>Advertising, cookies, and opting out</h2>
      <p>Advertising is not running on this site today. The language below is here so the policy already matches Google AdSense requirements if ads are enabled later.</p>
      <p>Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites.</p>
      <p>Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet.</p>
      <p>Users may opt out of personalized advertising by visiting <a href="https://adssettings.google.com/">Google Ads Settings</a>. You can also opt out of some third-party vendors’ use of cookies for personalized advertising by visiting <a href="https://www.aboutads.info/">www.aboutads.info</a>.</p>
      <p>Google describes this use of data in <a href="https://policies.google.com/technologies/ads">How Google uses cookies in advertising</a> and <a href="https://policies.google.com/technologies/partner-sites">How Google uses information from sites or apps that use its services</a>.</p>
      <h2>Questions</h2>
      <p>Privacy questions can go through the <a href="${href("/contact/")}">contact page</a>. This page was last updated on December 23, 2026.</p>
    </div>`;
}

function disclosureBody() {
  return `
    <div class="prose">
      <h1>Affiliate and advertising disclosure</h1>
      <p>The Federal Trade Commission expects a clear disclosure when a recommendation or link can earn a commission. This page is that disclosure for CA Water Jobs &amp; Exam Hub.</p>
      <h2>This site today</h2>
      <p>Affiliate links are off. The site flag <code>AFFILIATES_ENABLED</code> is false until real program IDs are added. No placeholder products or dead commission links are published.</p>
      <p>Career-page links go to official agency or job-board sites. Those links are not affiliate links.</p>
      <h2>If affiliate links are added</h2>
      <p>If this site later includes affiliate links, those links will be labeled, this page will name the programs in use, and the change will be made on the same day the links go live. A commission would not raise the price you pay.</p>
      <p>When Amazon Associates links are enabled, this site will display this sentence: <strong>As an Amazon Associate I earn from qualifying purchases.</strong></p>
      <h2>Advertising</h2>
      <p>Display ads are not running today. If Google AdSense is enabled later, ads will be labeled and kept away from quiz answers and calculator controls. Cookie details are on the <a href="${href("/privacy/")}">privacy page</a>.</p>
      <p>This site is not affiliated with the SWRCB or any water agency. This page was last updated on December 23, 2026.</p>
    </div>`;
}

function contactBody() {
  return `
    <div class="prose">
      <h1>Contact</h1>
      <p>Use this page for a broken directory link, an exam-note correction, a privacy question, or a business inquiry. This site does not publish an email address or a phone number.</p>
      <h2>Corrections and site feedback</h2>
      <p>Open an issue on the public repository and say which page you mean, what you expected, and what the page showed.</p>
      <p><a href="https://github.com/jadentrig/ca-water-jobs/issues">GitHub issues for ca-water-jobs</a></p>
      <h2>Job openings</h2>
      <p>This hub cannot accept applications. Apply on the official agency page listed in the <a href="${href("/districts/")}">directory</a>.</p>
    </div>`;
}

const bodies = {
  "/": homeBody,
  "/districts/": districtsBody,
  "/exams/": examsBody,
  "/tools/math-calculator/": calculatorBody,
  "/tools/practice-quiz/": quizBody,
  "/tools/job-tracker/": trackerBody,
  "/about/": aboutBody,
  "/privacy/": privacyBody,
  "/disclosure/": disclosureBody,
  "/contact/": contactBody,
};

const scripts = {
  "/districts/": `<script type="module" src="${BASE}/js/districts.js"></script>`,
  "/tools/math-calculator/": `<script type="module" src="${BASE}/js/calculator.js"></script>`,
  "/tools/practice-quiz/": `<script type="module" src="${BASE}/js/quiz.js"></script>`,
  "/tools/job-tracker/": `<script type="module" src="${BASE}/js/tracker.js"></script>`,
};

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(path.join(root, "src/css"), path.join(out, "css"), { recursive: true });
await cp(path.join(root, "src/js"), path.join(out, "js"), { recursive: true });
await mkdir(path.join(out, "data"), { recursive: true });
await cp(path.join(root, "src/data/districts.json"), path.join(out, "data/districts.json"));
await cp(path.join(root, "src/data/quiz.json"), path.join(out, "data/quiz.json"));
await cp(path.join(root, "public"), out, { recursive: true });

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b6e6a"/><path d="M32 10c8 12 16 20 16 30a16 16 0 1 1-32 0c0-10 8-18 16-30z" fill="#e8f4f2"/></svg>`;
await writeFile(path.join(out, "favicon.svg"), favicon);

for (const page of pages) {
  const html = layout({
    title: page.title,
    description: page.description,
    canonicalPath: page.path,
    current: page.path,
    body: bodies[page.path](),
    extraScripts: scripts[page.path] || "",
  });
  const dest = path.join(out, page.file);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, html);
}

const urls = pages.map((page) => (page.path === "/" ? `${ORIGIN}/` : `${ORIGIN}${page.path}`));
await writeFile(path.join(out, "urls.json"), JSON.stringify(urls, null, 2));
await writeFile(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`);
await writeFile(path.join(out, "robots.txt"), `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`);
await writeFile(path.join(out, "404.html"), layout({
  title: "Page not found · CA Water Jobs",
  description: "That page is not on the CA Water Jobs hub.",
  canonicalPath: "/",
  current: "/",
  body: `<h1>Page not found</h1><p><a href="${href("/")}">Return home</a></p>`,
}));

console.log(`Built ${pages.length} pages into ${out}`);
