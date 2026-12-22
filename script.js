'use strict';

/* Skills: show where each one was used. A link such as skills/#react chooses it. */
const places = document.querySelector('.places');
if (places) {
    const column = places.parentElement;
    const narrow = matchMedia('(max-width: 56rem)');
    const skills = [...document.querySelectorAll('[data-skill]')];
    let chosen;

    /* On small screens the projects sit right under the chosen skill's group. */
    const placeProjects = () => (narrow.matches ? chosen.parentElement.after(places) : column.append(places));

    const choose = (skill) => {
        chosen = skill;
        const used = skill.dataset.skill.split(' ');
        skills.forEach((item) => item.firstChild.setAttribute('aria-pressed', String(item === skill)));
        places.dataset.active = '';
        places.querySelectorAll('[data-place]').forEach((place) => {
            place.toggleAttribute('data-on', used.includes(place.dataset.place));
        });
        placeProjects();
    };

    skills.forEach((skill) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = skill.textContent;
        button.addEventListener('click', () => {
            choose(skill);
            history.replaceState(null, '', `#${skill.id}`);
        });
        skill.replaceChildren(button);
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
