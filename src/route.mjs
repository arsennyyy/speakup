import { levels, questions } from './content.mjs';
import { baseline, questionTopics, topics } from './route-content.mjs';

const ruleTopic = {
  3: 'present', 4: 'present', 5: 'past', 7: 'present', 8: 'present', 9: 'present',
  10: 'requests', 11: 'requests', 12: 'requests', 13: 'requests',
  16: 'phrases', 17: 'phrases', 18: 'phrases', 19: 'phrases', 20: 'phrases', 25: 'phrases', 26: 'phrases', 32: 'duration',
};

const practicePools = [
  ['requests', 'listening', 'detail', 'present', 'meaning', 'past'],
  ['past', 'listening', 'detail', 'requests', 'meaning', 'present'],
  ['duration', 'phrases', 'detail', 'listening', 'meaning', 'past', 'requests'],
  ['hypothetical', 'meaning', 'phrases', 'detail', 'duration', 'listening'],
  ['meaning', 'emphasis', 'hypothetical', 'phrases', 'detail', 'duration', 'listening'],
];

export function newRoute(result, answers, spoken = []) {
  const band = Math.max(0, levels.indexOf(result.level));
  const order = practicePools[band];
  const signals = new Map(order.map((key, index) => [key, { key, weight: .4 - index * .025, reason: 'Практика для твоего уровня' }]));
  const add = (key, weight, reason) => {
    const previous = signals.get(key);
    signals.set(key, { key, weight: (previous?.weight || 0) + weight, reason });
  };
  answers.forEach((answer, index) => {
    const bandOfQuestion = Math.floor(index / 4);
    const key = questionTopics[index];
    if (!key || bandOfQuestion > band + 1 || answer === questions[index].correct) return;
    add(key, (bandOfQuestion <= band ? 2 : 1) * (answer === -1 ? .65 : 1), 'Из входного теста');
  });
  for (const entry of spoken.filter(entry => entry?.mode === 'voice')) {
    for (const rule of entry.rules || []) if (ruleTopic[rule]) add(ruleTopic[rule], 4, 'Замечено в устной части');
    if (entry.missing) add('detail', 3, 'Замечено в устной части');
  }
  const priority = [...signals.values()].sort((a, b) => b.weight - a.weight);
  return {
    level: result.level, queue: priority.map(({ key, reason }) => ({ key, reason })),
    focus: priority.slice(0, 2).map(entry => entry.key),
    baselineNeeded: !spoken.some(entry => entry?.mode === 'voice') && !result.spoken?.count,
    attested: [], sessions: [], lastCheck: null,
  };
}

export function routeEvidence(step, analysis, attempt, helped) {
  return {
    topic: step.topic, variant: step.variant,
    voice: attempt.mode === 'voice',
    clean: attempt.mode === 'voice' && !helped && !analysis.corrections.length && !analysis.missing.length,
    helped: Boolean(helped),
  };
}

export function routeStats(route, key) {
  const cutoff = route.sessions.findLastIndex(session => session.kind === 'check' && session.attempts.some(item => item.topic === key)) + 1;
  const observations = route.sessions.slice(cutoff).flatMap(session => session.attempts)
    .filter(item => item.topic === key && item.variant >= 0 && item.variant < 3);
  return {
    evidence: new Set(observations.filter(item => item.clean).map(item => item.variant)).size,
    tries: observations.filter(item => item.voice).length,
    used: observations.map(item => item.variant),
  };
}

function routeTurn(source, topic, variant, clip) {
  return { ...source, topic, variant, clip };
}

export function nextRouteLesson(route) {
  if (!route) return null;
  const base = { partner: 'SpeakUp', color: 'mint', level: route.level, icon: 'mic', doneKey: 'route-done', done: 'Nice work today. See you in the next session!' };
  if (route.baselineNeeded) {
    return {
      ...base, id: 'route-baseline', kind: 'baseline', title: 'Голосовая разминка', focus: 'Два устных ответа помогут подобрать маршрут точнее.',
      turns: baseline.map((turn, index) => routeTurn(turn, ['detail', 'listening'][index], -1, `route-baseline-${index}`)),
    };
  }
  if (!route.focus.length) return null;
  const candidates = route.focus.map(key => ({ key, ...routeStats(route, key) }));
  const ready = candidates.filter(item => item.evidence >= 2);
  const recent = route.sessions.slice(route.lastCheck?.sequence || 0).filter(session => session.kind === 'practice');
  if (ready.length && (ready.length === candidates.length || recent.length >= 3)) {
    const assessments = route.sessions.filter(session => session.kind === 'check').flatMap(session => session.attempts);
    return {
      ...base, id: 'route-check', kind: 'check', title: 'Мини-проверка', focus: 'Новые реплики на отработанные навыки.',
      turns: ready.map(({ key }) => {
        const index = assessments.filter(attempt => attempt.topic === key).length % 2 + 3;
        return routeTurn(topics[key].turns[index], key, index, `route-${key}-${index}`);
      }),
    };
  }
  const pending = candidates.filter(item => item.evidence < 2);
  const prior = recent.at(-1)?.key;
  const chosen = pending.find(item => item.key !== prior) || pending[0];
  const { key, used } = chosen;
  const currentTopic = topics[key];
  const rotation = used.length ? (used.at(-1) + 1) % 3 : 0;
  const variants = [rotation, (rotation + 1) % 3];
  return {
    ...base, id: `route-${key}`, kind: 'practice', key, title: currentTopic.name,
    focus: chosen.tries ? 'Повтори навык в двух других репликах.' : 'Потренируй навык в двух ситуациях.',
    rule: currentTopic.rule,
    turns: variants.map(index => routeTurn(currentTopic.turns[index], key, index, `route-${key}-${index}`)),
  };
}

export function recordRouteLesson(route, lesson, attempts, at = Date.now()) {
  const sessions = [...route.sessions, { kind: lesson.kind, key: lesson.key, attempts, at }];
  const next = { ...route, sessions };
  if (lesson.kind === 'baseline') {
    const missing = attempts.filter(item => item.voice && !item.clean).map(item => item.topic);
    const unique = [...new Set(missing)];
    next.baselineNeeded = false;
    next.focus = [...new Set([...unique, ...route.focus])].slice(0, 2);
    next.queue = [...unique.map(key => ({ key, reason: 'Замечено в голосовой разминке' })), ...route.queue.filter(item => !unique.includes(item.key))];
  }
  if (lesson.kind === 'check') {
    const passed = attempts.filter(item => item.clean).map(item => item.topic);
    const retry = attempts.filter(item => !item.clean).map(item => item.topic);
    next.attested = [...new Set([...route.attested, ...passed])];
    next.lastCheck = { sequence: sessions.length, passed, retry };
    next.focus = [...new Set([...retry, ...route.focus, ...route.queue.map(item => item.key)])]
      .filter(key => !next.attested.includes(key)).slice(0, 2);
  }
  return next;
}
