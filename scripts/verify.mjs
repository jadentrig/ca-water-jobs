import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AFFILIATES_ENABLED, SITE } from "../src/data/config.js";
import { shuffleQuestion, shuffleQuizQuestions } from "../src/js/quiz-shuffle.js";
import {
  poundsPerDay,
  circleArea,
  flowCfs,
  detentionHoursFromGph,
  detentionHoursFromMgd,
  psiFromHead,
  headFromPsi,
  cylinderVolume,
  rectVolume,
  ctValue,
  chlorineDose,
  mgdToGpm,
  ft3ToGal,
} from "../src/js/math.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");
const ORIGIN = SITE.origin;
const BASE = SITE.base;

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function almost(actual, expected, eps = 1e-9) {
  assert(Math.abs(actual - expected) <= eps, `expected ${expected}, got ${actual}`);
}

almost(poundsPerDay(2, 1.5), 25.02);
almost(poundsPerDay(2, 1.5, 0.125), 200.16);
almost(circleArea(1), 0.785);
almost(flowCfs(0.785, 2), 1.57);
almost(detentionHoursFromGph(500000, 50000), 10);
almost(detentionHoursFromMgd(0.5, 2), 6);
almost(psiFromHead(100), 43.3);
almost(psiFromHead(100, 0.43), 43);
almost(headFromPsi(50), 115.5);
almost(cylinderVolume(20, 16).ft3, 5024);
almost(cylinderVolume(20, 16).gallons, 37579.52);
almost(rectVolume(10, 8, 6).gallons, 3590.4);
almost(ctValue(1.2, 30), 36);
almost(chlorineDose(0.8, 0.4), 1.2);
almost(mgdToGpm(1), 694);
almost(ft3ToGal(10), 74.8);

const districts = JSON.parse(await readFile(path.join(root, "src/data/districts.json"), "utf8"));
assert(districts.districts.length === 41, `expected 41 agencies, got ${districts.districts.length}`);
const activeBoards = districts.aggregators.filter((item) => String(item.status).toLowerCase().startsWith("active"));
assert(activeBoards.length === 6, `expected 6 active boards, got ${activeBoards.length}`);
assert(!activeBoards.some((item) => /bc water jobs/i.test(item.name)), "closed BC Water Jobs must not be active");
assert(districts.aggregators.some((item) => item.name === "BC Water Jobs" && /closed/i.test(item.status)), "BC Water Jobs should remain marked closed in source data");

const quiz = JSON.parse(await readFile(path.join(root, "src/data/quiz.json"), "utf8"));
assert(quiz.length >= 60, `expected at least 60 quiz questions, got ${quiz.length}`);
for (const exam of ["D1", "D2", "T1", "T2"]) {
  assert(quiz.some((q) => q.exams.includes(exam)), `quiz missing ${exam} questions`);
}

const answerCounts = [0, 0, 0, 0];
for (const question of quiz) {
  assert(question.choices.length === 4, `${question.id} should have 4 choices`);
  assert(question.answer >= 0 && question.answer < 4, `${question.id} has an invalid answer index`);
  answerCounts[question.answer] += 1;
}
const minCount = Math.min(...answerCounts);
const maxCount = Math.max(...answerCounts);
assert(maxCount - minCount <= 1, `stored answers are unbalanced: ${answerCounts.join(",")}`);
assert(answerCounts[0] < quiz.length / 2, "stored answers are still clustered on A");

const lockedSample = shuffleQuestion({
  id: "lock-check",
  choices: ["Alpha", "Beta", "All of the above", "None of the above"],
  answer: 0,
});
assert(lockedSample.choices.includes("All of the above"), "All of the above missing after shuffle");
assert(lockedSample.choices.at(-2) === "All of the above" || lockedSample.choices.at(-1) === "All of the above", "All of the above left the final pair");
assert(lockedSample.choices.at(-1) === "None of the above", "None of the above must stay last");
assert(lockedSample.choices[lockedSample.answer] === "Alpha", "locked shuffle lost the correct choice");

const shuffledCounts = [0, 0, 0, 0];
let graded = 0;
for (let run = 0; run < 300; run += 1) {
  const drawn = shuffleQuizQuestions(quiz);
  for (const question of drawn) {
    const original = quiz.find((item) => item.id === question.id);
    const originalCorrect = original.choices[original.answer];
    assert(question.choices[question.answer] === originalCorrect, `${question.id} shuffle broke the correct choice`);
    shuffledCounts[question.answer] += 1;
    const right = question.answer;
    const wrong = (question.answer + 1) % 4;
    assert(question.choices[right] === originalCorrect, "right choice should grade correct");
    assert(question.choices[wrong] !== originalCorrect, "wrong choice should grade incorrect");
    graded += 1;
  }
}
const shuffledTotal = shuffledCounts.reduce((sum, value) => sum + value, 0);
for (const [index, count] of shuffledCounts.entries()) {
  const share = count / shuffledTotal;
  assert(share > 0.22 && share < 0.28, `shuffled answer ${"ABCD"[index]} share ${share.toFixed(3)} is not even: ${shuffledCounts.join(",")}`);
}
assert(graded === 300 * quiz.length, "expected full-bank shuffle grading checks");

