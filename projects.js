'use strict';

/* Projects: a small demo for each project. Uses `still`, `ease` and `sketch` from script.js.
   Without JavaScript every demo shows its finished state. */

const find = (selector, root = document) => root.querySelector(selector);
const findAll = (selector, root = document) => [...root.querySelectorAll(selector)];
const wait = (time) => new Promise((resolve) => setTimeout(resolve, still.matches ? 0 : time));

function make(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className ?? '';
    element.textContent = text ?? '';
    return element;
}

/* Runs once, the first time the element is properly in view. */
function onceSeen(element, run, threshold = 0.45) {
    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                observer.disconnect();
                run();
            }
        },
        { threshold },
    );
    observer.observe(element);
}

/* Lets a new run of a demo replace the one in progress. */
function runner() {
    let current = 0;
    return () => {
        const mine = ++current;
        return () => mine === current;
    };
}

/* Moves rows to their new places from where they were. */
function rearrange(rows, change) {
    const before = new Map(rows.map((row) => [row, row.offsetTop]));
    change();
    if (still.matches) {
        return;
    }
    rows.forEach((row) => {
        const distance = before.get(row) - row.offsetTop;
        if (distance && !row.hidden) {
            row.animate([{ transform: `translateY(${distance}px)` }, { transform: 'none' }], { duration: 650, easing: ease });
        }
    });
}

find('[data-try]').hidden = false;

findAll('.stack').forEach((list) =>
    onceSeen(list, () => findAll('.logo', list).forEach((logo, index) => sketch(logo, index * 70)), 0.8),
);

/* Guess the Football Player: the tiles turn over, one guess after another. */
{
    const board = find('.board');
    const again = find('[data-again]', board);
    findAll('.guesses b', board).forEach((name, row) => name.style.setProperty('--row', row));

    if (!still.matches) {
        const play = () => {
            board.removeAttribute('data-playing');
            void board.offsetWidth;
            board.removeAttribute('data-waiting');
            board.setAttribute('data-playing', '');
        };
        board.setAttribute('data-waiting', '');
        again.hidden = false;
        again.addEventListener('click', play);
        onceSeen(board, play);
    }
}

/* Is My Dog OK?: another food brings another dog to the table, with his own answer. */
{
    const table = find('.table');
    const foods = find('.table-foods', table);
    const answers = {
        watch: ['Is my Labrador OK? He ate my homework, just a page.', 'Watch him'],
        today: ['Is my Beagle OK? He ate dark chocolate, about 40 g. He weighs 12 kg.', 'Call your vet today'],
        now: ['Is my Husky OK? He ate grapes.', 'Call now'],
    };

    foods.hidden = false;
    foods.addEventListener('click', (event) => {
        const chosen = event.target.closest('[data-eat]');
        if (!chosen) {
            return;
        }
        const [asked, verdict] = answers[chosen.dataset.eat];
        table.dataset.answer = chosen.dataset.eat;
        findAll('[data-eat]', foods).forEach((food) => food.setAttribute('aria-pressed', food === chosen));
        find('.table-asked', table).textContent = asked;
        find('.table-verdict', table).textContent = verdict;
    });
}

/* What PC Do I Need?: another goal, another PC. The parts and prices are what the site gave on 23 December 2026. */
{
    const demo = find('.parts');
    const goals = find('.parts-goals', demo);
    const slots = ['cpu', 'gpu', 'ram', 'board', 'ssd', 'cooler', 'psu', 'case'];
    const builds = {
        minecraft: {
            lei: [1050, 0, 1700, 719, 780, 120, 345, 280],
            total: 'About 5,000 lei',
            why: 'A Ryzen 5 8600G, and no graphics card. The graphics inside the processor should be enough, at 1080p.',
        },
        apex: {
            lei: [1040, 3000, 3200, 719, 780, 120, 345, 280],
            total: 'About 9,500 lei',
            why: 'A Ryzen 5 9600X and a GeForce RTX 5060. In a published test, that card ran Apex at 281 fps, at 1080p.',
        },
        cyberpunk: {
            lei: [1779, 12000, 3200, 719, 1850, 120, 460, 280],
            total: 'About 20,400 lei',
            why: 'A Ryzen 7 7800X3D and a GeForce RTX 5080, the only card on the list proven to reach it at 1440p.',
        },
    };

    goals.hidden = false;
    goals.addEventListener('click', (event) => {
        const chosen = event.target.closest('[data-goal]');
        if (!chosen) {
            return;
        }
        const { lei, total, why } = builds[chosen.dataset.goal];
        findAll('[data-goal]', goals).forEach((goal) => goal.setAttribute('aria-pressed', goal === chosen));
        slots.forEach((slot, index) => find(`[data-part="${slot}"]`, demo).style.setProperty('--lei', lei[index]));
        find('.parts-total', demo).textContent = total;
        find('.parts-why', demo).textContent = why;
    });
}

