'use strict';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(0.22, 0.8, 0.2, 1)';

/* Logos: each one is drawn as an outline first, then filled in. */
function sketch(logo, delay = 0) {
    if (still.matches) {
        return;
    }
    logo.animate(
        [
            { strokeDashoffset: 1, strokeWidth: 0.5, fillOpacity: 0 },
            { strokeDashoffset: 0, strokeWidth: 0.5, fillOpacity: 0, offset: 0.65 },
            { strokeDashoffset: 0, strokeWidth: 0, fillOpacity: 1 },
        ],
        { duration: 1100, delay, fill: 'backwards', easing: 'ease-in-out' },
    );
}

const logoLists = new IntersectionObserver((entries) => {
    entries
        .filter((entry) => entry.isIntersecting)
        .forEach(({ target }) => {
            logoLists.unobserve(target);
            target.querySelectorAll('.logo').forEach((logo, index) => sketch(logo, index * 60));
        });
});
document.querySelectorAll('.tiles, .skill-list').forEach((list) => logoLists.observe(list));

/* Home: pointing at a skill shows the projects where I used it, as listed on the skills page. */
const usedIn = document.querySelector('.used');
if (usedIn && matchMedia('(hover: hover) and (min-width: 56.01rem)').matches) {
    const tiles = [...document.querySelectorAll('.tiles a')];

    const showUse = async () => {
        const page = new DOMParser().parseFromString(await (await fetch('skills/')).text(), 'text/html');
        const names = Object.fromEntries(
            [...page.querySelectorAll('[data-place]')].map((place) => [
                place.dataset.place,
                place.querySelector('strong').textContent,
            ]),
        );
        let current;

        const show = (tile) => {
            if (tile === current) {
                return;
            }
            current?.removeAttribute('data-on');
            tile.setAttribute('data-on', '');
            if (current) {
                sketch(tile.querySelector('.logo'));
            }
            current = tile;

            const title = document.createElement('p');
            title.textContent = `${tile.textContent}, used in`;
            const list = document.createElement('ul');
            page.getElementById(tile.hash.slice(1))
                .dataset.skill.split(' ')
                .forEach((key, index) => {
                    const item = document.createElement('li');
                    item.textContent = names[key];
                    item.style.setProperty('--i', index);
                    list.append(item);
                });
            usedIn.replaceChildren(title, list);
        };

        tiles.forEach((tile) => {
            tile.addEventListener('pointerenter', () => show(tile));
            tile.addEventListener('focus', () => show(tile));
        });
        show(tiles[0]);
    };

    /* Without the list the tiles are still links to the skills page. */
    showUse().catch(() => {});
}

/* Skills: show where each one was used. A link such as skills/#react chooses it. */
const places = document.querySelector('.places');
if (places) {
    const column = places.parentElement;
    const narrow = matchMedia('(max-width: 56rem)');
    const skills = [...document.querySelectorAll('[data-skill]')];
    const rows = [...places.children];
    const status = document.createElement('p');
    status.className = 'status';
    status.setAttribute('role', 'status');
    column.after(status);
    let chosen;

    /* On small screens the projects sit right under the chosen skill's group. */
    const placeProjects = () => (narrow.matches ? chosen.parentElement.after(places) : column.append(places));

    /* The projects that used the skill move to the top of the list. */
    const sortProjects = () => {
        const before = new Map(rows.map((row) => [row, row.offsetTop]));
        const isUsed = (row) => row.hasAttribute('data-on');
        places.append(...rows.filter(isUsed), ...rows.filter((row) => !isUsed(row)));
        if (still.matches || narrow.matches) {
            return;
        }
        rows.forEach((row) => {
            const distance = before.get(row) - row.offsetTop;
            if (distance) {
                row.animate([{ translate: `0 ${distance}px` }, { translate: '0 0' }], { duration: 550, easing: ease });
            }
        });
    };

    const choose = (skill) => {
        const isFirst = !chosen;
        chosen = skill;
        const used = skill.dataset.skill.split(' ');
        skills.forEach((item) => item.firstChild.setAttribute('aria-pressed', String(item === skill)));
        places.dataset.active = '';
        rows.forEach((row) => row.toggleAttribute('data-on', used.includes(row.dataset.place)));
        placeProjects();
        sortProjects();
        if (!isFirst) {
            sketch(skill.querySelector('.logo'));
            const names = rows.filter((row) => row.hasAttribute('data-on')).map((row) => row.firstChild.textContent);
            status.textContent = `${skill.textContent}, used in ${names.join(', ')}`;
        }
    };

    skills.forEach((skill) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.append(...skill.childNodes);
        button.addEventListener('click', () => {
            choose(skill);
            history.replaceState(null, '', `#${skill.id}`);
        });
        skill.append(button);
    });

    const linked = () => skills.find((skill) => `#${skill.id}` === location.hash);
    addEventListener('hashchange', () => linked() && choose(linked()));
    narrow.addEventListener('change', placeProjects);

    document.querySelector('.skills-hint').hidden = false;
    choose(linked() ?? document.getElementById('laravel'));
}

