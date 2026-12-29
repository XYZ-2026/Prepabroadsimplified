// Exam prep kit: question data, the mock test rules, and a sitting in the browser.
import { test, expect, type Page } from '@playwright/test';
import { EXAMS } from '../src/content/examPrep/exams';
import { lessonsFor, STUDY } from '../src/content/examPrep/lessons';
import { VIDEOS } from '../src/content/examPrep/study/videos';
import { MOCKS } from '../src/content/examPrep/mocks';
import { kitFacts, lockLessons } from '../src/content/examPrep/kitInfo';
import type { Question } from '../src/content/examPrep/types';
import { addIncident, beginSection, endSection, firstNumber, gapAnswers, isAnswered, isCorrect, isMarked, pointsFor, scoreRun, sizeOf, sizeOfAll, startRun, tick } from '../src/lib/mock-engine';

test.beforeEach(async ({ context, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop-1440x900', 'viewports are set per test');
  // Most tests need the paid material. The tests of the lock clear this cookie.
  await context.addCookies([{ name: 'clarvo_mock_kits', value: EXAMS.map((e) => e.id).join('.'), url: baseURL! }]);
});

test('every question is complete and its own answer is marked correct', () => {
  for (const mock of MOCKS) {
    const ids = mock.sections.flatMap((s) => s.questions.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of mock.sections.flatMap((s) => s.questions)) {
      if (!isMarked(q)) continue;
      expect(isAnswered(q, q.answer), q.id).toBe(true);
      expect(isCorrect(q, q.answer), q.id).toBe(true);
      const lists: unknown[][] = 'options' in q ? [q.options] : q.kind === 'figure' ? q.choices : q.kind === 'parts' || q.kind === 'set' ? q.parts.map((p) => p.options) : [];
      for (const list of lists) expect(new Set(list.map((o) => JSON.stringify(o))).size, q.id).toBe(list.length);
      if (lists.length) q.answer.split('|').forEach((slot, i) => { for (const a of slot.split(',')) expect(Number(a), q.id).toBeLessThan(lists[i].length); });
    }
  }
});

test('marks: sets give a mark for each part, and typed answers accept the usual forms', () => {
  const all = MOCKS.flatMap((m) => m.sections.flatMap((s) => s.questions));
  const form = all.find((q) => q.id === 'ifl1')!;
  expect(sizeOf(form)).toBe(10);
  expect(pointsFor(form, 'BRADWELL |14th|forty-five|garden|£32|oven|glass|50|library|')).toBe(8);
  const fraction = { id: 'x', kind: 'numeric', topic: '', stem: '', explain: '', answer: '2/3' } as Question;
  for (const v of ['2/3', '4/6', '.6667', '0.666']) expect(isCorrect(fraction, v), v).toBe(true);
  for (const v of ['0.67', '0.66', '2/', '3/2']) expect(isCorrect(fraction, v), v).toBe(false);
  const toefl = MOCKS.find((m) => m.examId === 'toefl' && m.id === 'full-1')!;
  const run = { ...startRun(toefl.sections.map((s) => s.id), 0), answers: Object.fromEntries(toefl.sections.flatMap((s) => s.questions).map((q) => [q.id, q.answer])) };
  // Two texts and eleven spoken answers are not marked.
  expect(scoreRun(toefl, run)).toMatchObject({ total: 107, correct: 107 });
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
  await page.getByRole('checkbox', { name: 'ready to follow these rules' }).check();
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

test('the kit fits a phone, and a mock can be taken on one', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/exam-prep', ...EXAMS.map((e) => `/exam-prep/${e.id}`), '/exam-prep/gre/quant', '/exam-prep/dmat/academic?lesson=vectors-revision', '/exam-prep/german/a1?lesson=numbers-revision', '/exam-prep/japanese/n4?lesson=conditionals-revision', '/exam-prep/gre/mock/short-1']) {
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
  // The exam picker must not widen the page: a phone would let the whole page slide sideways.
  await page.goto('/exam-prep');
  for (const button of await page.getByRole('group', { name: 'Exam' }).getByRole('button').all()) {
    const box = (await button.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  }
  await begin(page, '/exam-prep/gre/mock/short-1');
  await page.getByRole('textbox').fill('A short answer');
  await expect(page.getByRole('button', { name: 'Review section' })).toBeInViewport({ ratio: 1 });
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

/** Replaces the browser's voices, so the tests do not depend on what is installed. */
const fakeVoices = (page: Page, langs: string[]) =>
  page.addInitScript((list) => {
    const said: string[] = [];
    Object.assign(window, { said });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { onend?: () => void; constructor(public text: string) {} } });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => list.map((lang) => ({ lang, name: lang })),
        addEventListener() {}, removeEventListener() {}, cancel() {},
        speak(u: { text: string; onend?: () => void }) { said.push(u.text); setTimeout(() => u.onend?.(), 150); },
      },
    });
  }, langs);

