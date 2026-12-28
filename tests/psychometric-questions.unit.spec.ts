// Question-bank quality and the answer-option shuffle.
import { test, expect } from '@playwright/test';
import { FBQ_GRADE10, FBQ_JUNIOR, FBQ_SENIOR, FBQ_GRADE12_SCIENCE, FBQ_GRADE12_COMMERCE, FBQ_GRADE12_ARTS } from '../src/app/(main)/psychometric-test/data';
import { computeScores } from '../src/app/(main)/psychometric-test/scoring';
import { optionOrder } from '../src/app/(main)/psychometric-test/option-order';

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop-1440x900', 'pure unit tests: run once');
});

const questions = (bank: typeof FBQ_GRADE10) => bank.sections.flatMap((s) => s.questions);
const offered = (qs: ReturnType<typeof questions>) => {
  const n: Record<string, number> = {};
  qs.forEach((q) => q.option_types?.forEach((t) => (n[t] = (n[t] || 0) + 1)));
  return n;
};

test.describe('every form', () => {
  for (const [name, bank] of Object.entries({ FBQ_JUNIOR, FBQ_GRADE10, FBQ_SENIOR, FBQ_GRADE12_SCIENCE, FBQ_GRADE12_COMMERCE, FBQ_GRADE12_ARTS })) {
    test(`${name}: ids are unique, every question has text, and aptitude keys point at a real option`, () => {
      const qs = questions(bank);
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
      for (const q of qs) {
        expect(q.text.trim(), `question ${q.id}`).not.toBe('');
        expect(new Set(q.options).size, `question ${q.id} repeats an option`).toBe(q.options.length);
        if (q.option_types) expect(q.option_types.length, `question ${q.id}`).toBe(q.options.length);
      }
      for (const q of bank.sections[0].questions) expect(q.correct, `question ${q.id}`).toBeGreaterThanOrEqual(0);
      for (const q of bank.sections[0].questions) expect(q.correct, `question ${q.id}`).toBeLessThan(q.options.length);
    });
  }
});

test.describe('Grade 10 bank', () => {
  test('has 100 questions: 30 aptitude, 25 personality, 24 interests, 11 learning style, 10 values', () => {
    expect(FBQ_GRADE10.sections.map((s) => s.questions.length)).toEqual([30, 25, 24, 11, 10]);
    expect(FBQ_GRADE10.sections.map((s) => s.type)).toEqual(['mcq', 'likert', 'choice', 'choice', 'choice']);
  });

  test('aptitude covers all four areas', () => {
    const per = offered(FBQ_GRADE10.sections[0].questions.map((q) => ({ ...q, option_types: [q.trait] })));
    expect(per).toEqual({ verbal: 8, numerical: 8, reasoning: 8, spatial: 6 });
  });

  // Regression: the old bank keyed every "aptitude" item to option A, so always picking A scored 100%.
  test('no single answer position scores well on aptitude', () => {
    for (let pos = 0; pos < 4; pos++) {
      const answers = Object.fromEntries(questions(FBQ_GRADE10).map((q) => [q.id, pos]));
      expect(computeScores(answers, FBQ_GRADE10, undefined, 'grade10').aptitude.overall, `always option ${pos + 1}`).toBeLessThan(40);
    }
  });

  test('personality has 5 statements per trait, 2 of them reverse-scored', () => {
    for (const trait of ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism']) {
      const items = FBQ_GRADE10.sections[1].questions.filter((q) => q.trait === trait);
      expect(items, trait).toHaveLength(5);
      expect(items.filter((q) => q.reverse), trait).toHaveLength(2);
    }
  });

  // Regression: unequal offering (Artistic 31 times, Conventional never) skewed results to Humanities.
  test('every interest type is offered 16 times and every value 4 times', () => {
    expect(offered(FBQ_GRADE10.sections[2].questions)).toEqual({ R: 16, I: 16, A: 16, S: 16, E: 16, C: 16 });
    expect(offered(FBQ_GRADE10.sections[3].questions)).toEqual({ V: 11, A: 11, R: 11, K: 11 });
    const values = offered(FBQ_GRADE10.sections[4].questions);
    expect(Object.keys(values)).toHaveLength(10);
    for (const n of Object.values(values)) expect(n).toBe(4);
  });

  test('no choice question offers the same type twice', () => {
    for (const q of FBQ_GRADE10.sections.slice(2).flatMap((s) => s.questions)) {
      expect(new Set(q.option_types).size, `question ${q.id}`).toBe(q.options.length);
    }
  });
});

test.describe('answer option shuffle', () => {
  test('is a full reordering, the same for the same student and question, and differs between students', () => {
    const order = optionOrder(4, 17, 12345);
    expect([...order].sort()).toEqual([0, 1, 2, 3]);
    expect(optionOrder(4, 17, 12345)).toEqual(order);
    const seen = new Set(Array.from({ length: 50 }, (_, seed) => optionOrder(4, 17, seed).join('')));
    expect(seen.size).toBeGreaterThan(10);
  });

  test('puts the right answer in every position about equally often', () => {
    const at = [0, 0, 0, 0];
    const N = 4000;
    for (let seed = 0; seed < N; seed++) at[optionOrder(4, 9, seed * 7919).indexOf(0)]++;
    for (const n of at) expect(n / N).toBeGreaterThan(0.2);
    for (const n of at) expect(n / N).toBeLessThan(0.3);
  });

  test('handles questions with 2 or 5 options', () => {
    expect([...optionOrder(2, 1, 99)].sort()).toEqual([0, 1]);
    expect([...optionOrder(5, 1, 99)].sort()).toEqual([0, 1, 2, 3, 4]);
  });
});