/* Kick Snare Repeat: the drums of four genres. The site itself has a Rust engine; here the browser makes the sounds. */
{
    const box = find('.beatbox');
    const genres = find('.beatbox-genres', box);
    const rows = findAll('.beatbox-pads div', box).map((row) => findAll('button', row));
    const playButton = find('[data-beat-play]', box);
    const patterns = {
        pop: { bpm: 100, drums: ['x------xx-------', '----x-------x---', 'x-x-x-x-x-x-x-x-'], tip: ['Start from the simplest beat.', 'Kick on one and three, snare on two and four. Build on that.'] },
        trap: { bpm: 140, drums: ['x-----x---x-----', '--------x-------', 'x-x-x-x-x-x-x-x-'], tip: ['The snare lands once.', 'One snare on the third beat makes 140 BPM feel half as fast.'] },
        reggaeton: { bpm: 94, drums: ['x---x---x---x---', '---x--x----x--x-', 'x---x---x---x---'], tip: ['Learn the dembow.', 'A steady kick with snares falling between the beats. This rhythm is the genre.'] },
        house: { bpm: 124, drums: ['x---x---x---x---', '----x-------x---', '--x---x---x---x-'], tip: ['Four kicks, evenly spaced.', 'One on every beat. Everything else hangs on them.'] },
    };
    let { bpm } = patterns.pop;
    let audio;
    let noise;
    let timer;
    let step;
    let nextTime;

    const fade = (time, volume, length) => {
        const gain = new GainNode(audio, { gain: volume });
        gain.gain.setValueAtTime(volume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + length);
        gain.connect(audio.destination);
        return gain;
    };
    const tone = (time, from, to, volume, length) => {
        const wave = new OscillatorNode(audio, { frequency: from });
        wave.frequency.setValueAtTime(from, time);
        wave.frequency.exponentialRampToValueAtTime(to, time + 0.07);
        wave.connect(fade(time, volume, length));
        wave.start(time);
        wave.stop(time + length);
    };
    const hiss = (time, frequency, volume, length) => {
        const source = new AudioBufferSourceNode(audio, { buffer: noise });
        source.connect(new BiquadFilterNode(audio, { type: 'highpass', frequency })).connect(fade(time, volume, length));
        source.start(time, Math.random() * 0.5);
        source.stop(time + length);
    };
    const drums = [
        (time) => tone(time, 190, 48, 0.8, 0.3),
        (time) => {
            hiss(time, 1400, 0.35, 0.16);
            tone(time, 240, 170, 0.25, 0.1);
        },
        (time) => hiss(time, 8000, 0.14, 0.05),
    ];

    const show = (now) => rows.forEach((row) => row.forEach((pad, index) => pad.toggleAttribute('data-now', index === now)));
    /* Sounds are booked slightly ahead, because timers are not precise enough for rhythm. */
    const schedule = () => {
        while (nextTime < audio.currentTime + 0.12) {
            const now = step;
            rows.forEach((row, drum) => row[now].getAttribute('aria-pressed') === 'true' && drums[drum](nextTime));
            setTimeout(() => timer && show(now), (nextTime - audio.currentTime) * 1000);
            nextTime += 15 / bpm;
            step = (step + 1) % 16;
        }
    };
    const stop = () => {
        clearInterval(timer);
        timer = undefined;
        show();
        playButton.textContent = 'Play';
    };
    const play = async () => {
        if (!audio) {
            audio = new AudioContext();
            noise = new AudioBuffer({ length: audio.sampleRate, sampleRate: audio.sampleRate });
            noise.getChannelData(0).forEach((_, index, data) => (data[index] = Math.random() * 2 - 1));
        }
        playButton.textContent = 'Stop';
        timer = setInterval(() => {}, 1000);
        const mine = timer;
        await audio.resume();
        clearInterval(mine);
        if (timer !== mine) {
            return;
        }
        step = 0;
        nextTime = audio.currentTime + 0.05;
        timer = setInterval(schedule, 25);
        schedule();
    };

    rows.flat().forEach((pad) => {
        pad.disabled = false;
        pad.addEventListener('click', () => pad.setAttribute('aria-pressed', pad.getAttribute('aria-pressed') !== 'true'));
    });
    /* Tab moves between the drums, the arrows move along one. */
    rows.forEach((row) =>
        row.forEach((pad, index) => {
            pad.tabIndex = index ? -1 : 0;
            pad.addEventListener('keydown', ({ key }) => {
                const target = row[index + ({ ArrowRight: 1, ArrowLeft: -1 }[key] ?? 0)];
                if (target && target !== pad) {
                    pad.tabIndex = -1;
                    target.tabIndex = 0;
                    target.focus();
                }
            });
        }),
    );

    genres.hidden = false;
    genres.addEventListener('click', (event) => {
        const chosen = event.target.closest('[data-genre]');
        if (!chosen) {
            return;
        }
        const { genre } = chosen.dataset;
        const [title, text] = patterns[genre].tip;
        ({ bpm } = patterns[genre]);
        box.dataset.genre = genre;
        findAll('[data-genre]', genres).forEach((button) => button.setAttribute('aria-pressed', button === chosen));
        rows.forEach((row, drum) => row.forEach((pad, index) => pad.setAttribute('aria-pressed', patterns[genre].drums[drum][index] === 'x')));
        find('[role="status"]', box).replaceChildren(make('b', '', title), ` ${text}`);
    });
    if (window.AudioContext) {
        playButton.hidden = false;
        playButton.addEventListener('click', () => (timer ? stop() : play()));
    }
}

