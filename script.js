'use strict';

/* Header: mark the section being read. */
const nav = document.querySelector('.bar nav');
const mark = nav.querySelector('.nav-mark');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map((link) => document.querySelector(link.hash));

function markSection() {
    const line = innerHeight * 0.4;
    const atEnd = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const current = atEnd
        ? sections.length - 1
        : sections.findLastIndex((section) => section.getBoundingClientRect().top <= line);

    navLinks.forEach((link, index) => {
        if (index === current) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });

    mark.style.opacity = current < 0 ? 0 : 1;
    if (current >= 0) {
        const { offsetLeft, offsetWidth } = navLinks[current];
        mark.style.transform = `translateX(${offsetLeft}px) scaleX(${offsetWidth})`;
    }
}

let queued = false;
function queueMark() {
    if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            markSection();
        });
    }
}

addEventListener('scroll', queueMark, { passive: true });
addEventListener('resize', queueMark);
document.fonts.ready.then(markSection);

/* Skills: show where each one was used. */
const places = document.querySelector('.places');
const skillButtons = [...document.querySelectorAll('[data-skill]')].map((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.textContent;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => showSkill(button));
    item.replaceChildren(button);
    return button;
});

function showSkill(chosen) {
    const used = chosen.parentElement.dataset.skill.split(' ');
    skillButtons.forEach((button) => button.setAttribute('aria-pressed', String(button === chosen)));
    places.dataset.active = '';
    places.querySelectorAll('[data-place]').forEach((place) => {
        place.toggleAttribute('data-on', used.includes(place.dataset.place));
    });
}

document.querySelector('.skills-hint').hidden = false;
showSkill(skillButtons.find((button) => button.textContent === 'Laravel'));

/* Projects: play the game without leaving the page. Small screens open it directly. */
const player = document.querySelector('.player');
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

/* Contact */
const copyButton = document.querySelector('[data-copy]');
if (navigator.clipboard) {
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

const printButton = document.querySelector('[data-print]');
printButton.hidden = false;
printButton.addEventListener('click', () => print());