/* Game: play the game without leaving the page. Small screens open it directly. */
const player = document.querySelector('.player');
if (player) {
    const frame = player.querySelector('iframe');

    document.querySelectorAll('[data-play]').forEach((link) => {
        link.addEventListener('click', (event) => {
            const wantsNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
            if (wantsNewTab || !matchMedia('(min-width: 56rem)').matches) {
                return;
            }
            event.preventDefault();
            if (!frame.src) {
                frame.src = link.href;
            }
            player.showModal();
        });
    });

    player.querySelector('[data-close]').addEventListener('click', () => player.close());
    player.addEventListener('click', (event) => {
        if (event.target === player) {
            player.close();
        }
    });
}

/* Croi: the door under the pointer opens. Pointing at the rest of the project, or scrolling
   to it on a touch screen, opens them one after another. */
document.querySelectorAll('.doors').forEach((doors) => {
    const project = doors.closest('.store, #croi');
    const cuts = ['loose', 'regular', 'slim'];
    let walk;

    const open = (cut) => (doors.dataset.open = cut);
    const next = () => open(cuts[(cuts.indexOf(doors.dataset.open) + 1) % cuts.length]);
    const stop = () => clearInterval(walk);
    const start = (rounds = Infinity) => {
        stop();
        if (still.matches) {
            return;
        }
        next();
        let left = rounds * cuts.length - 1;
        walk = setInterval(() => (left-- > 0 ? next() : stop()), 1500);
    };
    const close = () => {
        stop();
        open('loose');
    };

    if (!matchMedia('(hover: hover)').matches) {
        new IntersectionObserver(([entry]) => (entry.isIntersecting ? start(1) : close()), { threshold: 0.6 }).observe(doors);
        return;
    }

    project.addEventListener('pointerenter', () => start());
    project.addEventListener('pointerleave', close);
    doors.addEventListener('pointerleave', () => project.matches(':hover') && start());
    [...doors.children].forEach((door, index) =>
        door.addEventListener('pointerenter', () => {
            stop();
            open(cuts[index]);
        }),
    );
});

/* Contact */
const copyButton = document.querySelector('[data-copy]');
if (copyButton && navigator.clipboard) {
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
        const label = 'Copy address';
        try {
            await navigator.clipboard.writeText(copyButton.dataset.copy);
            copyButton.textContent = 'Address copied';
        } catch {
            copyButton.textContent = 'Could not copy';
        }
        setTimeout(() => (copyButton.textContent = label), 2000);
    });
}

/* CV */
const printButton = document.querySelector('[data-print]');
if (printButton) {
    printButton.hidden = false;
    printButton.addEventListener('click', () => print());
}
