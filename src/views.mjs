import { language, t } from './i18n.mjs';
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
const listen = (id, text = t("Послушать"), rate = 1) => `<button type="button" class="listen" data-action="audio" data-audio="${id}" data-rate="${rate}">${icon('volume-2', 17)} <span>${text}</span></button>`;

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
    <aside class="sidebar" aria-label="${escape(t("Навигация"))}">
      <button class="brand" data-action="home" aria-label="${escape(t("SpeakUp, главная"))}"><img src="../assets/brand.svg" alt="" width="43" height="43"><span>Speak<span>Up</span><small>ENGLISH STUDIO</small></span></button>
      <nav>${routes.map(([id, image, title]) =>
        `<button class="nav-link" data-action="${id}" ${route === id ? 'aria-current="page"' : ''} title="${escape(t(title))}">${icon(image)} <span>${t(title)}</span></button>`).join('')}</nav>
      <section class="sidebar-bottom">
        <div class="language-picker">
          <label for="interface-language">${t("Язык")}</label>
          <select id="interface-language" aria-label="${t("Язык")}" title="${t("Язык")}">
            <option value="ru" lang="ru" ${language() === 'ru' ? 'selected' : ''}>Русский</option>
            <option value="en" lang="en" ${language() === 'en' ? 'selected' : ''}>English</option>
          </select>
        </div>
        <div class="local-badge"><span class="local-icon">${icon('mic', 17)}</span><div><strong>${ready === false ? t("Распознавание недоступно") : t("Голосовой тренажёр")}</strong><small>${ready === false ? t("Открой полную сборку") : t("Работает офлайн")}</small></div></div>
      </section>
    </aside>
    <main id="main">${page}</main></div>`;
}

function lessonCard(lesson, completed = false) {
  return `<button type="button" class="lesson-card" data-action="lesson" data-id="${lesson.id}">
    <span class="card-top"><span class="tile ${lesson.color}">${icon(lesson.icon, 24)}</span><span class="level-pill">${t(lesson.level)}</span></span>
    <strong>${t(lesson.title)}</strong><span class="lesson-description">${t(lesson.description)}</span>
    <span class="card-footer">${completed ? `<span class="done-label">${icon('check', 15)} ${t("Пройдено")}</span>` : `<span>${lesson.turns.length} ${t("реплики")}</span>`}
    <span class="card-arrow">${icon('arrow-right', 17)}</span></span></button>`;
}

export function home(profile) {
  const { result, draft, history } = profile;
  const completed = new Set(history.filter(entry => entry.type === 'lesson').map(entry => entry.id));
  const featured = ['coffee', 'directions', result?.recommended || 'interview'];
  const ordered = [...new Set([...featured, 'interview', 'hotel'])].slice(0, 3);
  return `<div class="canvas home">
    <div class="home-top"><span>${icon('house', 17)} ${t("Главная")}</span>
      <button class="profile-chip" data-action="progress">${icon('activity', 17)} <span>${result ? t("Уровень {0}", [escape(result.level)]) : t("Мой прогресс")}</span>${icon('chevron-right', 15)}</button></div>
    <section class="hero">
      <div class="hero-copy"><span class="hero-kicker">${icon('sparkles', 17)} ${t("РАЗГОВОРНЫЙ АНГЛИЙСКИЙ")}</span>
      <h1 tabindex="-1">${t("Давай говорить")}<br>${t("по-английски")}<span>.</span></h1>
      <p>${t("Отвечай вслух в повседневных ситуациях и получай объяснения сразу после ответа.")}</p>
      <div class="hero-actions">${result
        ? button(t("Мой маршрут"), 'route', 'arrow-right') + button(t("К диалогам"), 'lessons', '', 'light')
        : button(draft ? t("Продолжить тест") : t("Проверить уровень"), 'diagnostic', 'arrow-right') + button(t("К диалогам"), 'lessons', '', 'light')}</div></div>
      <img class="hero-art" src="../assets/hero-teal.png" alt="">
    </section>
    <section class="diagnostic-banner">
      <span class="tile sky">${icon(result ? 'target' : 'clipboard-check', 24)}</span>
      <div><h2>${result ? t("Твой ориентир — {0}", [escape(result.level)]) : draft ? t("Продолжи тест на уровень") : t("С чего начать?")}</h2>
      <p>${result ? (result.mainIssue ? t("Фокус тренировки — {0}.", [skills[result.mainIssue]?.name.toLowerCase()]) : t("Результаты и разбор доступны в профиле.")) : t("Входной тест покажет примерный уровень и подскажет, что подтянуть.")}</p></div>
      ${button(result ? t("Разбор теста") : draft ? t("Продолжить") : t("Пройти тест"), 'diagnostic', 'arrow-right', 'outline')}
    </section>
    <section class="lesson-section">
      <header class="section-title"><div><h2>${t("Разговорная практика")}</h2><p>${t("Выбери ситуацию и отвечай голосом.")}</p></div>${button(t("Все диалоги"), 'lessons', 'arrow-right', 'link')}</header>
      <div class="lesson-grid">${ordered.map(id => lessonCard(lessons.find(lesson => lesson.id === id), completed.has(id))).join('')}</div>
    </section></div>`;
}

export function library(profile) {
  const recommended = profile.result?.recommended;
  const completed = new Set(profile.history.filter(entry => entry.type === 'lesson').map(entry => entry.id));
  return `<div class="canvas">
    ${heading(t("Разговорные диалоги"), t("Послушай собеседника и ответь вслух. После каждой реплики ты увидишь разбор и пример ответа."))}
    ${recommended ? `<div class="soft-note">${icon('target')} <span>${t("По результатам теста тебе подойдёт")} <strong>«${t(lessons.find(lesson => lesson.id === recommended).title)}»</strong>.</span>${button(t("К уроку"), 'lesson', 'arrow-right', 'link', `data-id="${recommended}"`)}</div>` : ''}
    <div class="lesson-grid">${lessons.map(lesson => lessonCard(lesson, completed.has(lesson.id))).join('')}</div>
    </div>`;
}

export function drillLibrary(profile) {
  const completed = new Set(profile.history.filter(entry => entry.type === 'drill').map(entry => entry.id));
  return `<div class="canvas">
    ${heading(t("Произношение"), t("Послушай фразу, повтори её вслух и проверь, какие слова удалось разобрать."))}
    <div class="drill-list">${drills.map((drill, i) => `<button type="button" class="drill-card" data-action="drill" data-id="${drill.id}">
      <span class="tile ${['lavender', 'mint', 'peach', 'sky'][i % 4]}">${icon('audio-lines', 24)}</span>
      <span class="drill-item"><strong>${t(drill.title)}</strong><span lang="en">${drill.text}</span></span>
      <span class="level-pill">${drill.level}</span>${completed.has(drill.id) ? icon('check', 17) : ''}<span class="card-arrow">${icon('arrow-right', 17)}</span>
    </button>`).join('')}</div>
    <div class="soft-note">${icon('info', 19)} <span>${t("Совпадение слов показывает, что услышал распознаватель. Для работы над звучанием сравни свою запись с образцом.")}</span></div></div>`;
}

export function diagnosticIntro(hasDraft, prior) {
  return `<div class="canvas narrow">
    ${heading(t("Тест на уровень"), t("Узнай примерный уровень и получи подборку разговорных упражнений."))}
    <section class="paper intro-card"><span class="tile sky big">${icon('clipboard-check', 31)}</span>
    <h2>${t("Четыре навыка и две голосовые реплики")}</h2>
    <p>${t("Двадцать вопросов от A1 до C1 проверят грамматику, лексику, аудирование и понимание текста. Затем сможешь ответить вслух на два вопроса.")}</p>
    <div class="intro-pills">${Object.values(skills).map(skill => `<span>${icon(skill.icon, 17)}${t(skill.name)}</span>`).join('')}</div>
    <div class="button-row">${button(hasDraft ? t("Продолжить тест") : t("Начать тест"), 'start-test', 'arrow-right')}${prior ? button(t("Последний результат"), 'result', '', 'outline') : ''}</div>
    </section></div>`;
}

export function testQuestion(index, selected) {
  const q = questions[index];
  return `<div class="canvas narrow test-page">
    ${back(t("К тесту"), 'test-intro')}
    ${heading(t("Тест на уровень"))}
    <section class="paper question-card">
      <div class="quiz-status"><span class="tag">${icon(skills[q.skill].icon, 16)} ${t(skills[q.skill].name)}</span><span>${t("Вопрос")} ${index + 1} ${t("из")} ${questions.length}</span></div>
      ${meter(index / questions.length * 100, t("Прогресс теста"))}
      <h2>${t(q.prompt)}</h2>
      ${q.skill === 'listening' ? `<div class="audio-strip">${listen(`test-${index}`, t("Послушать запись"))}${listen(`test-${index}`, t("Медленнее"), .75)}</div>`
        : q.source ? `<p class="question-source" lang="en">${q.source}</p>` : ''}
      <div class="options" aria-label="${escape(t("Варианты ответа"))}">
      ${q.options.map((option, i) => `<button type="button" class="option" data-action="option" data-index="${i}" aria-pressed="${selected === i}"><span>${'ABCD'[i]}</span>${t(option)}${selected === i ? icon('check', 18) : ''}</button>`).join('')}
      </div>
      <div class="quiz-footer">${button(t("Не знаю"), 'skip-question', '', 'link')}
      <div class="button-row">${index ? button(t("Назад"), 'previous-question', '', 'outline') : ''}
      ${button(index === questions.length - 1 ? t("К устной части") : t("Дальше"), 'next-question', 'arrow-right', 'primary', typeof selected !== 'number' ? 'disabled' : '')}</div></div>
    </section></div>`;
}

const issue = (result) => result.mainIssue ? skills[result.mainIssue] : null;

export function learningRoute(profile, next) {
  const route = profile.route;
  if (!route) return `<div class="canvas narrow">${heading(t("Мой маршрут"))}
    <section class="paper intro-card"><span class="tile mint big">${icon('target', 30)}</span><h2>${t("Начни с теста")}</h2>
    <p>${t("По ответам SpeakUp подберёт две темы для голосовой практики. Следующие занятия будут зависеть от твоих ответов в диалогах.")}</p>
    <div class="button-row">${button(t("К тесту"), 'diagnostic', 'arrow-right')}</div></section></div>`;
  return `<div class="canvas narrow">
    ${heading(t("Мой маршрут"), t("Говори вслух и возвращайся к темам, которые пока даются сложнее."))}
    <section class="result-hero route-hero">
      <span class="tile mint">${icon(next?.kind === 'check' ? 'clipboard-check' : 'mic', 25)}</span>
      <div><h2>${t(next?.title || "Маршрут пройден")}</h2><p>${t(next?.focus || "Пройди тест заново, чтобы уточнить уровень.")}</p></div>
      ${next ? button(next.kind === 'check' ? t("Начать проверку") : t("Продолжить занятие"), 'route-lesson', 'arrow-right') : button(t("К тесту"), 'diagnostic', 'arrow-right')}
    </section>
    ${route.focus.length ? `<h2 class="route-heading">${t("Текущий фокус")}</h2>` : ''}
    <div class="summary-grid">${route.focus.map(key => {
      const progress = routeStats(route, key);
      return `<section class="paper report route-topic"><span class="tag">${t(route.queue.find(entry => entry.key === key)?.reason || "Разговорная практика")}</span>
      <h2>${t(topics[key].name)}</h2><p>${t(topics[key].rule)}</p>
      <div class="score-row"><span>${t("Самостоятельно в разных ситуациях")}</span><strong>${Math.min(progress.evidence, 2)} / 2</strong>
      ${meter(Math.min(progress.evidence, 2) * 50, t(topics[key].name))}</div></section>`;
    }).join('')}</div>
    ${route.lastCheck ? `<section class="paper report"><h2>${t("Последняя мини-проверка")}</h2>
      ${route.lastCheck.passed.length ? `<p>${t("Подтверждено:")} ${route.lastCheck.passed.map(key => t(topics[key].name)).join(', ')}.</p>` : ''}
      ${route.lastCheck.retry.length ? `<p>${t("На повторение:")} ${route.lastCheck.retry.map(key => t(topics[key].name)).join(', ')}.</p>` : ''}</section>` : ''}
    ${route.attested.length ? `<section class="paper report"><h2>${t("Уже получается самостоятельно")}</h2><div class="intro-pills">${route.attested.map(key => `<span>${icon('check', 16)}${t(topics[key].name)}</span>`).join('')}</div></section>` : ''}
    </div>`;
}

export function results(profile) {
  const { result, lastAnswers } = profile;
  const priority = issue(result);
  return `<div class="canvas narrow">
    ${heading(t("Результат теста"), t("Ориентир от SpeakUp для выбора сложности заданий."))}
    <section class="result-hero">
      <div class="result-level">${escape(t(result.level))}</div>
      <div><h2>${t("Твой примерный уровень")}</h2><p>${result.correct} ${t("из")} ${result.total} ${t("правильных ответов. Устная часть разбирается отдельно.")}</p></div>
      ${button(t("Пройти заново"), 'retake', 'rotate-ccw', 'light')}
    </section>
    <div class="summary-grid">
      <section class="paper report"><h2>${t("Навыки")}</h2><p>${t("По вопросам текущей и ближайшей сложности.")}</p>
        ${result.focus.map(row => `<div class="score-row"><span>${icon(skills[row.key].icon, 18)} ${t(skills[row.key].name)}</span><strong>${row.correct} / ${row.total}</strong>
        ${meter(row.correct / row.total * 100, t(skills[row.key].name))}</div>`).join('')}
      </section>
      <section class="paper report focus-report"><span class="tile lavender">${icon('target', 23)}</span><h2>${t(priority?.name || "Следующий шаг")}</h2>
        <p>${t(priority?.advice || "Переходи к диалогам, чтобы применить английский в разговоре.")}</p>
        ${button(t("Открыть мой маршрут"), 'route', 'arrow-right')}
      </section>
    </div>
    <section class="paper report"><h2>${t("Устная часть")}</h2><p>${result.spoken
      ? t("Голосовых ответов — {0} из 2. {1} {2}", [result.spoken.count, result.spoken.rules ? t("Замечаний по формулировкам — {0}.", [result.spoken.rules]) : t("В проверенных конструкциях замечаний нет."), t(result.spoken.goals ? "На практике старайся раскрывать все части вопроса." : "Основные детали присутствуют в ответах.")])
      : t("После пропуска устной части маршрут начнётся с короткой голосовой разминки.")}</p></section>
    ${lastAnswers?.length ? `<details class="paper report review"><summary>${t("Посмотреть ответы на тест")}</summary>
    ${questions.map((q, index) => {
      const actual = lastAnswers[index];
      return `<div class="review-item">${icon(actual === q.correct ? 'check' : 'info', 19)}<div>
      <strong>${index + 1}. ${q.source || t(q.prompt)}</strong>
      ${q.skill === 'listening' ? listen(`test-${index}`, t("Запись")) : ''}
      <p>${t("Твой ответ —")} ${t(q.options[actual] || "пропущен")}${t(". Верный —")} ${t(q.options[q.correct])}.</p><p>${t(q.reason)}</p></div></div>`;
    }).join('')}</details>` : ''}</div>`;
}

function answerComposer(voice, value) {
  return `<section class="composer">
    <div class="voice-controls"><div class="record-box">
      <button type="button" class="record-button ${voice.phase === 'recording' ? 'recording' : ''}" data-action="record" aria-label="${voice.phase === 'recording' ? t("Остановить и разобрать") : t("Говорить")}" ${['starting', 'working'].includes(voice.phase) ? 'disabled' : ''}>
        ${icon(voice.phase === 'recording' ? 'square' : voice.phase === 'working' ? 'audio-lines' : 'mic', 27)}</button>
      <div><strong>${{ starting: t("Открываем микрофон…"), recording: t("Запись идёт"), working: t("Разбираем ответ…"), idle: t("Говорить") }[voice.phase]}</strong>
      <div class="muted small">${voice.phase === 'recording' ? t("Нажми ещё раз, когда закончишь.") : t("Нажми на микрофон, чтобы ответить.")}</div></div>
    </div>${voice.phase === 'recording' ? `<meter id="voice-meter" min="0" max="1" value="0" aria-label="${escape(t("Громкость микрофона"))}"></meter>` : ''}
      <div class="composer-options">${voice.canNarrate ? `<button type="button" class="listen" data-action="toggle-narration" aria-pressed="${voice.narrate}" title="${escape(t("Озвучивать разбор после голосового ответа"))}">${icon(voice.narrate ? 'volume-2' : 'volume-x', 16)} <span>${t("Автоозвучка")}</span></button>` : ''}
      ${voice.allowTyping ? `<button type="button" class="listen" data-action="show-text">${icon('keyboard', 17)} <span>${voice.typing ? t("Скрыть ввод") : t("Ответить текстом")}</span></button>` : ''}</div></div>
    ${voice.error ? `<p class="message-error" role="alert">${icon('triangle-alert', 17)} ${escape(t(voice.error))}</p>` : ''}
    ${voice.typing ? `<form id="answer-form" class="answer-form"><label for="answer-input">${voice.mode === 'voice' ? t("Уточни распознанный текст") : t("Твой ответ на английском")}</label><textarea id="answer-input" maxlength="800" rows="2" lang="en" placeholder="${escape(t("Напиши ответ…"))}" required>${escape(value)}</textarea>
    ${button(t("Разобрать ответ"), 'submit-text', 'arrow-right', 'primary', voice.phase !== 'idle' ? 'disabled' : '')}</form>` : ''}
    </section>`;
}

function feedbackBox(attempt, step, key, oralCheck = false) {
  const { corrections, missing } = attempt.analysis;
  const needsWork = corrections.length || missing.length;
  return `<div class="feedback" aria-live="polite">
    <div class="feedback-head">${icon(needsWork ? 'lightbulb' : 'badge-check', 22)}
      <div><strong>${needsWork ? t("Что можно улучшить") : t("Ответ разобран")}</strong>
      <p>${needsWork ? t("Сверь расшифровку, затем попробуй сказать фразу с правками.") : t("В проверенных конструкциях замечаний нет. Сравни свой вариант с примером.")}</p></div>
      <button type="button" class="listen narrate-button" data-action="narrate" aria-label="${escape(t("Воспроизвести или остановить разбор"))}">${icon('volume-2', 17)} <span>${t("Озвучить разбор")}</span></button>
    </div>
    ${corrections.map(rule => `<div class="correction"><span class="correction-fragment" lang="en">${escape(rule.fragment)}</span>${icon('arrow-right', 15)}<strong lang="en">${escape(rule.replacement)}</strong><p>${escape(t(rule.explanation))}</p></div>`).join('')}
    ${missing.length ? `<ul class="missing">${missing.map(note => `<li>${escape(t(note))}</li>`).join('')}</ul>` : ''}
    <div class="sample"><div><span>${t("Пример ответа")}</span><strong lang="en">${step.sample}</strong></div>${listen(`${key}-sample`, t("Послушать"))}</div>
    <div class="button-row feedback-buttons">${button(t("Попробовать ещё раз"), 'retry', 'rotate-ccw', 'outline')}${button(oralCheck ? t("Продолжить тест") : t("Дальше"), 'advance', 'arrow-right')}</div>
  </div>`;
}

function transcript(attempt) {
  return `<div class="user-turn"><div class="user-label">${attempt.mode === 'voice' ? t("Распознанный ответ") : t("Твой ответ")}</div>
    <div class="message you" lang="en">${escape(attempt.text)}</div>
    <div class="user-tools">${attempt.url ? '<button type="button" class="listen" data-action="play-mine">' + icon('circle-play', 17) + ` ${t("Моя запись")}</button>` : ''}
    <button type="button" class="listen" data-action="edit-text">${icon('pencil-line', 16)} ${t("Исправить текст")}</button></div></div>`;
}

function livePanel(voice) {
  const phases = {
    partner: ['volume-2', t("Собеседник говорит"), t("Ответь, когда включится микрофон.")],
    starting: ['mic', t("Открываем микрофон…"), t("Подготовь свой ответ.")],
    recording: ['mic', t("Твой ход. Говори"), t("После паузы SpeakUp сам завершит запись.")],
    working: ['audio-lines', t("Разбираю ответ…"), t("Сейчас продолжим.")],
    coach: ['lightbulb', t("Голосовая подсказка"), t("Послушай формулировку и объяснение.")],
    idle: ['mic', t("Твой ход"), t("Говори по-английски.")],
  };
  const [graphic, label, detail] = phases[voice.phase];
  return `<div class="live-panel" data-phase="${voice.phase}">
    <span class="tile mint live-icon">${icon(graphic, 25)}</span>
    <div role="status" aria-live="polite"><strong>${label}</strong><p>${detail}</p></div>
    ${voice.phase === 'recording' ? `<meter id="voice-meter" min="0" max="1" value="0" aria-label="${escape(t("Громкость микрофона"))}"></meter>` : ''}
    ${button(t("Пауза"), 'stop-live', 'square', 'outline')}</div>`;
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
    ${back(oralCheck ? t("К тесту") : path ? t("Мой маршрут") : t("Все диалоги"), oralCheck ? 'test-intro' : path ? 'route' : 'lessons')}
    <section class="paper conversation-head"><span class="tile ${oralCheck ? 'sky' : lesson.color}">${icon(oralCheck ? 'mic' : lesson.icon, 24)}</span>
    <div><h1 tabindex="-1">${t(oralCheck ? "Устная часть" : lesson.title)}</h1><p>${t(oralCheck ? "Ответь несколькими фразами на английском." : lesson.focus)}</p></div>
    <span class="level-pill">${t("Реплика")} ${state.step + 1} / ${total}</span></section>
    <section class="paper dialogue">
      ${state.history.length ? `<details class="previous"><summary>${t("Предыдущие реплики")}</summary>${state.history.map(note => `<p lang="en"><strong>${escape(note.line)}</strong><br>${escape(note.text)}</p>`).join('')}</details>` : ''}
      <div class="partner"><span class="speaker-icon">${icon('audio-lines', 19)}</span><div>
        <div class="speaker-name">${t(turn.scene || (oralCheck ? 'SpeakUp' : lesson.partner))}</div>
        ${state.live || path ? `<details class="prompt-text"><summary>${t("Текст реплики")}</summary><div class="message" lang="en">${line}</div></details>` : `<div class="message" lang="en">${line}</div>`}
        ${state.live ? '' : `<div class="audio-strip">${listen(key)}${listen(key, t("Медленнее"), .75)}</div>`}</div></div>
      <div class="task"><div>${icon('target', 18)} <strong>${t("Твоя задача")}</strong></div><p>${t(turn.task)}</p>
        ${path === 'check' || path === 'baseline' || !(turn.hint || lesson?.rule) ? '' : `<details ${state.hint ? 'open' : ''} class="hint"><summary>${icon('lightbulb', 15)} ${t("Подсказка")}</summary><p>${t(turn.hint || lesson.rule)}</p></details>`}</div>
      ${state.live ? livePanel(voice) : `
        ${!oralCheck && !state.attempt && voice.phase === 'idle' ? `<div class="voice-start">
          ${button(t("Начать голосовой диалог"), 'start-live', 'mic')}<span>${t("Один клик, дальше говори по очереди с собеседником.")}</span></div>` : ''}
        ${state.attempt && !voice.typing ? transcript(state.attempt) + feedbackBox(state.attempt, turn, sampleKey, oralCheck) : answerComposer(voice, state.edit)}`}
    </section>
    ${oralCheck ? `<div class="skip-oral">${button(t("Пропустить устную часть"), 'skip-oral', '', 'link')}</div>` : ''}
    </div>`;
}

