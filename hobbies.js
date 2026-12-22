'use strict';

/* About me. Uses `still` and `ease` from script.js. */

/* Calls back every time the element comes into view, and when it leaves. */
function whenSeen(element, enter, leave = () => {}, threshold = 0.35) {
    new IntersectionObserver(
        (entries) => {
            const seen = entries.at(-1).isIntersecting;
            element.toggleAttribute('data-seen', seen);
            (seen ? enter : leave)();
        },
        { threshold },
    ).observe(element);
}

/* How I got here: the large year rolls to the step being read. */
{
    const year = document.createElement('div');
    year.className = 'year';
    year.setAttribute('aria-hidden', 'true');
    const digits = [0, 1, 2, 3].map(() => {
        const strip = document.createElement('span');
        strip.textContent = [...'0123456789'].join('\n');
        year.append(strip);
        return strip;
    });
    const roll = (value) => digits.forEach((strip, index) => strip.style.setProperty('--digit', value[index]));

    const steps = [...document.querySelectorAll('.journey > li')];
    roll(steps[0].dataset.year);
    document.querySelector('.path-head').append(year);

    const reading = new IntersectionObserver(
        (entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => roll(target.dataset.year)),
        { rootMargin: '-42% 0px -57% 0px' },
    );
    steps.forEach((step) => reading.observe(step));
}

/* Football: number 10 follows the line, defenders step in and miss. */
{
    const post = document.querySelector('.football');
    const run = post.querySelector('.run');
    const shot = post.querySelector('.shot');
    const ten = post.querySelector('.ten');
    const ball = post.querySelector('.ball');
    const net = post.querySelector('.net');
    const keeper = post.querySelector('.keeper');
    const defenders = [...post.querySelectorAll('.defenders circle')].map((dot) => ({
        dot,
        x: dot.cx.baseVal.value,
        y: dot.cy.baseVal.value,
    }));
    const button = post.querySelector('[data-run]');
    const length = run.getTotalLength();
    const shotLength = shot.getTotalLength();
    const runTime = 4200;
    const shotTime = 620;
    let frame;
    let played = false;

    const place = (dot, { x, y }) => {
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
    };

    const draw = (time) => {
        const progress = Math.min(time / runTime, 1);
        /* He slows down a little at every turn. */
        const travelled = length * (progress - Math.sin(progress * Math.PI * 8) / 70);
        const at = run.getPointAtLength(travelled);
        ten.setAttribute('transform', `translate(${at.x} ${at.y})`);
        run.style.strokeDasharray = `${travelled} ${length}`;

        defenders.forEach(({ dot, x, y }) => {
            const distance = Math.hypot(at.x - x, at.y - y);
            const reach = Math.max(0, 1 - distance / 150) * 20;
            place(dot, { x: x + ((at.x - x) / distance) * reach, y: y + ((at.y - y) / distance) * reach });
        });

        const shooting = Math.min(Math.max((time - runTime) / shotTime, 0), 1);
        shot.style.visibility = shooting === 1 ? 'visible' : 'hidden';
        if (shooting) {
            place(ball, shot.getPointAtLength(shotLength * (1 - (1 - shooting) ** 2)));
            /* The goalkeeper goes the wrong way. */
            place(keeper, { x: 412 + shooting * 38, y: 84 });
        } else {
            const ahead = run.getPointAtLength(Math.min(travelled + 34, length));
            const atEnd = travelled + 34 > length;
            place(ball, atEnd ? { x: at.x - 24, y: at.y - 16 } : ahead);
            place(keeper, { x: 412 + Math.sin(time / 500) * 8, y: 84 });
        }
        return shooting === 1;
    };

    const play = () => {
        cancelAnimationFrame(frame);
        played = true;
        net.removeAttribute('data-hit');
        const start = performance.now();
        const tick = (now) => {
            if (draw(Math.max(now - start, 0))) {
                net.setAttribute('data-hit', '');
            } else {
                frame = requestAnimationFrame(tick);
            }
        };
        frame = requestAnimationFrame(tick);
    };

    if (!still.matches) {
        button.hidden = false;
        button.addEventListener('click', play);
        draw(0);
        whenSeen(post.querySelector('.pitch'), () => played || play(), undefined, 0.5);
    }
}

