import { levels, lessons, oral, questions, skills } from './content.mjs';

export function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replaceAll('’', "'").replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim();
}

const rules = [
  [/\bi am agree\b/, 'I agree.', 'Agree — глагол. В утвердительном предложении перед ним не нужно am.'],
  [/\b(i am|i'm) (\d{1,2}|(?:twenty|thirty|forty|fifty)\s+\w+) years\b(?!\s+old)/, 'I’m 25 years old. / I’m 25.', 'Когда указываешь возраст с years, добавь old. Одного числа тоже достаточно.'],
  [/\b(i have|i've got) (\w+(?: \w+)?) years old\b/, 'I’m 25 years old.', 'В английском возраст передают через be, например I am или I’m.'],
  [/\b(he|she|it) don't\b/, 'He / she / it doesn’t …', 'В Present Simple с he, she или it используется doesn’t.'],
  [/\b(i|you|we|they) doesn't\b/, 'I / you / we / they don’t …', 'С I, you, we или they в Present Simple используется don’t.'],
  [/\b(did|didn't) (?:you |he |she |they |we |it |i )?(went|had|got|made|took|saw|said|came|bought|found|did)\b/, 'Did you go? / I didn’t go.', 'Did уже показывает прошедшее время. За ним нужен глагол в начальной форме.'],
  [/\b(he|she) can (goes|works|speaks|drives|comes|takes|says)\b/, 'She can go. / He can speak.', 'После can глагол употребляется в начальной форме, даже если подлежащее — he или she.'],
  [/\b(he|she|it) (go|want|need|work|like|live|have|know)\b/, 'She wants … / He has …', 'В утверждении в Present Simple после he, she или it обычно нужно окончание -s или форма has.'],
  [/\b(i|you|we|they) is\b/, 'I am … / You, we, they are …', 'У глагола be разные формы. Для I нужна am, для you, we и they — are.'],
  [/\b(he|she|it) are\b/, 'He / she / it is …', 'Для he, she и it в настоящем времени используется форма is.'],
  [/\bhow much (it is|this is|that is)\b/, 'How much is it?', 'В прямом вопросе с be сначала ставится is, затем подлежащее it.'],
  [/\bcould you (?:please )?tell me where is (?:the|my|a)\b/, 'Could you tell me where the station is?', 'После Could you tell me…? используется порядок слов утверждения. Сначала the station, затем is.'],
  [/\bhow long (it takes|does it takes)\b/, 'How long does it take?', 'В отдельном вопросе используется does, а take остаётся в начальной форме.'],
  [/\bwhere i can\b/, 'Where can I …?', 'В прямом вопросе после where поставь can перед I.'],
  [/\b(?:i am|i'm) interesting in\b/, 'I’m interested in …', 'Interested описывает твой интерес. Interesting описывает то, что вызывает интерес.'],
  [/\b(?:i am|i'm) boring with\b/, 'I’m bored with …', 'Bored описывает то, что тебе скучно. Boring описывает скучное занятие или предмет.'],
  [/\b(?:looking|look) forward to (meet|see|hear|work|talk)\b/, 'I look forward to meeting you.', 'В look forward to слово to — предлог. После него используй глагол с -ing.'],
  [/\b(?:depend|depends|depending) (from|of)\b/, 'It depends on …', 'Устойчивое сочетание — depend on.'],
  [/\b(?:listen|listening|listened) (music|the radio|a podcast)\b/, 'Listen to music.', 'Когда указываешь, что именно слушаешь, используй listen to.'],
  [/\b(?:discuss|discussed|discussing) about\b/, 'Let’s discuss the issue.', 'После discuss объект ставится напрямую. Можно сказать talk about the issue.'],
  [/\b(?:explain|explained) me (?:how|why|what|the|this)\b/, 'Could you explain it to me?', 'Объясняют что-то человеку: explain something to someone.'],
  [/\b(a|an|many|these) (informations?|advices?)\b/, 'Some information. / A piece of advice.', 'Information и advice неисчисляемые. Для одного совета подойдёт a piece of advice.'],
  [/\b(?:want|wanted|would like) (?:a|to have a) (espresso|americano|iced coffee)\b/, 'I’d like an espresso, please.', 'Перед гласным звуком артикль a меняется на an.'],
  [/\b(?:want|wanted|would like) an (coffee|latte|tea|cappuccino|medium)\b/, 'I’d like a coffee, please.', 'Перед согласным звуком нужен a.'],
  [/\b(?:how many|some|two|three|all) peoples\b/, 'How many people?', 'People уже множественное число для «люди». Peoples обычно означает «народы».'],
  [/\b(?:make|made|making) (?:my |your |some )?homework\b/, 'I did my homework.', 'Для домашней работы используется сочетание do homework.'],
  [/\b(?:do|did|doing) (?:a|the|my) mistake\b/, 'I made a mistake.', 'В английском говорят make a mistake. В прошедшем времени — made a mistake.'],
  [/\b(?:visit|visited|visiting) to (?:the|my|our|a)\b/, 'We visited the museum.', 'После глагола visit место можно поставить напрямую. To встречается в выражении a visit to.'],
  [/\bmore (easier|better|cheaper|faster|slower|worse)\b/, 'It’s easier. / It’s better.', 'Easier и better уже выражают сравнение. Дополнительное more здесь лишнее.'],
  [/\b(?:go|went|going|come|came|coming) to home\b/, 'I went home.', 'С home как направлением используется go home или come home.'],
  [/\bi very (like|enjoy)\b/, 'I really like it.', 'Перед like или enjoy для усиления подойдёт really.'],
  [/\b(i|you|we|they|he|she) (don't|doesn't) can\b/, 'I can’t do it.', 'Для отрицания с can используется can’t. Вспомогательный глагол do здесь не нужен.'],
  [/\bsince (one|two|three|four|five|six|seven|eight|nine|ten|\d+) (days|weeks|months|years)\b/, 'I’ve worked here for two years.', 'Для длительности используй for. После since нужна начальная точка, например since Monday.'],
  [/\b(?:say|said) me (?:that|how|what|the|this)\b/, 'Tell me what happened.', 'Когда обращаешься к человеку с просьбой рассказать, удобно использовать tell me.'],
];

export function feedback(text, step) {
  const phrase = normalize(text);
  const corrections = rules
    .map(([pattern, replacement, explanation], index) => {
      if (pattern.source.includes('how much') && /\b(know|tell me|wonder|check|ask) how much\b/.test(phrase)) return null;
      if (pattern.source.includes('how long') && /\b(know|tell me|wonder|check|ask) how long it takes\b/.test(phrase)) return null;
      if (pattern.source.includes('where i can') && /\b(know|tell me|wonder|check|ask|sure|find out) where i can\b/.test(phrase)) return null;
      const match = phrase.match(pattern);
      return match && { fragment: match[0], replacement, explanation, index };
    })
    .filter(Boolean)
    .slice(0, 3);
  const missingIndices = step.checks.flatMap(([pattern], index) => pattern.test(phrase) ? [] : [index]);
  const missing = missingIndices.map(index => step.checks[index][1]);
  return { corrections, missing, missingIndices };
}

export function feedbackAudio(analysis, stepKey) {
  const narrated = analysis.corrections.flatMap(({ index }) => [`coach-rule-${index}`, `coach-example-${index}`]);
  narrated.push(...analysis.missingIndices.map(index => `coach-${stepKey}-${index}`));
  return narrated.length ? narrated : ['coach-good'];
}

export function spokenCorrection(analysis, stepKey) {
  const correction = analysis.corrections[0];
  if (correction) return [`coach-example-${correction.index}`, `coach-rule-${correction.index}`];
  return analysis.missingIndices.length ? [`coach-${stepKey}-${analysis.missingIndices[0]}`, `${stepKey}-sample`] : [];
}

export function coachingManifest() {
  const lines = { 'coach-good': ['ru', 'Ответ понятен. Послушай пример, чтобы сравнить формулировку.'] };
  rules.forEach(([, replacement, explanation], index) => {
    lines[`coach-rule-${index}`] = ['ru', explanation];
    lines[`coach-example-${index}`] = ['en', replacement.replaceAll('…', '').replaceAll('/', '. ')];
  });
  for (const lesson of [...lessons, { id: 'oral', turns: oral }]) {
    lesson.turns.forEach((step, index) => step.checks.forEach(([, note], check) => {
      lines[`coach-${lesson.id}-${index}-${check}`] = ['ru', note];
    }));
  }
  return lines;
}

export function followUp(step, text) {
  return step.replies.findIndex(([pattern]) => pattern.test(normalize(text)));
}

export function diagnose(answers, speaking) {
  const rows = questions.map((question, index) => ({ ...question, answer: answers[index] }));
  const submitted = rows.filter(row => Number.isInteger(row.answer) && row.answer >= 0);
  const correct = submitted.filter(row => row.answer === row.correct).length;
  const levelResults = levels.map(level => {
    const items = rows.filter(row => row.level === level);
    return { level, correct: items.filter(row => row.answer === row.correct).length, total: items.length };
  });
  let band = 0;
  let totalCorrect = levelResults[0].correct;
  for (let i = 1; i < levels.length; i++) {
    const priorRate = totalCorrect / (i * 4);
    if (levelResults[i].correct >= 3 && priorRate >= .7) band = i;
    totalCorrect += levelResults[i].correct;
  }
  const level = levelResults[0].correct < 2 && band === 0 ? 'До A1' : levels[band];
  const assessed = rows.filter(row => levels.indexOf(row.level) <= Math.min(band + 1, levels.length - 1));
  const focus = Object.keys(skills).map(key => {
    const domain = assessed.filter(row => row.skill === key);
    return { key, correct: domain.filter(row => row.answer === row.correct).length, total: domain.length };
  }).sort((a, b) => a.correct - b.correct || Number(b.key === 'listening') - Number(a.key === 'listening'));
  const mainIssue = focus[0].correct === focus[0].total ? null : focus[0].key;
  const speakingAnswers = speaking.filter(entry => entry?.mode === 'voice');
  const spoken = speakingAnswers.length ? {
    count: speakingAnswers.length,
    rules: speakingAnswers.reduce((total, entry) => total + entry.corrections, 0),
    goals: speakingAnswers.reduce((total, entry) => total + entry.missing, 0),
  } : null;
  const candidates = level === 'До A1' || level === 'A1' ? lessons.slice(0, 2)
    : level === 'A2' ? lessons.slice(0, 6)
      : level === 'B1' ? lessons.slice(2, 7) : lessons.slice(6);
  const recommended = candidates.find(lesson => lesson.topics.includes(mainIssue)) || candidates.at(-1);
  return { level, focus, mainIssue, levelResults, spoken, correct, total: questions.length, answered: submitted.length, recommended: recommended.id };
}

function comparable(text) {
  const sequence = normalize(text)
    .replace(/\bcould've\b/g, 'could have').replace(/\bi'm\b/g, 'i am')
    .replace(/\bit's\b/g, 'it is').replace(/\bdon't\b/g, 'do not')
    .split(' ').filter(Boolean);
  return sequence;
}

export function compareWords(reference, heard) {
  const expected = comparable(reference);
  const actual = comparable(heard);
  const cost = Array.from({ length: expected.length + 1 }, (_, row) => {
    const line = new Array(actual.length + 1).fill(0);
    line[0] = row;
    return line;
  });
  for (let col = 1; col <= actual.length; col++) cost[0][col] = col;
  for (let row = 1; row <= expected.length; row++) {
    for (let col = 1; col <= actual.length; col++) {
      const difference = Number(expected[row - 1] !== actual[col - 1]);
      cost[row][col] = Math.min(cost[row - 1][col - 1] + difference, cost[row - 1][col] + 1, cost[row][col - 1] + 1);
    }
  }
  let row = expected.length;
  let col = actual.length;
  const words = [];
  const extras = [];
  while (row || col) {
    if (row && col && cost[row][col] === cost[row - 1][col - 1] + Number(expected[row - 1] !== actual[col - 1])) {
      words.unshift({ expected: expected[--row], actual: actual[--col] });
    } else if (row && cost[row][col] === cost[row - 1][col] + 1) {
      words.unshift({ expected: expected[--row], actual: '' });
    } else {
      extras.unshift(actual[--col]);
    }
  }
  return { words, extras, matched: words.filter(word => word.expected === word.actual).length };
}
