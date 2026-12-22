'use strict';

/* Skills: show where each one was used. */
const places = document.querySelector('.places');
if (places) {
    const skillButtons = [...document.querySelectorAll('[data-skill]')].map((item) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = item.textContent;
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => showSkill(button));
        item.replaceChildren(button);
        return button;
    });

    const showSkill = (chosen) => {
        const used = chosen.parentElement.dataset.skill.split(' ');
        skillButtons.forEach((button) => button.setAttribute('aria-pressed', String(button === chosen)));
        places.dataset.active = '';
        places.querySelectorAll('[data-place]').forEach((place) => {
            place.toggleAttribute('data-on', used.includes(place.dataset.place));
        });
    };

    document.querySelector('.skills-hint').hidden = false;
    showSkill(skillButtons.find((button) => button.textContent === 'Laravel'));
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
