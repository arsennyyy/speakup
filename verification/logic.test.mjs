import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { audioManifest, lessons, oral, questions } from '../src/content.mjs';
import { coachingManifest, compareWords, diagnose, feedback, feedbackAudio, followUp } from '../src/coach.mjs';
import { baseline, questionTopics, routeAudio, topics } from '../src/route-content.mjs';
import { newRoute, nextRouteLesson, recordRouteLesson, routeEvidence, routeStats } from '../src/route.mjs';
import { turnTiming } from '../src/turn-timing.mjs';
import { language, localizedSpeech, setLanguage, t } from '../src/i18n.mjs';
import { testQuestion, conversation } from '../src/views.mjs';

test('diagnostic distinguishes supported bands and picks an existing lesson', () => {
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];
  for (let band = 0; band < levels.length; band++) {
    const answers = questions.map((item, index) => index < (band + 1) * 4 ? item.correct : -1);
    const result = diagnose(answers, []);
    assert.equal(result.level, levels[band]);
    assert.equal(result.correct, (band + 1) * 4);
    assert.ok(lessons.some(lesson => lesson.id === result.recommended));
  }
  assert.equal(diagnose(questions.map(() => -1), []).level, 'До A1');
  assert.equal(diagnose(questions.map((item, i) => i >= 16 ? item.correct : -1), []).level, 'До A1');
});

test('speaking is tracked separately and highlights specific test weaknesses', () => {
  const answers = questions.map((item, i) => i < 12 && item.skill !== 'listening' ? item.correct : -1);
  const result = diagnose(answers, [{ mode: 'voice', corrections: 1, missing: 2 }]);
  assert.equal(result.level, 'B1');
  assert.equal(result.mainIssue, 'listening');
  assert.deepEqual(result.spoken, { count: 1, rules: 1, goals: 2 });
  assert.equal(diagnose(answers, [{ mode: 'text', corrections: 2, missing: 1 }]).spoken, null);
});

test('coach explains an error and does not flag the equivalent indirect question', () => {
  const step = lessons[0].turns[2];
  const mistake = feedback("How much it is?", step);
  assert.equal(mistake.corrections[0].replacement, 'How much is it?');
  assert.match(mistake.corrections[0].explanation, /сначала/);
  assert.deepEqual(mistake.missing, []);
  assert.equal(feedbackAudio(mistake, 'coffee-2').length, 2);
  assert.equal(feedback('Could you tell me how much it is?', step).corrections.length, 0);
  assert.equal(feedback('Thank you.', step).missing.length, 1);
  assert.equal(feedback('Could you tell me how long it takes?', oral[0]).corrections.length, 0);
});

test('valid authored answers pass the dialogue checks and branching varies the reply', () => {
  for (const step of [...lessons.flatMap(lesson => lesson.turns), ...oral]) {
    const result = feedback(step.sample, step);
    assert.equal(result.corrections.length, 0, step.sample);
    assert.equal(result.missing.length, 0, step.sample);
  }
  assert.equal(followUp(lessons[0].turns[3], 'For here, please.'), 0);
  assert.equal(followUp(lessons[0].turns[3], 'To go, please.'), 1);
});

test('word alignment preserves matches after insertions and tracks replacements', () => {
  const result = compareWords('I was wondering if you could help me.', 'Um, I was wondering if you can help me.');
  assert.equal(result.matched, 7);
  assert.deepEqual(result.extras, ['um']);
  assert.deepEqual(result.words[5], { expected: 'could', actual: 'can' });
});

test('all scripted lines have bundled voice recordings', async () => {
  const dialogue = Object.fromEntries(Object.keys(audioManifest()).map(key => [key, ['en']]));
  for (const [key, [language]] of Object.entries({ ...dialogue, ...coachingManifest(), ...routeAudio() })) {
    const wav = await readFile(new URL(`../assets/audio-neural/${key}.wav`, import.meta.url));
    assert.ok(wav.length > 10_000, key);
    assert.equal(wav.readUInt32LE(24), language === 'ru' ? 48000 : 24000, key);
    if (language === 'ru') {
      const localized = await readFile(new URL(`../assets/audio-neural/${key}-en.wav`, import.meta.url));
      assert.ok(localized.length > 10_000, key);
      assert.equal(localized.readUInt32LE(24), 24000, key);
    }
  }
});

