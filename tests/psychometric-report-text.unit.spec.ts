// The words a family reads must follow the student's real scores: a low score never gets
// high-score wording, every module is tied to something the test measures, and the AI
// narrative may not quote numbers it was not given.
import { test, expect } from '@playwright/test';
import {
  buildReportModules, aptitudeBandLabel, rankedAptitude, profileChecks, evidenceSignals, checksSummary,
} from '../src/app/(main)/psychometric-test/class10_report_modules';
import { buildFallbackPersonalization } from '../src/app/(main)/psychometric-test/class10_personalization';
import { quotesOnlyGivenScores } from '../src/lib/ai/score-check';
import type { EditorialScores } from '../src/app/(main)/psychometric-test/class10_editorial_engine';

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop-1440x900', 'pure logic: run once');
});

function profile(apt: number, trait: number, overrides: Partial<EditorialScores> = {}): EditorialScores {
  return {
    aptitude: { verbal: apt, numerical: apt, reasoning: apt, spatial: apt, overall: apt },
    personality: { openness: trait, conscientiousness: trait, extraversion: trait, agreeableness: trait, emotionalStability: trait },
    riasec: { R: 10, I: 60, A: 5, S: 20, E: 30, C: 40 },
    topRiasec: ['I', 'C', 'E'],
    vark: { V: 6, A: 2, R: 1, K: 1 },
    topVark: 'V',
    values: { creativity: 75, impact: 50, independence: 50, helping: 25, teamwork: 25, leadership: 25, financial: 0, stability: 0, status: 0, adventure: 0 },
    topValues: ['creativity', 'impact', 'independence'],
    careerFitment: [{ name: 'Science Stream – Engineering & Tech Track (PCM)', score: 81 }, { name: 'Commerce, Business & Management Stream', score: 64 }],
    ...overrides,
  };
}

const UNMEASURED = /MBTI|Locus|Fluid|Crystallized|Processing Speed|Working Memory|Kinematic|percentile|%ile|elite|exceptional|superior/i;
const PRAISE = /clear strength|a strength|calm and steady|organised and reliable/i;