for (const examId of ['sat', 'act']) {
  test(`${examId.toUpperCase()} math opens the graphing calculator, and using it is not leaving the test`, async ({ page }) => {
    // A stand-in page, so the test does not depend on the Desmos site.
    await page.route('https://www.desmos.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<input aria-label="Expression">' }));
    await begin(page, `/exam-prep/${examId}/mock/short-1`);
    const calculator = page.getByRole('button', { name: 'Calculator', exact: true });
    await expect(calculator).toHaveCount(0);
    await page.getByRole('button', { name: 'All questions' }).click();
    await page.getByRole('button', { name: 'End section' }).click();
    if (examId === 'sat') await page.getByRole('button', { name: 'End the break' }).click();
    await page.getByRole('button', { name: 'Start section' }).click();
    await calculator.click();
    const field = page.frameLocator('#mt-graph-frame').getByLabel('Expression');
    await field.click();
    await field.fill('y=2x');
    await page.waitForTimeout(1000);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);

    // Closing it, or opening the review page, keeps what was typed.
    await page.getByRole('button', { name: 'Close calculator' }).click();
    await expect(field).toBeHidden();
    await page.getByRole('button', { name: 'All questions' }).click();
    await page.getByRole('button', { name: 'Question 2 ' }).click();
    await calculator.click();
    await expect(field).toHaveValue('y=2x');

    // Losing the whole window while typing in it still counts.
    await field.click();
    await page.evaluate(() => { document.hasFocus = () => false; });
    await expect(page.getByText('Recorded 1 of 3')).toBeVisible();
  });
}

test('explanations name an option by its words, because the builder moves the options', () => {
  const moved = MOCKS.filter((m) => m.id.includes('full')).flatMap((m) => m.sections.flatMap((s) => s.questions)).filter((q) => /^(sf|af|tf|if|gf[lrws]|gh|j[fh])/.test(q.id));
  for (const q of moved) expect(q.explain ?? '', q.id).not.toMatch(/\b(first|second|third|fourth|last)( and \w+)? (choice|option|finding|quotation|reply|answer)s?\b/i);
});

test('recordings have a script', () => {
  const heard = MOCKS.flatMap((m) => m.sections.flatMap((s) => s.questions)).filter((q) => q.audio);
  expect(heard.length).toBeGreaterThan(20);
  for (const q of heard) {
    expect(new Set(q.audio!.lines.map((l) => l.text)).size, q.id).toBe(q.audio!.lines.length);
    if (q.kind !== 'speak') expect(q.passage, q.id).toBeUndefined();
  }
});

for (const [examId, id] of [['ielts', 'short-1'], ['toefl', 'short-1'], ['german', 'a1-1'], ['german', 'b1-1'], ['japanese', 'n5-1'], ['japanese', 'n3-1']]) {
  test(`${examId} ${id}: plays the recordings and gives full marks for the right answers`, async ({ page }) => {
    const mock = MOCKS.find((m) => m.examId === examId && m.id === id)!;
    await fakeVoices(page, ['en-GB', 'en_US', 'de-DE', 'ja-JP']);
    await begin(page, `/exam-prep/${examId}/mock/${id}`);
    let marked = 0;
    for (const [i, section] of mock.sections.entries()) {
      if (i > 0) await page.getByRole('button', { name: 'Start section' }).click();
      await expect(page.getByRole('button', { name: 'All questions' })).toHaveCount(section.oneWay || section.questions.length === 1 ? 0 : 1);
      for (const [n, q] of section.questions.entries()) {
        await expect(page.getByText(q.stem, { exact: true })).toBeVisible();
        if (q.audio) {
          await expect(page.getByText(q.audio.lines[0].text)).toHaveCount(0);
          for (let k = 0; k < (q.audio.plays ?? 1); k++) await page.getByRole('button', { name: /^Play/ }).click();
          await expect(page.getByText('You have used every play.')).toBeVisible();
          await expect(page.getByRole('button', { name: 'Play again' })).toBeDisabled();
        }
        if (q.kind === 'essay') await page.getByRole('textbox').fill('Test answer');
        else {
          marked++;
          await page.getByRole('radio').nth(Number(q.answer)).check();
        }
        const last = n === section.questions.length - 1;
        await page.getByRole('button', { name: !last ? 'Next' : section.oneWay ? 'End section' : 'Review section', exact: true }).click();
      }
      if (!section.oneWay) await page.getByRole('button', { name: /^(End section|Finish test)$/ }).click();
    }
    await expect(page.getByRole('heading', { level: 1 })).toContainText(`${marked} of ${marked} correct`);
    // The script is shown with the answers.
    const q = mock.sections.flatMap((s) => s.questions).find((x) => x.audio)!;
    await expect(page.getByText(q.audio!.lines[0].text)).toHaveCount(1);
  });
}

