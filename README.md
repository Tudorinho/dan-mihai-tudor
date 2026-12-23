# dan-mihai-tudor

My personal site: who I am, what I build, and my CV.

**[Open the site](https://tudorinho.github.io/dan-mihai-tudor/)**

| Page | What is there |
| --- | --- |
| [Home](https://tudorinho.github.io/dan-mihai-tudor/) | A short introduction, my work and personal projects, and a few words about me |
| [Projects](https://tudorinho.github.io/dan-mihai-tudor/projects/) | Every project, a small demo of it, and what it is built with |
| [Skills](https://tudorinho.github.io/dan-mihai-tudor/skills/) | What I work with, and where I used it |
| [About me](https://tudorinho.github.io/dan-mihai-tudor/about-me/) | How I got here, from school to my current job, and my hobbies |
| [CV](https://tudorinho.github.io/dan-mihai-tudor/cv/) | A one-page CV that can be saved as PDF |

It is plain HTML, CSS and JavaScript, with no framework and no build step. GitHub Pages serves the `main` branch as it is.

- The home page opens close on me in Rome, then pulls back until the monument behind me is in the frame.
- _What I do_ starts as papers on a desk and becomes an application.
- _Guess the Football Player_ can be played without leaving the page.
- Pointing at _Croi_ opens the three doors of the store, one for each cut, in the same typeface as in the store.
- _Is My Dog OK?_ brings a different dog to the table for each answer. The dogs are the ones drawn for the site itself.
- _What PC Do I Need?_ rebuilds the PC for each goal. The parts and prices are the ones the site gave on 23 December 2026.
- _Kick Snare Repeat_ plays the drums of four of its genres, with the Web Audio API instead of its own Rust engine.
- _Projects_ opens with a shelf of books, one for each project. Every work project has a small working demo with invented data, because the applications themselves are private.
- Logos are drawn as outlines before they fill in. On the home page, pointing at one lists the projects where I used it.
- Projects and skills link to each other: a technology on a project opens that skill, and a skill shows its projects.
- The hobbies on _About me_ are drawn in SVG and moved by a small script. The step sequencer makes its sounds with the Web Audio API, without any audio files.
- The CV is laid out as an A4 sheet measured in `em`, so the screen and the PDF show the same page. _Save as PDF_ prints it.

All motion is switched off for visitors who prefer reduced motion, and the content does not depend on JavaScript.

## Run it

```bash
python3 -m http.server
```

Then open http://localhost:8000.

After changing a CSS or JavaScript file, run `./version.sh` so that returning visitors get the new file instead of a cached one. The header and the footer are repeated in each page: change them in all five.

The logos come from [Simple Icons](https://simpleicons.org) and belong to their owners. The typefaces are [Ysabeau Office](https://github.com/CatharsisFonts/Ysabeau), for Croi [Anybody](https://github.com/Etcetera-Type-Co/Anybody), for Is My Dog OK? [Caprasimo](https://github.com/docrepair-fonts/caprasimo-fonts), for What PC Do I Need? [Gabarito](https://github.com/naipefoundry/gabarito) and for Kick Snare Repeat [Saira](https://github.com/Omnibus-Type/Saira), all under the SIL Open Font License.
