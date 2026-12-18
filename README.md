# Ibrahim Herisha — Portfolio

A personal portfolio for a frontend developer, built with **HTML, CSS and JavaScript**. No framework,
no build step: the files in this folder are the site.

---

## Live site

https://ibrahimherisha.github.io/portfolio-website/

## Repository

https://github.com/ibrahimherisha/portfolio-website

---

## Technologies

- HTML5
- CSS3 (custom properties, mobile-first layout, fluid type scale, container-free grid)
- JavaScript, no dependencies and no build step
- Space Grotesk, Inter and Instrument Serif, self-hosted (latin subset only)
- Inline SVG icon sprite

## Features

- Editorial dark and light themes; the system preference is followed until the visitor picks one
- Intro overlay that lifts once the webfonts are ready, then a staggered hero entrance
- Scroll choreography: masked line reveals, staggered section reveals, word-by-word text
  illumination in the About section, a kinetic skills marquee, and a reading-progress line in the header
- Pointer detail on mouse devices: a trailing cursor ring, magnetic buttons and a spotlight in the hero
- Project showcase as full-width rows that alternate sides: large previews with a numbered badge,
  hover zoom, stack chips and direct Live Demo / GitHub links
- Editorial hero: eyebrow line, "Hello, I'm", the name with the serif italic surname, a bulleted role
  line, the lede, three actions, the portrait with its floating chip, and a scroll cue
- The role line types itself out, holds, deletes and retypes on a loop, with a copper caret and a fixed
  line height so nothing below it moves; reduced motion gets the finished line
- Theme switch: a full-screen curtain of code glyphs rises, holds while the theme swaps, then clears
  (~1.7s, pointer-events: none, instant for reduced motion). The panel keeps the colour of the theme
  being left for the whole animation, so the page never flashes a second colour mid-sweep
- Navigation: a pinned sticky header that gains a blurred surface once scrolled, an animated
  active-section indicator, smooth scrolling and a full-screen mobile menu with focus handling
- Contact form that validates inline and opens the visitor's email app with the message ready to send
- Accessibility: skip link, visible focus, labelled fields, live status region, and
  `prefers-reduced-motion: reduce` that removes the motion rather than shortening it
- SEO: meta description, canonical URL, Open Graph and Twitter cards, JSON-LD Person data,
  `sitemap.xml`, `robots.txt` and a web app manifest
- Responsive from 320px up, tested at 320 / 360 / 390 / 480 / 768 / 1024 / 1280 / 1440 / 1920

## Project structure

```
index.html            markup, metadata and the inline SVG icon sprite
cv.html               the CV page, styled like the site and print-ready
assets/               Ibrahim-Herisha-CV.pdf (downloaded from cv.html)
css/style.css         the only stylesheet
js/main.js            theme, theme sweep, intro, navigation, reveals, pointer effects, form handling
fonts/                self-hosted font files (latin subset)
images/               optimised WebP images, icons and the social preview image
robots.txt
sitemap.xml
site.webmanifest
```

## Running locally

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

---

## Author

**Ibrahim Herisha** — Frontend Developer

- GitHub: https://github.com/ibrahimherisha
- LinkedIn: https://www.linkedin.com/in/ibrahim-herisha-542075229/

---

© 2026 Ibrahim Herisha. All rights reserved.