test('without a voice for the language, the script is shown', async ({ page }) => {
  await fakeVoices(page, ['en-GB']);
  await begin(page, '/exam-prep/german/mock/a1-1');
  await expect(page.getByText('This browser has no German voice')).toBeVisible();
  await expect(page.getByText('Kommst du heute mit ins Kino?')).toBeVisible();
});

test('full mocks have the real number of questions and minutes', () => {
  const shape = (id: string) => MOCKS.find((m) => m.examId === id && m.id === 'full-1')!.sections.map((s) => `${s.questions.length}/${s.minutes}`);
  const real = (id: string) => EXAMS.find((e) => e.id === id)!.pattern.filter((p) => !p.isBreak).map((p) => `${p.questions}/${p.minutes}`);
  expect(shape('gmat')).toEqual(real('gmat'));
  expect([...shape('gre')].sort()).toEqual([...real('gre')].sort());
  expect(shape('dmat').slice(0, 3)).toEqual(real('dmat').slice(0, 3));
  expect(shape('dmat')[3]).toBe('24/90');
  const sizes = (exam: string, id = 'full-1') => MOCKS.find((m) => m.examId === exam && m.id === id)!.sections.map((s) => `${sizeOfAll(s.questions)}/${s.minutes}`);
  expect(sizes('sat')).toEqual(['27/32', '27/32', '22/35', '22/35']);
  expect(sizes('act')).toEqual(['50/35', '45/50', '36/40', '40/40', '1/40']);
  expect(sizes('ielts').slice(0, 3)).toEqual(['40/30', '40/60', '2/60']);
  expect(sizes('toefl')).toEqual(['30/20', '20/10', '29/18', '18/11', '10/6', '1/7', '1/10', '11/8']);
  expect(sizes('german', 'a1-full-1').slice(0, 3)).toEqual(['15/20', '15/25', '6/20']);
  expect(sizes('german', 'b1-full-1').slice(0, 3)).toEqual(['30/65', '30/40', '3/60']);
  expect(sizes('japanese', 'n5-full-1')).toEqual(['21/20', '22/40', '24/30']);
  expect(sizes('japanese', 'n3-full-1')).toEqual(['35/30', '39/70', '28/40']);
});

const answerRight = async (page: Page, q: Question) => {
  const body = page.locator('.mt-pane');
  if (q.kind === 'essay') return body.getByRole('textbox').fill('A short answer');
  if (q.kind === 'numeric') return body.getByRole('textbox').fill(q.answer);
  if (q.kind === 'multi') {
    for (const i of q.answer.split(',')) await body.getByRole('checkbox').nth(Number(i)).check();
    return;
  }
  if (q.kind === 'order') {
    for (const i of q.answer.split(',')) await body.getByRole('group', { name: 'Pieces' }).getByRole('button').nth(Number(i)).click();
    return;
  }
  if (q.kind === 'speak') return body.getByRole('button', { name: /^(Play|Start)/ }).first().click();
  if (q.kind === 'gaps') {
    for (const [p, ok] of gapAnswers(q.lines).entries()) await body.getByRole('textbox').nth(p).fill(ok[0]);
    return;
  }
  const slots = q.answer.split('|');
  if (q.kind === 'set' && q.select) {
    for (const [p, value] of slots.entries()) await body.getByRole('combobox').nth(p).selectOption(value);
    return;
  }
  for (const [p, value] of slots.entries()) {
    if (q.kind === 'letters') await body.getByRole('textbox').nth(p).fill(value);
    else await body.locator(q.kind === 'single' ? 'input[type=radio]' : `input[name="${q.id}-${p}"]`).nth(Number(value)).check();
  }
};