/* Games: choosing one changes the world under the same sun. */
{
    const post = document.querySelector('.games');
    const items = [...post.querySelectorAll('[data-pick]')];

    const choose = (item) => {
        post.dataset.game = item.dataset.pick;
        items.forEach((other) => {
            other.toggleAttribute('data-on', other === item);
            other.querySelector('button').setAttribute('aria-pressed', String(other === item));
        });
    };

    items.forEach((item) => {
        const title = item.querySelector('h4');
        const button = document.createElement('button');
        button.type = 'button';
        button.append(...title.childNodes);
        button.addEventListener('click', () => choose(item));
        title.append(button);
    });
    choose(items[0]);
    whenSeen(post, () => {}, undefined, 0.05);
}

/* Films: the whole room laughs, me the longest. */
{
    const post = document.querySelector('.films');
    const room = post.querySelector('.room');
    const audience = room.querySelector('.audience');
    const button = room.querySelector('[data-laugh]');
    let laughed = false;
    let calm;

    const laugh = () => {
        laughed = true;
        clearTimeout(calm);
        room.removeAttribute('data-laughing');
        void room.offsetWidth;
        room.setAttribute('data-laughing', '');
        calm = setTimeout(() => room.removeAttribute('data-laughing'), 3600);

        [300, 520, 650, 760, 905, 1080].forEach((x, index) => {
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('class', 'ha');
            text.setAttribute('x', x);
            text.setAttribute('y', 60 + (index % 3) * 26);
            text.textContent = index % 2 ? 'ha' : 'haha';
            audience.append(text);
            text.animate(
                [
                    { opacity: 0, transform: 'translateY(30px)' },
                    { opacity: 1, offset: 0.25 },
                    { opacity: 0, transform: 'translateY(-50px)' },
                ],
                { duration: 1500, delay: index * 260, fill: 'both', easing: 'ease-out' },
            ).onfinish = () => text.remove();
        });
    };

    if (!still.matches) {
        button.hidden = false;
        button.addEventListener('click', laugh);
        whenSeen(room, () => laughed || setTimeout(laugh, 500), undefined, 0.6);
        whenSeen(post, () => {}, undefined, 0.2);
    }
}

