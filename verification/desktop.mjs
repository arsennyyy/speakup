import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron as electron } from 'playwright-core';
import { questions } from '../src/content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packaged = process.argv.includes('--packaged');
const profile = path.join(root, 'verification', `${packaged ? 'packaged' : 'source'}-${Date.now()}`);
await mkdir(profile, { recursive: true });

function launch() {
  const args = [
    '--use-fake-device-for-media-stream',
    `--use-file-for-fake-audio-capture=${path.join(root, 'verification', 'mic-fixture-neural.wav')}%noloop`,
  ];
  return electron.launch({
    executablePath: packaged ? process.env.SPEAKUP_TEST_EXE || path.join(root, 'SpeakUp-win32-x64', 'SpeakUp.exe')
      : path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe'),
    args: packaged ? args : [root, ...args],
    cwd: root,
    env: { ...process.env, SPEAKUP_DATA_DIR: profile },
    timeout: 25_000,
  });
}

const problems = [];
const externalRequests = [];
const check = async (window, expected) => {
  await window.getByRole('heading', { name: expected, exact: true }).waitFor();
};

async function attemptSpeech(window) {
  await window.getByRole('button', { name: 'Говорить', exact: true }).click();
  await window.getByRole('button', { name: 'Остановить и разобрать', exact: true }).waitFor({ timeout: 7000 });
  await new Promise(resolve => setTimeout(resolve, 4150));
  const started = Date.now();
  await window.getByRole('button', { name: 'Остановить и разобрать', exact: true }).click();
  await window.getByText('Распознанный ответ', { exact: true }).waitFor({ timeout: 15_000 });
  assert.match(await window.locator('.message.you').textContent(), /coffee/i);
  return Date.now() - started;
}

