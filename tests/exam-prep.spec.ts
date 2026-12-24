// Exam prep kit: question data, the mock test rules, and a sitting in the browser.
import { test, expect, type Page } from '@playwright/test';
import { EXAMS } from '../src/content/examPrep/exams';
import { lessonsFor, STUDY } from '../src/content/examPrep/lessons';
import { VIDEOS } from '../src/content/examPrep/study/videos';
import { MOCKS } from '../src/content/examPrep/mocks';
import { addIncident, beginSection, endSection, isAnswered, isCorrect, startRun, tick } from '../src/lib/mock-engine';

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop-1440x900', 'viewports are set per test');
});

test('every question is complete and its own answer is marked correct', () => {
  for (const mock of MOCKS) {
    const ids = mock.sections.flatMap((s) => s.questions.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of mock.sections.flatMap((s) => s.questions)) {
      if (q.kind === 'essay') continue;
      expect(isAnswered(q, q.answer), q.id).toBe(true);
      expect(isCorrect(q, q.answer), q.id).toBe(true);
      const count = 'options' in q ? q.options.length : q.kind === 'figure' ? q.optionFrames.length : 99;
      if (q.kind !== 'letters' && q.kind !== 'numeric') for (const a of q.answer.split(',')) expect(Number(a), q.id).toBeLessThan(count);
    }
  }
});

test('engine: sections end on time, breaks follow the exam, third departure ends the test', () => {
  const sat = MOCKS.find((m) => m.examId === 'sat')!;
  let run = beginSection(sat, startRun(sat.sections.map((s) => s.id), 0), 0);
  run = tick(sat, run, 7 * 60_000 - 1);
  expect(run.phase).toBe('section');
  run = tick(sat, run, 7 * 60_000);
  expect(run.phase).toBe('break');
  // Leaving during a break is allowed.
  expect(addIncident(sat, run, 'left-window', 0).incidents).toHaveLength(0);
  run = beginSection(sat, run, 0);
  for (const n of [1, 2]) run = addIncident(sat, run, 'left-window', n);
  expect(run.phase).toBe('section');
  expect(addIncident(sat, run, 'left-window', 3)).toMatchObject({ phase: 'done', endReason: 'incidents' });
  expect(endSection(sat, run, 5)).toMatchObject({ phase: 'done', endReason: 'finished' });
});

const begin = async (page: Page, path: string) => {
  await page.goto(path);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Start in full screen' }).click();
  await page.getByRole('button', { name: 'Start section' }).click();
};

test('GMAT: answers are required, changes are limited, and leaving three times ends the test', async ({ page }) => {
  await begin(page, '/exam-prep/gmat/mock/short-1');
  expect(await page.evaluate(() => !!document.fullscreenElement)).toBe(true);
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await expect(next).toBeDisabled();
  for (let i = 0; i < 7; i++) {
    await page.getByRole('radio').first().check();
    await page.getByRole('button', { name: i < 6 ? 'Next' : 'Review section', exact: true }).click();
  }
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: `Question ${i + 1} ` }).click();
    await page.getByRole('radio').nth(1).check();
    await page.getByRole('button', { name: 'Save change' }).click();
  }
  await expect(page.getByText('You can change 0 more answers.')).toBeVisible();
  await page.getByRole('button', { name: 'Question 5 ' }).click();
  await expect(page.getByRole('radio').first()).toBeDisabled();

  for (let i = 1; i <= 3; i++) {
    await page.evaluate(() => document.exitFullscreen());
    if (i === 3) break;
    await expect(page.getByText(`Recorded ${i} of 3`)).toBeVisible();
    await page.getByRole('button', { name: 'Return to the test' }).click();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
  }
  await expect(page.getByText('you left the window three times')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('of 20 correct');
});

test('a reload is recorded and keeps the answers and the clock', async ({ page }) => {
  await begin(page, '/exam-prep/sat/mock/short-1');
  await page.getByRole('radio', { name: 'audacious' }).check();
  page.on('dialog', (d) => d.accept());
  await page.reload();
  await expect(page.getByText('Recorded 1 of 3')).toBeVisible();
  await page.getByRole('button', { name: 'Return to the test' }).click();
  await expect(page.getByRole('radio', { name: 'audacious' })).toBeChecked();
});