export function practice(drill, state, voice) {
  const comparison = state.attempt && compareWords(drill.text, state.attempt.text);
  return `<div class="canvas narrow conversation">
    ${back(t("Все упражнения"), 'drills')}
    <section class="paper conversation-head"><span class="tile lavender">${icon('mic', 24)}</span><div><h1 tabindex="-1">${t(drill.title)}</h1><p>${t("Тренировка произношения")}</p></div><span class="level-pill">${drill.level}</span></section>
    <section class="paper dialogue pronunciation"><div class="practice-line"><span>${t("Повтори фразу")}</span><h2 lang="en">${drill.text}</h2>
      <div class="audio-strip">${listen(`drill-${drill.id}`, t("Образец"))}${listen(`drill-${drill.id}`, t("Медленнее"), .75)}</div></div>
      <div class="task"><div>${icon('lightbulb', 18)} <strong>${t("На что обратить внимание")}</strong></div><p>${t(drill.hint)}</p></div>
      ${comparison ? `<div class="feedback" aria-live="polite"><div class="feedback-head">${icon('audio-lines', 22)}<div><strong>${t("Распознано")} ${comparison.matched} ${t("из")} ${comparison.words.length} ${t("слов")}</strong>
      <p>${t("Слова с отличиями выделены. Прослушай свою запись и сравни с образцом.")}</p></div></div>
      <div class="word-row" lang="en">${comparison.words.map(word => `<span class="${word.expected === word.actual ? 'matched' : 'different'}" title="${word.expected === word.actual ? t("Совпало") : t("Распознано: {0}", [escape(word.actual) || t("пропущено")])}">${escape(word.expected)} ${icon(word.expected === word.actual ? 'check' : 'info', 14)}</span>`).join('')}</div>
      <p><strong>${t("Распознанный текст")}</strong> <span lang="en">${escape(state.attempt.text)}</span></p>
      <div class="button-row feedback-buttons">${button(t("Моя запись"), 'play-mine', 'circle-play', 'outline')}${button(t("Повторить"), 'retry', 'rotate-ccw', 'outline')}${button(t("Завершить"), 'advance', 'check')}</div></div>`
        : answerComposer(voice)}</section></div>`;
}

