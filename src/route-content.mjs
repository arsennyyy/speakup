function exchange(scene, line, task, sample, pattern, note, hint = '') {
  return { scene, line, task, sample, checks: [[pattern, note]], hint, replies: [] };
}

export const topics = {
  present: {
    name: 'Привычки в Present Simple', rule: 'Когда говоришь о другом человеке, добавляй -s к глаголу после he или she.',
    turns: [
      exchange('Знакомство', 'What does your friend do after work?', 'Скажи, что друг обычно читает или играет.', 'He usually reads after work.', /\b(reads|plays)\b/, 'Скажи reads или plays. После he в Present Simple глаголу нужно окончание.'),
      exchange('В спортзале', 'How does your sister stay active?', 'Скажи, что она бегает или ходит пешком.', 'She runs three times a week.', /\b(runs|walks)\b/, 'Используй runs или walks, когда рассказываешь о ней.'),
      exchange('В офисе', 'Where does your teammate work?', 'Скажи, что он работает дома или живёт рядом.', 'He works from home most days.', /\b(works|lives)\b/, 'Попробуй he works или he lives.'),
      exchange('Мини-проверка', 'What does your teacher do on Fridays?', 'Скажи, что в пятницу преподаватель преподаёт или ведёт занятия.', 'She teaches in the morning.', /\b(teaches|runs|gives|holds|leads|has)\b/, 'Проверь, что у глагола после she или he есть нужная форма.'),
      exchange('Мини-проверка', 'What does Sam do with his dog every morning?', 'Скажи, что Сэм выгуливает собаку или играет с ней.', 'He walks his dog before breakfast.', /\b(walks|plays|takes|runs)\b/, 'Скажи he walks или he plays.'),
    ],
  },
  past: {
    name: 'Вопросы о прошлом', rule: 'Вопрос о прошлом начинается с Did или вопросительного слова + did. Дальше используй начальную форму глагола.',
    turns: [
      exchange('На вокзале', 'You look familiar. I went on a trip last weekend.', 'Спроси, куда собеседник ездил.', 'Where did you go?', /\bwhere did you (go|travel|head)\b/, 'Попробуй Where did you go? После did ставь go.'),
      exchange('Собеседование', 'I worked on the new checkout last summer.', 'Спроси, что собеседник тестировал.', 'What did you test?', /\bwhat did you (test|check|try)\b/, 'Вопрос о прошлом: What did you test?'),
      exchange('В магазине', 'I bought this at the market yesterday.', 'Спроси, сколько собеседник заплатил.', 'How much did you pay?', /\bhow much did you (pay|spend)\b/, 'У цены есть удобный вопрос: How much did you pay?'),
      exchange('Мини-проверка', 'I met your friend at the conference.', 'Спроси, когда собеседник встретил твоего друга.', 'When did you meet my friend?', /\bwhen did you (meet|see|run into)\b/, 'После When did you нужна начальная форма, например meet.'),
      exchange('Мини-проверка', 'I chose a new laptop last month.', 'Спроси, почему собеседник выбрал этот компьютер.', 'Why did you choose that laptop?', /\bwhy did you (choose|pick|buy|get)\b/, 'Начни с Why did you и используй choose.'),
    ],
  },
  duration: {
    name: 'Опыт и длительность', rule: 'Если что-то началось раньше и продолжается сейчас, удобно использовать have или has + третью форму, а затем since или for.',
    turns: [
      exchange('Собеседование', 'How long have you worked in testing?', 'Скажи, что работаешь в тестировании с 2024 года.', 'I’ve worked in testing since twenty twenty-four.', /\b(i've|i have) (worked|been working|done|been doing)\b.*\bsince\b/, 'Для начальной точки подойдёт I’ve worked in testing since…'),
      exchange('Знакомство', 'How long have you lived here?', 'Скажи, что живёшь здесь два года.', 'I’ve lived here for two years.', /\b(i've|i have) (lived|been living|been)\b.*\bfor (two|2) years\b/, 'Для периода скажи for two years, например I’ve lived here for two years.'),
      exchange('Урок английского', 'When did you start learning English?', 'Скажи, что учишь английский с прошлого года и продолжаешь.', 'I’ve been learning English since last year.', /\b(i've|i have) (studied|learned|learnt|been studying|been learning)\b.*\bsince\b/, 'Подойдёт I’ve been learning English since last year.'),
      exchange('Мини-проверка', 'How long have you known Sam?', 'Скажи, что знаешь Сэма три года.', 'I’ve known Sam for three years.', /\b(i've|i have) known\b.*\bfor (three|3) years\b/, 'С know говорят I’ve known Sam for three years.'),
      exchange('Мини-проверка', 'How long have you had this laptop?', 'Скажи, что ноутбук у тебя с декабря.', 'I’ve had this laptop since December.', /\b(i've|i have) had\b.*\bsince december\b/, 'Начни с I’ve had и добавь since December.'),
    ],
  },
  hypothetical: {
    name: 'Условия и последствия', rule: 'О прошлом, которое могло сложиться иначе, говори If I had …, I would have …',
    turns: [
      exchange('После поездки', 'Our train was late, and we missed the show.', 'Скажи, что при другой информации вы бы взяли такси.', 'If we had known, we would have taken a taxi.', /\bif (we|i) had known\b.*\b(would have|would've) (taken|called|booked)\b/, 'Скажи If we had known, we would have taken a taxi.'),
      exchange('У клиента', 'The release broke the payment page.', 'Скажи, что нашли бы ошибку, если бы проверили страницу.', 'If we had tested the page, we would have found the bug.', /\bif we had (tested|checked)\b.*\b(would have|would've) (found|caught|noticed|seen)\b/, 'Укажи прошлое условие с had tested и последствие с would have found.'),
      exchange('У театра', 'All the tickets sold out before we arrived.', 'Скажи, что вы бы попали внутрь, если бы пришли раньше.', 'If we had arrived earlier, we would have got in.', /\bif we had (arrived|come|got)\b.*\b(would have|would've)\b/, 'Для прошедшего условия подойдёт If we had arrived earlier.'),
      exchange('Мини-проверка', 'I didn’t double-check the address, so I got lost.', 'Расскажи от своего лица, что получилось бы, проверь ты адрес.', 'If I had checked the address, I would have found the place.', /\bif i had (checked|verified)\b.*\b(would have|would've|wouldn't have)\b/, 'Построй обе части: If I had checked …, I would have …'),
      exchange('Мини-проверка', 'We went out without an umbrella and got soaked.', 'Скажи, что не промокли бы, если бы взяли зонт.', 'If we had brought an umbrella, we wouldn’t have got wet.', /\bif we had (brought|taken)\b.*\b(wouldn't have|would not have)\b/, 'Используй had brought и wouldn’t have.'),
    ],
  },
  emphasis: {
    name: 'Акцент в сложных ответах', rule: 'После Not until или Only then в начале фразы подлежащее и вспомогательный глагол меняются местами.',
    turns: [
      exchange('На встрече', 'When did the team recognise how serious the problem was?', 'Подчеркни, что поняли это только после публикации отчёта. Начни с Not until.', 'Not until the report was published did we realise how serious it was.', /\bnot until\b.*\bdid (we|i|they)\b/, 'После Not until поставь did перед подлежащим.'),
      exchange('Рассказ о поездке', 'You only saw the warning after the train left, right?', 'Подтверди, что увидел предупреждение только тогда. Начни с Only then.', 'Only then did I see the warning.', /\bonly then did i (see|notice|read)\b/, 'Форма для акцента — Only then did I see…'),
      exchange('Рабочее обсуждение', 'You finally found the real cause after checking the logs?', 'Подчеркни, что поняли причину только после проверки логов. Начни с Only after.', 'Only after checking the logs did we understand the cause.', /\bonly after\b.*\bdid (we|i)\b/, 'В главной части используй did we или did I.'),
      exchange('Мини-проверка', 'So you understood how urgent it was only after the client called?', 'Перефразируй с Not until.', 'Not until the client called did we understand how urgent it was.', /\bnot until\b.*\bdid (we|i)\b/, 'После придаточного поставь did перед we или I.'),
      exchange('Мини-проверка', 'The team only made a decision after seeing the results, correct?', 'Перефразируй с Only after.', 'Only after seeing the results did the team make a decision.', /\bonly after\b.*\bdid (the team|we|they)\b/, 'Начни с Only after, затем используй did the team.'),
    ],
  },
  requests: {
    name: 'Вежливые просьбы', rule: 'Could I have …? подходит, чтобы попросить предмет. Could you …? — чтобы попросить кого-то помочь.',
    turns: [
      exchange('В кафе', 'Can I get you anything else?', 'Вежливо попроси счёт.', 'Could I have the bill, please?', /\b(could|may|can|would)\b.*\b(bill|check)\b/, 'Чтобы попросить счёт, скажи Could I have the bill, please?'),
      exchange('В отеле', 'Good evening. How can I help?', 'Вежливо попроси дополнительные полотенца.', 'Could you bring me some extra towels, please?', /\b(could|may|can|would)\b.*\btowels?\b/, 'Совмести вежливое начало Could you… и слово towels.'),
      exchange('На работе', 'That box looks heavy.', 'Вежливо попроси помочь с коробкой.', 'Could you give me a hand with this box?', /\b(could|can|would)\b.*\bhelp\b|\bgive me a hand\b/, 'Попробуй Could you give me a hand? Это вежливая просьба о помощи.'),
      exchange('Мини-проверка', 'How can I help today?', 'Попроси принести стакан воды.', 'Could I have a glass of water, please?', /\b(could|may|can|would)\b.*\bwater\b/, 'Используй вежливое начало и назови, что хочешь получить.'),
      exchange('Мини-проверка', 'Are you having trouble with the door?', 'Вежливо попроси открыть дверь.', 'Could you open the door for me, please?', /\b(could|would|can)\b.*\bopen\b/, 'Попробуй Could you open the door, please?'),
    ],
  },
  phrases: {
    name: 'Устойчивые выражения', rule: 'Запоминай выражение целиком. Например, make a decision и rule out a problem.',
    turns: [
      exchange('На встрече', 'Are we still discussing the two options?', 'Скажи, что пора принять решение.', 'We need to make a decision today.', /\b(make|reach|come to) (a|the|our) decision\b|\bwe (need|have) to decide\b/, 'Для «принять решение» подойдёт make a decision.'),
      exchange('В техподдержке', 'Could the battery still be causing the problem?', 'Скажи, что пока нельзя исключить проблему с батареей.', 'We can’t rule out a problem with the battery yet.', /\b(can't|cannot|couldn't|can not) (rule out|exclude|eliminate)\b/, 'Скажи we can’t rule out… Это значит, что причина ещё возможна.'),
      exchange('На созвоне', 'The supplier changed the delivery date again.', 'Скажи, что нужно обсудить проблему.', 'We should discuss the issue with them.', /\bdiscuss (the|this|it|that|our)\b|\btalk about\b/, 'После discuss объект ставится напрямую. Можно сказать talk about the issue.'),
      exchange('Мини-проверка', 'I submitted the wrong file. What should I tell them?', 'Скажи от своего лица, что допустил ошибку и отправишь нужный файл.', 'I made a mistake. I’ll send the right file now.', /\b(made|make) (a|one) mistake\b|\bi (got|sent) (it|the wrong)\b/, 'Устойчивое сочетание — make a mistake. В прошедшем времени — made a mistake.'),
      exchange('Мини-проверка', 'Should we wait until the weekend to decide?', 'Скажи, что решение нужно принять сегодня.', 'Let’s make a decision today.', /\b(make|reach) (a|the|our) decision\b|\bdecide today\b/, 'Можно сказать make a decision today.'),
    ],
  },
  listening: {
    name: 'Время, числа и изменения на слух', rule: 'Слушай последнее уточнение после but, instead или actually. Ответь своими словами и повтори нужную деталь.',
    turns: [
      exchange('Договориться о встрече', 'Two thirty no longer works for me. Can we meet at a quarter to four instead?', 'Подтверди новое время встречи.', 'Sure, a quarter to four works for me.', /\b(a quarter to four|three[- ]forty[- ]five|3\s*45|15\s*45)\b/, 'Новое время — без четверти четыре. Можно сказать a quarter to four.'),
      exchange('На вокзале', 'The train was due at platform four, but it’s leaving from platform six now.', 'Уточни, на какую платформу нужно идти.', 'So we need to go to platform six, right?', /\b(platform (six|6)|(six|6) is the platform)\b/, 'После but прозвучал новый номер. Это шестая платформа.'),
      exchange('Договориться о дне', 'I’m free on Monday, but Thursday is better for the meeting.', 'Подтверди, в какой день встречаться.', 'Thursday works for me.', /\bthursday\b/, 'Собеседник предпочёл Thursday. Monday был запасным вариантом.'),
      exchange('Мини-проверка', 'We normally open at nine. Today, though, the doors open at half past ten.', 'Переспроси, во сколько откроются двери сегодня.', 'Just to check, you open at half past ten today?', /\b(half past ten|ten[- ]thirty|10\s*30)\b/, 'Сегодня двери откроются в половине одиннадцатого.'),
      exchange('Мини-проверка', 'The concert was supposed to start at seven, but they moved it to eight fifteen.', 'Подтверди новое время концерта.', 'So it starts at eight fifteen?', /\b(eight[- ]fifteen|a quarter past eight|20\s*15|8\s*15)\b/, 'Новое время — четверть девятого.'),
    ],
  },
  meaning: {
    name: 'Условия и скрытый смысл на слух', rule: 'В ответе повтори ограничение или объясни, что человек имеет в виду. Слова unless, except и provided меняют смысл всей фразы.',
    turns: [
      exchange('Договориться о встрече', 'I’ll get there by six unless the bus is late.', 'Уточни, при каком условии собеседник может опоздать.', 'So you might be late if the bus is delayed?', /\bbus\b.*\b(late|delay|delayed|slow)\b/, 'Речь о том, что автобус может опоздать.'),
      exchange('У музея', 'We’re open every day except Sunday, but the café stays open all weekend.', 'Подтверди, куда можно пойти в воскресенье.', 'So the café is open on Sunday, but the museum is closed.', /\bcaf[eé]\b.*\b(open|sunday)\b|\b(open|sunday)\b.*\bcaf[eé]\b/, 'В воскресенье открыто кафе. Музей закрыт.'),
      exchange('Рабочее обсуждение', 'I’m happy to try it, provided we run a small test first.', 'Сформулируй условие, на котором коллега согласен.', 'You’re happy to try it if we run a small test first.', /\b(small|pilot|limited)\b.*\b(test|trial)\b|\b(test|trial)\b.*\b(first|small)\b/, 'Коллега согласен, если сначала провести небольшой тест.'),
      exchange('Мини-проверка', 'It’s ambitious. We’re stretched thin, and the budget assumes everything goes perfectly.', 'Объясни, чего опасается коллега.', 'You’re worried we don’t have enough time or people.', /\b(resources|budget|capacity|time|staff|people|overworked|stretched)\b/, 'Здесь коллега сомневается, что хватит ресурсов.'),
      exchange('Мини-проверка', 'You can return the headphones, as long as you still have the receipt.', 'Уточни, при каком условии можно вернуть наушники.', 'I can return them if I still have the receipt, right?', /\b(if|as long as|need|must)\b.*\breceipt\b/, 'Вернуть их можно, если сохранился чек.'),
    ],
  },
  detail: {
    name: 'Связный устный ответ', rule: 'Скажи основную мысль и объясни причину. Для короткого ответа подойдут because, so, then и for example.',
    turns: [
      exchange('Знакомство', 'What do you like doing after work, and why?', 'Назови занятие и объясни, за что оно тебе нравится.', 'I like going to the gym because it helps me relax.', /\b(because|so|since|helps|lets|makes|that way)\b/, 'Добавь причину, например с because.'),
      exchange('Собеседование', 'What happened on your last project, and what did you do?', 'Назови проблему и своё действие.', 'The checkout stopped working, so I checked the browser console.', /\b(so|then|decided|managed|after that)\b/, 'Свяжи проблему и действие словом so или then.'),
      exchange('Дружеский разговор', 'Would you rather work from home or go into the office?', 'Выбери вариант и обоснуй его.', 'I’d rather work from home because I can focus better there.', /\b(because|so|since|reason|helps|lets|easier|can focus)\b/, 'Назови причину, чтобы собеседник понял твою позицию.'),
      exchange('Мини-проверка', 'What’s a skill you want to get better at, and why?', 'Назови навык и объясни, для чего он тебе нужен.', 'I want to speak more confidently because I need English at work.', /\b(because|so|since|reason|would help|lets|allows)\b/, 'Добавь конкретную причину или цель.'),
      exchange('Мини-проверка', 'What would make your workday easier, and why?', 'Предложи одно изменение и объясни, чем оно поможет.', 'Fewer meetings would help because I could focus on the important tasks.', /\b(because|so|since|reason|could focus|would let|would help)\b/, 'Назови изменение и объясни, в чём его польза.'),
    ],
  },
};

export const questionTopics = [
  'present', 'requests', 'listening', 'meaning',
  'past', 'requests', 'listening', 'meaning',
  'duration', 'phrases', 'listening', 'meaning',
  'hypothetical', 'phrases', 'meaning', 'meaning',
  'emphasis', 'phrases', 'meaning', 'meaning',
];

export const baseline = [
  exchange('Знакомство', 'Tell me something you enjoy doing, and why you enjoy it.', 'Назови занятие и объясни причину.', 'I like going to the gym because it helps me relax.', /\b(because|so|since|helps|lets|makes)\b/, 'Добавь, почему тебе нравится это занятие.'),
  exchange('Договориться о встрече', 'I can’t meet at two, but I’m free at half past three.', 'Подтверди новое время встречи.', 'Half past three works for me.', /\b(half past three|three[- ]thirty|3\s*30|15\s*30)\b/, 'Новое время — половина четвёртого.'),
];

export function turnAudio(stem, step) {
  const entries = [[stem, ['en', step.line]], [`${stem}-sample`, ['en', step.sample]]];
  step.checks.forEach(([, note], check) => entries.push([`coach-${stem}-${check}`, ['ru', note]]));
  return entries;
}

export function routeAudio() {
  return Object.fromEntries([
    ...Object.entries(topics).flatMap(([key, topic]) => topic.turns.flatMap((step, index) => turnAudio(`route-${key}-${index}`, step))),
    ...baseline.flatMap((step, index) => turnAudio(`route-baseline-${index}`, step)),
    ['route-done', ['en', 'Nice work today. See you in the next session!']],
    ['voice-retry', ['ru', 'Я не расслышал ответ. Попробуй сказать чуть громче.']],
    ['voice-again', ['ru', 'Попробуй ещё раз.']],
  ]);
}
