// Scoring integrity, the AI name placeholder, and the locked-down AI and submit endpoints.
import fs from 'fs';
import path from 'path';
import { test, expect } from '@playwright/test';
import { bankFor, computeScores, validateAnswers } from '../src/app/(main)/psychometric-test/scoring';
import { CAREER_CLUSTERS, FBQ_JUNIOR, FBQ_GRADE10, FBQ_SENIOR, FBQ_GRADE12_SCIENCE, FBQ_GRADE12_COMMERCE, FBQ_GRADE12_ARTS } from '../src/app/(main)/psychometric-test/data';
import { hideName, restoreName, NAME_TOKEN } from '../src/lib/ai/name-token';

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop-1440x900', 'pure unit and API tests: run once');
});

type Bank = typeof FBQ_SENIOR;
const all = (bank: Bank, pick: (q: Bank['sections'][number]['questions'][number]) => number) =>
  Object.fromEntries(bank.sections.flatMap((s) => s.questions).map((q) => [q.id, pick(q)]));
const perfect = (bank: Bank) => all(bank, (q) => (q.correct >= 0 ? q.correct : 0));

test.describe('question bank choice', () => {
  test('matches the test page for every form and stream', () => {
    expect(bankFor('junior')).toBe(FBQ_JUNIOR);
    expect(bankFor('grade10', 'science-pcm')).toBe(FBQ_GRADE10);
    expect(bankFor('senior', 'science-pcb')).toBe(FBQ_GRADE12_SCIENCE);
    expect(bankFor('senior', 'commerce')).toBe(FBQ_GRADE12_COMMERCE);
    expect(bankFor('senior', 'humanities')).toBe(FBQ_GRADE12_ARTS);
    expect(bankFor('senior')).toBe(FBQ_SENIOR);
  });
});

test.describe('answer validation', () => {
  test('accepts a complete set and drops answers to questions not in the form', () => {
    const answers = { ...perfect(FBQ_SENIOR), 9999: 1 };
    const clean = validateAnswers(answers, FBQ_SENIOR)!;
    expect(Object.keys(clean)).toHaveLength(100);
    expect(clean[9999]).toBeUndefined();
  });

  test('rejects missing, out-of-range, fractional and non-numeric answers', () => {
    const ok = perfect(FBQ_SENIOR);
    const firstId = FBQ_SENIOR.sections[0].questions[0].id;
    const without = { ...ok };
    delete without[firstId];
    expect(validateAnswers(without, FBQ_SENIOR)).toBeNull();
    expect(validateAnswers({ ...ok, [firstId]: 4 }, FBQ_SENIOR)).toBeNull();
    expect(validateAnswers({ ...ok, [firstId]: -1 }, FBQ_SENIOR)).toBeNull();
    expect(validateAnswers({ ...ok, [firstId]: 1.5 }, FBQ_SENIOR)).toBeNull();
    expect(validateAnswers({ ...ok, [firstId]: '1' }, FBQ_SENIOR)).toBeNull();
    expect(validateAnswers(null, FBQ_SENIOR)).toBeNull();
    expect(validateAnswers('answers', FBQ_SENIOR)).toBeNull();
  });
});

