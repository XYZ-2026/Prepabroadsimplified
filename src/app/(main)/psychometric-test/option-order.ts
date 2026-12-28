/**
 * The order to show a question's options in. Answers are still stored as the original option
 * index, so scoring is unaffected. Shuffling stops a fixed position (say, the first option)
 * from always meaning the same answer type or the right answer. The order depends only on the
 * attempt's seed and the question, so it stays the same when the student goes back.
 */
export function optionOrder(count: number, questionId: number, seed: number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  // mulberry32: a small generator whose output is well mixed even for neighbouring seeds.
  let s = (seed ^ Math.imul(questionId, 2654435761)) >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
