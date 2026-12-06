export const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const skills = {
  grammar: { name: 'Грамматика', icon: 'pencil-line', advice: 'Тренируй вопросительный порядок слов и выбор времени в коротких устных ответах.' },
  vocabulary: { name: 'Словарный запас', icon: 'book-open', advice: 'Запоминай слова вместе с соседними словами и пробуй использовать их в диалоге.' },
  listening: { name: 'Аудирование', icon: 'headphones', advice: 'Сначала слушай реплику целиком, затем повтори её вслух и проверь ключевые детали.' },
  reading: { name: 'Понимание смысла', icon: 'scan-text', advice: 'Перескажи мысль собеседника своими словами, обращая внимание на условия и намерение.' },
};

function item(level, skill, prompt, source, options, correct, reason) {
  return { level, skill, prompt, source, options, correct, reason };
}

export const questions = [
  item('A1', 'grammar', 'Выбери правильный вариант.', 'My sister ___ in London.', ['live', 'lives', 'living', 'is live'], 1, 'В Present Simple к глаголу после he, she или it добавляется -s.'),
  item('A1', 'vocabulary', 'Как попросить принести счёт?', '', ['Could I see the menu?', 'Could I have the bill?', 'Could I book a room?', 'Could I have a seat?'], 1, 'В кафе the bill — это счёт за заказ. В США часто говорят the check.'),
  item('A1', 'listening', 'В какой день состоится встреча?', 'We usually meet on Tuesday, but this week let’s meet on Thursday.', ['В понедельник', 'Во вторник', 'В четверг', 'В пятницу'], 2, 'После but говорящий уточняет, что на этой неделе встреча будет в четверг.'),
  item('A1', 'reading', 'Что нужно принести?', 'We have tea and cups. Please bring some milk.', ['Чай', 'Чашки', 'Воду', 'Молоко'], 3, 'Please bring означает «пожалуйста, принеси». Чай и чашки уже есть.'),
  item('A2', 'grammar', 'Выбери правильный вариант.', 'What ___ last weekend?', ['do you do', 'you did', 'did you do', 'did you did'], 2, 'В вопросе в Past Simple время показывает did, поэтому основной глагол остаётся в форме do.'),
  item('A2', 'vocabulary', 'Что здесь значит give me a hand?', 'Can you give me a hand with this box?', ['Одолжить инструмент', 'Помочь', 'Показать коробку', 'Подождать'], 1, 'Give someone a hand — это «помочь кому-то», часто с практической задачей.'),
  item('A2', 'listening', 'На какое время перенесли встречу?', 'I can’t make it at half past two. Are you free at a quarter to four instead?', ['14:15', '14:30', '15:45', '16:15'], 2, 'A quarter to four — «без четверти четыре», или 15:45.'),
  item('A2', 'reading', 'Куда можно пойти в воскресенье?', 'The museum is open every day except Sunday. The café next door is open all weekend.', ['Только в музей', 'Только в кафе', 'В оба места', 'Оба места закрыты'], 1, 'Except Sunday исключает воскресенье. All weekend включает и субботу, и воскресенье.'),
  item('B1', 'grammar', 'Выбери правильный вариант.', 'I ___ here since I finished school.', ['work', 'have worked', 'had worked', 'am working'], 1, 'Since указывает на начало периода, который продолжается сейчас. Здесь подходит Present Perfect.'),
  item('B1', 'vocabulary', 'Как лучше закончить фразу?', 'We need to ___ a decision by Friday.', ['do', 'take up', 'make', 'set'], 2, 'Make a decision — устойчивое сочетание со значением «принять решение».'),
  item('B1', 'listening', 'Что нужно сделать пассажирам?', 'Due to a technical issue, the train to Bristol will leave from platform six, not platform four. The departure time hasn’t changed.', ['Пройти на платформу 6', 'Ждать на платформе 4', 'Поменять билет', 'Подождать нового времени'], 0, 'Изменилась только платформа. Будет шестая вместо четвёртой.'),
  item('B1', 'reading', 'Почему автор может опоздать?', 'I’ll be there by six unless the bus is late. If that happens, I’ll text you.', ['Он ещё выбирает время', 'Он ждёт ответное сообщение', 'Автобус может опоздать', 'Встречу перенесли'], 2, 'Unless the bus is late означает «если только автобус не опоздает».'),
  item('B2', 'grammar', 'Выбери правильный вариант.', 'If I ___ about the delay, I would have taken a taxi.', ['knew', 'would know', 'have known', 'had known'], 3, 'Third conditional описывает нереальное прошлое. После if используется had + V3.'),
  item('B2', 'vocabulary', 'Что значит rule out?', 'We can’t rule out a problem with the battery.', ['Устранить проблему', 'Исключить такую возможность', 'Заменить батарею', 'Отложить проверку'], 1, 'Rule out — «исключить из возможных вариантов». Сейчас проблема с батареей ещё возможна.'),
  item('B2', 'listening', 'Как говорящий относится к идее?', 'I wouldn’t dismiss the idea entirely. It could save us time, provided we test it on a small scale first.', ['Полностью против', 'Предлагает сразу запускать', 'Готов попробовать при условии небольшого теста', 'Считает тестирование лишним'], 2, 'Provided вводит условие. Говорящий видит пользу, если сначала провести небольшой тест.'),
  item('B2', 'reading', 'Что поддерживает автор?', 'While I see the appeal of cutting costs, I’m reluctant to reduce support hours before we know what customers need.', ['Сокращение часов поддержки прямо сейчас', 'Изучение потребностей клиентов перед сокращением', 'Закрытие службы поддержки', 'Отказ от любых способов экономии'], 1, 'Первое придаточное признаёт аргумент за экономию, а reluctant выражает нежелание сокращать часы преждевременно.'),
  item('C1', 'grammar', 'Выбери правильный вариант.', 'Not until the report was published ___ how serious the problem was.', ['we realised', 'did we realise', 'we did realise', 'had we realise'], 1, 'Если предложение начинается с Not until, в главной части используется инверсия, как в вопросе.'),
  item('C1', 'vocabulary', 'Что значит walking back the promise?', 'The spokesperson appears to be walking back the promise made last week.', ['Повторяет обещание', 'Объясняет, как его выполнить', 'Отступает от обещания', 'Выполнил его раньше срока'], 2, 'Walk back означает смягчить или частично отозвать сказанное ранее.'),
  item('C1', 'listening', 'Что говорящий подразумевает о плане?', 'Calling it ambitious would be generous. We’re already stretched thin, and the figures assume everything goes to plan.', ['Считает план реалистичным', 'Сомневается, что ресурсов хватит', 'Хочет добавить новые задачи', 'Готов выделить больше людей'], 1, 'Would be generous здесь смягчает критику. Stretched thin говорит о нехватке свободных ресурсов.'),
  item('C1', 'reading', 'Какой вывод следует из текста?', 'The findings are suggestive rather than conclusive. By no means should they be taken as evidence that the policy caused the improvement.', ['Данные доказывают причину улучшения', 'Улучшения вообще не было', 'Данных пока недостаточно для вывода о причине', 'Авторы подтвердили, что меры навредили'], 2, 'Suggestive означает, что данные указывают на связь. By no means подчёркивает, что причинно-следственная связь не доказана.'),
];

