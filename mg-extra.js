(function () {
    'use strict';

    function mgTone(freq, dur, vol) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            if (!window._mgX) window._mgX = new AC();
            const ctx = window._mgX;
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'triangle';
            o.frequency.value = freq;
            g.gain.value = vol || 0.06;
            g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
            o.connect(g); g.connect(ctx.destination);
            o.start(); o.stop(ctx.currentTime + dur);
        } catch (e) {}
    }

    function mgBestGet(key) {
        try { return parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) { return 0; }
    }
    function mgBestSet(key, n) {
        const b = Math.max(mgBestGet(key), n);
        try { localStorage.setItem(key, String(b)); } catch (e) {}
        return b;
    }

    /* ========== ВИКТОРИНА ========== */
    const MG_Q_LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 50000];
    const MG_Q_SAFE = 4;

    const MG_QUIZ = {
        football: {
            easy: [
                { q: 'Сколько игроков одной команды одновременно на поле в футболе?', a: ['11', '7', '9', '15'], c: 0 },
                { q: 'Сколько минут длится основное время матча?', a: ['90', '80', '60', '45'], c: 0 },
                { q: 'Чем полевому игроку нельзя играть специально?', a: ['Руками', 'Головой', 'Грудью', 'Бёдрами'], c: 0 },
                { q: 'Как называется удар с 11 метров?', a: ['Пенальти', 'Угловой', 'Аут', 'Штрафной с центра'], c: 0 },
                { q: 'Сколько жёлтых карточек одному игроку обычно хватает для удаления?', a: ['Две', 'Три', 'Одна', 'Четыре'], c: 0 },
                { q: 'Кто один может брать мяч руками в своей штрафной?', a: ['Вратарь', 'Капитан', 'Центральный защитник', 'Судья'], c: 0 },
                { q: 'Как называется удар с угла поля?', a: ['Угловой', 'Пенальти', 'Аут', 'Офсайд'], c: 0 },
                { q: 'Как часто проходит чемпионат мира FIFA?', a: ['Раз в 4 года', 'Каждый год', 'Раз в 2 года', 'Раз в 5 лет'], c: 0 },
                { q: 'Сколько очков даёт победа в чемпионате?', a: ['3', '1', '2', '5'], c: 0 },
                { q: 'Городской клуб «Атом» из Волгодонска играет в…', a: ['Футбол', 'Хоккей', 'Регби', 'Гандбол'], c: 0 }
            ],
            medium: [
                { q: 'Какова длина штрафной площади от линии ворот?', a: ['16,5 м', '11 м', '9,15 м', '5,5 м'], c: 0 },
                { q: 'Какова ширина футбольных ворот?', a: ['7,32 м', '5 м', '8 м', '11 м'], c: 0 },
                { q: 'Какова высота футбольных ворот?', a: ['2,44 м', '2,00 м', '2,43 м', '3,05 м'], c: 0 },
                { q: 'Радиус центрального круга?', a: ['9,15 м', '11 м', '16,5 м', '5 м'], c: 0 },
                { q: 'Минимальная дистанция стены на штрафном?', a: ['9,15 м', '5 м', '11 м', '16,5 м'], c: 0 },
                { q: 'Что такое хет-трик?', a: ['Три гола одного игрока за матч', 'Три карточки', 'Три пенальти', 'Три замены'], c: 0 },
                { q: 'Что означает VAR?', a: ['Видеопомощь арбитрам', 'Замена вратаря', 'Видеоаут', 'Виртуальный офсайд-робот FIFA'], c: 0 },
                { q: 'Офсайд не фиксируют, если атакующий…', a: ['На своей половине поля', 'Стоит у углового флажка', 'Касается мяча головой', 'Является капитаном'], c: 0 },
                { q: 'Сколько судей на линиях обычно в матче (без VAR)?', a: ['Два', 'Один', 'Четыре', 'Ноль'], c: 0 },
                { q: 'Стандартная длительность одного тайма?', a: ['45 минут', '40 минут', '30 минут', '60 минут'], c: 0 }
            ],
            hard: [
                { q: 'В каком году прошёл первый чемпионат мира FIFA?', a: ['1930', '1924', '1950', '1966'], c: 0 },
                { q: 'Кто выиграл чемпионат мира 2018?', a: ['Франция', 'Хорватия', 'Германия', 'Бразилия'], c: 0 },
                { q: 'Кто выиграл чемпионат мира 2022?', a: ['Аргентина', 'Франция', 'Бразилия', 'Испания'], c: 0 },
                { q: 'Сколько «законов игры» утверждает IFAB?', a: ['17', '11', '15', '22'], c: 0 },
                { q: 'До удара пенальти вратарь должен…', a: ['Стоять на линии ворот', 'Выходить с линии', 'Стоять в 5 м', 'Стоять у штанги'], c: 0 },
                { q: 'Мяч в ауте, если он…', a: ['Целиком пересёк боковую линию', 'Коснулся линии', 'Коснулся судьи', 'Остановился в центре'], c: 0 },
                { q: 'Кто изобрёл современный пас «стенка» как тактический приём 1950-х в Венгрии/Бразилии чаще связывают с…', a: ['Комбинационной школой', 'Только английским кик-энд-рашем', 'Правилом офсайда 1863', 'VAR'], c: 0 },
                { q: 'Сколько замен разрешено в обычном матче FIFA (стандарт 2020-х, без доп. времени)?', a: ['Пять', 'Три', 'Семь', 'Одна'], c: 0 },
                { q: '«Панна» в уличном футболе — это…', a: ['Прокидка мяча между ног соперника', 'Удар через себя', 'Автогол', 'Пенальти'], c: 0 },
                { q: 'Диаметр мяча FIFA Quality (размер 5) примерно…', a: ['68–70 см по окружности', '50 см', '90 см', '40 см'], c: 0 }
            ]
        },
        volleyball: {
            easy: [
                { q: 'Сколько игроков одной команды на площадке?', a: ['6', '5', '7', '11'], c: 0 },
                { q: 'Сколько касаний обычно есть у команды до перевода?', a: ['Три', 'Два', 'Четыре', 'Одно'], c: 0 },
                { q: 'Сколько зон на своей половине площадки?', a: ['Шесть', 'Четыре', 'Восемь', 'Девять'], c: 0 },
                { q: 'Очко в современном волейболе дают…', a: ['За каждое разыгранное мячом очко (ралли)', 'Только на своей подаче', 'Только блоком', 'Только эйсом'], c: 0 },
                { q: 'Партия (кроме пятой) играется обычно до…', a: ['25 очков', '15 очков', '21 очка', '30 очков'], c: 0 },
                { q: 'Кто носит отличную майку и играет в защите?', a: ['Либеро', 'Диагональный', 'Связующий', 'Блокирующий'], c: 0 },
                { q: 'Подача выполняется…', a: ['Из-за лицевой линии', 'С трёхметровой', 'С линии атаки', 'Из зоны 3'], c: 0 },
                { q: 'Матч обычно идёт до скольких выигранных партий?', a: ['Трёх (до 3)', 'Одной', 'Двух', 'Пяти обязательных'], c: 0 },
                { q: 'Сетка делит площадку…', a: ['Пополам', 'На три части', 'На шесть равных квадратов заранее', 'Не делит'], c: 0 },
                { q: 'Как называется подача, после которой сразу очко?', a: ['Эйс', 'Блок-аут', 'Плай', 'Пайп'] , c: 0 }
            ],
            medium: [
                { q: 'Размер площадки?', a: ['18 × 9 м', '20 × 10 м', '15 × 8 м', '28 × 15 м'], c: 0 },
                { q: 'Высота сетки у мужчин?', a: ['2,43 м', '2,24 м', '2,44 м', '3,05 м'], c: 0 },
                { q: 'Высота сетки у женщин?', a: ['2,24 м', '2,43 м', '2,00 м', '2,50 м'], c: 0 },
                { q: 'Линия атаки находится в…', a: ['3 м от сетки', '1 м от сетки', '9 м от сетки', 'На лицевой'], c: 0 },
                { q: 'Пятая партия обычно до…', a: ['15 очков', '25 очков', '10 очков', '21 очка'], c: 0 },
                { q: 'Партию нужно выиграть с разницей минимум…', a: ['В 2 очка', 'В 1 очко', 'В 3 очка', 'В 5 очков'], c: 0 },
                { q: 'Зона 4 — это…', a: ['Передняя левая (со стороны команды)', 'Задняя правая', 'Передняя правая', 'Задняя центральная'], c: 0 },
                { q: 'Зона 1 — это…', a: ['Задняя правая', 'Передняя левая', 'Передняя центральная', 'Задняя левая'], c: 0 },
                { q: 'Ротация происходит, когда команда…', a: ['Выигрывает подачу у соперника', 'Набирает 5 очков', 'Меняет либеро', 'Берёт тайм-аут'], c: 0 },
                { q: '«Свечка» на подаче — это…', a: ['Высокий короткий мяч', 'Сильный удар в аут', 'Подача в прыжке планер', 'Пас связующему'], c: 0 }
            ],
            hard: [
                { q: 'Что такое «пайп»?', a: ['Атака с задней линии из зоны 6', 'Подача с вращением', 'Двойной блок', 'Приём снизу двумя руками'], c: 0 },
                { q: 'Может ли либеро выполнять атакующий удар выше верхнего края сетки?', a: ['Нет', 'Да, всегда', 'Только в 5-й партии', 'Только с задней линии'], c: 0 },
                { q: 'Сколько тайм-аутов у команды в партии (классика FIVB)?', a: ['Два', 'Один', 'Три', 'Нет лимита'], c: 0 },
                { q: 'Касание блока…', a: ['Не считается одним из трёх касаний команды', 'Всегда считается касанием', 'Запрещено', 'Даёт автоматическое очко'], c: 0 },
                { q: '«Блок-аут» — это…', a: ['Мяч после блока ушёл в аут — очко атакующему', 'Ошибка блока на сетке', 'Карточка блокирующему', 'Замена центрального'], c: 0 },
                { q: 'Диагональный обычно бьёт из зоны…', a: ['2 (и иногда 1)', 'Только 4', 'Только 6', 'Только 5'], c: 0 },
                { q: 'Сколько партий максимум в матче?', a: ['Пять', 'Три', 'Семь', 'Четыре'], c: 0 },
                { q: 'Мяч коснулся антенны — это…', a: ['Выход / ошибка', 'Игра продолжается', 'Повтор подачи', 'Спорный мяч'], c: 0 },
                { q: 'Переход через среднюю линию стопой целиком…', a: ['Ошибка, если мешает сопернику / полный заступ', 'Всегда разрешён', 'Только либеро', 'Только на блоке'], c: 0 },
                { q: 'Планирующая подача отличается тем, что мяч…', a: ['Почти без вращения, «плавает»', 'Сильно крутится вбок', 'Всегда идёт свечой', 'Бьётся только с прыжка'], c: 0 }
            ]
        },
        basketball: {
            easy: [
                { q: 'Сколько игроков одной команды на площадке?', a: ['5', '6', '7', '11'], c: 0 },
                { q: 'Сколько очков даёт обычный бросок из-под кольца (не штрафной)?', a: ['2', '1', '3', '4'], c: 0 },
                { q: 'Бросок из-за дуги обычно даёт…', a: ['3 очка', '2 очка', '1 очко', '5 очков'], c: 0 },
                { q: 'Штрафной бросок даёт…', a: ['1 очко', '2 очка', '3 очка', 'Ничего'], c: 0 },
                { q: 'Как называется ведение мяча?', a: ['Дриблинг', 'Пас', 'Данк', 'Подбор'], c: 0 },
                { q: 'Подбор — это…', a: ['Поймать мяч после броска', 'Трёхочковый', 'Фол', 'Тайм-аут'], c: 0 },
                { q: 'Высота кольца?', a: ['3,05 м', '2,43 м', '2,00 м', '4 м'], c: 0 },
                { q: 'Сколько четвертей в матче FIBA / NBA?', a: ['Четыре', 'Две', 'Три', 'Пять'], c: 0 },
                { q: 'Данк — это…', a: ['Бросок сверху в кольцо', 'Передача за спиной', 'Блок-шот ногой', 'Спорный мяч'], c: 0 },
                { q: 'Кто вводит мяч после корзины соперника?', a: ['Команда, которой забили, из-за лицевой', 'Всегда центр', 'Судья с центра', 'Капитан со скамейки'], c: 0 }
            ],
            medium: [
                { q: 'Длительность четверти в FIBA?', a: ['10 минут', '12 минут', '8 минут', '15 минут'], c: 0 },
                { q: 'Длительность четверти в NBA?', a: ['12 минут', '10 минут', '8 минут', '20 минут'], c: 0 },
                { q: '24 секунды — это…', a: ['Время на атаку (shot clock)', 'Длительность фола', 'Тайм-аут', 'Овертайм'], c: 0 },
                { q: 'Правило трёх секунд касается…', a: ['Пребывания в штрафной атакующего', 'Ведения', 'Штрафных', 'Замен'], c: 0 },
                { q: 'Сколько фолов в FIBA до дисквалификации игрока?', a: ['5', '6', '4', '3'], c: 0 },
                { q: 'Сколько персональных фолов в NBA до удаления?', a: ['6', '5', '4', '7'], c: 0 },
                { q: 'Ассист — это…', a: ['Передача, после которой забили', 'Блок', 'Подбор в защите', 'Перехват'], c: 0 },
                { q: 'Размер площадки FIBA примерно…', a: ['28 × 15 м', '18 × 9 м', '40 × 20 м', '11 × 11 м'], c: 0 },
                { q: 'Трёхочковая линия FIBA (кроме углов) — около…', a: ['6,75 м', '5 м', '8 м', '4,5 м'], c: 0 },
                { q: 'Спорный мяч в начале ставит…', a: ['Судья между двумя игроками в круге', 'Капитаны у скамейки', 'Тренеры', 'Видеоповтор'], c: 0 }
            ],
            hard: [
                { q: 'Правило 8 секунд — это…', a: ['Перевести мяч на чужую половину', 'Выполнить штрафной', 'Заменить игрока', 'Взять тайм-аут'], c: 0 },
                { q: '«Квил-файв» / and-one — это…', a: ['Попадание с фолом + штрафной', 'Три штрафных', 'Технический фол', 'Овертайм'], c: 0 },
                { q: 'Зонная защита отличается тем, что игроки…', a: ['Держат зону площадки, не личного оппонента', 'Всегда играют прессинг full-court', 'Не имеют права прыгать', 'Играют без дриблинга'], c: 0 },
                { q: '«Трэп» — это…', a: ['Двойной зажим на владеющем', 'Трёхочковый в конце', 'Подбор боксом', 'Скрытый заслон'], c: 0 },
                { q: 'В NBA мяч «в задней зоне» дольше 8 секунд — это…', a: ['Нарушение backcourt / 8 секунд', 'Просто предупреждение', 'Два штрафных', 'Спорный'], c: 0 },
                { q: 'Овертайм FIBA длится…', a: ['5 минут', '10 минут', '2 минуты', 'До первого очка'], c: 0 },
                { q: '«Голден ресив» / tip-in — это…', a: ['Добивание мяча в кольцо в прыжке', 'Передача через всю площадку', 'Фол на броске', 'Зонный прессинг'], c: 0 },
                { q: 'Ширина щита примерно…', a: ['1,80 м', '0,90 м', '3,05 м', '2,43 м'], c: 0 },
                { q: 'Кольцо выступает от щита на…', a: ['15 см', '50 см', '5 см', '40 см'], c: 0 },
                { q: '«Клеар-аут» / clear path foul связан с…', a: ['Фолом на игроке в отрыв без защитника между ним и кольцом', 'Трёхочковой дугой', 'Заменой либеро', 'Правилом 24 секунд только в первой четверти'], c: 0 }
            ]
        }
    };

    const mgQuiz = {
        sport: null, diff: null, i: 0, score: 0, safe: 0,
        used5050: false, locked: false, pick: -1, order: [], hidden: {},
        screen: 'hub'
    };

    function mgQKey() {
        return 'sportik-mg-quiz-' + (mgQuiz.sport || 'x') + '-' + (mgQuiz.diff || 'x');
    }

    window.openMinigameQuiz = function () { navigateTo('minigame_quiz'); };
    window.mgQuizEnter = function () {
        mgQuiz.screen = 'hub';
        mgQuiz.sport = null;
        mgQuiz.diff = null;
        mgQuizRender();
    };

    function mgQShuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    }

    function mgQPack() {
        const list = (MG_QUIZ[mgQuiz.sport] || {})[mgQuiz.diff] || [];
        return list.slice(0, 10).map(function (item) {
            const idx = [0, 1, 2, 3];
            const sh = mgQShuffle(idx);
            const ans = sh.map(function (k) { return item.a[k]; });
            return { q: item.q, a: ans, c: sh.indexOf(item.c) };
        });
    }

    window.mgQuizPickSport = function (sp) {
        mgQuiz.sport = sp;
        mgQuiz.screen = 'diff';
        mgQuizRender();
        mgTone(440, 0.08, 0.05);
    };
    window.mgQuizPickDiff = function (d) {
        mgQuiz.diff = d;
        mgQuiz.i = 0;
        mgQuiz.score = 0;
        mgQuiz.safe = 0;
        mgQuiz.used5050 = false;
        mgQuiz.locked = false;
        mgQuiz.pick = -1;
        mgQuiz.hidden = {};
        mgQuiz.order = mgQPack();
        mgQuiz.screen = 'play';
        mgQuizRender();
        mgTone(620, 0.1, 0.05);
    };
    window.mgQuizBackHub = function () {
        mgQuiz.screen = 'hub';
        mgQuiz.sport = null;
        mgQuizRender();
    };

    window.mgQuizChoose = function (n) {
        if (mgQuiz.locked || mgQuiz.hidden[n]) return;
        mgQuiz.pick = n;
        mgQuizRenderPlay(false);
    };

    window.mgQuizFifty = function () {
        if (mgQuiz.used5050 || mgQuiz.i !== 9 || mgQuiz.locked) return;
        const q = mgQuiz.order[mgQuiz.i];
        const wrong = [0, 1, 2, 3].filter(function (i) { return i !== q.c; });
        const drop = mgQShuffle(wrong).slice(0, 2);
        mgQuiz.hidden = {};
        drop.forEach(function (i) { mgQuiz.hidden[i] = 1; });
        if (mgQuiz.pick >= 0 && mgQuiz.hidden[mgQuiz.pick]) mgQuiz.pick = -1;
        mgQuiz.used5050 = true;
        mgTone(880, 0.12, 0.06);
        mgQuizRenderPlay(false);
    };

    window.mgQuizWalk = function () {
        if (mgQuiz.locked || mgQuiz.i === 0) return;
        mgQuizFinish(mgQuiz.score, 'Забрали очки на вопросе ' + mgQuiz.i);
    };

    window.mgQuizLock = function () {
        if (mgQuiz.locked || mgQuiz.pick < 0) return;
        mgQuiz.locked = true;
        const q = mgQuiz.order[mgQuiz.i];
        const ok = mgQuiz.pick === q.c;
        mgQuizRenderPlay(true);
        setTimeout(function () {
            if (ok) {
                mgQuiz.score = MG_Q_LADDER[mgQuiz.i];
                if (mgQuiz.i === MG_Q_SAFE) mgQuiz.safe = MG_Q_LADDER[MG_Q_SAFE];
                mgTone(740, 0.16, 0.07);
                if (mgQuiz.i >= 9) {
                    mgQuizFinish(mgQuiz.score, 'Лестница пройдена!');
                    return;
                }
                mgQuiz.i += 1;
                mgQuiz.locked = false;
                mgQuiz.pick = -1;
                mgQuiz.hidden = {};
                mgQuizRenderPlay(false);
            } else {
                mgTone(180, 0.25, 0.08);
                const got = mgQuiz.i > MG_Q_SAFE ? mgQuiz.safe : 0;
                mgQuizFinish(got, 'Неверный ответ. Несгораемые: ' + got);
            }
        }, 900);
    };

    function mgQuizFinish(pts, msg) {
        const best = mgBestSet(mgQKey(), pts);
        mgQuiz.screen = 'end';
        mgQuiz.endPts = pts;
        mgQuiz.endMsg = msg;
        mgQuiz.endBest = best;
        mgQuizRender();
    }

    function mgQSportName(id) {
        return id === 'football' ? 'Футбол' : id === 'volleyball' ? 'Волейбол' : 'Баскетбол';
    }
    function mgQDiffName(id) {
        return id === 'easy' ? 'Лёгкий' : id === 'medium' ? 'Средний' : 'Тяжёлый';
    }

    function mgQuizRender() {
        const root = document.getElementById('mg-quiz-root');
        if (!root) return;
        if (mgQuiz.screen === 'hub') {
            root.innerHTML = '<div class="mg-q-hero">' +
                '<div class="mg-q-mark">?</div>' +
                '<p class="text-[10px] font-black uppercase tracking-[0.32em] text-amber-300 mb-2">Студия · номинации</p>' +
                '<h2 class="text-3xl sm:text-5xl font-black italic uppercase text-white leading-none">Выбери спорт</h2>' +
                '<p class="text-sm text-slate-300 mt-3 max-w-lg mx-auto">Три дорожки. Дальше — уровень и лестница очков, как в телешоу.</p>' +
                '</div>' +
                '<div class="mg-q-noms">' +
                [['football', 'Футбол', 'fb', 'cat-football.jpg', '11 игроков · поле'],
                 ['volleyball', 'Волейбол', 'vb', 'cat-volleyball.jpg', '6 зон · сетка'],
                 ['basketball', 'Баскетбол', 'bb', 'cat-basketball.jpg', 'кольцо · 24 секунды']].map(function (s) {
                    return '<button type="button" onclick="mgQuizPickSport(\'' + s[0] + '\')" class="mg-q-nom mg-q-nom--' + s[2] + '">' +
                        '<img src="images/local/' + s[3] + '" alt="">' +
                        '<span class="mg-q-nom-veil"></span>' +
                        '<span class="mg-q-nom-body"><em>Номинация</em><strong>' + s[1] + '</strong><small>' + s[4] + ' · 10 вопросов</small></span></button>';
                }).join('') + '</div>';
            return;
        }
        if (mgQuiz.screen === 'diff') {
            const bestE = mgBestGet('sportik-mg-quiz-' + mgQuiz.sport + '-easy');
            const bestM = mgBestGet('sportik-mg-quiz-' + mgQuiz.sport + '-medium');
            const bestH = mgBestGet('sportik-mg-quiz-' + mgQuiz.sport + '-hard');
            root.innerHTML = '<button type="button" onclick="mgQuizBackHub()" class="text-sm text-amber-300 mb-5">← К номинациям</button>' +
                '<div class="mg-q-hero">' +
                '<p class="text-[10px] font-black uppercase tracking-[0.32em] text-amber-300 mb-2">' + mgQSportName(mgQuiz.sport) + '</p>' +
                '<h2 class="text-3xl font-black italic uppercase text-white">Уровень</h2>' +
                '<p class="text-sm text-slate-400 mt-2">Внутри уровня вопросы идут от проще к сложнее.</p></div>' +
                '<div class="mg-q-diffs">' +
                '<button type="button" onclick="mgQuizPickDiff(\'easy\')" class="mg-q-diff mg-q-diff--easy"><em class="text-[10px] tracking-[0.2em] uppercase not-italic font-black text-teal-200">01</em><b>Лёгкий</b><p>База вида спорта. Чтобы войти в игру.</p><span>Рекорд ' + bestE.toLocaleString('ru-RU') + '</span></button>' +
                '<button type="button" onclick="mgQuizPickDiff(\'medium\')" class="mg-q-diff mg-q-diff--mid"><em class="text-[10px] tracking-[0.2em] uppercase not-italic font-black text-amber-200">02</em><b>Средний</b><p>Правила, размеры, термины.</p><span>Рекорд ' + bestM.toLocaleString('ru-RU') + '</span></button>' +
                '<button type="button" onclick="mgQuizPickDiff(\'hard\')" class="mg-q-diff mg-q-diff--hard"><em class="text-[10px] tracking-[0.2em] uppercase not-italic font-black text-rose-200">03</em><b>Тяжёлый</b><p>История, нюансы, тонкости.</p><span>Рекорд ' + bestH.toLocaleString('ru-RU') + '</span></button>' +
                '</div>';
            return;
        }
        if (mgQuiz.screen === 'end') {
            root.innerHTML = '<div class="mg-q-end">' +
                '<p class="text-[10px] font-black uppercase tracking-[0.28em] text-amber-300">Финал</p>' +
                '<p class="text-5xl font-black text-white tabular-nums mt-2">' + mgQuiz.endPts.toLocaleString('ru-RU') + '</p>' +
                '<p class="text-sm text-slate-300 mt-2">' + mgQuiz.endMsg + '</p>' +
                '<p class="text-xs text-amber-200/80 mt-1">Лучший на этом уровне: ' + mgQuiz.endBest.toLocaleString('ru-RU') + '</p>' +
                '<button type="button" onclick="mgQuizPickDiff(\'' + mgQuiz.diff + '\')" class="mg-up-play !mt-6">Ещё раз</button>' +
                '<button type="button" onclick="mgQuizPickSport(\'' + mgQuiz.sport + '\')" class="mt-3 text-sm font-bold text-amber-300">Сменить уровень</button>' +
                '</div>';
            return;
        }
        mgQuizRenderPlay(false);
    }

    function mgQuizRenderPlay(reveal) {
        const root = document.getElementById('mg-quiz-root');
        if (!root || !mgQuiz.order.length) return;
        const q = mgQuiz.order[mgQuiz.i];
        const letters = ['A', 'B', 'C', 'D'];
        const ladder = MG_Q_LADDER.map(function (pts, i) {
            const n = 10 - i;
            const idx = 9 - i;
            let cls = '';
            if (idx === mgQuiz.i) cls = 'is-now';
            else if (idx < mgQuiz.i) cls = 'is-done';
            if (idx === MG_Q_SAFE) cls += ' is-safe';
            return '<li class="' + cls + '"><span>' + n + '</span><b>' + pts.toLocaleString('ru-RU') + '</b></li>';
        }).join('');
        const fiftyOn = mgQuiz.i === 9 && !mgQuiz.used5050 && !mgQuiz.locked;
        const ans = q.a.map(function (t, n) {
            let cls = 'mg-q-ans';
            if (mgQuiz.hidden[n]) cls += ' is-gone';
            if (mgQuiz.pick === n && !reveal) cls += ' is-pick';
            if (reveal && n === q.c) cls += ' is-ok';
            if (reveal && mgQuiz.pick === n && n !== q.c) cls += ' is-bad';
            return '<button type="button" class="' + cls + '" onclick="mgQuizChoose(' + n + ')" ' + (mgQuiz.hidden[n] || mgQuiz.locked ? 'disabled' : '') + '>' +
                '<i>' + letters[n] + '</i><span>' + t + '</span></button>';
        }).join('');
        root.innerHTML = '<div class="mg-q-board is-' + mgQuiz.sport + '">' +
            '<aside class="mg-q-ladder"><p>Лестница очков</p><ol>' + ladder + '</ol></aside>' +
            '<div class="mg-q-main">' +
            '<div class="mg-q-top">' +
            '<span class="mg-q-chip">' + mgQSportName(mgQuiz.sport) + ' · ' + mgQDiffName(mgQuiz.diff) + '</span>' +
            '<span class="mg-q-score">' + mgQuiz.score.toLocaleString('ru-RU') + ' очк.</span></div>' +
            '<div class="mg-q-q">' +
            '<p class="text-[10px] font-black uppercase tracking-[0.2em] text-sky-200 mb-2">Вопрос ' + (mgQuiz.i + 1) + ' из 10 · ' + MG_Q_LADDER[mgQuiz.i].toLocaleString('ru-RU') + ' очков</p>' +
            '<h3>' + q.q + '</h3></div>' +
            '<div class="mg-q-grid">' + ans + '</div>' +
            '<div class="mg-q-tools">' +
            '<button type="button" class="mg-q-5050' + (fiftyOn ? '' : ' is-off') + '" onclick="mgQuizFifty()">50:50<span>' + (mgQuiz.i === 9 ? 'финал' : 'только 10-й') + '</span></button>' +
            '<button type="button" class="mg-q-walk" onclick="mgQuizWalk()" ' + (mgQuiz.i === 0 || mgQuiz.locked ? 'disabled' : '') + '>Забрать</button>' +
            '<button type="button" class="mg-q-lock" onclick="mgQuizLock()" ' + (mgQuiz.pick < 0 || mgQuiz.locked ? 'disabled' : '') + '>Ответить</button>' +
            '</div></div></div>';
        if (window.lucide) lucide.createIcons();
    }

    /* ========== ВОЛЕЙБОЛ: ПОДАЧА ========== */
    const mgVl = {
        raf: 0, last: 0, mode: 'menu', alive: false, bound: false,
        w: 360, h: 560, dpr: 1, ctx: null,
        target: 3, score: 0, streak: 0, round: 0, total: 12,
        aim: 0.5, power: 0, charging: false, hold: 0,
        ball: null, flash: 0, msg: '', msgT: 0, best: 0,
        wind: 0, parts: [], hits: 0, aces: 0, t: 0, pulse: 0,
        task: 'zone', block: 0, moveEvery: 0, moveAcc: 0, timeLeft: 0, timeMax: 0, label: '', gust: 0
    };

    const VL_ZONES = [
        { id: 1, r: 0, c: 0 }, { id: 6, r: 0, c: 1 }, { id: 5, r: 0, c: 2 },
        { id: 2, r: 1, c: 0 }, { id: 3, r: 1, c: 1 }, { id: 4, r: 1, c: 2 }
    ];

    window.openMinigameVolley = function () { navigateTo('minigame_volley'); };
    window.mgVolleyStop = function () {
        mgVl.alive = false;
        if (mgVl.raf) cancelAnimationFrame(mgVl.raf);
        mgVl.raf = 0;
        mgVl.charging = false;
    };
    window.mgVolleyLeave = function () {
        mgVolleyStop();
        goBack();
    };
    window.mgVolleyEnter = function () {
        mgVl.mode = 'menu';
        mgVl.alive = true;
        mgVl.best = mgBestGet('sportik-mg-vl-best');
        mgVlBind();
        mgVlSize();
        mgVlHud();
        if (mgVl.raf) cancelAnimationFrame(mgVl.raf);
        mgVl.raf = requestAnimationFrame(mgVlLoop);
    };
    window.mgVolleyPlay = function () {
        mgVl.mode = 'play';
        mgVl.score = 0; mgVl.streak = 0; mgVl.round = 0;
        mgVl.hits = 0; mgVl.aces = 0; mgVl.parts = [];
        mgVl.ball = null; mgVl.charging = false; mgVl.power = 0;
        mgVl.aim = 0.5; mgVl.wind = 0;
        mgVl.task = 'zone'; mgVl.block = 0; mgVl.moveEvery = 0; mgVl.timeLeft = 0; mgVl.timeMax = 0;
        mgVlBuildDeck();
        mgVlNext();
        mgTone(520, 0.08, 0.05);
        mgVlHud();
    };

    function mgVlPowerName(p) {
        if (p < 0.32) return 'Свечка';
        if (p < 0.62) return 'Средняя';
        if (p < 0.86) return 'Пушка';
        return 'Риск аута';
    }

    function mgVlPredict(p, aim, withWind, jitter) {
        const r = mgVlRect();
        const sx = r.courtX + aim * r.courtW;
        const sy = mgVl.h - 58;
        const minY = r.top + 6;
        const maxY = r.netY - 8;
        const t = Math.pow(Math.min(1, Math.max(0.08, p)), 0.92);
        const landY = maxY - t * (maxY - minY + 40);
        let landX = sx;
        if (withWind) landX += (mgVl.wind + (jitter ? (Math.random() - 0.5) * mgVl.gust : 0)) * 52;
        if (jitter) landX += (Math.random() * 2 - 1) * (22 - p * 8);
        const landY2 = landY + (jitter ? (Math.random() * 2 - 1) * 10 : 0);
        return { sx: sx, sy: sy, tx: landX, ty: landY2, p: p };
    }

    function mgVlBurst(x, y, col, n) {
        for (let i = 0; i < (n || 10); i++) {
            mgVl.parts.push({
                x: x, y: y,
                vx: (Math.random() - 0.5) * 180,
                vy: -40 - Math.random() * 120,
                t: 0.45 + Math.random() * 0.3,
                c: col
            });
        }
    }

    function mgVlHot(id) {
        if (mgVl.mode !== 'play') return false;
        if (mgVl.task === 'front') return id === 2 || id === 3 || id === 4;
        if (mgVl.task === 'back') return id === 1 || id === 6 || id === 5;
        return id === mgVl.target;
    }

    function mgVlBuildDeck() {
        const specs = [
            { task: 'zone', wind: 0, gust: 0, move: 0, block: 0, time: 0, label: 'Точка' },
            { task: 'zone', wind: 0.25, gust: 0.2, move: 0, block: 0, time: 0, label: 'Лёгкий снос' },
            { task: 'front', wind: 0, gust: 0, move: 0, block: 0, time: 0, label: 'Свечка · 2–4' },
            { task: 'zone', wind: 0.7, gust: 0.35, move: 0, block: 0, time: 0, label: 'Ветер' },
            { task: 'zone', wind: 0.2, gust: 0.2, move: 1.05, block: 0, time: 0, label: 'Бегущая зона' },
            { task: 'back', wind: 0.45, gust: 0.3, move: 0, block: 0, time: 0, label: 'Эйс · 1–6–5' },
            { task: 'zone', wind: 0.4, gust: 0.35, move: 0, block: 1, time: 0, label: 'Блок на линии' },
            { task: 'tiny', wind: 0.5, gust: 0.25, move: 0, block: 0, time: 0, label: 'Только центр' },
            { task: 'zone', wind: 0.35, gust: 0.3, move: 0, block: 0, time: 2.5, label: '2.5 секунды' },
            { task: 'zone', wind: 0.75, gust: 0.45, move: 0.9, block: 0, time: 0, label: 'Бег + ветер' },
            { task: 'back', wind: 0.65, gust: 0.4, move: 0, block: 1, time: 0, label: 'Пушка мимо блока' },
            { task: 'tiny', wind: 0.85, gust: 0.5, move: 0.8, block: 1, time: 2.3, label: 'Финал' }
        ];
        const head = specs.slice(0, 3);
        const mid = specs.slice(3, 11);
        for (let i = mid.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = mid[i]; mid[i] = mid[j]; mid[j] = tmp;
        }
        mgVl.deck = head.concat(mid, [specs[11]]);
    }

    function mgVlSetTask() {
        const n = mgVl.round;
        if (!mgVl.deck || !mgVl.deck.length) mgVlBuildDeck();
        const s = mgVl.deck[Math.min(n - 1, mgVl.deck.length - 1)];
        mgVl.task = s.task;
        mgVl.gust = s.gust;
        mgVl.moveEvery = s.move;
        mgVl.moveAcc = 0;
        mgVl.timeMax = s.time;
        mgVl.timeLeft = s.time;
        const sign = Math.random() < 0.5 ? -1 : 1;
        mgVl.wind = s.wind ? sign * (0.35 + s.wind * 0.7) : 0;
        let z = 1 + Math.floor(Math.random() * 6);
        if (s.task === 'front') z = [2, 3, 4][Math.floor(Math.random() * 3)];
        if (s.task === 'back') z = [1, 6, 5][Math.floor(Math.random() * 3)];
        mgVl.target = z;
        mgVl.block = 0;
        if (s.block) {
            const pool = VL_ZONES.map(function (x) { return x.id; }).filter(function (id) { return id !== z; });
            mgVl.block = pool[Math.floor(Math.random() * pool.length)];
        }
        mgVl.label = s.label + ((s.task === 'zone' || s.task === 'tiny') ? (' · ' + z) : '');
    }

    function mgVlNext() {
        mgVl.round += 1;
        if (mgVl.round > mgVl.total) {
            mgVl.mode = 'over';
            mgVl.best = mgBestSet('sportik-mg-vl-best', mgVl.score);
            mgVlHud();
            return;
        }
        mgVl.ball = null;
        mgVl.charging = false;
        mgVlSetTask();
        mgVl.msg = mgVl.label;
        mgVl.msgT = 1.05;
        mgVlHud();
    }

    function mgVlRect() {
        const m = 18;
        const courtX = m, courtW = mgVl.w - m * 2;
        const top = 36;
        const oppH = mgVl.h * 0.42;
        const netY = top + oppH;
        const cellW = courtW / 3, cellH = oppH / 2;
        return { courtX: courtX, courtW: courtW, top: top, oppH: oppH, netY: netY, cellW: cellW, cellH: cellH, serveY: netY + 28 };
    }

    function mgVlZoneAt(x, y) {
        const r = mgVlRect();
        if (y < r.top || y > r.netY || x < r.courtX || x > r.courtX + r.courtW) return 0;
        const c = Math.min(2, Math.max(0, Math.floor((x - r.courtX) / r.cellW)));
        const row = y < r.top + r.cellH ? 0 : 1;
        const found = VL_ZONES.filter(function (z) { return z.r === row && z.c === c; })[0];
        return found ? found.id : 0;
    }

    function mgVlBind() {
        if (mgVl.bound) return;
        mgVl.bound = true;
        const cv = document.getElementById('mg-vl-cv');
        if (!cv) return;
        const pos = function (ev) {
            const p = ev.changedTouches ? ev.changedTouches[0] : ev;
            const b = cv.getBoundingClientRect();
            return { x: (p.clientX - b.left) * (mgVl.w / b.width), y: (p.clientY - b.top) * (mgVl.h / b.height) };
        };
        const down = function (ev) {
            if (ev.cancelable) ev.preventDefault();
            if (mgVl.mode !== 'play' || mgVl.ball) return;
            const p = pos(ev);
            const r = mgVlRect();
            mgVl.aim = Math.min(0.92, Math.max(0.08, (p.x - r.courtX) / r.courtW));
            mgVl.charging = true;
            mgVl.hold = 0;
            mgVl.power = 0;
        };
        const up = function (ev) {
            if (ev && ev.cancelable) ev.preventDefault();
            if (!mgVl.charging) return;
            mgVl.charging = false;
            mgVlServe();
        };
        const move = function (ev) {
            if (!mgVl.charging) return;
            const p = pos(ev);
            const r = mgVlRect();
            mgVl.aim = Math.min(0.92, Math.max(0.08, (p.x - r.courtX) / r.courtW));
        };
        cv.addEventListener('pointerdown', down, { passive: false });
        window.addEventListener('pointerup', up, { passive: false });
        cv.addEventListener('pointermove', move, { passive: false });
        window.addEventListener('resize', function () { if (mgVl.alive) mgVlSize(); });
    }

    function mgVlServe() {
        const pred = mgVlPredict(mgVl.power, mgVl.aim, true, true);
        mgVl.ball = { x: pred.sx, y: pred.sy, tx: pred.tx, ty: pred.ty, t: 0, dur: 0.52 + (1 - pred.p) * 0.5, p: pred.p, done: false };
        mgTone(200 + pred.p * 420, 0.12, 0.06);
    }

    function mgVlZoneCenter(id) {
        const z = VL_ZONES.filter(function (x) { return x.id === id; })[0];
        const r = mgVlRect();
        if (!z) return { x: 0, y: 0 };
        return { x: r.courtX + (z.c + 0.5) * r.cellW, y: r.top + (z.r + 0.5) * r.cellH };
    }

    function mgVlLand() {
        const b = mgVl.ball;
        if (!b || b.done) return;
        b.done = true;
        const r = mgVlRect();
        const out = b.ty < r.top + 2 || b.ty > r.netY || b.tx < r.courtX || b.tx > r.courtX + r.courtW;
        const z = out ? 0 : mgVlZoneAt(b.tx, b.ty);
        const c = z ? mgVlZoneCenter(z) : { x: 0, y: 0 };
        const dist = z ? Math.sqrt(Math.pow((b.tx - c.x) / r.cellW, 2) + Math.pow((b.ty - c.y) / r.cellH, 2)) : 9;
        const tinyOk = dist < 0.26;
        let ok = false;
        let why = '';
        if (z && z === mgVl.block) {
            why = 'Блок!';
        } else if (mgVl.task === 'front') {
            ok = (z === 2 || z === 3 || z === 4) && b.p <= 0.5;
            why = ok ? '' : (b.p > 0.5 && (z === 2 || z === 3 || z === 4) ? 'Слишком сильно' : (z ? 'Нужна передняя' : 'Аут'));
        } else if (mgVl.task === 'back') {
            ok = (z === 1 || z === 6 || z === 5) && b.p >= 0.52;
            why = ok ? '' : (z && (z === 1 || z === 6 || z === 5) ? 'Слабая, нужна пушка' : (z ? 'Нужна задняя' : 'Аут'));
        } else if (mgVl.task === 'tiny') {
            ok = z === mgVl.target && tinyOk;
            why = ok ? '' : (z === mgVl.target ? 'Не в центр' : (z ? 'Не та зона' : 'Аут'));
        } else {
            ok = z === mgVl.target;
            why = ok ? '' : (z ? ('Зона ' + z + ' · нужна ' + mgVl.target) : 'Аут');
        }
        let pts = 0;
        if (ok) {
            mgVl.streak += 1;
            mgVl.hits += 1;
            pts = 140 + mgVl.streak * 30 + Math.round(b.p * 40);
            if (tinyOk || mgVl.task === 'tiny') {
                pts += 90;
                mgVl.aces += 1;
                mgVl.msg = 'Эйс · ' + z;
                mgVlBurst(b.tx, b.ty, '#fde047', 16);
            } else {
                mgVl.msg = 'Есть · ' + mgVl.label;
                mgVlBurst(b.tx, b.ty, '#34d399', 10);
            }
            mgTone(tinyOk ? 980 : 840, 0.16, 0.07);
        } else {
            mgVl.streak = 0;
            mgVl.msg = why || 'Мимо';
            mgVlBurst(b.tx, b.ty, why === 'Блок!' ? '#a855f7' : '#ef4444', 8);
            mgTone(150, 0.2, 0.07);
        }
        mgVl.score += pts;
        mgVl.flash = 0.32;
        mgVl.msgT = 1.2;
        setTimeout(mgVlNext, 780);
        mgVlHud();
    }

    function mgVlSize() {
        const cv = document.getElementById('mg-vl-cv');
        if (!cv) return;
        const box = cv.parentElement.getBoundingClientRect();
        mgVl.w = Math.max(280, box.width);
        mgVl.h = Math.max(420, box.height);
        mgVl.dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = mgVl.w * mgVl.dpr;
        cv.height = mgVl.h * mgVl.dpr;
        mgVl.ctx = cv.getContext('2d');
        mgVl.ctx.setTransform(mgVl.dpr, 0, 0, mgVl.dpr, 0, 0);
    }

    function mgVlHud() {
        const s = document.getElementById('mg-vl-score');
        const k = document.getElementById('mg-vl-streak');
        const r = document.getElementById('mg-vl-round');
        const b = document.getElementById('mg-vl-best');
        const kind = document.getElementById('mg-vl-kind');
        if (s) s.textContent = String(mgVl.score);
        if (k) k.textContent = '×' + Math.max(1, mgVl.streak);
        if (r) r.textContent = Math.min(mgVl.round, mgVl.total) + '/' + mgVl.total;
        if (b) b.textContent = String(mgVl.best);
        if (kind) kind.textContent = mgVl.mode === 'play' ? (mgVl.label || ('цель ' + mgVl.target)) : 'рекорд ' + mgVl.best;
        const menu = document.getElementById('mg-vl-menu');
        const over = document.getElementById('mg-vl-over');
        if (menu) menu.classList.toggle('hidden', mgVl.mode !== 'menu');
        if (over) {
            over.classList.toggle('hidden', mgVl.mode !== 'over');
            const os = document.getElementById('mg-vl-over-score');
            if (os) os.textContent = String(mgVl.score);
            const st = document.getElementById('mg-vl-over-stars');
            if (st) {
                const n = mgVl.score >= 1400 ? 3 : mgVl.score >= 800 ? 2 : mgVl.score >= 350 ? 1 : 0;
                st.textContent = '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
            }
            const sub = document.getElementById('mg-vl-over-sub');
            if (sub) sub.textContent = 'Попаданий ' + mgVl.hits + ' · эйсов ' + mgVl.aces;
        }
    }

    function mgVlLoop(ts) {
        if (!mgVl.alive) return;
        const dt = Math.min(0.033, ((ts - (mgVl.last || ts)) / 1000) || 0.016);
        mgVl.last = ts;
        mgVl.t += dt;
        mgVl.pulse += dt;
        if (mgVl.mode === 'play' && !mgVl.ball) {
            if (mgVl.moveEvery) {
                mgVl.moveAcc += dt;
                if (mgVl.moveAcc >= mgVl.moveEvery) {
                    mgVl.moveAcc = 0;
                    let z = 1 + Math.floor(Math.random() * 6);
                    if (mgVl.task === 'front') {
                        const opts = [2, 3, 4].filter(function (id) { return id !== mgVl.target && id !== mgVl.block; });
                        z = opts.length ? opts[Math.floor(Math.random() * opts.length)] : 3;
                    } else if (mgVl.task === 'back') {
                        const opts = [1, 6, 5].filter(function (id) { return id !== mgVl.target && id !== mgVl.block; });
                        z = opts.length ? opts[Math.floor(Math.random() * opts.length)] : 6;
                    } else {
                        if (z === mgVl.target) z = (z % 6) + 1;
                        if (z === mgVl.block) z = (z % 6) + 1;
                    }
                    mgVl.target = z;
                    mgVl.label = mgVl.label.replace(/·\s*\d+\s*$/, '· ' + z);
                    mgVlHud();
                }
            }
            if (mgVl.timeMax && mgVl.timeLeft > 0) {
                mgVl.timeLeft -= dt;
                if (mgVl.timeLeft <= 0) {
                    mgVl.timeLeft = 0;
                    mgVl.charging = false;
                    mgVl.streak = 0;
                    mgVl.msg = 'Время!';
                    mgVl.msgT = 1;
                    mgTone(140, 0.2, 0.07);
                    setTimeout(mgVlNext, 500);
                    mgVl.ball = { done: true, t: 1, x: 0, y: 0, tx: 0, ty: 0, p: 0, dur: 1 };
                    mgVlHud();
                }
            }
        }
        if (mgVl.charging) {
            mgVl.hold += dt;
            const tri = Math.abs(((mgVl.hold * 1.9) % 2) - 1);
            mgVl.power = 0.05 + 0.93 * tri;
        }
        if (mgVl.ball && !mgVl.ball.done) {
            if (mgVl.gust) mgVl.ball.tx += Math.sin(mgVl.t * 8.4) * mgVl.gust * 70 * dt;
            mgVl.ball.t += dt / mgVl.ball.dur;
            if (mgVl.ball.t >= 1) {
                mgVl.ball.t = 1;
                mgVlLand();
            }
        }
        for (let i = mgVl.parts.length - 1; i >= 0; i--) {
            const p = mgVl.parts[i];
            p.t -= dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 420 * dt;
            if (p.t <= 0) mgVl.parts.splice(i, 1);
        }
        if (mgVl.flash > 0) mgVl.flash -= dt;
        if (mgVl.msgT > 0) mgVl.msgT -= dt;
        mgVlDraw();
        mgVl.raf = requestAnimationFrame(mgVlLoop);
    }

    function mgVlDrawBall(ctx, x, y, rad) {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(-rad * 0.15, 0, rad, -0.8, 0.8); ctx.fill();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, 0, rad - 1, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -rad + 1); ctx.lineTo(0, rad - 1); ctx.stroke();
        ctx.restore();
    }

    function mgVlDraw() {
        const ctx = mgVl.ctx;
        if (!ctx) return;
        const w = mgVl.w, h = mgVl.h, r = mgVlRect();
        ctx.clearRect(0, 0, w, h);
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#1e1b4b'); g.addColorStop(0.35, '#0f3d3e'); g.addColorStop(1, '#071018');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(248,250,252,0.06)';
        for (let i = 0; i < 18; i++) {
            ctx.beginPath();
            ctx.arc((i * 47 + mgVl.t * 8) % w, 18 + (i % 5) * 6, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = '#b45309';
        ctx.fillRect(r.courtX - 8, r.top - 8, r.courtW + 16, r.oppH + 16);
        const glow = 0.35 + 0.25 * Math.sin(mgVl.pulse * 5);
        VL_ZONES.forEach(function (z) {
            const x = r.courtX + z.c * r.cellW;
            const y = r.top + z.r * r.cellH;
            const on = mgVlHot(z.id);
            const blocked = z.id === mgVl.block && mgVl.mode === 'play';
            ctx.fillStyle = blocked ? 'rgba(127,29,29,0.92)' : (on ? ('rgba(250,204,21,' + glow + ')') : ((z.r + z.c) % 2 ? '#0d9488' : '#115e59'));
            ctx.fillRect(x + 2, y + 2, r.cellW - 4, r.cellH - 4);
            ctx.strokeStyle = blocked ? '#fb7185' : (on ? '#fef9c3' : 'rgba(255,255,255,0.18)');
            ctx.lineWidth = on || blocked ? 2.4 : 1;
            ctx.strokeRect(x + 2, y + 2, r.cellW - 4, r.cellH - 4);
            if (mgVl.task === 'tiny' && on) {
                ctx.strokeStyle = '#fff';
                ctx.beginPath();
                ctx.arc(x + r.cellW / 2, y + r.cellH / 2, Math.min(r.cellW, r.cellH) * 0.18, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.fillStyle = on ? '#fffbeb' : 'rgba(255,255,255,0.78)';
            ctx.font = '900 30px ui-sans-serif, system-ui';
            ctx.textAlign = 'center';
            ctx.fillText(String(z.id), x + r.cellW / 2, y + r.cellH / 2 + 11);
            if (blocked) {
                ctx.fillStyle = '#fecaca';
                ctx.font = '800 11px ui-sans-serif';
                ctx.fillText('БЛОК', x + r.cellW / 2, y + r.cellH - 10);
            }
        });

        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(r.courtX - 6, r.netY - 4, r.courtW + 12, 7);
        ctx.fillStyle = 'rgba(15,23,42,0.55)';
        for (let i = 0; i < 22; i++) {
            ctx.fillRect(r.courtX + i * (r.courtW / 22), r.netY - 22, 2, 22);
            ctx.fillRect(r.courtX, r.netY - 22 + i * 1.1, r.courtW, 0.6);
        }
        ctx.fillStyle = '#eab308';
        ctx.fillRect(r.courtX - 6, r.netY - 24, 8, 28);
        ctx.fillRect(r.courtX + r.courtW - 2, r.netY - 24, 8, 28);

        const ownH = h - r.netY - 16;
        ctx.fillStyle = '#92400e';
        ctx.fillRect(r.courtX, r.netY + 8, r.courtW, ownH);
        ctx.fillStyle = 'rgba(251,191,36,0.12)';
        for (let i = 0; i < 8; i++) ctx.fillRect(r.courtX, r.netY + 8 + i * 12, r.courtW, 4);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(r.courtX + 2, r.netY + 10, r.courtW - 4, ownH - 8);
        ctx.beginPath();
        ctx.moveTo(r.courtX, r.netY + 10 + ownH * 0.33);
        ctx.lineTo(r.courtX + r.courtW, r.netY + 10 + ownH * 0.33);
        ctx.stroke();

        const px = r.courtX + mgVl.aim * r.courtW;
        const py = h - 56;
        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath(); ctx.ellipse(px, py + 18, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px - 8, py - 10, 16, 24);
        ctx.beginPath(); ctx.arc(px, py - 16, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = mgVl.charging ? '#f59e0b' : '#38bdf8';
        ctx.fillRect(px + 6, py - 8, 5, mgVl.charging ? 22 : 16);

        if (mgVl.mode === 'play' && mgVl.charging && !mgVl.ball) {
            const row = mgVl.power < 0.48 ? 1 : 0;
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = '#fde68a';
            ctx.fillRect(r.courtX + 4, r.top + row * r.cellH + 4, r.courtW - 8, r.cellH - 8);
            ctx.globalAlpha = 1;
        }
        if (mgVl.mode === 'play' && mgVl.timeMax) {
            ctx.fillStyle = 'rgba(15,23,42,0.7)';
            ctx.fillRect(r.courtX, r.top - 14, r.courtW, 6);
            ctx.fillStyle = mgVl.timeLeft < 0.8 ? '#ef4444' : '#f59e0b';
            ctx.fillRect(r.courtX, r.top - 14, r.courtW * Math.max(0, mgVl.timeLeft / mgVl.timeMax), 6);
        }

        const meterX = w - 22, meterY = r.top + 8, meterH = r.oppH - 16;
        ctx.fillStyle = 'rgba(7,11,20,0.75)';
        ctx.fillRect(meterX - 10, meterY - 6, 20, meterH + 28);
        const segs = [['#38bdf8', 0.32], ['#facc15', 0.62], ['#fb923c', 0.86], ['#ef4444', 1]];
        let y0 = meterY + meterH;
        segs.forEach(function (s, i) {
            const prev = i ? segs[i - 1][1] : 0;
            const hh = (s[1] - prev) * meterH;
            y0 -= hh;
            ctx.fillStyle = s[0];
            ctx.globalAlpha = 0.35;
            ctx.fillRect(meterX - 6, y0, 12, hh - 1);
            ctx.globalAlpha = 1;
        });
        if (mgVl.charging || mgVl.ball) {
            const ph = (mgVl.ball ? mgVl.ball.p : mgVl.power);
            ctx.fillStyle = '#fff';
            ctx.fillRect(meterX - 8, meterY + meterH - ph * meterH - 3, 16, 6);
        }

        if (Math.abs(mgVl.wind) > 0.08 && mgVl.mode === 'play') {
            ctx.fillStyle = '#7dd3fc';
            ctx.font = '800 11px ui-sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(mgVl.wind > 0 ? 'Ветер →' : '← Ветер', r.courtX + 6, r.top - 12);
        }

        if (mgVl.ball) {
            const u = Math.min(1, mgVl.ball.t);
            const x = mgVl.ball.x + (mgVl.ball.tx - mgVl.ball.x) * u;
            const yLin = mgVl.ball.y + (mgVl.ball.ty - mgVl.ball.y) * u;
            const candle = (1 - mgVl.ball.p) * 110 + 34;
            const y = yLin - Math.sin(u * Math.PI) * candle;
            ctx.fillStyle = 'rgba(253,224,71,0.25)';
            ctx.beginPath(); ctx.arc(x, y + 10, 14, 0, Math.PI * 2); ctx.fill();
            mgVlDrawBall(ctx, x, y, 12);
        }

        mgVl.parts.forEach(function (p) {
            ctx.globalAlpha = Math.max(0, p.t * 2);
            ctx.fillStyle = p.c;
            ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
        });

        if (mgVl.flash > 0) {
            ctx.fillStyle = 'rgba(253,224,71,' + (mgVl.flash * 0.2) + ')';
            ctx.fillRect(0, 0, w, h);
        }
        if (mgVl.msgT > 0 && mgVl.msg) {
            ctx.fillStyle = 'rgba(7,11,20,0.72)';
            ctx.fillRect(w * 0.12, r.netY + 36, w * 0.76, 32);
            ctx.fillStyle = '#fde047';
            ctx.font = '900 18px ui-sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(mgVl.msg, w / 2, r.netY + 58);
        }
        if (mgVl.charging) {
            ctx.fillStyle = '#fff';
            ctx.font = '800 12px ui-sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(mgVlPowerName(mgVl.power), w / 2, h - 14);
        }
        ctx.textAlign = 'left';
    }

    /* ========== БАСКЕТБОЛ: КОЛЬЦО ========== */
    const mgHp = {
        raf: 0, last: 0, mode: 'menu', alive: false, bound: false,
        w: 360, h: 560, dpr: 1, ctx: null, t: 0, g: 1180,
        score: 0, combo: 0, best: 0, hits: 0, swish: 0,
        round: 0, total: 12, label: '', task: 'still',
        hoopX: 180, hoopV: 0, hoopBob: 0, rimR: 26, stand: 0.5,
        needBank: false, banked: false, block: false, scored: false,
        timeLeft: 0, timeMax: 0,
        ball: null, charging: false, hold: 0, power: 0, aimX: 180, flying: false,
        parts: [], flash: 0, msg: '', msgT: 0, netT: 0
    };

    window.openMinigameHoop = function () { navigateTo('minigame_hoop'); };
    window.mgHoopStop = function () {
        mgHp.alive = false;
        if (mgHp.raf) cancelAnimationFrame(mgHp.raf);
        mgHp.raf = 0;
        mgHp.charging = false;
    };
    window.mgHoopLeave = function () {
        mgHoopStop();
        goBack();
    };
    window.mgHoopEnter = function () {
        mgHp.mode = 'menu';
        mgHp.alive = true;
        mgHp.best = mgBestGet('sportik-mg-hoop-best');
        mgHpBind();
        mgHpSize();
        mgHpResetBall();
        mgHpHud();
        if (mgHp.raf) cancelAnimationFrame(mgHp.raf);
        mgHp.raf = requestAnimationFrame(mgHpLoop);
    };
    window.mgHoopPlay = function () {
        mgHp.mode = 'play';
        mgHp.score = 0; mgHp.combo = 0; mgHp.round = 0;
        mgHp.hits = 0; mgHp.swish = 0; mgHp.parts = [];
        mgHp.charging = false; mgHp.flying = false;
        mgHpBuildDeck();
        mgHpNext();
        mgTone(500, 0.08, 0.05);
        mgHpHud();
    };

    function mgHpBuildDeck() {
        const specs = [
            { task: 'still', move: 0, rim: 28, stand: 0.5, bob: 0, bank: 0, block: 0, time: 0, label: 'Спокойное кольцо' },
            { task: 'move', move: 70, rim: 26, stand: 0.5, bob: 0, bank: 0, block: 0, time: 0, label: 'Кольцо едет' },
            { task: 'three', move: 0, rim: 26, stand: 0.2, bob: 0, bank: 0, block: 0, time: 0, label: 'Трёха слева' },
            { task: 'move', move: 110, rim: 24, stand: 0.5, bob: 0, bank: 0, block: 0, time: 0, label: 'Быстрое кольцо' },
            { task: 'tiny', move: 40, rim: 17, stand: 0.5, bob: 0, bank: 0, block: 0, time: 0, label: 'Узкое кольцо' },
            { task: 'bank', move: 0, rim: 28, stand: 0.28, bob: 0, bank: 1, block: 0, time: 0, label: 'Только со щита' },
            { task: 'three', move: 55, rim: 25, stand: 0.8, bob: 0, bank: 0, block: 0, time: 0, label: 'Трёха справа' },
            { task: 'bob', move: 80, rim: 24, stand: 0.5, bob: 1, bank: 0, block: 0, time: 0, label: 'Кольцо прыгает' },
            { task: 'block', move: 60, rim: 26, stand: 0.5, bob: 0, bank: 0, block: 1, time: 0, label: 'Мимо блока' },
            { task: 'timed', move: 90, rim: 24, stand: 0.5, bob: 0, bank: 0, block: 0, time: 2.6, label: '2.6 секунды' },
            { task: 'tiny', move: 100, rim: 16, stand: 0.22, bob: 0, bank: 0, block: 0, time: 0, label: 'Трёха в дырку' },
            { task: 'final', move: 130, rim: 18, stand: 0.78, bob: 1, bank: 0, block: 1, time: 2.4, label: 'Финал' }
        ];
        const head = specs.slice(0, 2);
        const mid = specs.slice(2, 11);
        for (let i = mid.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = mid[i]; mid[i] = mid[j]; mid[j] = tmp;
        }
        mgHp.deck = head.concat(mid, [specs[11]]);
    }

    function mgHpSetTask() {
        if (!mgHp.deck) mgHpBuildDeck();
        const s = mgHp.deck[Math.min(mgHp.round - 1, mgHp.deck.length - 1)];
        mgHp.task = s.task;
        mgHp.label = s.label;
        mgHp.rimR = s.rim;
        mgHp.stand = s.stand;
        mgHp.hoopBob = s.bob ? 1 : 0;
        mgHp.needBank = !!s.bank;
        mgHp.block = !!s.block;
        mgHp.timeMax = s.time;
        mgHp.timeLeft = s.time;
        mgHp.hoopX = mgHp.w * 0.5;
        mgHp.hoopV = s.move ? (Math.random() < 0.5 ? -1 : 1) * s.move : 0;
        mgHpResetBall();
    }

    function mgHpNext() {
        mgHp.round += 1;
        if (mgHp.round > mgHp.total) {
            mgHp.mode = 'over';
            mgHp.best = mgBestSet('sportik-mg-hoop-best', mgHp.score);
            mgHpHud();
            return;
        }
        mgHp.flying = false;
        mgHp.charging = false;
        mgHp.scored = false;
        mgHpSetTask();
        mgHp.msg = mgHp.label;
        mgHp.msgT = 1.05;
        mgHpHud();
    }

    function mgHpResetBall() {
        mgHp.flying = false;
        mgHp.scored = false;
        mgHp.banked = false;
        const x = Math.max(36, Math.min(mgHp.w - 36, mgHp.w * (mgHp.stand || 0.5)));
        mgHp.ball = { x: x, y: mgHp.h - 62, vx: 0, vy: 0, r: 15 };
        mgHp.aimX = x;
        mgHp.power = 0;
    }

    function mgHpRim() {
        const bob = mgHp.hoopBob ? Math.sin(mgHp.t * 4.2) * 16 : 0;
        return {
            x: mgHp.hoopX,
            y: 124 + bob,
            r: mgHp.rimR,
            boardW: 108,
            boardH: 70,
            boardY: 22
        };
    }

    function mgHpShot(power, aimX) {
        const b = mgHp.ball;
        const rim = mgHpRim();
        const g = mgHp.g;
        const need = Math.max(90, b.y - rim.y);
        const peak = need * (0.5 + Math.min(1, Math.max(0, power)) * 0.95);
        const vy = -Math.sqrt(2 * g * peak);
        const disc = vy * vy - 2 * g * need;
        let t = 0.62;
        if (disc > 0) {
            const sq = Math.sqrt(disc);
            t = Math.max((-vy - sq) / g, (-vy + sq) / g);
        }
        return { vx: (aimX - b.x) / Math.max(0.3, t), vy: vy, t: t, peak: peak };
    }

    function mgHpPowerName(p) {
        if (p < 0.34) return 'Недолёт';
        if (p < 0.62) return 'Средний';
        if (p < 0.86) return 'Трёха';
        return 'Перелёт';
    }

    function mgHpBind() {
        if (mgHp.bound) return;
        mgHp.bound = true;
        const cv = document.getElementById('mg-hp-cv');
        if (!cv) return;
        const pos = function (ev) {
            const p = ev.changedTouches ? ev.changedTouches[0] : ev;
            const b = cv.getBoundingClientRect();
            return { x: (p.clientX - b.left) * (mgHp.w / b.width), y: (p.clientY - b.top) * (mgHp.h / b.height) };
        };
        const down = function (ev) {
            if (ev.cancelable) ev.preventDefault();
            if (mgHp.mode !== 'play' || mgHp.flying || mgHp.scored) return;
            const p = pos(ev);
            mgHp.charging = true;
            mgHp.hold = 0;
            mgHp.power = 0.12;
            mgHp.aimX = p.x;
        };
        const move = function (ev) {
            if (!mgHp.charging) return;
            mgHp.aimX = pos(ev).x;
        };
        const up = function (ev) {
            if (ev && ev.cancelable) ev.preventDefault();
            if (!mgHp.charging) return;
            mgHp.charging = false;
            mgHpShoot();
        };
        cv.addEventListener('pointerdown', down, { passive: false });
        cv.addEventListener('pointermove', move, { passive: false });
        window.addEventListener('pointerup', up, { passive: false });
        window.addEventListener('resize', function () { if (mgHp.alive) mgHpSize(); });
    }

    function mgHpShoot() {
        if (!mgHp.ball || mgHp.flying) return;
        const s = mgHpShot(mgHp.power, mgHp.aimX);
        mgHp.ball.vx = s.vx;
        mgHp.ball.vy = s.vy;
        mgHp.flying = true;
        mgHp.banked = false;
        mgTone(220 + mgHp.power * 380, 0.12, 0.06);
    }

    function mgHpBurst(x, y, col, n) {
        for (let i = 0; i < (n || 12); i++) {
            mgHp.parts.push({
                x: x, y: y,
                vx: (Math.random() - 0.5) * 200,
                vy: -30 - Math.random() * 140,
                t: 0.4 + Math.random() * 0.35,
                c: col
            });
        }
    }

    function mgHpFinish(ok, why) {
        if (mgHp.scored) return;
        mgHp.scored = true;
        mgHp.flying = true;
        mgHp.charging = false;
        if (ok) {
            mgHp.combo += 1;
            mgHp.hits += 1;
            let pts = 120 + mgHp.combo * 25;
            if (why === 'Свиш') { pts += 80; mgHp.swish += 1; }
            if (why === 'Щит') pts += 40;
            mgHp.score += pts;
            mgHp.msg = why + ' · +' + pts;
            mgHp.netT = 0.55;
            mgHp.flash = 0.28;
            mgHpBurst(mgHp.hoopX, mgHpRim().y, why === 'Свиш' ? '#fde047' : '#fb923c', 14);
            mgTone(why === 'Свиш' ? 980 : 820, 0.16, 0.07);
        } else {
            mgHp.combo = 0;
            mgHp.msg = why || 'Мимо';
            mgHpBurst(mgHp.ball.x, mgHp.ball.y, '#ef4444', 8);
            mgTone(150, 0.2, 0.07);
        }
        mgHpHud();
        setTimeout(mgHpNext, 820);
    }

    function mgHpSize() {
        const cv = document.getElementById('mg-hp-cv');
        if (!cv) return;
        const box = cv.parentElement.getBoundingClientRect();
        mgHp.w = Math.max(280, box.width);
        mgHp.h = Math.max(420, box.height);
        mgHp.dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = mgHp.w * mgHp.dpr;
        cv.height = mgHp.h * mgHp.dpr;
        mgHp.ctx = cv.getContext('2d');
        mgHp.ctx.setTransform(mgHp.dpr, 0, 0, mgHp.dpr, 0, 0);
        if (!mgHp.flying && mgHp.ball && mgHp.mode !== 'play') {
            mgHp.ball.x = mgHp.w * 0.5;
            mgHp.ball.y = mgHp.h - 62;
        }
    }

    function mgHpHud() {
        const s = document.getElementById('mg-hp-score');
        const c = document.getElementById('mg-hp-combo');
        const r = document.getElementById('mg-hp-round');
        const k = document.getElementById('mg-hp-kind');
        const b = document.getElementById('mg-hp-best');
        if (s) s.textContent = String(mgHp.score);
        if (c) c.textContent = '×' + Math.max(1, mgHp.combo);
        if (r) r.textContent = Math.min(mgHp.round, mgHp.total) + '/' + mgHp.total;
        if (k) k.textContent = mgHp.mode === 'play' ? (mgHp.label || 'бросок') : 'рекорд ' + mgHp.best;
        if (b) b.textContent = String(mgHp.best);
        const menu = document.getElementById('mg-hp-menu');
        const over = document.getElementById('mg-hp-over');
        if (menu) menu.classList.toggle('hidden', mgHp.mode !== 'menu');
        if (over) {
            over.classList.toggle('hidden', mgHp.mode !== 'over');
            const os = document.getElementById('mg-hp-over-score');
            if (os) os.textContent = String(mgHp.score);
            const st = document.getElementById('mg-hp-over-stars');
            if (st) {
                const n = mgHp.score >= 1500 ? 3 : mgHp.score >= 850 ? 2 : mgHp.score >= 400 ? 1 : 0;
                st.textContent = '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
            }
            const sub = document.getElementById('mg-hp-over-sub');
            if (sub) sub.textContent = 'Попаданий ' + mgHp.hits + ' · свишей ' + mgHp.swish;
        }
    }

    function mgHpLoop(ts) {
        if (!mgHp.alive) return;
        const dt = Math.min(0.033, ((ts - (mgHp.last || ts)) / 1000) || 0.016);
        mgHp.last = ts;
        mgHp.t += dt;
        if (mgHp.mode === 'play' && !mgHp.scored) {
            if (mgHp.hoopV) {
                mgHp.hoopX += mgHp.hoopV * dt;
                const m = 58;
                if (mgHp.hoopX > mgHp.w - m) { mgHp.hoopX = mgHp.w - m; mgHp.hoopV *= -1; }
                if (mgHp.hoopX < m) { mgHp.hoopX = m; mgHp.hoopV *= -1; }
            }
            if (mgHp.timeMax && !mgHp.flying && mgHp.timeLeft > 0) {
                mgHp.timeLeft -= dt;
                if (mgHp.timeLeft <= 0) {
                    mgHp.timeLeft = 0;
                    mgHp.charging = false;
                    mgHp.msg = 'Время!';
                    mgHp.msgT = 0.9;
                    mgHpFinish(false, 'Время!');
                }
            }
        }
        if (mgHp.charging) {
            mgHp.hold += dt;
            const tri = Math.abs(((mgHp.hold * 1.75) % 2) - 1);
            mgHp.power = 0.08 + 0.9 * tri;
        }
        if (mgHp.mode !== 'play' && mgHp.ball && !mgHp.flying) {
            mgHp.ball.y = mgHp.h - 62 + Math.sin(mgHp.t * 5.2) * 8;
        }
        if (mgHp.flying && mgHp.ball && !mgHp.scored) {
            const b = mgHp.ball;
            const rim = mgHpRim();
            b.vy += mgHp.g * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;

            const boardL = rim.x - rim.boardW / 2, boardR = rim.x + rim.boardW / 2;
            const onGlass = b.y < rim.y - 12 && b.y > rim.boardY && b.x > boardL + 6 && b.x < boardR - 6;
            const offHole = Math.abs(b.x - rim.x) > rim.r * 0.82;
            if (!mgHp.banked && onGlass && offHole) {
                mgHp.banked = true;
                b.vx += (rim.x - b.x) * 4.2;
                b.vy = Math.abs(b.vy) * 0.38 + 40;
                b.y = Math.max(b.y, rim.boardY + 20);
                mgTone(180, 0.06, 0.04);
            }

            if (mgHp.block) {
                const bx = rim.x, by = rim.y + 46, bw = 34, bh = 52;
                if (Math.abs(b.x - bx) < bw / 2 + b.r && b.y + b.r > by && b.y - b.r < by + bh && b.y > rim.y) {
                    mgHpFinish(false, 'Блок!');
                }
            }

            if (b.vy > 70 && Math.abs(b.y - rim.y) < 16) {
                const dx = Math.abs(b.x - rim.x);
                if (dx < rim.r * 0.62) {
                    if (mgHp.needBank && !mgHp.banked) mgHpFinish(false, 'Нужен щит');
                    else mgHpFinish(true, dx < rim.r * 0.32 ? 'Свиш' : (mgHp.banked ? 'Щит' : 'Есть'));
                } else if (dx < rim.r + b.r * 0.55) {
                    b.vx += (b.x > rim.x ? 90 : -90);
                    b.vy = Math.abs(b.vy) * 0.28;
                    b.y = rim.y + 12;
                    mgTone(240, 0.05, 0.04);
                }
            }

            if (!mgHp.scored && (b.y > mgHp.h - 18 || b.x < -36 || b.x > mgHp.w + 36)) {
                mgHpFinish(false, b.y > mgHp.h - 18 ? 'Недолёт' : 'Мимо');
            }
        }
        for (let i = mgHp.parts.length - 1; i >= 0; i--) {
            const p = mgHp.parts[i];
            p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 380 * dt;
            if (p.t <= 0) mgHp.parts.splice(i, 1);
        }
        if (mgHp.flash > 0) mgHp.flash -= dt;
        if (mgHp.msgT > 0) mgHp.msgT -= dt;
        if (mgHp.netT > 0) mgHp.netT -= dt;
        mgHpDraw();
        mgHp.raf = requestAnimationFrame(mgHpLoop);
    }

    function mgHpDrawBall(ctx, x, y, rad) {
        const g = ctx.createRadialGradient(x - 4, y - 5, 2, x, y, rad);
        g.addColorStop(0, '#fb923c'); g.addColorStop(1, '#c2410c');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(x, y, rad - 1, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - rad + 1); ctx.lineTo(x, y + rad - 1); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, rad * 0.55, -0.9, 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, rad * 0.55, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    }

    function mgHpDraw() {
        const ctx = mgHp.ctx;
        if (!ctx) return;
        const w = mgHp.w, h = mgHp.h;
        const rim = mgHpRim();
        ctx.clearRect(0, 0, w, h);

        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#1e3a8a'); bg.addColorStop(0.35, '#111827'); bg.addColorStop(1, '#1c1917');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(253,224,71,0.08)';
        for (let i = 0; i < 12; i++) {
            ctx.beginPath();
            ctx.arc((i * 53 + mgHp.t * 12) % w, 16 + (i % 4) * 8, 18, 0, Math.PI * 2);
            ctx.fill();
        }

        const floorY = h * 0.58;
        ctx.fillStyle = '#92400e';
        ctx.fillRect(0, floorY, w, h - floorY);
        for (let i = 0; i < 14; i++) {
            ctx.fillStyle = i % 2 ? 'rgba(180,83,9,0.45)' : 'rgba(146,64,14,0.35)';
            ctx.fillRect(0, floorY + i * 12, w, 12);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(w / 2, h - 36, w * 0.42, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(w * 0.22, floorY);
        ctx.lineTo(w * 0.22, h - 70);
        ctx.quadraticCurveTo(w / 2, h - 18, w * 0.78, h - 70);
        ctx.lineTo(w * 0.78, floorY);
        ctx.stroke();

        const hx = rim.x;
        ctx.fillStyle = '#57534e';
        ctx.fillRect(hx - 6, 8, 12, rim.boardY + 8);
        ctx.fillStyle = 'rgba(226,232,240,0.78)';
        ctx.fillRect(hx - rim.boardW / 2, rim.boardY, rim.boardW, rim.boardH);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(hx - rim.boardW / 2, rim.boardY, rim.boardW, rim.boardH);
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 3;
        ctx.strokeRect(hx - 22, rim.boardY + 28, 44, 32);

        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.ellipse(hx, rim.y, rim.r, 7, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(248,250,252,0.55)';
        ctx.lineWidth = 1.2;
        const netDrop = 34 + (mgHp.netT > 0 ? Math.sin((1 - mgHp.netT) * 18) * 5 : 0);
        for (let i = -3; i <= 3; i++) {
            ctx.beginPath();
            ctx.moveTo(hx + i * (rim.r / 3.2), rim.y + 2);
            ctx.lineTo(hx + i * (rim.r / 4.5), rim.y + netDrop);
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(hx - rim.r * 0.7, rim.y + 16);
        ctx.lineTo(hx + rim.r * 0.7, rim.y + 16);
        ctx.stroke();

        if (mgHp.block && mgHp.mode === 'play') {
            ctx.fillStyle = '#1e3a8a';
            ctx.fillRect(hx - 18, rim.y + 40, 36, 54);
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath(); ctx.arc(hx, rim.y + 32, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fecaca';
            ctx.font = '800 10px ui-sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('БЛОК', hx, rim.y + 102);
        }

        if (mgHp.mode === 'play' && mgHp.timeMax) {
            ctx.fillStyle = 'rgba(15,23,42,0.7)';
            ctx.fillRect(18, 8, w - 36, 6);
            ctx.fillStyle = mgHp.timeLeft < 0.8 ? '#ef4444' : '#fb923c';
            ctx.fillRect(18, 8, (w - 36) * Math.max(0, mgHp.timeLeft / mgHp.timeMax), 6);
        }

        const meterX = w - 22, meterY = 88, meterH = 160;
        ctx.fillStyle = 'rgba(7,11,20,0.75)';
        ctx.fillRect(meterX - 10, meterY - 6, 20, meterH + 20);
        const segs = [['#38bdf8', 0.34], ['#facc15', 0.62], ['#fb923c', 0.86], ['#ef4444', 1]];
        let y0 = meterY + meterH;
        segs.forEach(function (s, i) {
            const prev = i ? segs[i - 1][1] : 0;
            const hh = (s[1] - prev) * meterH;
            y0 -= hh;
            ctx.fillStyle = s[0];
            ctx.globalAlpha = 0.4;
            ctx.fillRect(meterX - 6, y0, 12, hh - 1);
            ctx.globalAlpha = 1;
        });
        if (mgHp.charging || mgHp.flying) {
            const ph = mgHp.flying && mgHp.ball ? Math.min(1, Math.max(0, (-mgHp.ball.vy - 200) / 700)) : mgHp.power;
            ctx.fillStyle = '#fff';
            ctx.fillRect(meterX - 8, meterY + meterH - (mgHp.charging ? mgHp.power : ph) * meterH - 3, 16, 6);
        }

        if (mgHp.charging && mgHp.ball && !mgHp.flying) {
            const s = mgHpShot(mgHp.power, mgHp.aimX);
            ctx.setLineDash([5, 6]);
            ctx.strokeStyle = 'rgba(253,224,71,0.45)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(mgHp.ball.x, mgHp.ball.y);
            const steps = 16;
            for (let i = 1; i <= steps; i++) {
                const u = (s.t * 1.05) * (i / steps);
                const x = mgHp.ball.x + s.vx * u;
                const y = mgHp.ball.y + s.vy * u + 0.5 * mgHp.g * u * u;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#fde68a';
            ctx.beginPath(); ctx.arc(mgHp.aimX, rim.y, 5, 0, Math.PI * 2); ctx.fill();
        }

        if (mgHp.ball) {
            const b = mgHp.ball;
            const px = Math.max(36, Math.min(w - 36, w * (mgHp.stand || 0.5)));
            const py = h - 62;
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.beginPath(); ctx.ellipse(px, h - 28, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1d4ed8';
            ctx.fillRect(px - 9, py + 12, 18, 22);
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath(); ctx.arc(px, py + 8, 7, 0, Math.PI * 2); ctx.fill();
            mgHpDrawBall(ctx, b.x, b.y, b.r);
        }

        mgHp.parts.forEach(function (p) {
            ctx.globalAlpha = Math.max(0, p.t * 2);
            ctx.fillStyle = p.c;
            ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
        });

        if (mgHp.flash > 0) {
            ctx.fillStyle = 'rgba(253,224,71,' + (mgHp.flash * 0.22) + ')';
            ctx.fillRect(0, 0, w, h);
        }
        if (mgHp.msgT > 0 && mgHp.msg) {
            ctx.fillStyle = 'rgba(7,11,20,0.72)';
            ctx.fillRect(w * 0.1, h * 0.42, w * 0.8, 36);
            ctx.fillStyle = '#fdba74';
            ctx.font = '900 17px ui-sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(mgHp.msg, w / 2, h * 0.42 + 25);
        }
        if (mgHp.charging) {
            ctx.fillStyle = '#fff';
            ctx.font = '800 12px ui-sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(mgHpPowerName(mgHp.power), w / 2, h - 12);
        }
        ctx.textAlign = 'left';
    }
})();