for (const [examId, width, id = 'full-1'] of [['gmat', 1280], ['gre', 390], ['dmat', 390], ['gmat', 360], ['sat', 1280], ['sat', 390], ['act', 1280], ['act', 390], ['ielts', 1280], ['ielts', 390], ['toefl', 1280], ['toefl', 390], ['german', 1280, 'a1-full-1'], ['german', 390, 'a1-full-1'], ['german', 1280, 'b1-full-1'], ['german', 390, 'b1-full-1'], ['japanese', 1280, 'n5-full-1'], ['japanese', 390, 'n5-full-1'], ['japanese', 1280, 'n3-full-1'], ['japanese', 390, 'n3-full-1']] as [string, number, string?][]) {
  test(`${examId} ${id} mock at ${width}px: every right answer scores and nothing is cut off`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 800 });
    await fakeVoices(page, ['en-GB', 'en-US', 'de-DE', 'ja-JP']);
    const mock = MOCKS.find((m) => m.examId === examId && m.id === id)!;
    await begin(page, `/exam-prep/${examId}/mock/${id}`);
    for (const [n, section] of mock.sections.entries()) {
      if (n) {
        if (mock.break && !mock.break.optional && mock.break.after.includes(n)) await page.getByRole('button', { name: 'End the break' }).click();
        await page.getByRole('button', { name: 'Start section' }).click();
      }
      for (const [i, q] of section.questions.entries()) {
        if (q.audio?.first) {
          await expect(page.locator('.mt-pane input')).toHaveCount(0);
          await page.getByRole('button', { name: 'Play the recording' }).click();
        }
        await answerRight(page, q);
        // The chart, tables and options must fit the window. A wide table may scroll inside its own box.
        expect(await page.evaluate(() => [...document.querySelectorAll('.mt-body, .mt-pane, .mt-source')].filter((e) => e.scrollWidth > e.clientWidth + 1).length), q.id).toBe(0);
        await page.locator('.mt-bottom .mt-btn--main').click();
        if (i < section.questions.length - 1) await expect(page.locator('.mt-bottom')).toContainText(new RegExp(`Questions? ${firstNumber(section, i + 1)} `));
      }
      if (!section.oneWay) await page.getByRole('button', { name: n < mock.sections.length - 1 ? 'End section' : 'Finish test' }).click();
    }
    const total = sizeOfAll(mock.sections.flatMap((s) => s.questions).filter(isMarked));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${total} of ${total} correct`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test('optional sections can be left out, and a half-right set gives half the marks', async ({ page }) => {
  await page.goto('/exam-prep/act/mock/full-1');
  await page.getByRole('checkbox', { name: 'Include Science' }).uncheck();
  await page.getByRole('checkbox', { name: 'ready to follow these rules' }).check();
  await page.getByRole('button', { name: 'Start in full screen' }).click();
  await expect(page.getByText('section 1 of 4')).toBeVisible();

  await fakeVoices(page, ['en-GB']);
  page.on('dialog', (d) => d.accept());
  await begin(page, '/exam-prep/ielts/mock/full-1');
  await page.getByRole('textbox', { name: 'Question 1', exact: true }).fill('bradwell');
  await page.getByRole('textbox', { name: 'Question 2', exact: true }).fill('12');
  await page.getByRole('button', { name: 'All questions' }).click();
  await expect(page.getByText('2 of 10 answered')).toBeVisible();
  await page.getByRole('button', { name: 'End test' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'End test' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('1 of 80 correct');
});

test('a quarter of each section is free, and locked lessons carry no material', () => {
  for (const exam of EXAMS) {
    for (const section of exam.sections) {
      const lessons = lessonsFor(exam.id, section);
      const shown = lockLessons(lessons);
      const open = shown.filter((l) => !l.locked);
      const where = `${exam.id}/${section.id}`;
      expect(open.length / lessons.length, where).toBeLessThanOrEqual(0.25);
      expect(open.length, where).toBe(Math.floor(lessons.length / 4));
      for (const [i, l] of shown.entries()) {
        expect(l.key).toBe(lessons[i].key);
        if (l.locked) expect([l.video, l.notes], l.key).toEqual([undefined, undefined]);
      }
    }
    const { freeMocks, paidMocks, notes, openNotes } = kitFacts(exam);
    expect(openNotes / notes, `${exam.id} notes`).toBeGreaterThan(0.15);
    expect(openNotes / notes, `${exam.id} notes`).toBeLessThanOrEqual(0.3);
    expect(freeMocks.every((m) => m.name.includes('short')) && freeMocks.length > 0, exam.id).toBe(true);
    expect(paidMocks.every((m) => m.name.includes('full')) && paidMocks.length > 0, exam.id).toBe(true);
  }
});

test('without the kit, no locked video, note or question reaches the browser', async ({ request, playwright, baseURL }) => {
  const visitor = await playwright.request.newContext({ baseURL });
  for (const exam of EXAMS) {
    for (const mock of MOCKS.filter((m) => m.examId === exam.id)) {
      const body = await (await visitor.get(`/exam-prep/${exam.id}/mock/${mock.id}`)).text();
      const probe = mock.sections.flatMap((s) => s.questions).filter((q) => q.explain.length > 30).map((q) => JSON.stringify(q.explain.slice(0, 25)).slice(1, -1).replaceAll('"', '\\"'));
      expect(probe.some((t) => body.includes(t)), `${exam.id}/${mock.id}`).toBe(!!mock.free);
    }
    const section = exam.sections[0];
    const lessons = lessonsFor(exam.id, section);
    const hidden = lockLessons(lessons).flatMap((l, i) => (l.locked && lessons[i].video ? [lessons[i].video!.youtubeId] : []));
    const seen = lockLessons(lessons).flatMap((l) => (l.video ? [l.video.youtubeId] : []));
    const url = `/exam-prep/${exam.id}/${section.id}`;
    const page = await (await visitor.get(url)).text();
    expect(hidden.filter((id) => page.includes(id) && !seen.includes(id)), url).toEqual([]);
    expect(seen.filter((id) => !page.includes(id)), url).toEqual([]);
  }
  // The kit cookie opens its own kit only.
  const gmat = await request.get('/exam-prep/gmat/mock/full-1', { headers: { cookie: 'clarvo_mock_kits=gmat' } });
  expect(await gmat.text()).not.toContain('id="unlock"');
  const sat = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { cookie: 'clarvo_mock_kits=gmat' } });
  expect(await (await sat.get('/exam-prep/sat/mock/full-1')).text()).toContain('id="unlock"');
  expect((await visitor.post('/api/exam-prep/mock-checkout', { data: { exam: 'nope' } })).status()).toBe(400);
  expect((await visitor.post('/api/exam-prep/mock-checkout', { data: { exam: 'gmat' }, headers: { origin: 'https://example.com' } })).status()).toBe(403);
});

for (const width of [1280, 390]) {
  test(`buying a kit with the demo payment at ${width}px`, async ({ page, context }) => {
    await context.clearCookies();
    await page.setViewportSize({ width, height: 844 });
    const fits = async (where: string) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), where).toBeLessThanOrEqual(0);

    await page.goto('/exam-prep');
    await expect(page.getByRole('link', { name: 'See the GMAT kit' })).toBeVisible();
    await fits('overview');

    await page.goto('/exam-prep/gmat/quant');
    await expect(page.getByText('19 of 79 lessons here are free.')).toBeVisible();
    await fits('section');
    await page.goto('/exam-prep/gmat/quant?lesson=remainders-and-units-digits-revision');
    await expect(page.getByRole('dialog')).toContainText('This lesson is in the full kit.');
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Mark as done' })).toHaveCount(0);
    await page.getByRole('dialog').getByRole('link', { name: 'Unlock the kit for ₹500' }).click();
    await expect(page).toHaveURL(/\/exam-prep\/gmat#unlock$/);
    await expect(page.getByRole('button', { name: 'Unlock for ₹500' })).toBeInViewport();
    await fits('kit');

    await page.getByRole('link', { name: 'Unlock this mock' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('GMAT full mock 1');
    await expect(page.locator('.ep-price')).toContainText('₹1,000');
    await fits('locked mock');
    await page.getByRole('button', { name: 'Unlock for ₹500' }).click();
    const checkout = page.getByRole('dialog', { name: 'Checkout' });
    await expect(checkout).toContainText('No money is taken');
    await checkout.getByRole('button', { name: 'Pay ₹500 (demo)' }).click();
    await expect(page.getByRole('button', { name: 'Start in full screen' })).toBeVisible();

    await page.goto('/exam-prep/gmat');
    await expect(page.getByText('The full GMAT kit is open in this browser.')).toBeVisible();
    await expect(page.locator('#unlock')).toHaveCount(0);
    await page.goto('/exam-prep/gre');
    await expect(page.locator('#unlock')).toHaveCount(1);
  });
}