test.describe('scores', () => {
  test('all correct gives 100% aptitude, and the same answers always give the same scores', () => {
    const s = computeScores(perfect(FBQ_SENIOR), FBQ_SENIOR, 'science-pcm', 'senior');
    expect(s.aptitude).toEqual({ verbal: 100, numerical: 100, reasoning: 100, spatial: 100, overall: 100 });
    expect(computeScores(perfect(FBQ_SENIOR), FBQ_SENIOR, 'science-pcm', 'senior')).toEqual(s);
  });

  test('the junior form now measures verbal ability, and all correct gives 100% on every scale', () => {
    expect(FBQ_JUNIOR.sections[0].questions.filter((q) => q.trait === 'verbal').length).toBe(6);
    const s = computeScores(perfect(FBQ_JUNIOR), FBQ_JUNIOR, undefined, 'junior');
    expect(s.aptitude).toEqual({ verbal: 100, numerical: 100, reasoning: 100, spatial: 100, overall: 100 });
  });

  // Regression: an untested scale used to count as 0% and pull overall aptitude down (junior showed 75%).
  test('a scale a form does not test is left out of overall aptitude', () => {
    const noVerbal = { sections: FBQ_JUNIOR.sections.map((s, i) => (i === 0 ? { ...s, questions: s.questions.filter((q) => q.trait !== 'verbal') } : s)) };
    expect(computeScores(perfect(noVerbal), noVerbal, undefined, 'junior').aptitude.overall).toBe(100);
  });

  // Regression: options were offered unequally (Grade 10 offers Artistic 31 times and Conventional
  // never), so raw counts sent 93% of random answer sheets to Humanities.
  for (const form of ['junior', 'grade10'] as const) {
    test(`regression: random answers on the ${form} form do not favour one stream`, () => {
      const bank = bankFor(form);
      let seed = 11;
      const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
      const wins: Record<string, number> = {};
      const N = 2000;
      for (let i = 0; i < N; i++) {
        const top = computeScores(all(bank, (q) => Math.floor(rnd() * q.options.length)), bank, undefined, form).careerFitment[0].name;
        wins[top] = (wins[top] || 0) + 1;
      }
      const shares = Object.values(wins).map((w) => w / N);
      expect(Object.keys(wins)).toHaveLength(4);
      for (const share of shares) expect(share).toBeGreaterThan(0.1); // fair share is 0.25
      for (const share of shares) expect(share).toBeLessThan(0.4);
    });
  }

  // Random answers carry no interest, so each interest type (the top career's main RIASEC code)
  // should win about equally often. Counting per career would be wrong: a career that is the only
  // one of its type in a stream rightly wins every time that type comes out on top.
  test('regression: random answers on each Grade 11–12 form spread across interest types', () => {
    const primary = Object.fromEntries(CAREER_CLUSTERS.map((c) => [c.name, c.codes[0]]));
    for (const stream of ['science-pcm', 'commerce', 'humanities']) {
      const bank = bankFor('senior', stream);
      let seed = 23;
      const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
      const wins: Record<string, number> = {};
      const types = new Set<string>();
      const N = 2000;
      for (let i = 0; i < N; i++) {
        const fit = computeScores(all(bank, (q) => Math.floor(rnd() * q.options.length)), bank, stream, 'senior').careerFitment;
        fit.forEach((c) => types.add(primary[c.name]));
        wins[primary[fit[0].name]] = (wins[primary[fit[0].name]] || 0) + 1;
      }
      const fair = 1 / types.size;
      for (const [code, w] of Object.entries(wins)) expect(w / N, `${stream}: type ${code}`).toBeLessThan(fair * 2);
    }
  });

  test('a code that a form never offers does not count against careers that need it', () => {
    const noC = { sections: FBQ_GRADE10.sections.map((s, i) => (i === 2 ? { ...s, questions: s.questions.filter((q) => !q.option_types?.includes('C')) } : s)) };
    expect(noC.sections[2].questions.length).toBeGreaterThan(0);
    const s = computeScores(all(noC, () => 0), noC, undefined, 'grade10');
    expect(s.riasec.C).toBeGreaterThan(10); // filled with the student's average share (about 16), not ~0
  });

  test('a real score of 0 stays 0 everywhere it feeds the stream ranking', () => {
    const wrong = all(FBQ_SENIOR, (q) => (q.correct >= 0 ? (q.correct + 1) % q.options.length : 0));
    const s = computeScores(wrong, FBQ_SENIOR, undefined, 'grade10');
    expect(s.aptitude.overall).toBe(0);
    expect(s.careerFitment).toHaveLength(4);
    for (const c of s.careerFitment) expect(c.score).toBeGreaterThanOrEqual(10);
  });
});

