import { shuffleQuizQuestions } from "./quiz-shuffle.js";

const BASE = "/ca-water-jobs";
const STORE = "cwj_quiz_scores_v1";

const state = {
  bank: [],
  questions: [],
  index: 0,
  correct: 0,
  answers: [],
  mode: "quick",
  exam: "D1",
  startedAt: 0,
  timerId: 0,
  remaining: 0,
};

function loadScores() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "[]");
  } catch {
    return [];
  }
}

function saveScore(entry) {
  const scores = loadScores();
  scores.unshift(entry);
  localStorage.setItem(STORE, JSON.stringify(scores.slice(0, 40)));
}

function weightedPick(pool, count) {
  const bag = [];
  pool.forEach((question) => {
    const weight = Math.max(1, Number(question.weight) || 1);
    for (let i = 0; i < weight; i += 1) bag.push(question);
  });
  const picked = [];
  const used = new Set();
  while (picked.length < count && used.size < pool.length) {
    const item = bag[Math.floor(Math.random() * bag.length)];
    if (used.has(item.id)) continue;
    used.add(item.id);
    picked.push(item);
  }
  return picked;
}

function poolForMode() {
  const exam = state.exam;
  let pool = state.bank.filter((q) => q.exams.includes(exam));
  if (state.mode === "math") pool = pool.filter((q) => q.math);
  if (state.mode === "category") {
    const category = document.getElementById("quiz-category").value;
    pool = pool.filter((q) => q.category === category);
  }
  return pool;
}

function renderScores() {
  const scores = loadScores();
  const el = document.getElementById("quiz-history");
  if (!scores.length) {
    el.innerHTML = "<p class='small'>No saved scores yet. Results stay in this browser only.</p>";
    return;
  }
  const weak = {};
  scores.forEach((score) => {
    (score.missed || []).forEach((category) => {
      weak[category] = (weak[category] || 0) + 1;
    });
  });
  const weakList = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([name, count]) => `${name} (${count})`).join(", ");
  el.innerHTML = `<p>Recent scores stay in localStorage on this device.</p>
    <ul>${scores.slice(0, 6).map((score) => `<li>${score.when}: ${score.exam} ${score.mode} — ${score.correct}/${score.total}</li>`).join("")}</ul>
    <p class="small">${weakList ? `Most-missed categories: ${weakList}` : "No missed-category history yet."}</p>`;
}

function fillCategories() {
  const select = document.getElementById("quiz-category");
  const cats = [...new Set(state.bank.filter((q) => q.exams.includes(state.exam)).map((q) => q.category))];
  select.innerHTML = cats.map((cat) => `<option value="${cat}">${cat}</option>`).join("");
}

function startQuiz() {
  state.exam = document.getElementById("quiz-exam").value;
  state.mode = document.getElementById("quiz-mode").value;
  const pool = poolForMode();
  const count = state.mode === "full" ? Math.min(20, pool.length) : Math.min(10, pool.length);
  if (!count) {
    document.getElementById("quiz-stage").innerHTML = "<p class='flag'>No questions are available for that drill yet.</p>";
    return;
  }
  state.questions = shuffleQuizQuestions(weightedPick(pool, count));
  state.index = 0;
  state.correct = 0;
  state.answers = [];
  state.startedAt = Date.now();
  if (state.timerId) clearInterval(state.timerId);
  if (state.mode === "full") {
    state.remaining = count * 90;
    state.timerId = setInterval(() => {
      state.remaining -= 1;
      const timer = document.getElementById("quiz-timer");
      if (timer) timer.textContent = `Time left: ${Math.max(0, state.remaining)}s`;
      if (state.remaining <= 0) finishQuiz();
    }, 1000);
  }
  renderQuestion();
}

function renderQuestion() {
  const question = state.questions[state.index];
  const stage = document.getElementById("quiz-stage");
  stage.innerHTML = `
    <p class="kicker">${question.examLabel || state.exam} · ${question.category}</p>
    <p class="small">Question ${state.index + 1} of ${state.questions.length}${state.mode === "full" ? ` · <span id="quiz-timer">Time left: ${state.remaining}s</span>` : ""}</p>
    <h2>${question.prompt}</h2>
    <div>${question.choices.map((choice, i) => `<button class="quiz-option" data-choice="${i}"><strong>${"ABCD"[i]}.</strong> ${choice}</button>`).join("")}</div>
    <div id="quiz-explain"></div>
  `;
  stage.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => choose(Number(button.dataset.choice)));
  });
}

function choose(choice) {
  const question = state.questions[state.index];
  const buttons = [...document.querySelectorAll("[data-choice]")];
  buttons.forEach((button) => {
    button.disabled = true;
    const i = Number(button.dataset.choice);
    if (i === question.answer) button.classList.add("correct");
    if (i === choice && choice !== question.answer) button.classList.add("wrong");
  });
  const ok = choice === question.answer;
  if (ok) state.correct += 1;
  state.answers.push({ id: question.id, category: question.category, ok });
  document.getElementById("quiz-explain").innerHTML = `
    <div class="steps">
      <p><strong>${ok ? "Correct." : "Not quite."}</strong> ${question.explanation}</p>
      <button id="quiz-next">${state.index + 1 === state.questions.length ? "See score" : "Next question"}</button>
    </div>`;
  document.getElementById("quiz-next").addEventListener("click", () => {
    state.index += 1;
    if (state.index >= state.questions.length) finishQuiz();
    else renderQuestion();
  });
}

function finishQuiz() {
  if (state.timerId) clearInterval(state.timerId);
  const missed = state.answers.filter((item) => !item.ok).map((item) => item.category);
  saveScore({
    when: new Date().toLocaleString(),
    exam: state.exam,
    mode: state.mode,
    correct: state.correct,
    total: state.questions.length,
    missed,
  });
  document.getElementById("quiz-stage").innerHTML = `
    <h2>Score: ${state.correct} / ${state.questions.length}</h2>
    <p>Unofficial practice questions, not actual SWRCB exam questions.</p>
    <button id="quiz-again">Start another set</button>`;
  document.getElementById("quiz-again").addEventListener("click", startQuiz);
  renderScores();
}

async function init() {
  const response = await fetch(`${BASE}/data/quiz.json`);
  state.bank = await response.json();
  document.getElementById("quiz-exam").addEventListener("change", () => {
    state.exam = document.getElementById("quiz-exam").value;
    fillCategories();
  });
  document.getElementById("quiz-start").addEventListener("click", startQuiz);
  fillCategories();
  renderScores();
}

init().catch((error) => {
  document.getElementById("quiz-stage").innerHTML = `<p class="flag">Quiz data could not be loaded. ${error.message}</p>`;
});
