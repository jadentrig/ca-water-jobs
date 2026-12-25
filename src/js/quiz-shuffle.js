const LOCKED_LAST = /^(all|none) of the above\.?$/i;

export function fisherYates(items, random = Math.random) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function isLockedLastChoice(choice) {
  return LOCKED_LAST.test(String(choice || "").trim());
}

export function shuffleQuestion(question, random = Math.random) {
  const correctText = question.choices[question.answer];
  const movable = [];
  const locked = [];
  question.choices.forEach((choice) => {
    if (isLockedLastChoice(choice)) locked.push(choice);
    else movable.push(choice);
  });
  const choices = [...fisherYates(movable, random), ...locked];
  const answer = choices.indexOf(correctText);
  if (answer < 0) {
    throw new Error(`Correct choice missing after shuffle for ${question.id || "question"}`);
  }
  return { ...question, choices, answer };
}

export function shuffleQuizQuestions(questions, random = Math.random) {
  return questions.map((question) => shuffleQuestion(question, random));
}