function turn(line, task, hint, sample, checks, replies = []) {
  return { line, task, hint, sample, checks, replies };
}

export const lessons = [
  {
    id: 'coffee', title: 'В кофейне', icon: 'coffee', color: 'peach', level: 'A1–A2',
    description: 'Сделай заказ, уточни цену и выбери, где выпить кофе.',
    focus: 'Вежливые просьбы', topics: ['vocabulary', 'listening'], partner: 'Бариста', done: 'Thanks! Your order will be ready in a minute.',
    turns: [
      turn('Hi! What can I get for you today?', 'Попроси кофе или другую чашку напитка.', 'Начни вежливую просьбу с I’d like… или Could I have…', 'I’d like a coffee, please.', [[/\b(coffee|latte|cappuccino|espresso|tea|americano|mocha|water|chocolate|juice|matcha|cortado)\b/, 'Назови конкретный напиток, чтобы бариста понял заказ.']], [
        [/\b(tea|matcha)\b/, 'Tea, coming right up. What size would you like?'],
        [/\b(coffee|latte|cappuccino|espresso|americano|mocha)\b/, 'Sure, I’ll get that started. What size would you like?'],
      ]),
      turn('Of course. What size would you like?', 'Выбери размер напитка.', 'Small — маленький, medium — средний, large — большой.', 'A medium, please.', [[/\b(small|medium|large|regular|big|tall|grande|venti)\b/, 'Укажи размер напитка.']]),
      turn('Anything else?', 'Откажись или попроси что-нибудь ещё. Затем спроси итоговую цену.', 'Для цены подойдёт How much is it? или How much is that altogether?', 'No, thanks. How much is it altogether?', [[/\b(how much|what(?:’|'| i)s the (?:total|price)|what do i owe|what does it cost|total|bill)\b/, 'Спроси, сколько стоит заказ.']]),
      turn('That’s four dollars fifty. Is that for here or to go?', 'Скажи, будешь пить здесь или возьмёшь с собой.', 'For here — здесь. To go или takeaway — с собой.', 'To go, please.', [[/\b(to go|take\s?away|take it with|for here|stay|have it here|drink it here|dine in|take out)\b/, 'Уточни, будешь пить здесь или возьмёшь с собой.']], [
        [/\b(for here|stay|have it here|drink it here|dine in)\b/, 'Great. You can take a seat, and I’ll bring it over.'],
        [/\b(to go|take\s?away|take it with|take out)\b/, 'Sure, I’ll put a lid on it for you. Have a nice day!'],
      ]),
    ],
  },
  {
    id: 'directions', title: 'Узнать дорогу', icon: 'map-pin', color: 'mint', level: 'A1–A2',
    description: 'Узнай, как дойти до станции и где повернуть.',
    focus: 'Вопросы и уточнения', topics: ['grammar', 'listening'], partner: 'Прохожий', done: 'Exactly. Have a good trip!',
    turns: [
      turn('Hi. Are you looking for something?', 'Попроси подсказать, как пройти к ближайшей станции.', 'Можно спросить How do I get to…? или Could you tell me where … is?', 'Could you tell me where the nearest station is?', [[/\b(station|subway|metro|underground)\b/, 'Назови место, куда хочешь попасть.']]),
      turn('Go straight for two blocks. Then turn left at the pharmacy.', 'Уточни, сколько времени идти пешком.', 'It takes ten minutes — дорога занимает десять минут.', 'How long does it take to walk there?', [[/\b(how long|how far|minutes|walking distance)\b/, 'Спроси о расстоянии или времени в пути.']]),
      turn('About ten minutes. The station is just past the pharmacy, on your right.', 'Переспроси, надо ли повернуть налево у аптеки.', 'Для проверки направления подойдёт So I turn …, right?', 'So I turn left at the pharmacy, right?', [[/\b(left)\b/, 'В первой реплике был поворот налево.'], [/\b(pharmacy|drugstore|chemist)\b/, 'Назови ориентир — аптеку.']]),
    ],
  },
  {
    id: 'interview', title: 'Собеседование', icon: 'briefcase-business', color: 'lavender', level: 'A2–B2',
    description: 'Представься, расскажи о своём опыте и задай вопрос команде.',
    focus: 'Опыт и примеры', topics: ['grammar', 'vocabulary'], partner: 'Рекрутер', done: 'Good question. We’ll cover that in the next round. Thanks for your time!',
    turns: [
      turn('Thanks for joining us. Could you tell me a little about yourself?', 'Назови свою роль, навыки или то, что сейчас изучаешь.', 'Попробуй I’m currently studying… или I have experience with…', 'I’m studying software engineering, and I’m interested in software testing.', [[/\b(i am|i'm|i work|i study|i have|i recently|my experience|my background|i've|i enjoy|i started)\b/, 'Начни с короткого факта о себе, своей роли или опыте.']]),
      turn('Can you give me an example of a problem you solved?', 'Назови конкретную проблему и что ты сделал, чтобы её решить.', 'Расскажи сначала о проблеме, а затем о своём действии: I noticed …, so I …', 'I noticed that the checkout page wasn’t loading, so I checked the browser console and found a broken link.', [[/\b(issue|problem|bug|error|failed|broken|couldn.t|wasn.t|wouldn.t|noticed|missing|slow|challenge|working)\b/, 'Уточни, в чём была проблема.'], [/\b(so|then|checked|tested|fixed|found|updated|reported|changed|asked|resolved|used|decided|investigated)\b/, 'Добавь конкретное действие, которое ты предпринял.']]),
      turn('Thanks for the example. Do you have any questions for us?', 'Задай один вопрос о команде, работе или процессе обучения.', 'Начни с How does the team…? или What would my first week look like?', 'How does the team give feedback to new employees?', [[/\b(how|what|when|who|could|would|do you|is there|are there|can you|tell me)\b/, 'Сформулируй вопрос работодателю.']]),
    ],
  },
  {
    id: 'hotel', title: 'В отеле', icon: 'bed-double', color: 'sky', level: 'A2–B1',
    description: 'Заселись в номер и уточни детали проживания.',
    focus: 'Уточняющие вопросы', topics: ['grammar', 'vocabulary'], partner: 'Администратор', done: 'You’re all set. Enjoy your stay!',
    turns: [
      turn('Welcome! How can I help you?', 'Скажи, что у тебя бронь, и назови имя, на которое она оформлена.', 'I have a reservation under the name…', 'I have a reservation under the name Taylor.', [[/\b(reservation|booking|booked)\b/, 'Скажи, что у тебя есть бронь.'], [/\b(name|under|for|i.m)\b/, 'Добавь имя, по которому сотрудник найдёт бронь.']]),
      turn('I’ve found your reservation. Breakfast is included in your stay.', 'Узнай, где и когда подают завтрак.', 'Можно задать два коротких вопроса. Where…? What time…?', 'Where is breakfast served, and what time does it start?', [[/\b(where|which floor|location)\b/, 'Спроси, где подают завтрак.'], [/\b(what time|when|how early|how late|hours)\b/, 'Уточни время завтрака.']]),
      turn('It’s served in the lobby from seven to ten. Is there anything else?', 'Спроси, можно ли выехать позже.', 'Поздний выезд — late checkout или check out later.', 'Would it be possible to check out a little later?', [[/\b(check\s?out|check.?out|leave)\b/, 'Упомяни выезд из отеля.'], [/\b(late|later|extension|after|until)\b/, 'Скажи, что хочешь выехать позже обычного.']]),
    ],
  },
  {
    id: 'smalltalk', title: 'Знакомство', icon: 'messages-square', color: 'peach', level: 'A2–B1',
    description: 'Поддержи короткий разговор и найди общие интересы.',
    focus: 'Ответы с деталями', topics: ['vocabulary', 'listening'], partner: 'Сэм', done: 'That sounds fun. It was nice talking to you!',
    turns: [
      turn('Hey, I’m Sam. What brought you here today?', 'Поздоровайся и расскажи, зачем пришёл.', 'I came here because… или I’m here to…', 'Hi, Sam! I’m here to meet new people and practise my English.', [[/\b(here|came|wanted|thought|looking|invited|to meet|to learn|to see|to practice|to practise)\b/, 'Расскажи, что привело тебя сюда.']]),
      turn('Nice! What do you like doing in your free time?', 'Назови занятие и добавь одну деталь о нём.', 'Можешь сказать, как часто или почему тебе это нравится.', 'I like playing video games. I usually play with my friends on weekends.', [[/\b(like|love|enjoy|play|watch|read|run|cook|spend|go|usually|often|collect|sing|dance)\b/, 'Назови одно занятие.']], [
        [/\b(games|gaming)\b/, 'I play with friends sometimes, too. I’ve been trying out new hobbies lately.'],
        [/\b(gym|running|work out|cycling|exercise)\b/, 'That sounds like a good way to switch off. I’ve been trying out new hobbies lately.'],
      ]),
      turn('That’s cool. I’ve been trying out new hobbies lately.', 'Задай встречный вопрос об увлечениях.', 'Попробуй What have you tried so far?', 'What have you tried so far?', [[/\b(what|which|how|have you|did you|do you)\b/, 'Задай встречный вопрос, чтобы поддержать разговор.']]),
    ],
  },
  {
    id: 'airport', title: 'В аэропорту', icon: 'plane', color: 'mint', level: 'A2–B1',
    description: 'Сдай багаж и узнай, когда начинается посадка.',
    focus: 'Время и детали', topics: ['listening', 'reading'], partner: 'Сотрудник аэропорта', done: 'Boarding starts at a quarter past six. Have a good flight!',
    turns: [
      turn('Good afternoon. May I see your passport, please?', 'Передай паспорт и скажи, сколько сумок сдаёшь.', 'Сдать сумку в багаж — check a bag.', 'Here you go. I’d like to check one bag, please.', [[/\b(one|two|three|zero|a|no|1|2|3)\s+(?:checked\s+|small\s+|large\s+)?(?:bag|bags|suitcase|suitcases|luggage)\b|\bno (?:checked )?(?:bags|luggage)\b/, 'Уточни, сколько сумок сдаёшь.']]),
      turn('Thanks. Would you prefer a window seat or an aisle seat?', 'Выбери место у окна или у прохода.', 'Window — окно. Aisle — проход, s в этом слове не произносится.', 'An aisle seat would be great, thank you.', [[/\b(window|aisle|either|middle|don.t mind)\b/, 'Скажи, какое место предпочитаешь.']], [
        [/\bwindow\b/, 'I’ve reserved a window seat for you. Your flight leaves from gate twelve.'],
        [/\baisle\b/, 'I’ve reserved an aisle seat for you. Your flight leaves from gate twelve.'],
      ]),
      turn('Your boarding pass is ready. Your flight leaves from gate twelve.', 'Переспроси, когда начинается посадка.', 'Время посадки можно уточнить с What time does boarding start?', 'What time does boarding start?', [[/\b(board|boarding)\b/, 'Спроси именно о посадке.'], [/\b(when|what time|how soon)\b/, 'Уточни время начала посадки.']]),
    ],
  },
  {
    id: 'support', title: 'Разговор с поддержкой', icon: 'headset', color: 'lavender', level: 'B1–B2',
    description: 'Опиши проблему, что уже пробовал и какой помощи ждёшь.',
    focus: 'Описание проблем', topics: ['grammar', 'reading'], partner: 'Техподдержка', done: 'I can look into that. Thanks for explaining what you’ve already tried.',
    turns: [
      turn('Hello. What can I help you with today?', 'Опиши проблему: после обновления не получается войти в аккаунт.', 'Попробуй I haven’t been able to … since …', 'I haven’t been able to sign in since the latest update.', [[/\b(log|sign|account|access|login)\b/, 'Упомяни проблему со входом.'], [/\b(update|updated|upgraded)\b/, 'Укажи, что проблема началась после обновления.']]),
      turn('I see. Have you tried anything to fix it yet?', 'Назови действие, которое ты уже попробовал, и расскажи, помогло ли.', 'I’ve already tried …, but …', 'I’ve already reset my password, but I still get the same error.', [[/\b(reset|restarted|tested|tried|changed|reinstalled|cleared|checked|contacted)\b/, 'Назови одно действие, которое ты уже сделал.']]),
      turn('Thanks. I’ll open a ticket so our team can investigate.', 'Попроси сообщить, как следить за заявкой или когда ждать ответа.', 'Could you tell me when I can expect an update?', 'Could you tell me when I can expect a reply?', [[/\b(when|how|ticket number|follow up|reference|hear back|track|response|reply)\b/, 'Уточни срок ответа или способ следить за заявкой.']]),
    ],
  },
  {
    id: 'planning', title: 'Рабочее обсуждение', icon: 'presentation', color: 'sky', level: 'B2–C1',
    description: 'Возрази вежливо, предложи компромисс и обоснуй его.',
    focus: 'Аргументация', topics: ['reading', 'vocabulary'], partner: 'Коллега', done: 'That seems fair. Let’s start with a small test and review the results together.',
    turns: [
      turn('I’d like to roll out the new feature to everyone on Friday. What do you think?', 'Вежливо обозначь риск пятничного запуска для всех пользователей.', 'I see the benefits, but I’d be concerned about…', 'I see the benefits, but I’d be concerned about bugs over the weekend.', [[/\b(concern|concerned|risk|risky|weekend|bugs|support|problem|issue|fail|failure|testing)\b/, 'Назови конкретный риск запуска.']]),
      turn('That’s fair. How could we move forward without delaying it for everyone?', 'Предложи компромисс: начать с небольшой группы или ограниченного запуска.', 'Try a pilot, start with a small group или roll it out gradually.', 'Why don’t we pilot it with a small group before we roll it out more widely?', [[/\b(pilot|gradual|gradually|group|beta|staged|limited|test|subset|percentage|sample)\b/, 'Сформулируй, как можно ограничить запуск.']]),
      turn('What would tell us it’s safe to roll it out more widely?', 'Назови критерий и объясни, как по нему примешь решение.', 'If the error rate stays below…, we can…', 'If the error rate stays below one percent for two days, we can expand the rollout.', [[/\b(error|rate|percent|feedback|complaints|failures|metric|reports|crashes|performance|bugs|users|usage)\b/, 'Назови показатель, который команда сможет наблюдать.']]),
    ],
  },
];

export const oral = [
  turn('What do you usually do on weekends, and why do you enjoy it?', 'Расскажи, что обычно делаешь на выходных и почему тебе это нравится.', 'Используй I usually … и добавь причину с because или so.', 'I usually go cycling because I like being outdoors.', [[/\b(because|since|so|helps|enjoy|like|fun|relax|relaxing|makes|lets)\b/, 'Добавь причину или объясни, что тебе нравится в этом занятии.']]),
  turn('Tell me about a problem you faced recently. How did you handle it?', 'Приведи недавний пример. Скажи, что произошло и как ты поступил.', 'Построй ответ из двух частей: I had an issue with …, so I …', 'I missed my train last Friday, so I checked the timetable and booked a later one.', [[/\b(so|then|decided|managed|solved|fixed|asked|checked|tried|handled|called|found|helped|booked|resolved)\b/, 'Расскажи, какое действие ты предпринял.']]),
];

export const drills = [
  { id: 'coffee', level: 'A1–A2', title: 'Вежливая просьба', text: 'Could I have a cup of coffee, please?', hint: 'Выдели голосом cup и coffee. Could I произнеси слитно.' },
  { id: 'directions', level: 'A2', title: 'Вопрос о времени', text: 'How long does it take to get there?', hint: 'Ударные слова — long, take и there. Does it произнеси слитно.' },
  { id: 'work', level: 'B1', title: 'Просьба о помощи', text: 'I was wondering if you could help me.', hint: 'Выдели wondering и help. Между wondering и if можно говорить без паузы.' },
  { id: 'opinion', level: 'B2', title: 'Мягкое возражение', text: 'I see your point, but I have a few concerns.', hint: 'Сделай короткую паузу после point. Выдели concerns в конце.' },
  { id: 'travel', level: 'A2–B1', title: 'Уточнение в поездке', text: 'Is there a direct train to the airport?', hint: 'Выдели direct train и airport. В конце можно слегка поднять тон.' },
];

export function audioManifest() {
  const entries = questions.flatMap((question, index) => question.skill === 'listening' ? [[`test-${index}`, question.source]] : []);
  for (const lesson of lessons) {
    lesson.turns.forEach((step, index) => {
      entries.push([`${lesson.id}-${index}`, step.line], [`${lesson.id}-${index}-sample`, step.sample]);
      step.replies.forEach(([, line], reply) => entries.push([`${lesson.id}-${index}-reply-${reply}`, line]));
    });
    entries.push([`${lesson.id}-done`, lesson.done]);
  }
  oral.forEach((step, index) => entries.push([`oral-${index}`, step.line], [`oral-${index}-sample`, step.sample]));
  drills.forEach(step => entries.push([`drill-${step.id}`, step.text]));
  return Object.fromEntries(entries);
}