/* CRM: the bot reads a business card, the visitor confirms, the contact is saved. */
{
    const chat = find('.chat');
    const save = find('[data-save]', chat);
    const saved = find('.saved', chat);
    const fields = ['name', 'company', 'phone', 'email'];
    const people = [
        ['Ana Ionescu', 'Atelier Nord', '0700 000 101', 'ana@example.com'],
        ['Mihai Stan', 'Stan Construct', '0700 000 102', 'mihai@example.com'],
        ['Ioana Radu', 'Radu & Partners', '0700 000 103', 'ioana@example.com'],
    ];
    const begin = runner();
    let person = 0;
    let done = false;

    /* The text travels from the card to its place in the form. */
    const fly = async (from, to) => {
        const origin = chat.getBoundingClientRect();
        const start = from.getBoundingClientRect();
        const end = to.getBoundingClientRect();
        const text = make('span', 'flying', from.textContent);
        text.style.left = `${end.left - origin.left}px`;
        text.style.top = `${end.top - origin.top}px`;
        chat.append(text);
        await text.animate(
            [
                { transform: `translate(${start.left - end.left}px, ${start.top - end.top}px)`, color: '#1687bd' },
                { transform: 'none', color: '#1e302b' },
            ],
            { duration: 620, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' },
        ).finished;
        text.remove();
        to.textContent = from.textContent;
    };

    const read = async () => {
        const isCurrent = begin();
        done = false;
        save.textContent = 'Yes, save it';
        save.disabled = true;
        saved.textContent = '';
        fields.forEach((field, index) => {
            find(`[data-from="${field}"]`, chat).textContent = people[person][index];
            find(`[data-to="${field}"]`, chat).textContent = still.matches ? people[person][index] : '';
        });
        if (!still.matches) {
            chat.toggleAttribute('data-reading', true);
            await wait(1100);
            chat.toggleAttribute('data-reading', false);
            const flights = fields.map(async (field, index) => {
                await wait(index * 230);
                if (isCurrent()) {
                    await fly(find(`[data-from="${field}"]`, chat), find(`[data-to="${field}"]`, chat));
                }
            });
            await Promise.all(flights);
        }
        if (isCurrent()) {
            save.disabled = false;
        }
    };

    save.hidden = false;
    save.addEventListener('click', () => {
        if (done) {
            person = (person + 1) % people.length;
            read();
            return;
        }
        done = true;
        saved.textContent = `${people[person][0]} is now a contact in the CRM.`;
        save.textContent = 'Send another card';
    });
    onceSeen(chat, read);
}

/* ERP: choosing a question makes the assistant call a tool and answer. */
{
    const panel = find('.assistant');
    const list = find('.questions', panel);
    const question = find('.question', panel);
    const call = find('.call', panel);
    const answer = find('.answer', panel);
    const begin = runner();
    const talks = [
        {
            ask: 'Which orders are late this week?',
            tool: 'late_orders(week: 51)',
            say: 'Three orders are late. Order 1042 is the furthest behind.',
            rows: [['Order 1042', 100, '4 days late'], ['Order 1057', 50, '2 days late'], ['Order 1061', 25, '1 day late']],
        },
        {
            ask: 'What is running low?',
            tool: 'stock_below_minimum()',
            say: 'Three materials are below their minimum. The bars show how much of it is left.',
            rows: [['White paint', 24, '6 of 25 kg'], ['M8 bolts', 30, '300 of 1,000'], ['Steel sheet', 34, '40 of 120 kg']],
        },
        {
            ask: 'How is production going today?',
            tool: 'production_progress(day: "today")',
            say: 'The workbenches are almost done. The steel doors have just started.',
            rows: [['Workbenches', 90, '9 of 10'], ['Shelving units', 80, '64 of 80'], ['Steel doors', 15, '6 of 40']],
        },
    ];

    const type = async (element, text, speed, isCurrent) => {
        element.textContent = '';
        for (const letter of still.matches ? [text] : text) {
            if (!isCurrent()) {
                return;
            }
            element.textContent += letter;
            await wait(speed);
        }
    };

    const respond = async ({ ask, tool, say, rows }) => {
        const isCurrent = begin();
        call.textContent = '\u00a0';
        answer.replaceChildren();
        await type(question, ask, 22, isCurrent);
        await wait(200);
        await type(call, tool, 18, isCurrent);
        await wait(450);
        if (!isCurrent()) {
            return;
        }
        const items = document.createElement('ul');
        rows.forEach(([name, share, value], index) => {
            const item = document.createElement('li');
            const bar = make('span', 'meter');
            const fill = document.createElement('i');
            fill.style.setProperty('--w', `${share}%`);
            bar.append(fill);
            item.append(make('b', '', name), bar, make('span', '', value));
            items.append(item);
            if (!still.matches) {
                const timing = { duration: 700, delay: 150 + index * 130, easing: ease, fill: 'backwards' };
                item.animate([{ opacity: 0 }, { opacity: 1 }], timing);
                fill.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], timing);
            }
        });
        answer.replaceChildren(make('p', '', say), items);
    };

    const buttons = talks.map((talk) => {
        const button = make('button', '', talk.ask);
        button.type = 'button';
        button.addEventListener('click', () => choose(button, talk));
        return button;
    });
    const choose = (button, talk) => {
        buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        respond(talk);
    };
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(!index)));
    list.append(...buttons);
    list.hidden = false;
    if (!still.matches) {
        onceSeen(panel, () => question.textContent === talks[0].ask && choose(buttons[0], talks[0]));
    }
}