export function completed(lesson, state) {
  if (lesson.kind) {
    const independent = state.evidence.filter(item => item.clean).length;
    return `<div class="canvas narrow">${back(t("Мой маршрут"), 'route')}
      <section class="paper intro-card completion"><span class="tile mint big">${icon('badge-check', 33)}</span>
      <h1 tabindex="-1">${lesson.kind === 'check' ? t("Мини-проверка завершена") : t("Занятие завершено")}</h1>
      <p>${t("Голосовых ответов —")} ${state.voiceCount} ${t("из")} ${lesson.turns.length}${t(". Самостоятельно справился с")} ${independent} ${t("из")} ${lesson.turns.length} ${t("заданий.")}</p>
      <div class="button-row">${button(t("К маршруту"), 'route', 'arrow-right')}${button(t("Мой прогресс"), 'progress', '', 'outline')}</div></section></div>`;
  }
  return `<div class="canvas narrow">
    ${back(t("Все диалоги"), 'lessons')}
    <section class="paper intro-card completion"><span class="tile mint big">${icon('badge-check', 33)}</span>
    <h1 tabindex="-1">${t("Диалог завершён")}</h1><p>«${t(lesson.title)}${t("» сохранён в прогрессе. Голосовых ответов —")} ${state.voiceCount} ${t("из")} ${lesson.turns.length}.</p>
    <div class="sample"><div><span>${t(lesson.partner)}</span><strong lang="en">${state.closing?.line || lesson.done}</strong></div>${listen(state.closing?.key || `${lesson.id}-done`)}</div>
    <div class="button-row">${button(t("Все диалоги"), 'lessons', 'arrow-right')}${button(t("Повторить урок"), 'lesson', 'rotate-ccw', 'outline', `data-id="${lesson.id}"`)}</div></section>
    </div>`;
}

