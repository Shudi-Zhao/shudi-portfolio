# Shudi Zhao, portfolio

A one-page site that reads like a presentation. One orange dot is followed from the first slide to the last.
Plain HTML, CSS and JavaScript, with nothing to install or build.

## Run it

    python3 -m http.server 4173

Then open http://localhost:4173.

## Change it

| To change | Edit |
| --- | --- |
| Any words, jobs or links | `index.html` |
| The tools page | `tools.js`, one line per tool. Logos come from `logos.js` |
| Certifications | the `certs` list on the first slide (the dots draw those logos) and `cert-list` further down |
| A new post | copy `posts/_template.html` to `posts/your-title.html`, then add it to the list in `posts.html` |
| Colours | the variables at the top of `style.css` (and `DAY` / `NIGHT` in `field.js` for the dots) |
| A big number | `data-number` on a result section. The dots redraw it |
| What the dots do on a slide | `data-shape`: noise, stitch, cluster, score, act, loop, logos, number, line, grid, writing, one |

The left and right arrow keys move between slides. With reduced motion switched on, the dots hold still.

Typeface: Schibsted Grotesk, SIL Open Font License (`fonts/LICENSE`).
Logos: Simple Icons (CC0) and Devicon (MIT). They remain trademarks of their owners.