/* Beats: a sixteen-step sequencer. Every sound is made in the browser. */
if (window.AudioContext) {
    const post = document.querySelector('.beats');
    const title = post.querySelector('h3');
    const rack = post.querySelector('.rack');
    const channels = [
        { name: 'Kick', pattern: 'x-----x---x-----' },
        { name: 'Clap', pattern: '----x-------x---' },
        { name: 'Hi-hat', pattern: 'x-x-x-xxx-x-x-xx' },
        { name: 'Bass', pattern: 'x-----x---x--x--' },
    ];
    const bassNotes = [43.65, 43.65, 43.65, 43.65, 43.65, 43.65, 51.91, 51.91, 51.91, 51.91, 38.89, 38.89, 38.89, 58.27, 58.27, 58.27];
    let audio;
    let output;
    let noise;
    let timer;
    let step = 0;
    let nextTime = 0;
    let tempo = 140;

    const envelope = (source, volume, time, duration) => {
        const gain = audio.createGain();
        gain.gain.setValueAtTime(volume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        source.connect(gain).connect(output);
        source.start(time);
        source.stop(time + duration);
    };

    const tone = (from, to, slide, volume, time, duration) => {
        const oscillator = audio.createOscillator();
        oscillator.frequency.setValueAtTime(from, time);
        oscillator.frequency.exponentialRampToValueAtTime(to, time + slide);
        envelope(oscillator, volume, time, duration);
    };

    const hiss = (type, frequency, volume, time, duration) => {
        const source = audio.createBufferSource();
        source.buffer = noise;
        const filter = audio.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        source.connect(filter);
        const gain = audio.createGain();
        gain.gain.setValueAtTime(volume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        filter.connect(gain).connect(output);
        source.start(time, Math.random() * 0.5);
        source.stop(time + duration);
    };

    const sounds = [
        (time) => tone(160, 42, 0.09, 0.9, time, 0.32),
        (time) => [0, 0.012, 0.026].forEach((gap) => hiss('bandpass', 1500, 0.75, time + gap, gap ? 0.16 : 0.03)),
        (time) => hiss('highpass', 8500, 0.26, time, 0.05),
        /* A second, higher tone keeps the bass audible on phone speakers. */
        (time, at) => {
            tone(bassNotes[at] * 1.5, bassNotes[at], 0.04, 0.55, time, 0.55);
            tone(bassNotes[at] * 4, bassNotes[at] * 4, 0.04, 0.09, time, 0.35);
        },
    ];

    channels.forEach((channel) => {
        const row = document.createElement('div');
        row.className = 'channel';
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', channel.name);
        const name = document.createElement('span');
        name.textContent = channel.name;
        const steps = document.createElement('div');
        steps.className = 'steps';
        channel.steps = [...channel.pattern].map((mark, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-label', `${channel.name}, step ${index + 1}`);
            button.setAttribute('aria-pressed', String(mark === 'x'));
            button.tabIndex = index ? -1 : 0;
            button.addEventListener('click', () => {
                button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
            });
            return button;
        });
        /* Tab moves between channels, the arrows move along one. */
        steps.addEventListener('keydown', (event) => {
            const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
            const target = channel.steps[channel.steps.indexOf(event.target) + move];
            if (target) {
                event.preventDefault();
                event.target.tabIndex = -1;
                target.tabIndex = 0;
                target.focus();
            }
        });
        steps.append(...channel.steps);
        row.append(name, steps);
        rack.append(row);
    });

    const deck = document.createElement('div');
    deck.className = 'deck';
    deck.innerHTML = `
        <button class="hobby-button play" type="button">Play</button>
        <button class="hobby-button" type="button">Clear</button>
        <label>Tempo <input type="range" min="80" max="180" value="${tempo}"> <output>${tempo} BPM</output></label>`;
    rack.append(deck);
    const [playButton, clearButton] = deck.querySelectorAll('button');
    const tempoInput = deck.querySelector('input');

    const show = (at) => {
        channels.forEach(({ steps }) => steps.forEach((button, index) => button.toggleAttribute('data-now', index === at)));
        if (at !== undefined && !still.matches && channels[0].steps[at].getAttribute('aria-pressed') === 'true') {
            title.animate([{ fontWeight: 1000 }, { fontWeight: 650 }], { duration: 320, easing: 'ease-out' });
        }
    };

    /* Sounds are booked slightly ahead, because timers are not precise enough for rhythm. */
    const schedule = () => {
        while (nextTime < audio.currentTime + 0.12) {
            const at = step;
            channels.forEach(({ steps }, index) => {
                if (steps[at].getAttribute('aria-pressed') === 'true') {
                    sounds[index](nextTime, at);
                }
            });
            setTimeout(() => timer && show(at), (nextTime - audio.currentTime) * 1000);
            nextTime += 60 / tempo / 4;
            step = (step + 1) % 16;
        }
    };

    const stop = () => {
        clearInterval(timer);
        timer = undefined;
        show();
        playButton.textContent = 'Play';
    };

    const start = async () => {
        if (!audio) {
            audio = new AudioContext();
            output = audio.createDynamicsCompressor();
            const volume = audio.createGain();
            volume.gain.value = 0.6;
            output.connect(volume).connect(audio.destination);
            noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
            noise.getChannelData(0).forEach((_, index, samples) => (samples[index] = Math.random() * 2 - 1));
        }
        playButton.textContent = 'Stop';
        step = 0;
        await audio.resume();
        nextTime = audio.currentTime + 0.05;
        clearInterval(timer);
        timer = setInterval(schedule, 25);
    };

    playButton.addEventListener('click', () => (timer ? stop() : start()));
    clearButton.addEventListener('click', () =>
        channels.forEach(({ steps }) => steps.forEach((button) => button.setAttribute('aria-pressed', 'false'))),
    );
    tempoInput.addEventListener('input', () => {
        tempo = Number(tempoInput.value);
        deck.querySelector('output').textContent = `${tempo} BPM`;
    });
    document.addEventListener('visibilitychange', () => document.hidden && timer && stop());
    whenSeen(post, () => {}, () => timer && stop(), 0.05);

    rack.hidden = false;
    post.querySelector('[data-beat-hint]').hidden = false;
}

/* Italian: the next word rolls in, letter by letter. */
{
    const post = document.querySelector('.italian');
    const button = post.querySelector('[data-next-word]');
    const cells = [...post.querySelectorAll('.words dd')];
    const words = [
        ['notte', 'noapte', 'night'],
        ['latte', 'lapte', 'milk'],
        ['luna', 'lună', 'moon'],
        ['otto', 'opt', 'eight'],
        ['cane', 'câine', 'dog'],
        ['vino', 'vin', 'wine'],
        ['tempo', 'timp', 'time'],
    ];
    let current = 0;

    button.hidden = false;
    button.addEventListener('click', () => {
        current = (current + 1) % words.length;
        cells.forEach((cell, row) => {
            const word = words[current][row];
            if (still.matches) {
                cell.textContent = word;
                return;
            }
            const letters = [...word].map((letter, index) => {
                const span = document.createElement('span');
                span.textContent = letter;
                span.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], {
                    duration: 650,
                    delay: row * 90 + index * 45,
                    easing: ease,
                    fill: 'backwards',
                });
                return span;
            });
            cell.replaceChildren(...letters);
        });
    });
}