test('every lesson has a unique address, and every sub-topic has study material', () => {
  const used = new Set<string>();
  for (const exam of EXAMS) {
    const names: string[] = [];
    for (const section of exam.sections) {
      const lessons = lessonsFor(exam.id, section);
      expect(new Set(lessons.map((l) => l.slug)).size, `${exam.id}/${section.id}`).toBe(lessons.length);
      names.push(...section.topics.flatMap((t) => t.subtopics.map((s) => `${section.id}/${s}`)));
    }
    const units = STUDY[exam.id]!;
    expect(units, exam.id).toBeDefined();
    expect(Object.keys(units).sort()).toEqual([...names].sort());
    for (const [name, u] of Object.entries(units)) {
      expect(u.concept.length, name).toBeGreaterThan(0);
      expect(u.notes.length, name).toBeGreaterThan(2);
      expect(new Set(u.question.options).size, name).toBe(u.question.options.length);
      expect(u.question.options[u.question.answer], name).toBeTruthy();
      const ids = [...u.concept, ...(u.practice ?? [])];
      expect(new Set(ids).size, name).toBe(ids.length);
      for (const id of ids) {
        used.add(id);
        expect(VIDEOS[id]?.duration, `${name} ${id}`).toMatch(/^(\d+:)?\d{1,2}:\d\d$/);
      }
    }
  }
  expect(Object.keys(VIDEOS).sort()).toEqual([...used].sort());
});

test('section page: filter, search, lesson player, practice question and saved progress', async ({ page }) => {
  const lessons = lessonsFor('gmat', EXAMS.find((e) => e.id === 'gmat')!.sections[0]);
  const total = lessons.length;
  await page.goto('/exam-prep/gmat/quant');
  await expect(page.getByText(`0 of ${total} lessons`)).toBeVisible();
  await page.getByRole('button', { name: /^Practice/ }).click();
  await expect(page.getByRole('status')).toContainText(`${lessons.filter((l) => l.type === 'practice').length} of ${total} lessons`);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByLabel('Search lessons in this section').fill('standard deviation');
  await page.getByRole('button', { name: /Key points and a practice question/ }).last().click();

  const player = page.getByRole('dialog', { name: 'Key points and a practice question' });
  await expect(player).toBeVisible();
  await expect(page).toHaveURL(/lesson=standard-deviation-revision/);
  await player.getByRole('radio').first().check();
  // Arrow keys choose an answer here and must not change the lesson.
  await page.keyboard.press('ArrowRight');
  await expect(player.getByRole('radio').nth(1)).toBeChecked();
  await player.getByRole('button', { name: 'Check answer' }).click();
  await expect(player.getByText('Not quite.')).toBeVisible();
  await player.getByRole('button', { name: 'Try again' }).click();
  await player.getByRole('radio').nth(2).check();
  await player.getByRole('button', { name: 'Check answer' }).click();
  await expect(player.getByText('Correct.', { exact: true })).toBeVisible();

  await page.keyboard.press('m');
  await expect(player.getByRole('button', { name: 'Done', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('dialog').locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\//);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(`1 of ${total} lessons`)).toBeVisible();
});

test('Ctrl K search opens a sub-topic in another exam', async ({ page }) => {
  await page.goto('/exam-prep/gmat');
  await expect(page.getByRole('button', { name: 'Search the prep kit' })).toBeVisible();
  await page.waitForTimeout(500);
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('solids');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/exam-prep\/gre\/quant\?q=Solids/);
  await expect(page.getByRole('status')).toContainText('4 of');
});

test('phones see the kit but cannot start a mock', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/exam-prep', ...EXAMS.map((e) => `/exam-prep/${e.id}`), '/exam-prep/gre/quant', '/exam-prep/dmat/academic?lesson=vectors-revision', '/exam-prep/gre/mock/short-1']) {
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
  await page.getByRole('checkbox').check();
  await expect(page.getByRole('button', { name: 'Start in full screen' })).toBeDisabled();
});

test('ACT mock: four sections in order, a break after math, and full marks for the right answers', async ({ page }) => {
  const act = MOCKS.find((m) => m.examId === 'act')!;
  await begin(page, '/exam-prep/act/mock/short-1');
  for (const [i, section] of act.sections.entries()) {
    if (i > 0) await page.getByRole('button', { name: 'Start section' }).click();
    for (const [n, q] of section.questions.entries()) {
      await expect(page.getByText(q.stem, { exact: true })).toBeVisible();
      await page.getByRole('radio').nth(Number(q.answer)).check();
      await page.getByRole('button', { name: n === section.questions.length - 1 ? 'Review section' : 'Next', exact: true }).click();
    }
    await page.getByRole('button', { name: /^(End section|Finish test)$/ }).click();
    if (i === 1) await page.getByRole('button', { name: /break/i }).click();
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText('22 of 22 correct');
});