/* Paint shop: a colour rolls over the wall, and its width sets the litres. */
{
    const band = find('.band-paint');
    const wall = find('.wall', band);
    const strips = findAll('.coat i', band);
    const roller = find('.roller', band);
    const swatches = find('.swatches', band);
    const width = find('input', band);
    const litres = find('.litres', band);
    const colours = { Coral: '#ee6c4d', Sea: '#2a93a8', Moss: '#7a9a45', Plum: '#8a4a86', Sun: '#f2b430' };
    const stroke = 190;
    let running = [];

    const paint = (colour) => {
        running.forEach((animation) => animation.cancel());
        running = [];
        wall.style.setProperty('--old', getComputedStyle(band).getPropertyValue('--paint'));
        band.style.setProperty('--paint', colour);
        if (still.matches) {
            return;
        }
        running = strips.map((strip, index) =>
            strip.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], {
                duration: stroke,
                delay: index * stroke,
                fill: 'backwards',
            }),
        );
        /* Down one strip, up the next. */
        const down = wall.clientHeight - roller.clientHeight * 0.25;
        const path = strips.flatMap((strip, index) => {
            const ends = index % 2 ? [down, 0] : [0, down];
            return ends.map((y, half) => ({
                opacity: 1,
                transform: `translate(${strip.offsetLeft}px, ${y}px)`,
                offset: Math.min((index + half * 0.999) / strips.length, 1),
            }));
        });
        running.push(roller.animate(path, { duration: stroke * strips.length }));
    };

    const measure = () => {
        const metres = Number(width.value);
        wall.style.setProperty('--m', metres);
        find('.metres', band).textContent = `${metres.toFixed(1)} m`;
        find('strong', litres).textContent = `${((metres * 2.6 * 2) / 10).toFixed(1)} litres`;
        litres.lastChild.textContent = ` for two coats on a wall of ${metres.toFixed(1)} by 2.6 metres, at 10 square metres per litre.`;
    };

    const buttons = Object.entries(colours).map(([name, colour], index) => {
        const button = make('button');
        button.type = 'button';
        button.setAttribute('aria-label', name);
        button.setAttribute('aria-pressed', String(!index));
        button.style.setProperty('--swatch', colour);
        button.addEventListener('click', () => {
            buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
            paint(colour);
        });
        return button;
    });
    swatches.append(...buttons);
    width.addEventListener('input', measure);
    find('.paint-controls', band).hidden = false;
    measure();
    if (!still.matches) {
        wall.style.setProperty('--old', '#fff');
        strips.forEach((strip) => (strip.style.transform = 'scaleY(0)'));
        onceSeen(find('.room', band), () => {
            strips.forEach((strip) => (strip.style.transform = ''));
            buttons.find((button) => button.getAttribute('aria-pressed') === 'true').click();
            wall.style.setProperty('--old', '#fff');
        });
    }
}