export function progress(profile) {
  const { result, history } = profile;
  const spoken = history.reduce((total, entry) => total + entry.voiceCount, 0) + (result?.spoken?.count || 0);
  const formatter = new Intl.DateTimeFormat(language(), { dateStyle: 'medium' });
  return `<div class="canvas narrow">
    ${heading(t("Мой прогресс"), t("Здесь сохраняются результат теста и завершённые тренировки."))}
    <div class="stat-grid">
      ${[['clipboard-check', 'sky', t(result?.level || '—'), t("Уровень")], ['messages-square', 'mint', history.filter(entry => entry.type === 'lesson').length, t("Диалогов")], ['mic', 'lavender', spoken, t("Голосовых ответов")]].map(([graphic, color, value, label]) => `<div class="paper stat"><span class="tile ${color}">${icon(graphic, 22)}</span><strong>${escape(value)}</strong><span>${label}</span></div>`).join('')}
    </div>
    <section class="paper report"><h2>${t("История занятий")}</h2>${history.length ? `<div class="history-list">${history.slice(0, 12).map(entry => `<div><span class="tile ${entry.type === 'lesson' ? 'sky' : 'lavender'}">${icon(entry.type === 'lesson' ? 'messages-square' : 'mic', 19)}</span><div><strong>${escape(t(entry.title))}</strong><small>${formatter.format(entry.date)}</small></div><span>${entry.voiceCount ? t("Голосовых ответов: {0}", [entry.voiceCount]) : t("Текстовая практика")}</span></div>`).join('')}</div>`
    : `<p>${t("Пока здесь пусто. Начни с короткого диалога.")}</p>${button(t("К диалогам"), 'lessons', 'arrow-right')}`}</section>
    ${result ? `<div class="soft-note">${icon('target')} <span>${t("Подтверждено навыков в мини-проверках:")} <strong>${profile.route?.attested.length || 0}</strong>.</span>${button(t("Мой маршрут"), 'route', 'arrow-right', 'link')}</div>` : ''}
    </div>`;
}
