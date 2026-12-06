import { drills, lessons, oral, questions, skills } from './content.mjs';
import { compareWords } from './coach.mjs';
import { topics } from './route-content.mjs';
import { routeStats } from './route.mjs';
import paths from './icons.mjs';

export function escape(text = '') {
  return String(text).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths['audio-lines']}</svg>`;
}

const button = (text, action, graphic = '', style = 'primary', data = '') =>
  `<button type="button" class="button ${style}" data-action="${action}" ${data}>${text}${graphic ? icon(graphic, 18) : ''}</button>`;

const heading = (title, line = '') => `<header class="page-heading"><h1 tabindex="-1">${title}</h1>${line ? `<p>${line}</p>` : ''}</header>`;
const meter = (value, label) => `<progress value="${value}" max="100" aria-label="${label}"></progress>`;
const back = (text, action) => `<button type="button" class="back" data-action="${action}">${icon('arrow-left', 18)} ${text}</button>`;
const listen = (id, text = 'Послушать', rate = 1) => `<button type="button" class="listen" data-action="audio" data-audio="${id}" data-rate="${rate}">${icon('volume-2', 17)} <span>${text}</span></button>`;

const routes = [
  ['home', 'house', 'Главная'],
  ['diagnostic', 'clipboard-check', 'Тест на уровень'],
  ['route', 'target', 'Мой маршрут'],
  ['lessons', 'messages-square', 'Диалоги'],
  ['drills', 'mic', 'Произношение'],
  ['progress', 'chart-no-axes-column-increasing', 'Мой прогресс'],
];

export function shell(route, page, ready) {
  return `<div class="frame"><div class="dragbar"></div>
    <aside class="sidebar" aria-label="Навигация">
      <button class="brand" data-action="home" aria-label="SpeakUp, главная"><img src="../assets/brand.svg" alt="" width="43" height="43"><span>Speak<span>Up</span><small>ENGLISH STUDIO</small></span></button>
      <nav>${routes.map(([id, image, title]) =>
        `<button class="nav-link" data-action="${id}" ${route === id ? 'aria-current="page"' : ''} title="${title}">${icon(image)} <span>${title}</span></button>`).join('')}</nav>
      <section class="sidebar-bottom">
        <div class="local-badge"><span class="local-icon">${icon('mic', 17)}</span><div><strong>${ready === false ? 'Распознавание недоступно' : 'Голосовой тренажёр'}</strong><small>${ready === false ? 'Открой полную сборку' : 'Работает офлайн'}</small></div></div>
      </section>
    </aside>
    <main id="main">${page}</main></div>`;
}

function lessonCard(lesson, completed = false) {
  return `<button type="button" class="lesson-card" data-action="lesson" data-id="${lesson.id}">
    <span class="card-top"><span class="tile ${lesson.color}">${icon(lesson.icon, 24)}</span><span class="level-pill">${lesson.level}</span></span>
    <strong>${lesson.title}</strong><span class="lesson-description">${lesson.description}</span>
    <span class="card-footer">${completed ? `<span class="done-label">${icon('check', 15)} Пройдено</span>` : `<span>${lesson.turns.length} реплики</span>`}
    <span class="card-arrow">${icon('arrow-right', 17)}</span></span></button>`;
}

export function home(profile) {
  const { result, draft, history } = profile;
  const completed = new Set(history.filter(entry => entry.type === 'lesson').map(entry => entry.id));
  const featured = ['coffee', 'directions', result?.recommended || 'interview'];
  const ordered = [...new Set([...featured, 'interview', 'hotel'])].slice(0, 3);
  return `<div class="canvas home">
    <div class="home-top"><span>${icon('house', 17)} Главная</span>
      <button class="profile-chip" data-action="progress">${icon('activity', 17)} <span>${result ? `Уровень ${escape(result.level)}` : 'Мой прогресс'}</span>${icon('chevron-right', 15)}</button></div>
    <section class="hero">
      <div class="hero-copy"><span class="hero-kicker">${icon('sparkles', 17)} РАЗГОВОРНЫЙ АНГЛИЙСКИЙ</span>
      <h1 tabindex="-1">Давай говорить<br>по-английски<span>.</span></h1>
      <p>Отвечай вслух в повседневных ситуациях и получай объяснения сразу после ответа.</p>
      <div class="hero-actions">${result
        ? button('Мой маршрут', 'route', 'arrow-right') + button('К диалогам', 'lessons', '', 'light')
        : button(draft ? 'Продолжить тест' : 'Проверить уровень', 'diagnostic', 'arrow-right') + button('К диалогам', 'lessons', '', 'light')}</div></div>
      <img class="hero-art" src="../assets/hero-teal.png" alt="">
    </section>
    <section class="diagnostic-banner">
      <span class="tile sky">${icon(result ? 'target' : 'clipboard-check', 24)}</span>
      <div><h2>${result ? `Твой ориентир — ${escape(result.level)}` : draft ? 'Продолжи тест на уровень' : 'С чего начать?'}</h2>
      <p>${result ? (result.mainIssue ? `Фокус тренировки — ${skills[result.mainIssue]?.name.toLowerCase()}.` : 'Результаты и разбор доступны в профиле.') : 'Входной тест покажет примерный уровень и подскажет, что подтянуть.'}</p></div>
      ${button(result ? 'Разбор теста' : draft ? 'Продолжить' : 'Пройти тест', 'diagnostic', 'arrow-right', 'outline')}
    </section>
    <section class="lesson-section">
      <header class="section-title"><div><h2>Разговорная практика</h2><p>Выбери ситуацию и отвечай голосом.</p></div>${button('Все диалоги', 'lessons', 'arrow-right', 'link')}</header>
      <div class="lesson-grid">${ordered.map(id => lessonCard(lessons.find(lesson => lesson.id === id), completed.has(id))).join('')}</div>
    </section></div>`;
}

export function library(profile) {
  const recommended = profile.result?.recommended;
  const completed = new Set(profile.history.filter(entry => entry.type === 'lesson').map(entry => entry.id));
  return `<div class="canvas">
    ${heading('Разговорные диалоги', 'Послушай собеседника и ответь вслух. После каждой реплики ты увидишь разбор и пример ответа.')}
    ${recommended ? `<div class="soft-note">${icon('target')} <span>По результатам теста тебе подойдёт <strong>«${lessons.find(lesson => lesson.id === recommended).title}»</strong>.</span>${button('К уроку', 'lesson', 'arrow-right', 'link', `data-id="${recommended}"`)}</div>` : ''}
    <div class="lesson-grid">${lessons.map(lesson => lessonCard(lesson, completed.has(lesson.id))).join('')}</div>
    </div>`;
}

export function drillLibrary(profile) {
  const completed = new Set(profile.history.filter(entry => entry.type === 'drill').map(entry => entry.id));
  return `<div class="canvas">
    ${heading('Произношение', 'Послушай фразу, повтори её вслух и проверь, какие слова удалось разобрать.')}
    <div class="drill-list">${drills.map((drill, i) => `<button type="button" class="drill-card" data-action="drill" data-id="${drill.id}">
      <span class="tile ${['lavender', 'mint', 'peach', 'sky'][i % 4]}">${icon('audio-lines', 24)}</span>
      <span class="drill-item"><strong>${drill.title}</strong><span lang="en">${drill.text}</span></span>
      <span class="level-pill">${drill.level}</span>${completed.has(drill.id) ? icon('check', 17) : ''}<span class="card-arrow">${icon('arrow-right', 17)}</span>
    </button>`).join('')}</div>
    <div class="soft-note">${icon('info', 19)} <span>Совпадение слов показывает, что услышал распознаватель. Для работы над звучанием сравни свою запись с образцом.</span></div></div>`;
}

export function diagnosticIntro(hasDraft, prior) {
  return `<div class="canvas narrow">
    ${heading('Тест на уровень', 'Узнай примерный уровень и получи подборку разговорных упражнений.')}
    <section class="paper intro-card"><span class="tile sky big">${icon('clipboard-check', 31)}</span>
    <h2>Четыре навыка и две голосовые реплики</h2>
    <p>Двадцать вопросов от A1 до C1 проверят грамматику, лексику, аудирование и понимание текста. Затем сможешь ответить вслух на два вопроса.</p>
    <div class="intro-pills">${Object.values(skills).map(skill => `<span>${icon(skill.icon, 17)}${skill.name}</span>`).join('')}</div>
    <div class="button-row">${button(hasDraft ? 'Продолжить тест' : 'Начать тест', 'start-test', 'arrow-right')}${prior ? button('Последний результат', 'result', '', 'outline') : ''}</div>
    </section></div>`;
}

export function testQuestion(index, selected) {
  const q = questions[index];
  return `<div class="canvas narrow test-page">
    ${back('К тесту', 'test-intro')}
    ${heading('Тест на уровень')}
    <section class="paper question-card">
      <div class="quiz-status"><span class="tag">${icon(skills[q.skill].icon, 16)} ${skills[q.skill].name}</span><span>Вопрос ${index + 1} из ${questions.length}</span></div>
      ${meter(index / questions.length * 100, 'Прогресс теста')}
      <h2>${q.prompt}</h2>
      ${q.skill === 'listening' ? `<div class="audio-strip">${listen(`test-${index}`, 'Послушать запись')}${listen(`test-${index}`, 'Медленнее', .75)}</div>`
        : q.source ? `<p class="question-source" lang="en">${q.source}</p>` : ''}
      <div class="options" aria-label="Варианты ответа">
      ${q.options.map((option, i) => `<button type="button" class="option" data-action="option" data-index="${i}" aria-pressed="${selected === i}"><span>${'ABCD'[i]}</span>${option}${selected === i ? icon('check', 18) : ''}</button>`).join('')}
      </div>
      <div class="quiz-footer">${button('Не знаю', 'skip-question', '', 'link')}
      <div class="button-row">${index ? button('Назад', 'previous-question', '', 'outline') : ''}
      ${button(index === questions.length - 1 ? 'К устной части' : 'Дальше', 'next-question', 'arrow-right', 'primary', typeof selected !== 'number' ? 'disabled' : '')}</div></div>
    </section></div>`;
}

const issue = (result) => result.mainIssue ? skills[result.mainIssue] : null;

export function learningRoute(profile, next) {
  const route = profile.route;
  if (!route) return `<div class="canvas narrow">${heading('Мой маршрут')}
    <section class="paper intro-card"><span class="tile mint big">${icon('target', 30)}</span><h2>Начни с теста</h2>
    <p>По ответам SpeakUp подберёт две темы для голосовой практики. Следующие занятия будут зависеть от твоих ответов в диалогах.</p>
    <div class="button-row">${button('К тесту', 'diagnostic', 'arrow-right')}</div></section></div>`;
  return `<div class="canvas narrow">
    ${heading('Мой маршрут', 'Говори вслух и возвращайся к темам, которые пока даются сложнее.')}
    <section class="result-hero route-hero">
      <span class="tile mint">${icon(next?.kind === 'check' ? 'clipboard-check' : 'mic', 25)}</span>
      <div><h2>${next?.title || 'Маршрут пройден'}</h2><p>${next?.focus || 'Пройди тест заново, чтобы уточнить уровень.'}</p></div>
      ${next ? button(next.kind === 'check' ? 'Начать проверку' : 'Продолжить занятие', 'route-lesson', 'arrow-right') : button('К тесту', 'diagnostic', 'arrow-right')}
    </section>
    ${route.focus.length ? '<h2 class="route-heading">Текущий фокус</h2>' : ''}
    <div class="summary-grid">${route.focus.map(key => {
      const progress = routeStats(route, key);
      return `<section class="paper report route-topic"><span class="tag">${route.queue.find(entry => entry.key === key)?.reason || 'Разговорная практика'}</span>
      <h2>${topics[key].name}</h2><p>${topics[key].rule}</p>
      <div class="score-row"><span>Самостоятельно в разных ситуациях</span><strong>${Math.min(progress.evidence, 2)} / 2</strong>
      ${meter(Math.min(progress.evidence, 2) * 50, topics[key].name)}</div></section>`;
    }).join('')}</div>
    ${route.lastCheck ? `<section class="paper report"><h2>Последняя мини-проверка</h2>
      ${route.lastCheck.passed.length ? `<p>Подтверждено: ${route.lastCheck.passed.map(key => topics[key].name).join(', ')}.</p>` : ''}
      ${route.lastCheck.retry.length ? `<p>На повторение: ${route.lastCheck.retry.map(key => topics[key].name).join(', ')}.</p>` : ''}</section>` : ''}
    ${route.attested.length ? `<section class="paper report"><h2>Уже получается самостоятельно</h2><div class="intro-pills">${route.attested.map(key => `<span>${icon('check', 16)}${topics[key].name}</span>`).join('')}</div></section>` : ''}
    </div>`;
}

export function results(profile) {
  const { result, lastAnswers } = profile;
  const priority = issue(result);
  return `<div class="canvas narrow">
    ${heading('Результат теста', 'Ориентир от SpeakUp для выбора сложности заданий.')}
    <section class="result-hero">
      <div class="result-level">${escape(result.level)}</div>
      <div><h2>Твой примерный уровень</h2><p>${result.correct} из ${result.total} правильных ответов. Устная часть разбирается отдельно.</p></div>
      ${button('Пройти заново', 'retake', 'rotate-ccw', 'light')}
    </section>
    <div class="summary-grid">
      <section class="paper report"><h2>Навыки</h2><p>По вопросам текущей и ближайшей сложности.</p>
        ${result.focus.map(row => `<div class="score-row"><span>${icon(skills[row.key].icon, 18)} ${skills[row.key].name}</span><strong>${row.correct} / ${row.total}</strong>
        ${meter(row.correct / row.total * 100, skills[row.key].name)}</div>`).join('')}
      </section>
      <section class="paper report focus-report"><span class="tile lavender">${icon('target', 23)}</span><h2>${priority ? priority.name : 'Следующий шаг'}</h2>
        <p>${priority?.advice || 'Переходи к диалогам, чтобы применить английский в разговоре.'}</p>
        ${button('Открыть мой маршрут', 'route', 'arrow-right')}
      </section>
    </div>
    <section class="paper report"><h2>Устная часть</h2><p>${result.spoken
      ? `Голосовых ответов — ${result.spoken.count} из 2. ${result.spoken.rules ? `Замечаний по формулировкам — ${result.spoken.rules}.` : 'В проверенных конструкциях замечаний нет.'} ${result.spoken.goals ? 'На практике старайся раскрывать все части вопроса.' : 'Основные детали присутствуют в ответах.'}`
      : 'После пропуска устной части маршрут начнётся с короткой голосовой разминки.'}</p></section>
    ${lastAnswers?.length ? `<details class="paper report review"><summary>Посмотреть ответы на тест</summary>
    ${questions.map((q, index) => {
      const actual = lastAnswers[index];
      return `<div class="review-item">${icon(actual === q.correct ? 'check' : 'info', 19)}<div>
      <strong>${index + 1}. ${q.source || q.prompt}</strong>
      ${q.skill === 'listening' ? listen(`test-${index}`, 'Запись') : ''}
      <p>Твой ответ — ${q.options[actual] || 'пропущен'}. Верный — ${q.options[q.correct]}.</p><p>${q.reason}</p></div></div>`;
    }).join('')}</details>` : ''}</div>`;
}

function answerComposer(voice, value) {
  return `<section class="composer">
    <div class="voice-controls"><div class="record-box">
      <button type="button" class="record-button ${voice.phase === 'recording' ? 'recording' : ''}" data-action="record" aria-label="${voice.phase === 'recording' ? 'Остановить и разобрать' : 'Говорить'}" ${['starting', 'working'].includes(voice.phase) ? 'disabled' : ''}>
        ${icon(voice.phase === 'recording' ? 'square' : voice.phase === 'working' ? 'audio-lines' : 'mic', 27)}</button>
      <div><strong>${{ starting: 'Открываем микрофон…', recording: 'Запись идёт', working: 'Разбираем ответ…', idle: 'Говорить' }[voice.phase]}</strong>
      <div class="muted small">${voice.phase === 'recording' ? 'Нажми ещё раз, когда закончишь.' : 'Нажми на микрофон, чтобы ответить.'}</div></div>
    </div>${voice.phase === 'recording' ? '<meter id="voice-meter" min="0" max="1" value="0" aria-label="Громкость микрофона"></meter>' : ''}
      <div class="composer-options">${voice.canNarrate ? `<button type="button" class="listen" data-action="toggle-narration" aria-pressed="${voice.narrate}" title="Озвучивать разбор после голосового ответа">${icon(voice.narrate ? 'volume-2' : 'volume-x', 16)} <span>Автоозвучка</span></button>` : ''}
      ${voice.allowTyping ? `<button type="button" class="listen" data-action="show-text">${icon('keyboard', 17)} <span>${voice.typing ? 'Скрыть ввод' : 'Ответить текстом'}</span></button>` : ''}</div></div>
    ${voice.error ? `<p class="message-error" role="alert">${icon('triangle-alert', 17)} ${escape(voice.error)}</p>` : ''}
    ${voice.typing ? `<form id="answer-form" class="answer-form"><label for="answer-input">${voice.mode === 'voice' ? 'Уточни распознанный текст' : 'Твой ответ на английском'}</label><textarea id="answer-input" maxlength="800" rows="2" lang="en" placeholder="Напиши ответ…" required>${escape(value)}</textarea>
    ${button('Разобрать ответ', 'submit-text', 'arrow-right', 'primary', voice.phase !== 'idle' ? 'disabled' : '')}</form>` : ''}
    </section>`;
}

function feedbackBox(attempt, step, key, oralCheck = false) {
  const { corrections, missing } = attempt.analysis;
  const needsWork = corrections.length || missing.length;
  return `<div class="feedback" aria-live="polite">
    <div class="feedback-head">${icon(needsWork ? 'lightbulb' : 'badge-check', 22)}
      <div><strong>${needsWork ? 'Что можно улучшить' : 'Ответ разобран'}</strong>
      <p>${needsWork ? 'Сверь расшифровку, затем попробуй сказать фразу с правками.' : 'В проверенных конструкциях замечаний нет. Сравни свой вариант с примером.'}</p></div>
      <button type="button" class="listen narrate-button" data-action="narrate" aria-label="Воспроизвести или остановить разбор">${icon('volume-2', 17)} <span>Озвучить разбор</span></button>
    </div>
    ${corrections.map(rule => `<div class="correction"><span class="correction-fragment" lang="en">${escape(rule.fragment)}</span>${icon('arrow-right', 15)}<strong lang="en">${escape(rule.replacement)}</strong><p>${escape(rule.explanation)}</p></div>`).join('')}
    ${missing.length ? `<ul class="missing">${missing.map(note => `<li>${escape(note)}</li>`).join('')}</ul>` : ''}
    <div class="sample"><div><span>Пример ответа</span><strong lang="en">${step.sample}</strong></div>${listen(`${key}-sample`, 'Послушать')}</div>
    <div class="button-row feedback-buttons">${button('Попробовать ещё раз', 'retry', 'rotate-ccw', 'outline')}${button(oralCheck ? 'Продолжить тест' : 'Дальше', 'advance', 'arrow-right')}</div>
  </div>`;
}

function transcript(attempt) {
  return `<div class="user-turn"><div class="user-label">${attempt.mode === 'voice' ? 'Распознанный ответ' : 'Твой ответ'}</div>
    <div class="message you" lang="en">${escape(attempt.text)}</div>
    <div class="user-tools">${attempt.url ? '<button type="button" class="listen" data-action="play-mine">' + icon('circle-play', 17) + ' Моя запись</button>' : ''}
    <button type="button" class="listen" data-action="edit-text">${icon('pencil-line', 16)} Исправить текст</button></div></div>`;
}

function livePanel(voice) {
  const phases = {
    partner: ['volume-2', 'Собеседник говорит', 'Ответь, когда включится микрофон.'],
    starting: ['mic', 'Открываем микрофон…', 'Подготовь свой ответ.'],
    recording: ['mic', 'Твой ход. Говори', 'После паузы SpeakUp сам завершит запись.'],
    working: ['audio-lines', 'Разбираю ответ…', 'Сейчас продолжим.'],
    coach: ['lightbulb', 'Голосовая подсказка', 'Послушай формулировку и объяснение.'],
    idle: ['mic', 'Твой ход', 'Говори по-английски.'],
  };
  const [graphic, label, detail] = phases[voice.phase];
  return `<div class="live-panel" data-phase="${voice.phase}">
    <span class="tile mint live-icon">${icon(graphic, 25)}</span>
    <div role="status" aria-live="polite"><strong>${label}</strong><p>${detail}</p></div>
    ${voice.phase === 'recording' ? '<meter id="voice-meter" min="0" max="1" value="0" aria-label="Громкость микрофона"></meter>' : ''}
    ${button('Пауза', 'stop-live', 'square', 'outline')}</div>`;
}

export function conversation(lesson, state, voice, oralCheck = false) {
  const turn = oralCheck ? oral[state.step] : lesson.turns[state.step];
  const alternate = state.alternate;
  const sampleKey = turn.clip || (oralCheck ? `oral-${state.step}` : `${lesson.id}-${state.step}`);
  const key = alternate?.key || sampleKey;
  const line = alternate?.line || turn.line;
  const path = lesson?.kind;
  const total = oralCheck ? oral.length : lesson.turns.length;
  return `<div class="canvas narrow conversation">
    ${back(oralCheck ? 'К тесту' : path ? 'Мой маршрут' : 'Все диалоги', oralCheck ? 'test-intro' : path ? 'route' : 'lessons')}
    <section class="paper conversation-head"><span class="tile ${oralCheck ? 'sky' : lesson.color}">${icon(oralCheck ? 'mic' : lesson.icon, 24)}</span>
    <div><h1 tabindex="-1">${oralCheck ? 'Устная часть' : lesson.title}</h1><p>${oralCheck ? 'Ответь несколькими фразами на английском.' : lesson.focus}</p></div>
    <span class="level-pill">Реплика ${state.step + 1} / ${total}</span></section>
    <section class="paper dialogue">
      ${state.history.length ? `<details class="previous"><summary>Предыдущие реплики</summary>${state.history.map(note => `<p lang="en"><strong>${escape(note.line)}</strong><br>${escape(note.text)}</p>`).join('')}</details>` : ''}
      <div class="partner"><span class="speaker-icon">${icon('audio-lines', 19)}</span><div>
        <div class="speaker-name">${turn.scene || (oralCheck ? 'SpeakUp' : lesson.partner)}</div>
        ${state.live || path ? `<details class="prompt-text"><summary>Текст реплики</summary><div class="message" lang="en">${line}</div></details>` : `<div class="message" lang="en">${line}</div>`}
        ${state.live ? '' : `<div class="audio-strip">${listen(key)}${listen(key, 'Медленнее', .75)}</div>`}</div></div>
      <div class="task"><div>${icon('target', 18)} <strong>Твоя задача</strong></div><p>${turn.task}</p>
        ${path === 'check' || path === 'baseline' || !(turn.hint || lesson?.rule) ? '' : `<details ${state.hint ? 'open' : ''} class="hint"><summary>${icon('lightbulb', 15)} Подсказка</summary><p>${turn.hint || lesson.rule}</p></details>`}</div>
      ${state.live ? livePanel(voice) : `
        ${!oralCheck && !state.attempt && voice.phase === 'idle' ? `<div class="voice-start">
          ${button('Начать голосовой диалог', 'start-live', 'mic')}<span>Один клик, дальше говори по очереди с собеседником.</span></div>` : ''}
        ${state.attempt && !voice.typing ? transcript(state.attempt) + feedbackBox(state.attempt, turn, sampleKey, oralCheck) : answerComposer(voice, state.edit)}`}
    </section>
    ${oralCheck ? `<div class="skip-oral">${button('Пропустить устную часть', 'skip-oral', '', 'link')}</div>` : ''}
    </div>`;
}

export function practice(drill, state, voice) {
  const comparison = state.attempt && compareWords(drill.text, state.attempt.text);
  return `<div class="canvas narrow conversation">
    ${back('Все упражнения', 'drills')}
    <section class="paper conversation-head"><span class="tile lavender">${icon('mic', 24)}</span><div><h1 tabindex="-1">${drill.title}</h1><p>Тренировка произношения</p></div><span class="level-pill">${drill.level}</span></section>
    <section class="paper dialogue pronunciation"><div class="practice-line"><span>Повтори фразу</span><h2 lang="en">${drill.text}</h2>
      <div class="audio-strip">${listen(`drill-${drill.id}`, 'Образец')}${listen(`drill-${drill.id}`, 'Медленнее', .75)}</div></div>
      <div class="task"><div>${icon('lightbulb', 18)} <strong>На что обратить внимание</strong></div><p>${drill.hint}</p></div>
      ${comparison ? `<div class="feedback" aria-live="polite"><div class="feedback-head">${icon('audio-lines', 22)}<div><strong>Распознано ${comparison.matched} из ${comparison.words.length} слов</strong>
      <p>Слова с отличиями выделены. Прослушай свою запись и сравни с образцом.</p></div></div>
      <div class="word-row" lang="en">${comparison.words.map(word => `<span class="${word.expected === word.actual ? 'matched' : 'different'}" title="${word.expected === word.actual ? 'Совпало' : `Распознано: ${escape(word.actual) || 'пропущено'}`}">${escape(word.expected)} ${icon(word.expected === word.actual ? 'check' : 'info', 14)}</span>`).join('')}</div>
      <p><strong>Распознанный текст</strong> <span lang="en">${escape(state.attempt.text)}</span></p>
      <div class="button-row feedback-buttons">${button('Моя запись', 'play-mine', 'circle-play', 'outline')}${button('Повторить', 'retry', 'rotate-ccw', 'outline')}${button('Завершить', 'advance', 'check')}</div></div>`
        : answerComposer(voice)}</section></div>`;
}

export function completed(lesson, state) {
  if (lesson.kind) {
    const independent = state.evidence.filter(item => item.clean).length;
    return `<div class="canvas narrow">${back('Мой маршрут', 'route')}
      <section class="paper intro-card completion"><span class="tile mint big">${icon('badge-check', 33)}</span>
      <h1 tabindex="-1">${lesson.kind === 'check' ? 'Мини-проверка завершена' : 'Занятие завершено'}</h1>
      <p>Голосовых ответов — ${state.voiceCount} из ${lesson.turns.length}. Самостоятельно справился с ${independent} из ${lesson.turns.length} заданий.</p>
      <div class="button-row">${button('К маршруту', 'route', 'arrow-right')}${button('Мой прогресс', 'progress', '', 'outline')}</div></section></div>`;
  }
  return `<div class="canvas narrow">
    ${back('Все диалоги', 'lessons')}
    <section class="paper intro-card completion"><span class="tile mint big">${icon('badge-check', 33)}</span>
    <h1 tabindex="-1">Диалог завершён</h1><p>«${lesson.title}» сохранён в прогрессе. Голосовых ответов — ${state.voiceCount} из ${lesson.turns.length}.</p>
    <div class="sample"><div><span>${lesson.partner}</span><strong lang="en">${state.closing?.line || lesson.done}</strong></div>${listen(state.closing?.key || `${lesson.id}-done`)}</div>
    <div class="button-row">${button('Все диалоги', 'lessons', 'arrow-right')}${button('Повторить урок', 'lesson', 'rotate-ccw', 'outline', `data-id="${lesson.id}"`)}</div></section>
    </div>`;
}

export function progress(profile) {
  const { result, history } = profile;
  const spoken = history.reduce((total, entry) => total + entry.voiceCount, 0) + (result?.spoken?.count || 0);
  const formatter = new Intl.DateTimeFormat('ru', { dateStyle: 'medium' });
  return `<div class="canvas narrow">
    ${heading('Мой прогресс', 'Здесь сохраняются результат теста и завершённые тренировки.')}
    <div class="stat-grid">
      ${[['clipboard-check', 'sky', result?.level || '—', 'Уровень'], ['messages-square', 'mint', history.filter(entry => entry.type === 'lesson').length, 'Диалогов'], ['mic', 'lavender', spoken, 'Голосовых ответов']].map(([graphic, color, value, label]) => `<div class="paper stat"><span class="tile ${color}">${icon(graphic, 22)}</span><strong>${escape(value)}</strong><span>${label}</span></div>`).join('')}
    </div>
    <section class="paper report"><h2>История занятий</h2>${history.length ? `<div class="history-list">${history.slice(0, 12).map(entry => `<div><span class="tile ${entry.type === 'lesson' ? 'sky' : 'lavender'}">${icon(entry.type === 'lesson' ? 'messages-square' : 'mic', 19)}</span><div><strong>${escape(entry.title)}</strong><small>${formatter.format(entry.date)}</small></div><span>${entry.voiceCount ? `Голосовых ответов: ${entry.voiceCount}` : 'Текстовая практика'}</span></div>`).join('')}</div>`
    : `<p>Пока здесь пусто. Начни с короткого диалога.</p>${button('К диалогам', 'lessons', 'arrow-right')}`}</section>
    ${result ? `<div class="soft-note">${icon('target')} <span>Подтверждено навыков в мини-проверках: <strong>${profile.route?.attested.length || 0}</strong>.</span>${button('Мой маршрут', 'route', 'arrow-right', 'link')}</div>` : ''}
    </div>`;
}