/* Price comparison: prices come in one by one, then the offers sort themselves. */
{
    const demo = find('.offers');
    const list = find('ol', demo);
    const rows = findAll('li', list);
    const collect = find('[data-collect]', demo);
    const filter = find('[data-filter]', demo);
    const begin = runner();

    const sort = () => {
        const onlyStock = filter.getAttribute('aria-pressed') === 'true';
        rearrange(rows, () => {
            rows.forEach((row) => (row.hidden = onlyStock && row.dataset.stock === '0'));
            list.append(...[...rows].sort((a, b) => a.dataset.price - b.dataset.price));
            const best = [...list.children].find((row) => !row.hidden);
            rows.forEach((row) => row.toggleAttribute('data-best', row === best));
        });
    };

    const show = (row, price) => {
        find('.price', row).textContent = `€${price}`;
        find('.meter i', row).style.setProperty('--w', `${price / 1.4}%`);
    };

    const gather = async () => {
        const isCurrent = begin();
        rows.forEach((row) => {
            row.removeAttribute('data-best');
            row.dataset.price = 80 + Math.floor(Math.random() * 58);
            find('.price', row).textContent = '…';
            find('.meter i', row).style.setProperty('--w', '0%');
        });
        await Promise.all(
            [...rows]
                .sort(() => Math.random() - 0.5)
                .map(async (row, index) => {
                    await wait(300 + index * 220);
                    if (isCurrent()) {
                        show(row, row.dataset.price);
                    }
                }),
        );
        await wait(500);
        if (isCurrent()) {
            sort();
        }
    };

    collect.addEventListener('click', gather);
    filter.addEventListener('click', () => {
        filter.setAttribute('aria-pressed', String(filter.getAttribute('aria-pressed') !== 'true'));
        sort();
    });
    find('.offer-tools', demo).hidden = false;
    onceSeen(demo, gather);
}