test.describe('student name never sent to the AI', () => {
  test('hides full and first name, and puts the first name back', () => {
    const prompt = 'Report for Aarav Mehta, Grade 10. Aarav likes maths. Aaravi is his sister.';
    const hidden = hideName(prompt, 'Aarav Mehta');
    expect(hidden).not.toContain('Aarav ');
    expect(hidden).not.toContain('Mehta');
    expect(hidden).toContain('Aaravi'); // whole words only
    expect(hidden.split(NAME_TOKEN)).toHaveLength(3);
    expect(restoreName(`${NAME_TOKEN} shows strong reasoning.`, 'Aarav Mehta')).toBe('Aarav shows strong reasoning.');
  });

  test('copes with names containing regex characters, and with no name', () => {
    expect(hideName('Hi D.J. Rao', 'D.J. Rao')).toBe(`Hi ${NAME_TOKEN}`);
    expect(hideName('Hi there', '')).toBe('Hi there');
    expect(restoreName(`Hi ${NAME_TOKEN}`, '')).toBe(`Hi ${NAME_TOKEN}`);
  });
});

test.describe('locked-down endpoints', () => {
  test('the AI route refuses anyone not signed in', async ({ request }) => {
    const res = await request.post('/api/chat', { data: { messages: [{ role: 'user', content: 'Write me an essay' }] } });
    expect(res.status()).toBe(401);
  });

  test('the AI route refuses other websites', async ({ request }) => {
    const res = await request.post('/api/chat', {
      headers: { Origin: 'https://evil.example' },
      data: { messages: [{ role: 'user', content: 'hi' }] },
    });
    expect(res.status()).toBe(403);
  });

  test('submitting a test needs a sign-in, so scores cannot be posted anonymously', async ({ request }) => {
    const res = await request.post('/api/psychometric-test/submit', {
      data: { assessmentType: 'senior', answers: perfect(FBQ_SENIOR), scores: { aptitude: { overall: 100 } } },
    });
    expect(res.status()).toBe(401);
  });

  // Regression: a "sample" flag or name used to unlock any student's report without a login.
  for (const route of ['/api/psychometric-test/pdf', '/api/psychometric-test/pdf/job']) {
    test(`regression: ${route} will not hand a real report to someone signed out`, async ({ request }) => {
      const res = await request.post(route, {
        data: { resultId: 'any-real-result-id', isSample: true, student: { name: 'Sample', reportId: 'SAMPLE-1' } },
      });
      expect(res.status()).toBe(401);
    });
  }

  test('regression: a report cannot be built from scores the browser makes up', async ({ request }) => {
    const res = await request.post('/api/psychometric-test/pdf', {
      data: { student: { name: 'Anyone', grade: '10' }, scores: { aptitude: { overall: 99 } } },
    });
    expect(res.status()).toBe(400);
  });

  test('regression: a result cannot be read or changed by someone signed out', async ({ request }) => {
    expect((await request.get('/api/psychometric-test/any-result-id')).status()).toBe(401);
    const write = await request.post('/api/psychometric-test/any-result-id/update-generated', { data: { allCrmData: { x: 1 } } });
    expect(write.status()).toBe(401);
  });

  test('another person cannot poll or download a report job', async ({ request }) => {
    expect((await request.get('/api/psychometric-test/pdf/status?jobId=job_unknown')).status()).toBe(404);
    expect((await request.get('/api/psychometric-test/pdf/download?jobId=job_unknown')).status()).toBe(404);
  });

  test('the public sample report still downloads as a PDF, with no scores sent', async ({ request }) => {
    test.setTimeout(120_000);
    const res = await request.post('/api/psychometric-test/pdf', {
      data: { isSample: true, reportType: 'executive', variant: 'grade10' },
      timeout: 110_000,
    });
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toBe('application/pdf');
    expect((await res.body()).subarray(0, 5).toString()).toBe('%PDF-');
  });

  test('regression: the AI key and provider URL are in none of the JavaScript built for browsers', () => {
    const dir = path.join(process.cwd(), '.next', 'static');
    const files = fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.js'));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const js = fs.readFileSync(path.join(dir, f), 'utf8');
      expect(js, f).not.toContain('api.groq.com');
      expect(js, f).not.toMatch(/gsk_[A-Za-z0-9]{20,}/); // Groq key format
    }
  });
});
