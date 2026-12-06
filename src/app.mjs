import { language, localizedSpeech, setLanguage, t } from './i18n.mjs';
import { drills, lessons, oral, questions } from './content.mjs';
import { compareWords, diagnose, feedback, feedbackAudio, followUp, spokenCorrection } from './coach.mjs';
import { beginRecording } from './recorder.mjs';
import { newRoute, nextRouteLesson, recordRouteLesson, routeEvidence } from './route.mjs';
import { turnTiming } from './turn-timing.mjs';
import * as view from './views.mjs';

const storage = 'speakup/profile/v1';
const initial = { result: null, lastAnswers: [], history: [], draft: null, narrate: true, route: null, language: 'ru' };
function readProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(storage));
    if (saved && Array.isArray(saved.history)) return { ...initial, ...saved };
  } catch (error) {
    console.warn('Could not read the local profile', error);
  }
  return { ...initial, history: [] };
}

const profile = readProfile();
setLanguage(profile.language);
document.documentElement.lang = language();
if (profile.result && !profile.route) profile.route = newRoute(profile.result, profile.lastAnswers);
const root = document.querySelector('#shell');
let screen = 'home';
let practice = null;
let selected;
let engineReady;
let activeSound;
let recorder;
let recordTimer;
let token = 0;
let notice = '';
const voice = { phase: 'idle', typing: false, error: '', mode: 'text', allowTyping: true };

function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(profile));
  } catch (error) {
    console.error('Could not save the local profile', error);
    notice = 'Не удалось сохранить прогресс. Проверь доступ к папке profile на диске D.';
  }
}

function activePage() {
  switch (screen) {
    case 'diagnostic': return ['diagnostic', profile.result && !profile.draft ? view.results(profile) : view.diagnosticIntro(profile.draft, profile.result)];
    case 'test-intro': return ['diagnostic', view.diagnosticIntro(profile.draft, profile.result)];
    case 'test': return ['diagnostic', view.testQuestion(profile.draft.index, selected)];
    case 'oral': return ['diagnostic', view.conversation(null, practice, voice, true)];
    case 'result': return ['diagnostic', view.results(profile)];
    case 'lessons': return ['lessons', view.library(profile)];
    case 'lesson': return [practice.item.kind ? 'route' : 'lessons', view.conversation(practice.item, practice, voice)];
    case 'route': return ['route', view.learningRoute(profile, nextRouteLesson(profile.route))];
    case 'completed': return [practice.item.kind ? 'route' : 'lessons', view.completed(practice.item, practice)];
    case 'drills': return ['drills', view.drillLibrary(profile)];
    case 'drill': return ['drills', view.practice(practice.item, practice, voice)];
    case 'progress': return ['progress', view.progress(profile)];
    default: return ['home', view.home(profile)];
  }
}

function render(focus = false, goTop = false) {
  const y = window.scrollY;
  const [route, page] = activePage();
  root.innerHTML = view.shell(route, page, engineReady) + (notice ? `<div class="toast" role="status">${view.escape(t(notice))}</div>` : '');
  if (!goTop) window.scrollTo(0, y);
  else window.scrollTo(0, 0);
  if (focus) document.querySelector('#main h1')?.focus({ preventScroll: true });
}

function releaseAttempt() {
  if (practice?.attempt?.url) URL.revokeObjectURL(practice.attempt.url);
  if (practice) {
    practice.attempt = null;
    practice.edit = '';
  }
}

function stopSound() {
  if (activeSound) {
    activeSound.audio.pause();
    activeSound = null;
  }
}

async function play(id, rate = 1, source = null, onEnd, group) {
  if (voice.phase === 'recording' || voice.phase === 'starting') return;
  const key = `${id}:${rate}`;
  if (activeSound?.key === key) {
    stopSound();
    return;
  }
  stopSound();
  const audio = new Audio(source || new URL(`../assets/audio-neural/${id}.wav`, import.meta.url).href);
  audio.playbackRate = rate;
  const sound = { audio, key, group };
  activeSound = sound;
  audio.addEventListener('ended', () => {
    if (activeSound !== sound) return;
    activeSound = null;
    onEnd?.();
  });
  try {
    await audio.play();
  } catch (error) {
    if (activeSound !== sound) return;
    activeSound = null;
    console.warn('Could not play audio', error);
    notice = 'Не удалось воспроизвести звук. Проверь устройство вывода в Windows.';
    if (group === 'live') stopLive();
    else render();
  }
}

function resetVoice() {
  token++;
  clearTimeout(recordTimer);
  if (recorder) {
    const current = recorder;
    recorder = null;
    void current.finish().catch(error => console.warn('Could not release microphone', error));
  }
  Object.assign(voice, {
    phase: 'idle', typing: false, error: '', mode: 'text', allowTyping: screen === 'lesson' && !practice?.item?.kind,
    canNarrate: screen === 'lesson' || screen === 'oral', narrate: profile.narrate,
  });
}