/* Internal application: choose days, send the request, find it in the report. */
{
    const demo = find('.leave');
    const calendar = find('.calendar', demo);
    const report = find('.report ul', demo);
    const days = make('div', 'days');
    const summary = make('p');
    summary.setAttribute('role', 'status');
    const send = make('button', 'demo-button', 'Send request');
    send.type = 'button';
    /* March 2027 starts on a Monday. */
    const isWeekend = (day) => (day - 1) % 7 > 4;
    const buttons = Array.from({ length: 31 }, (_, index) => {
        const button = make('button', '', String(index + 1));
        button.type = 'button';
        button.setAttribute('aria-label', `${index + 1} March`);
        return button;
    });
    let from = 9;
    let to = 12;
    let isOpen = false;
    let isDragging = false;

    const count = () => {
        const [first, last] = [Math.min(from, to), Math.max(from, to)];
        const total = buttons.filter((_, index) => index + 1 >= first && index + 1 <= last && !isWeekend(index + 1)).length;
        return { first, last, total };
    };
    const inDays = (total) => `${total} ${total === 1 ? 'day' : 'days'}`;

    const show = () => {
        const { first, last, total } = count();
        buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index + 1 >= first && index + 1 <= last)));
        const range = first === last ? `on ${first} March` : `from ${first} to ${last} March`;
        summary.textContent = total ? `${inDays(total)} of leave, ${range}. Weekends are free anyway.` : 'You are already free at the weekend.';
        send.disabled = !total;
    };

    /* The first choice starts the leave, the second one ends it. */
    const choose = (day) => {
        if (isOpen) {
            to = day;
        } else {
            from = day;
            to = day;
        }
        isOpen = !isOpen;
        show();
    };

    let usedMouse = false;
    buttons.forEach((button, index) => {
        const day = index + 1;
        button.addEventListener('pointerdown', (event) => {
            usedMouse = event.pointerType === 'mouse';
            if (usedMouse) {
                isDragging = true;
                choose(day);
            }
        });
        button.addEventListener('pointerenter', () => {
            if (isDragging && day !== to) {
                to = day;
                isOpen = false;
                show();
            }
        });
        button.addEventListener('click', (event) => {
            if (!usedMouse || event.detail === 0) {
                choose(day);
            }
        });
    });
    addEventListener('pointerup', () => (isDragging = false));

    send.addEventListener('click', () => {
        const { total } = count();
        let row = find('[data-you]', report);
        if (!row) {
            row = document.createElement('li');
            row.dataset.you = '';
            const bar = make('span', 'meter');
            const fill = document.createElement('i');
            fill.style.setProperty('--w', '0%');
            bar.append(fill);
            row.append(make('b', '', 'You'), bar, make('span'));
            report.prepend(row);
        }
        row.lastChild.textContent = inDays(total);
        requestAnimationFrame(() => requestAnimationFrame(() => find('i', row).style.setProperty('--w', `${Math.min(total * 10, 100)}%`)));
        summary.textContent = `Sent. Your ${inDays(total)} will be in the March report.`;
        send.disabled = true;
        isOpen = false;
    });

    days.append(...['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((name) => make('span', '', name)), ...buttons);
    calendar.append(make('h4', '', 'Ask for leave'), days, summary, send);
    calendar.hidden = false;
    show();
}

/* University: each drawing plays when seen, and again when pointed at. */
{
    const trade = find('#phonebase');
    const shop = find('#e-shop');
    const petshop = find('#lakers-petshop');
    const terminal = find('.terminal', petshop);
    const session = terminal.textContent;
    const begin = runner();

    const runSession = async () => {
        const isCurrent = begin();
        terminal.textContent = '';
        terminal.setAttribute('data-typing', '');
        for (const line of session.split('\n')) {
            const isTyped = line === '0';
            await wait(isTyped ? 900 : 90);
            if (!isCurrent()) {
                return;
            }
            terminal.textContent += `${terminal.textContent ? '\n' : ''}${line}`;
        }
        terminal.removeAttribute('data-typing');
    };

    if (!still.matches) {
        const swap = () => trade.toggleAttribute('data-on');
        const redraw = async () => {
            shop.setAttribute('data-sketch', '');
            await wait(1100);
            shop.removeAttribute('data-sketch');
        };
        shop.setAttribute('data-sketch', '');
        onceSeen(find('.uni-art', trade), () => setTimeout(swap, 500), 0.7);
        onceSeen(find('.uni-art', shop), () => setTimeout(() => shop.removeAttribute('data-sketch'), 500), 0.7);
        onceSeen(terminal, runSession, 0.7);
        if (matchMedia('(hover: hover)').matches) {
            find('.uni-art', trade).addEventListener('pointerenter', swap);
            find('.uni-art', shop).addEventListener('pointerenter', redraw);
            terminal.addEventListener('pointerenter', () => !terminal.hasAttribute('data-typing') && runSession());
        }
    }
}
