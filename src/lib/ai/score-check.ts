/**
 * The AI may only quote percentages it was given. A narrative that cites any other
 * percentage is treated as invented and replaced by the score-based template.
 * Kept free of server imports so the browser results page can use it too.
 */
export function quotesOnlyGivenScores(prompt: string, texts: string[]): boolean {
  const percentages = (s: string) => s.match(/\d{1,3}(?=\s*%)/g) ?? [];
  const given = new Set(percentages(prompt));
  return texts.every((text) => percentages(String(text ?? '')).every((n) => given.has(n)));
}
