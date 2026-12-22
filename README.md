# my-resume

My resume as a single page: experience, projects, skills and contact details.

**[Open the site](https://tudorinho.github.io/my-resume/)**

It is plain HTML, CSS and JavaScript, with no framework and no build step. GitHub Pages serves the `main` branch as it is.

- The opening shot moves in on the portrait with CSS alone, using container units to keep me in frame on any screen.
- The line through the experience section is drawn by a CSS scroll-driven animation. Browsers without support show it complete.
- Choosing a skill shows the jobs and projects where I used it.
- _Guess the Football Player_ can be played without leaving the page.
- _Save as PDF_ prints a one-page resume from the same HTML.

All motion is switched off for visitors who prefer reduced motion, and the content does not depend on JavaScript.

## Run it

```bash
python3 -m http.server
```

Then open http://localhost:8000.

After changing `style.css` or `script.js`, run `./version.sh` so that returning visitors get the new file instead of a cached one.

The typeface is [Ysabeau Office](https://github.com/CatharsisFonts/Ysabeau), under the SIL Open Font License.