function navigate(page, item) {
  stopSound();
  releaseAttempt();
  screen = page;
  notice = '';
  if (page === 'lesson' || page === 'drill') {
    practice = { item, step: 0, history: [], hint: false, attempt: null, alternate: null, closing: null, voiceCount: 0,
      live: false, retries: 0, first: null, helped: false, evidence: [] };
  } else if (page === 'oral') {
    practice = { step: profile.draft.speaking.length, history: [], hint: false, attempt: null };
  } else if (page !== 'completed') {
    practice = null;
  }
  resetVoice();
  if (page === 'test') selected = profile.draft.answers[profile.draft.index];
  render(true, true);
  if (page === 'oral') void play(`oral-${practice.step}`);
}

function startTest(retake = false) {
  if (!profile.draft || retake) profile.draft = { index: 0, answers: [], speaking: [], phase: 'quiz' };
  save();
  navigate(profile.draft.phase === 'oral' ? 'oral' : 'test');
}

function saveAnswer(answer) {
  const draft = profile.draft;
  draft.answers[draft.index] = answer;
  if (draft.index === questions.length - 1) {
    draft.phase = 'oral';
    save();
    navigate('oral');
  } else {
    draft.index++;
    save();
    navigate('test');
  }
}

function finishTest() {
  profile.result = diagnose(profile.draft.answers, profile.draft.speaking);
  profile.lastAnswers = profile.draft.answers;
  profile.route = newRoute(profile.result, profile.lastAnswers, profile.draft.speaking);
  profile.draft = null;
  save();
  navigate('result');
}

function currentStep() {
  return screen === 'oral' ? oral[practice.step] : practice.item.turns[practice.step];
}

function stepKey() {
  if (screen === 'oral') return `oral-${practice.step}`;
  return currentStep().clip || `${practice.item.id}-${practice.step}`;
}

function speakSequence(clips, group, done) {
  const playlist = localizedSpeech(clips, language());
  const current = token;
  function next(index) {
    if (token !== current) return;
    if (index === playlist.length) done?.();
    else void play(playlist[index], 1, null, () => next(index + 1), group);
  }
  next(0);
}

function livePrompt() {
  voice.phase = 'partner';
  render();
  speakSequence([practice.alternate?.key || stepKey()], 'live', () => void record(true));
}

function startLive() {
  if (!practice || screen !== 'lesson') return;
  if (!engineReady) {
    voice.error = 'Распознавание недоступно. Запусти приложение из полной папки SpeakUp.';
    render();
    return;
  }
  stopSound();
  releaseAttempt();
  resetVoice();
  practice.live = true;
  livePrompt();
}

function stopLive() {
  stopSound();
  practice.live = false;
  resetVoice();
  render();
}

function liveFeedback(analysis) {
  const clips = spokenCorrection(analysis, stepKey());
  if (!clips.length) {
    advance();
    return;
  }
  voice.phase = 'coach';
  render();
  const retry = practice.retries === 0 && practice.item.kind !== 'check' && practice.item.kind !== 'baseline';
  if (retry) clips.push('voice-again');
  speakSequence(clips, 'live', () => {
    if (!retry) {
      advance();
      return;
    }
    practice.first = practice.item.kind
      ? routeEvidence(currentStep(), analysis, practice.attempt, practice.helped) : null;
    practice.retries++;
    void record(true);
  });
}

function narrateAttempt() {
  if (activeSound?.group === 'coach') {
    stopSound();
    return;
  }
  speakSequence(feedbackAudio(practice.attempt.analysis, stepKey()), 'coach');
}