test('English switches questions, tasks and correction clips without changing English dialogue audio', () => {
  setLanguage('en');
  try {
    assert.equal(language(), 'en');
    assert.equal(t('Уровень {0}', ['A2']), 'Level A2');
    questions.forEach((_, index) => assert.doesNotMatch(testQuestion(index, undefined), /[а-яё]/i));
    for (const lesson of lessons) {
      const voice = { phase: 'idle' };
      for (let step = 0; step < lesson.turns.length; step++) {
        assert.doesNotMatch(conversation(lesson, { step, history: [] }, voice), /[а-яё]/i);
      }
    }
    assert.deepEqual(localizedSpeech(['voice-again', 'coach-rule-10', 'coach-example-10', 'coffee-0'], 'en'),
      ['voice-again-en', 'coach-rule-10-en', 'coach-example-10', 'coffee-0']);
  } finally {
    setLanguage('ru');
  }
  assert.equal(t('Уровень {0}', ['A2']), 'Уровень A2');
});

test('all adaptive examples satisfy the skill being practiced', () => {
  assert.equal(questionTopics.length, questions.length);
  for (const key of questionTopics) assert.ok(topics[key], key);
  for (const step of [...Object.values(topics).flatMap(topic => topic.turns), ...baseline]) {
    const result = feedback(step.sample, step);
    assert.deepEqual(result.corrections, [], step.sample);
    assert.deepEqual(result.missing, [], step.sample);
  }
});

test('entry answers and observed voice errors form different priorities', () => {
  const past = questions.map((item, index) => index === 4 ? -1 : item.correct);
  const first = newRoute(diagnose(past, []), past);
  assert.equal(first.focus[0], 'past');
  assert.equal(nextRouteLesson(first).kind, 'baseline');
  const speaking = [{ mode: 'voice', rules: [32], corrections: 1, missing: 0 }];
  const second = newRoute(diagnose(past, speaking), past, speaking);
  assert.equal(second.focus[0], 'duration');
  assert.equal(nextRouteLesson(second).kind, 'practice');
});

test('route reuses skills in fresh situations and only attests independent mini-checks', () => {
  const answers = questions.map((q, index) => index < 8 ? q.correct : -1);
  const speech = [{ mode: 'voice', corrections: 0, missing: 0 }];
  let route = newRoute(diagnose(answers, speech), answers, speech);
  assert.equal(route.focus.length, 2);
  const first = nextRouteLesson(route);
  assert.equal(first.kind, 'practice');
  const evidence = (lesson, mode, help = false) => lesson.turns.map(step =>
    routeEvidence(step, feedback(step.sample, step), { mode }, help));
  route = recordRouteLesson(route, first, evidence(first, 'text'));
  assert.equal(routeStats(route, first.key).evidence, 0);
  const second = nextRouteLesson(route);
  assert.notEqual(first.key, second.key);
  route = recordRouteLesson(route, second, evidence(second, 'voice'));
  const third = nextRouteLesson(route);
  assert.equal(third.key, first.key);
  assert.notEqual(third.turns[0].variant, first.turns[0].variant);
  route = recordRouteLesson(route, third, evidence(third, 'voice'));
  const checkup = nextRouteLesson(route);
  assert.equal(checkup.kind, 'check');
  assert.ok(checkup.turns.every(step => step.variant === 3));
  const firstCheck = evidence(checkup, 'voice');
  firstCheck[1] = evidence(checkup, 'voice', true)[1];
  route = recordRouteLesson(route, checkup, firstCheck);
  assert.deepEqual(route.attested, [firstCheck[0].topic]);
  assert.equal(route.focus[0], firstCheck[1].topic);
  assert.equal(routeStats(route, firstCheck[1].topic).evidence, 0);
  assert.equal(nextRouteLesson(route).kind, 'practice');
});

test('turn timing tolerates a short pause and stops when the speaker is done', () => {
  const detect = turnTiming();
  for (let t = 0; t <= 900; t += 20) assert.equal(detect(t < 300 ? .002 : .023, t), null);
  for (let t = 920; t <= 1800; t += 20) assert.equal(detect(.002, t), null);
  for (let t = 1820; t <= 2340; t += 20) assert.equal(detect(.018, t), null);
  assert.equal(detect(.002, 3460), null);
  assert.equal(detect(.002, 3500), 'finished');
  const quiet = turnTiming();
  quiet(.001, 0);
  assert.equal(quiet(.002, 12_001), 'timeout');
});

test('local Whisper accepts a WAV over stdin without writing a recording file', async () => {
  const runtime = new URL('../runtime/', import.meta.url);
  const sample = await readFile(new URL('./mic-fixture-neural.wav', import.meta.url));
  const exe = decodeURIComponent(new URL('whisper-cli.exe', runtime).pathname).slice(1);
  const outcome = spawnSync(exe, [
    '-m', 'ggml-base.en-q5_1.bin', '-f', '-', '-nt', '-np', '-ng', '-t', '4', '-of', 'speakup',
  ], { cwd: runtime, input: sample, encoding: 'utf8' });
  assert.equal(outcome.status, 0, outcome.stderr || outcome.error?.message);
  assert.match(outcome.stdout, /coffee,? please/i);
});
