'use strict';

/* Home. Uses `still` from script.js. */

/* Opening: the pointer lights up the real colours of the photo, and the layers move apart. */
{
    const hero = document.querySelector('.hero');
    const scene = hero.querySelector('.scene');
    const lantern = hero.querySelector('.lantern');

    const aim = (event) => {
        /* The circle is placed on the photo, which is larger than its frame. */
        const photo = lantern.getBoundingClientRect();
        lantern.style.setProperty('--x', `${event.clientX - photo.left}px`);
        lantern.style.setProperty('--y', `${event.clientY - photo.top}px`);
    };

    hero.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') {
            return;
        }
        const frame = scene.getBoundingClientRect();
        const isOnPhoto = event.clientX > frame.left && !event.target.closest('.hero-text');
        aim(event);
        if (isOnPhoto) {
            lantern.dataset.lit ||= 'near';
        } else {
            delete lantern.dataset.lit;
        }
        if (!still.matches) {
            const box = hero.getBoundingClientRect();
            hero.style.setProperty('--px', ((event.clientX - box.left) / box.width) * 2 - 1);
            hero.style.setProperty('--py', ((event.clientY - box.top) / box.height) * 2 - 1);
        }
    });
    hero.addEventListener('pointerleave', () => delete lantern.dataset.lit);

    /* A press shows the whole photo, another one brings the green back. */
    scene.addEventListener('click', (event) => {
        aim(event);
        if (lantern.dataset.lit === 'all') {
            delete lantern.dataset.lit;
        } else {
            lantern.dataset.lit = 'all';
        }
    });
}

/* Work projects: the covers lift once, where they can be opened by pointing. */
if (!still.matches && matchMedia('(hover: hover) and (min-width: 56.01rem)').matches) {
    const books = document.querySelector('.books');
    const seen = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                seen.disconnect();
                books.setAttribute('data-peek', '');
            }
        },
        { threshold: 0.6 },
    );
    seen.observe(books);
}

/* What I do: the papers on the desk become an application. */
{
    const desk = document.querySelector('.desk');
    const papers = [...desk.querySelectorAll('.paper')];
    const [onPaper, inApp] = desk.querySelectorAll('.switch button');

    const showState = () => {
        const isPaper = desk.hasAttribute('data-paper');
        onPaper.setAttribute('aria-pressed', String(isPaper));
        inApp.setAttribute('aria-pressed', String(!isPaper));
    };
    const set = (isPaper) => {
        [desk, ...papers].forEach((item) => item.toggleAttribute('data-paper', isPaper));
        showState();
    };

    const waiting = new IntersectionObserver(
        (entries) =>
            entries
                .filter((entry) => entry.isIntersecting)
                .forEach(({ target }) => {
                    waiting.unobserve(target);
                    /* Long enough to see that it was paper. */
                    setTimeout(() => {
                        target.removeAttribute('data-paper');
                        desk.removeAttribute('data-paper');
                        showState();
                    }, 650);
                }),
        { rootMargin: '0px 0px -38% 0px' },
    );

    const choose = (isPaper) => {
        waiting.disconnect();
        set(isPaper);
    };
    onPaper.addEventListener('click', () => choose(true));
    inApp.addEventListener('click', () => choose(false));
    desk.querySelector('.switch').hidden = false;
    showState();

    if (!still.matches) {
        set(true);
        papers.forEach((paper) => waiting.observe(paper));
    }
}
