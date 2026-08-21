/** Session tax = always-on files + skill name/description catalog. */
export function gradeSessionTax(tokens) {
  const n = Number(tokens) || 0;
  if (n < 1500) return { letter: "A", title: "lean", blurb: "The agent can still see the code." };
  if (n < 3000) return { letter: "B", title: "reasonable", blurb: "A briefing, not a memoir." };
  if (n < 6000) return { letter: "C", title: "getting heavy", blurb: "Instructions are competing with the task." };
  if (n < 12000) return { letter: "D", title: "novella", blurb: "You wrote a book the model will skim." };
  return { letter: "F", title: "library", blurb: "This is no longer a prompt. It is furniture." };
}

/** Illustration only. Anthropic Sonnet-class input list price, not an invoice. */
export const USD_PER_MILLION_INPUT = 3;

export function sessionCostUsd(tokens, sessions = 100) {
  return ((Number(tokens) || 0) * sessions * USD_PER_MILLION_INPUT) / 1_000_000;
}