test.describe('report modules', () => {
  for (const variant of ['junior', 'grade10', 'senior'] as const) {
    test(`${variant}: 30 modules, numbered 1-30, unique titles, no unmeasured constructs`, () => {
      const modules = buildReportModules(profile(55, 50), 'Asha', variant);
      expect(modules.map((m) => m.id)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
      expect(new Set(modules.map((m) => m.title)).size).toBe(30);
      for (const m of modules) {
        expect(JSON.stringify(m)).not.toMatch(UNMEASURED);
        expect(m.facets.length).toBeGreaterThanOrEqual(2);
        expect(m.summary.length).toBeGreaterThan(20);
      }
    });
  }

  test('each module shows the score it says it is based on', () => {
    const sc = profile(0, 0, {
      aptitude: { verbal: 41, numerical: 52, reasoning: 63, spatial: 74, overall: 58 },
      personality: { openness: 11, conscientiousness: 22, extraversion: 33, agreeableness: 44, emotionalStability: 55 },
    });
    const m = buildReportModules(sc, 'Asha', 'grade10');
    const score = (id: number) => m[id - 1].score;
    expect([1, 2, 3, 4, 5].map(score)).toEqual(['11%', '22%', '33%', '44%', '55%']);
    expect([11, 12, 13, 14, 15].map(score)).toEqual(['63%', '41%', '74%', '52%', '58%']);
    expect([16, 17, 18, 19, 20, 21].map(score)).toEqual(['10%', '60%', '5%', '20%', '30%', '40%']);
    expect([22, 23, 24, 25].map(score)).toEqual(['60%', '20%', '10%', '10%']);
    expect(score(6)).toBe('42%'); // creativity 75, independence 50, adventure 0
    expect(score(10)).toBe('75%'); // most-chosen value
    expect([26, 27].map(score)).toEqual(['22%', '55%']); // study habits, exam pressure
    expect(score(28)).toBe('39%'); // extraversion and agreeableness average
    expect(score(30)).toBe('81%');
    expect(m[29].summary).toContain('Science Stream – Engineering & Tech Track (PCM) (81%)');
    expect(m[29].alignment).toBe('Strong fit (81%)');
    expect(m[9].summary).toContain('creativity, social impact and independence');
  });

  test('a low scorer never receives high-score wording', () => {
    const m = buildReportModules(profile(20, 10), 'Asha', 'grade10');
    for (const mod of m.slice(0, 5).concat(m.slice(10, 15))) {
      expect(`${mod.summary} ${mod.label}`).not.toMatch(PRAISE);
    }
    expect(m[10].label).toBe('Area to build');
    expect(m[10].summary).toContain('20%');
    expect(m[0].label).toBe('Lower');
    expect(m[4].summary).toMatch(/counsellor/);
  });

  test('a high scorer is told so, and the wording changes with the band', () => {
    const high = buildReportModules(profile(90, 80), 'Asha', 'grade10');
    const mid = buildReportModules(profile(60, 45), 'Asha', 'grade10');
    expect(high[10].label).toBe('Clear strength');
    expect(high[10].summary).toMatch(/clear strength/i);
    expect(mid[10].label).toBe('Solid');
    expect(high[1].summary).not.toBe(mid[1].summary);
    expect(high[1].protocol).not.toBe(mid[1].protocol);
  });

  test('band edges match the methodology page', () => {
    expect([100, 75, 74, 50, 49, 25, 24, 0].map(aptitudeBandLabel)).toEqual(
      ['Clear strength', 'Clear strength', 'Solid', 'Solid', 'Developing', 'Developing', 'Area to build', 'Area to build']);
  });

  test('stage wording follows the form', () => {
    const titleOf30 = (v: 'junior' | 'grade10' | 'senior') => buildReportModules(profile(50, 50), 'Asha', v)[29].title;
    expect(titleOf30('senior')).toMatch(/Degree/);
    expect(titleOf30('junior')).toMatch(/Explore/);
    expect(titleOf30('grade10')).toMatch(/Stream/);
  });

  test('missing values and fit scores show 0 instead of breaking', () => {
    const m = buildReportModules(profile(50, 50, { values: undefined, topValues: [], careerFitment: [] }), 'Asha', 'grade10');
    expect(m[5].score).toBe('0%');
    expect(m[29].summary).toMatch(/No fit scores/);
    expect(m[9].summary).toMatch(/No values answers/);
    expect(JSON.stringify(m)).not.toMatch(/undefined|NaN/);
  });
});

test.describe('cross-checks and evidence', () => {
  test('statuses follow the scores instead of always agreeing', () => {
    const strong = profileChecks(profile(80, 70), 'PCM', 'Visual').map((c) => c.status);
    const weak = profileChecks(profile(30, 20), 'PCM', 'Visual').map((c) => c.status);
    const auditory = profileChecks(profile(80, 70, { topVark: 'A' }), 'PCM', 'Auditory').map((c) => c.status);
    expect(strong).toEqual(['CONVERGENT', 'SUPPORTIVE', 'CONVERGENT']);
    expect(weak).toEqual(['MIXED', 'NEEDS SUPPORT', 'MIXED']);
    expect(auditory[2]).toBe('FOR INFORMATION');
    expect(checksSummary(profileChecks(profile(30, 20), 'PCM', 'Visual'), 'PCM')).toMatch(/0 of 3 agree.*mixed/);
    expect(checksSummary(profileChecks(profile(80, 70), 'PCM', 'Visual'), 'PCM')).toMatch(/3 of 3 agree/);
  });

  test('evidence names the real strongest area', () => {
    const sc = profile(50, 70, { aptitude: { verbal: 30, numerical: 90, reasoning: 60, spatial: 40, overall: 55 } });
    expect(rankedAptitude(sc.aptitude)[0]).toEqual(['Numerical', 90]);
    expect(evidenceSignals(sc, 'Visual')[0]).toBe('Strongest aptitude area: numerical (90%, clear strength).');
    expect(evidenceSignals(profile(50, 20), 'Visual')[1]).toMatch(/routine will help/);
  });
});

test.describe('no-AI narrative template', () => {
  const student = { name: 'Asha Rao', grade: 'Class 10', age: '15', city: 'Pune' } as Parameters<typeof buildFallbackPersonalization>[0];

  test('only measured scores of 60%+ are listed as aptitude strengths', () => {
    const p = buildFallbackPersonalization(student, profile(0, 30, { aptitude: { verbal: 40, numerical: 85, reasoning: 61, spatial: 59, overall: 61 } }));
    const aptStrengths = p.strengths!.filter((s) => s.includes('aptitude'));
    expect(aptStrengths).toEqual(['Numerical aptitude: 85% correct (clear strength)', 'Reasoning aptitude: 61% correct (solid)']);
    expect(p.growthAreas!.join(' ')).toMatch(/verbal/i);
  });

  test('a low-scoring student is not praised anywhere in the template', () => {
    const p = buildFallbackPersonalization(student, profile(20, 15));
    const all = JSON.stringify(p);
    expect(all).not.toMatch(/elite|exceptional|superior|high-capacity|excels/i);
    expect(p.strengths!.some((s) => /aptitude:/.test(s))).toBe(false);
    expect(p.executiveSummary).toMatch(/study routine is the main priority/);
  });

  test('every percentage in the template is one of the student\'s scores', () => {
    const sc = profile(0, 0, {
      aptitude: { verbal: 41, numerical: 52, reasoning: 63, spatial: 74, overall: 58 },
      personality: { openness: 11, conscientiousness: 22, extraversion: 33, agreeableness: 44, emotionalStability: 55 },
    });
    const p = buildFallbackPersonalization(student, sc);
    const given = [41, 52, 63, 74, 58, 11, 22, 33, 44, 55, 81].map(String);
    const quoted = JSON.stringify(p).match(/\d{1,3}(?=%)/g) ?? [];
    expect(quoted.filter((n) => !given.includes(n))).toEqual([]);
  });
});

test.describe('AI narrative number check', () => {
  const prompt = 'Aptitude: Overall 58%, Verbal 41%. Personality: Openness 11%';

  test('accepts text that quotes only given scores, or no numbers', () => {
    expect(quotesOnlyGivenScores(prompt, ['Verbal is 41%, overall 58 %.', 'Keep reading daily.'])).toBe(true);
    expect(quotesOnlyGivenScores(prompt, [])).toBe(true);
  });

  test('rejects text that invents a percentage', () => {
    expect(quotesOnlyGivenScores(prompt, ['Openness is 11%.', 'Spatial reasoning is in the top 5% nationally.'])).toBe(false);
    expect(quotesOnlyGivenScores(prompt, ['Verbal 96%'])).toBe(false);
  });

  test('ignores missing or non-string entries without crashing', () => {
    expect(quotesOnlyGivenScores(prompt, [undefined as unknown as string, '58%'])).toBe(true);
  });
});