const urls = JSON.parse(await readFile(path.join(out, "urls.json"), "utf8"));
for (const url of urls) {
  const rel = url.replace(`${ORIGIN}/`, "").replace(/\/$/, "");
  const file = rel ? path.join(out, rel, "index.html") : path.join(out, "index.html");
  const html = await readFile(file, "utf8");
  assert(html.includes('rel="canonical"'), `canonical missing in ${file}`);
  assert(html.includes(url === `${ORIGIN}/` ? `${ORIGIN}/` : url), `canonical url missing in ${file}`);
  assert(html.includes(`${BASE}/css/site.css`), `css path missing in ${file}`);
  assert(html.includes(`${BASE}/js/analytics.js`), `analytics missing in ${file}`);
  for (const policy of ["/about/", "/privacy/", "/disclosure/", "/contact/"]) {
    assert(html.includes(`${BASE}${policy}`), `footer missing ${policy} in ${file}`);
  }
  const hrefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const item of hrefs) {
    if (item.startsWith("http") || item.startsWith("#") || item.startsWith("mailto:")) continue;
    assert(item.startsWith(`${BASE}/`), `asset ${item} is not under ${BASE}/`);
    const local = item.replace(`${BASE}/`, "");
    const target = local === "" || local.endsWith("/")
      ? path.join(out, local, "index.html")
      : path.join(out, local);
    await access(target);
  }
}

for (const file of ["sitemap.xml", "robots.txt", `${SITE.indexNowKey}.txt`, ".nojekyll", "data/districts.json", "data/quiz.json"]) {
  await access(path.join(out, file));
}

const exams = await readFile(path.join(out, "exams/index.html"), "utf8");
assert(exams.includes("$62") && exams.includes("$81"), "exam fees missing");
assert(exams.includes("https://www.waterboards.ca.gov/drinking_water/certlic/occupations/DWopcert.html"), "SWRCB program link missing");

const directory = await readFile(path.join(out, "districts/index.html"), "utf8");
assert(directory.includes("41 verified") || directory.includes("Forty-one"), "directory count missing");
assert(!directory.includes("bcwaterjobs.com"), "closed BC Water Jobs URL should not be listed on the directory page");

const analytics = await readFile(path.join(out, "js/analytics.js"), "utf8");
assert(analytics.includes("jadentrig-ca-water-jobs"), "counter namespace missing");
assert(analytics.includes("/hit/"), "session hit helper missing");
assert(analytics.includes("sessionStorage"), "session dedupe missing");

assert(AFFILIATES_ENABLED === false, "affiliate flag must default to false");
const home = await readFile(path.join(out, "index.html"), "utf8");
assert(!home.includes("amazon.com"), "affiliate Amazon links must stay off");

const sitemap = await readFile(path.join(out, "sitemap.xml"), "utf8");
for (const pathName of ["/", "/districts/", "/exams/", "/tools/math-calculator/", "/tools/practice-quiz/", "/tools/job-tracker/", "/about/", "/privacy/", "/disclosure/", "/contact/"]) {
  const loc = pathName === "/" ? `${ORIGIN}/` : `${ORIGIN}${pathName}`;
  assert(sitemap.includes(loc), `sitemap missing ${pathName}`);
}

console.log("Math checks:");
console.log("  pounds 2 MGD × 1.5 mg/L × 8.34 =", poundsPerDay(2, 1.5));
console.log("  12.5% hypochlorite feed =", poundsPerDay(2, 1.5, 0.125));
console.log("  Q = 0.785 × 2 =", flowCfs(circleArea(1), 2));
console.log("  detention 500000 gal / 50000 gal/hr =", detentionHoursFromGph(500000, 50000));
console.log("  100 ft × 0.433 =", psiFromHead(100));
console.log("  cylinder 20 ft × 16 ft gallons =", cylinderVolume(20, 16).gallons);
console.log("  CT 1.2 × 30 =", ctValue(1.2, 30));
console.log("Stored quiz answer positions A/B/C/D:", answerCounts.join("/"));
console.log("Shuffled quiz answer positions A/B/C/D:", shuffledCounts.join("/"));
console.log(`Verified math, ${districts.districts.length} agencies, ${quiz.length} quiz questions, and ${urls.length} pages`);