let app = await launch();
try {
  const window = await app.firstWindow();
  window.on('pageerror', error => problems.push(error.message));
  window.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
  window.on('request', request => { if (/^https?:/i.test(request.url())) externalRequests.push(request.url()); });
  await window.locator('.hero h1').waitFor();
  assert.equal(await window.evaluate(() => window.speakup.speechStatus()), true);
  assert.equal(await window.evaluate(() => document.querySelector('.hero-art').complete), true);
  await window.evaluate(() => document.fonts.ready);
  await window.screenshot({ path: path.join(root, 'verification', 'home.png') });
  const languagePicker = window.locator('#interface-language');
  await languagePicker.selectOption('en');
  assert.equal(await window.locator('html').getAttribute('lang'), 'en');
  await window.getByRole('button', { name: 'Check my level' }).waitFor();
  await window.screenshot({ path: path.join(root, 'verification', 'home-en.png') });

  await window.getByRole('button', { name: 'Check my level' }).click();
  await check(window, 'Placement test');
  await window.getByRole('button', { name: 'Start test' }).click();
  await window.locator('[data-action="option"][data-index="1"]').click();
  await languagePicker.selectOption('ru');
  assert.equal(await window.locator('[data-action="option"][data-index="1"]').getAttribute('aria-pressed'), 'true');
  for (let index = 0; index < questions.length; index++) {
    const question = questions[index];
    if (index === 2) await window.getByRole('button', { name: 'Послушать запись' }).click();
    if (index < 12 && question.skill !== 'listening') {
      await window.locator(`[data-action="option"][data-index="${question.correct}"]`).click();
      await window.getByRole('button', { name: 'Дальше', exact: true }).click();
    } else await window.getByRole('button', { name: 'Не знаю', exact: true }).click();
  }
  await check(window, 'Устная часть');
  await window.getByRole('button', { name: 'Пропустить устную часть' }).click();
  await check(window, 'Результат теста');
  assert.equal(await window.locator('.result-level').textContent(), 'B1');
  assert.match(await window.locator('.focus-report').textContent(), /Аудирование/);
  await window.screenshot({ path: path.join(root, 'verification', 'result.png') });

  await window.evaluate(() => {
    window.playedSpeech = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      window.playedSpeech.push(this.src);
      return play.apply(this, args);
    };
  });
  await window.getByRole('button', { name: 'Открыть мой маршрут' }).click();
  await check(window, 'Мой маршрут');
  await window.getByRole('button', { name: 'Продолжить занятие' }).click();
  await check(window, 'Голосовая разминка');
  await window.getByRole('button', { name: 'Начать голосовой диалог' }).click();
  await window.locator('[data-phase="recording"]').waitFor({ timeout: 15_000 });
  await window.screenshot({ path: path.join(root, 'verification', 'live.png') });
  await window.locator('[data-phase="working"]').waitFor({ timeout: 15_000 });
  const autoStoppedAt = Date.now();
  await window.locator('[data-phase="coach"]').waitFor({ timeout: 15_000 });
  const liveLatency = Date.now() - autoStoppedAt;
  await check(window, 'Занятие завершено');
  const spokenClips = await window.evaluate(() => window.playedSpeech);
  assert.ok(spokenClips.some(clip => clip.includes('/audio-neural/coach-route-baseline-0-0.wav')));
  assert.ok(spokenClips.some(clip => clip.includes('/audio-neural/route-baseline-1.wav')));
  await window.getByRole('button', { name: 'К маршруту' }).click();
  assert.match(await window.locator('.route-hero h2').textContent(), /Связный устный ответ/);
  await window.screenshot({ path: path.join(root, 'verification', 'route.png') });

  await window.getByRole('button', { name: 'Диалоги', exact: true }).click();
  await window.locator('.lesson-card[data-id="coffee"]').click();
  await check(window, 'В кофейне');
  const speechLatency = await attemptSpeech(window);
  await window.getByRole('button', { name: 'Дальше', exact: true }).click();
  await window.getByRole('button', { name: 'Ответить текстом' }).click();
  await window.getByRole('textbox').fill('A medium, please.');
  await window.getByRole('button', { name: 'Разобрать ответ' }).click();
  await window.getByRole('button', { name: 'Дальше', exact: true }).click();
  await window.getByRole('button', { name: 'Ответить текстом' }).click();
  await window.getByRole('textbox').fill('How much it is?');
  await window.getByRole('button', { name: 'Разобрать ответ' }).click();
  assert.match(await window.locator('.correction').textContent(), /How much is it\?/);
  await languagePicker.selectOption('en');
  assert.match(await window.locator('.correction').textContent(), /direct question/);
  await window.getByRole('button', { name: 'Play or stop spoken feedback' }).click();
  await window.waitForFunction(() => window.playedSpeech.some(clip => clip.includes('/coach-rule-10-en.wav')));
  await languagePicker.selectOption('ru');
  await window.screenshot({ path: path.join(root, 'verification', 'dialogue.png') });
  await window.getByRole('button', { name: 'Исправить текст' }).click();
  await window.getByRole('textbox').fill('How much is it?');
  await window.getByRole('button', { name: 'Разобрать ответ' }).click();
  assert.equal(await window.locator('.correction').count(), 0);
  await window.getByRole('button', { name: 'Дальше', exact: true }).click();
  await window.getByRole('button', { name: 'Ответить текстом' }).click();
  await window.getByRole('textbox').fill('To go, please.');
  await window.getByRole('button', { name: 'Разобрать ответ' }).click();
  await window.getByRole('button', { name: 'Дальше', exact: true }).click();
  await check(window, 'Диалог завершён');
  assert.match(await window.locator('.sample').textContent(), /put a lid on it/);

  await window.getByRole('button', { name: 'Произношение', exact: true }).click();
  await window.locator('.drill-card[data-id="coffee"]').click();
  await check(window, 'Вежливая просьба');
  await window.getByRole('button', { name: 'Говорить', exact: true }).click();
  await window.getByRole('button', { name: 'Остановить и разобрать' }).waitFor();
  await new Promise(resolve => setTimeout(resolve, 4150));
  await window.getByRole('button', { name: 'Остановить и разобрать' }).click();
  await window.getByText(/Распознано \d+ из \d+ слов/).waitFor({ timeout: 15_000 });
  assert.ok(await window.locator('.word-row .different').count());
  await window.getByRole('button', { name: 'Завершить' }).click();
  await check(window, 'Мой прогресс');
  assert.match(await window.locator('.history-list').textContent(), /Вежливая просьба/);
  await languagePicker.selectOption('en');
  await app.close();
  app = await launch();
  const reopened = await app.firstWindow();
  assert.equal(await reopened.locator('#interface-language').inputValue(), 'en');
  await reopened.getByRole('button', { name: 'My progress', exact: true }).click();
  assert.match(await reopened.locator('.history-list').textContent(), /At the café/);
  assert.match(await reopened.locator('.stat-grid').textContent(), /B1/);
  assert.match(await reopened.locator('.history-list').textContent(), /Speaking warm-up/);
  await reopened.getByRole('button', { name: 'My learning path', exact: true }).first().click();
  assert.match(await reopened.locator('.route-hero h2').textContent(), /Making a complete spoken reply/);
  assert.deepEqual(problems, []);
  assert.deepEqual(externalRequests, []);
  console.log(`Verified ${packaged ? 'packaged executable' : 'source'}: adaptive route, hands-free turns, spoken correction (${liveLatency} ms after automatic stop), manual capture (${speechLatency} ms), branching, drill, persistence, no HTTP requests.`);
} finally {
  await app.close();
}