function acceptAttempt(text, mode, audioUrl) {
  if (!/[a-z]{2}/i.test(text) || /[а-яё]/i.test(text)) {
    voice.error = 'Попробуй ответить короткой фразой на английском.';
    render();
    return false;
  }
  const analysis = screen === 'drill' ? null : feedback(text, currentStep());
  practice.attempt = { text, mode, url: audioUrl, analysis };
  voice.typing = false;
  voice.error = '';
  if (practice.live) {
    liveFeedback(analysis);
    return true;
  }
  render();
  requestAnimationFrame(() => document.querySelector('.feedback')?.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
  if (profile.narrate && mode === 'voice' && analysis) narrateAttempt();
  return true;
}

function recordError(error) {
  if (['NotAllowedError', 'PermissionDeniedError'].includes(error.name)) {
    return 'Windows не дала доступ к микрофону. В параметрах конфиденциальности разреши доступ классическим приложениям.';
  }
  if (error.name === 'NotFoundError') return 'Микрофон не найден. Подключи его и выбери устройство ввода в Windows.';
  return 'Не удалось открыть микрофон. Проверь устройство ввода в параметрах звука Windows.';
}

async function stopRecording(current, discard = false) {
  if (!recorder) return;
  clearTimeout(recordTimer);
  const target = recorder;
  recorder = null;
  voice.phase = 'working';
  render();
  try {
    const capture = await target.finish();
    if (token !== current) return;
    if (discard) {
      voice.error = 'Голос не обнаружен. Можно снова включить диалог.';
    } else if (!capture || capture.seconds < .35) {
      voice.error = 'Запись получилась слишком короткой. Скажи фразу и только потом останови запись.';
    } else if (capture.rms < .0016) {
      voice.error = 'Запись слишком тихая. Проверь устройство и громкость микрофона.';
    } else {
      const result = await window.speakup.recognize(capture.wav);
      if (token !== current) return;
      if (result.transcript) {
        const url = URL.createObjectURL(new Blob([capture.wav], { type: 'audio/wav' }));
        voice.phase = 'idle';
        if (acceptAttempt(result.transcript, 'voice', url)) return;
        URL.revokeObjectURL(url);
      } else {
        voice.error = result.error;
      }
    }
  } catch (error) {
    if (token !== current) return;
    console.warn('Could not analyze recording', error);
    voice.error = 'Не удалось разобрать запись. Попробуй ответить ещё раз.';
  }
  voice.phase = 'idle';
  render();
  if (practice.live) {
    voice.phase = 'coach';
    render();
    speakSequence(['voice-retry'], 'live', () => {
      practice.live = false;
      voice.phase = 'idle';
      render();
    });
  }
}

async function record(automatic = false) {
  if (!practice || !['drill', 'lesson', 'oral'].includes(screen)) return;
  if (voice.phase === 'recording') {
    await stopRecording(token);
    return;
  }
  if (!automatic && voice.phase !== 'idle') return;
  if (!engineReady) {
    voice.error = 'Распознавание недоступно. Запусти приложение из полной папки SpeakUp.';
    render();
    return;
  }
  stopSound();
  releaseAttempt();
  const current = ++token;
  voice.typing = false;
  voice.error = '';
  voice.phase = 'starting';
  render();
  const detect = automatic ? turnTiming() : null;
  try {
    const input = await beginRecording((value, rms, now) => {
      const gauge = document.querySelector('#voice-meter');
      if (gauge) gauge.value = value;
      if (detect && recorder && token === current) {
        const event = detect(rms, now);
        if (event) void stopRecording(current, event === 'timeout');
      }
    });
    if (token !== current) {
      await input.finish();
      return;
    }
    recorder = input;
    voice.phase = 'recording';
    recordTimer = setTimeout(() => void stopRecording(current), 45_000);
    render();
    document.querySelector('.record-button')?.focus({ preventScroll: true });
  } catch (error) {
    if (token !== current) return;
    console.warn('Could not open microphone', error);
    voice.phase = 'idle';
    voice.error = recordError(error);
    practice.live = false;
    render();
  }
}

function storeSession(type, item, voiceCount) {
  profile.history.unshift({ type, id: item.id, title: item.title, date: Date.now(), voiceCount });
  save();
}

function advance() {
  const attempt = practice.attempt;
  if (!attempt) return;
  if (screen === 'drill') {
    const result = compareWords(practice.item.text, attempt.text);
    storeSession('drill', practice.item, 1);
    navigate('progress');
    notice = t("Упражнение сохранено. Распознано слов: {0} из {1}.", [result.matched, result.words.length]);
    render();
    return;
  }
  const step = currentStep();
  if (screen === 'oral') {
    profile.draft.speaking.push({ mode: attempt.mode, corrections: attempt.analysis.corrections.length,
      missing: attempt.analysis.missing.length, rules: attempt.analysis.corrections.map(rule => rule.index) });
    save();
    if (practice.step === oral.length - 1) {
      finishTest();
      return;
    }
  }
  const lesson = practice.item;
  const branch = followUp(step, attempt.text);
  const choice = branch >= 0 ? { line: step.replies[branch][1], key: `${lesson.id}-${practice.step}-reply-${branch}` } : null;
  practice.history.push({ line: practice.alternate?.line || step.line, text: attempt.text, analysis: attempt.analysis });
  practice.voiceCount += Number(attempt.mode === 'voice');
  if (lesson?.kind) practice.evidence.push(practice.first || routeEvidence(step, attempt.analysis, attempt, practice.helped));
  if (screen === 'lesson' && practice.step === lesson.turns.length - 1) {
    practice.closing = choice;
    if (lesson.kind) profile.route = recordRouteLesson(profile.route, lesson, practice.evidence);
    storeSession(lesson.kind ? 'route' : 'lesson', lesson, practice.voiceCount);
    navigate('completed');
    void play(choice?.key || lesson.doneKey || `${lesson.id}-done`);
    return;
  }
  stopSound();
  releaseAttempt();
  resetVoice();
  practice.step++;
  practice.hint = false;
  practice.helped = false;
  practice.first = null;
  practice.retries = 0;
  practice.alternate = choice;
  render(true, true);
  if (practice.live) livePrompt();
  else void play(choice?.key || stepKey());
}

function submitText() {
  if (!practice || voice.phase !== 'idle' || !voice.typing) return;
  const text = document.querySelector('#answer-input')?.value.trim();
  if (text) acceptAttempt(text, voice.mode, practice.attempt?.url);
}

root.addEventListener('click', event => {
  const target = event.target.closest('button[data-action]');
  if (!target || target.disabled) return;
  const { action, id, index, audio, rate } = target.dataset;
  switch (action) {
    case 'home':
    case 'diagnostic':
    case 'test-intro':
    case 'lessons':
    case 'route':
    case 'drills':
    case 'progress': navigate(action); break;
    case 'result': if (profile.result) navigate(action); break;
    case 'lesson': navigate(action, lessons.find(lesson => lesson.id === id)); break;
    case 'route-lesson': {
      const lesson = nextRouteLesson(profile.route);
      if (lesson) navigate('lesson', lesson);
      break;
    }
    case 'drill': navigate(action, drills.find(drill => drill.id === id)); break;
    case 'start-test': startTest(); break;
    case 'retake': startTest(true); break;
    case 'option':
      selected = Number(index);
      render();
      document.querySelector(`.option[data-index="${index}"]`)?.focus({ preventScroll: true });
      break;
    case 'previous-question':
      profile.draft.index--;
      save();
      navigate('test');
      break;
    case 'skip-question': saveAnswer(-1); break;
    case 'next-question': if (selected >= 0) saveAnswer(selected); break;
    case 'skip-oral': finishTest(); break;
    case 'audio':
      if (practice?.item?.kind && Number(rate) < 1) practice.helped = true;
      void play(audio, Number(rate)); break;
    case 'record': void record(); break;
    case 'start-live': startLive(); break;
    case 'stop-live': stopLive(); break;
    case 'toggle-narration':
      profile.narrate = !profile.narrate;
      voice.narrate = profile.narrate;
      save();
      render();
      document.querySelector('[data-action="toggle-narration"]')?.focus({ preventScroll: true });
      break;
    case 'narrate': narrateAttempt(); break;
    case 'show-text':
      voice.typing = !voice.typing;
      voice.mode = 'text';
      render();
      document.querySelector('#answer-input')?.focus();
      break;
    case 'edit-text':
      stopSound();
      practice.edit = practice.attempt.text;
      voice.typing = true;
      voice.mode = practice.attempt.mode;
      render();
      document.querySelector('#answer-input')?.focus();
      break;
    case 'submit-text':
      if (document.querySelector('#answer-form')?.reportValidity()) submitText();
      break;
    case 'play-mine':
      if (practice.attempt?.url) void play('my-answer', 1, practice.attempt.url);
      break;
    case 'retry':
      stopSound();
      if (practice.item?.kind && !practice.first && practice.attempt) {
        practice.first = routeEvidence(currentStep(), practice.attempt.analysis, practice.attempt, practice.helped);
      }
      releaseAttempt();
      resetVoice();
      render();
      document.querySelector('.record-button')?.focus();
      break;
    case 'advance': advance(); break;
  }
});

root.addEventListener('input', ({ target }) => {
  if (target.id === 'answer-input') practice.edit = target.value;
});
root.addEventListener('change', ({ target }) => {
  if (target.id !== 'interface-language' || target.value === language()) return;
  setLanguage(target.value);
  profile.language = language();
  document.documentElement.lang = language();
  save();
  render();
  document.querySelector('#interface-language')?.focus({ preventScroll: true });
});
root.addEventListener('toggle', ({ target }) => {
  if (!practice) return;
  if (target.classList?.contains('hint')) {
    practice.hint = target.open;
    if (target.open) practice.helped = true;
  }
  if (target.classList?.contains('prompt-text') && target.open) practice.helped = true;
}, true);
root.addEventListener('submit', event => {
  if (event.target.id !== 'answer-form') return;
  event.preventDefault();
  submitText();
});
window.addEventListener('beforeunload', () => {
  stopSound();
  resetVoice();
  releaseAttempt();
});
render();
Promise.resolve(window.speakup?.speechStatus()).then(status => {
  engineReady = Boolean(status);
  if (screen === 'home') render();
}).catch(error => {
  engineReady = false;
  console.warn('Could not check the speech engine', error);
  if (screen === 'home') render();
});
