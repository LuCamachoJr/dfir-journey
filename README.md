# DFIR Journey

Hugo site for Luis Camacho Jr.'s DFIR lab notebook and ForenSynth AI project.

The custom responsive layout uses local CSS and system fonts, with no site-wide client-side JavaScript, external analytics, remote fonts, or evidence-upload forms. The standalone Readiness Lab uses local JavaScript. Existing
articles and historical report URLs remain available.

## Projects in this repository

| Project | Source | Live demo |
| --- | --- | --- |
| DFIR Journey portfolio and lab notebook | [Posts](content/posts/) and [Hugo layouts](layouts/) | [DFIR Journey](https://lucamachojr.github.io/dfir-journey/) |
| ForenSynth AI v2.4 synthetic report | [Demo files](static/forensynth/v2.4-demo/) (the [ForenSynth AI application](https://github.com/LuCamachoJr/ForenSynth-AI) is a separate repository) | [Synthetic report](https://lucamachojr.github.io/dfir-journey/forensynth/v2.4-demo/) |
| BreachSum Security+ Readiness Lab (free, SY0-701) | [Source and maintenance notes](static/securityplus/) | [Open the free lab](https://lucamachojr.github.io/dfir-journey/securityplus/) |

`static/securityplus/` is the canonical source for the free lab. The existing Pages workflow publishes it at `/securityplus/`. Keep it at that address to preserve existing links and browser-stored progress. Do not add payment code, credentials, private learner data, or paid question banks to this public repository.

## Preview

Install Hugo extended 0.123.7 and run:

    hugo server

The site base URL is https://lucamachojr.github.io/dfir-journey/.
Main-branch updates trigger the existing deployment workflow to gh-pages.

## Editing

- Home layout: layouts/index.html
- Shared layout: layouts/_default/baseof.html
- Styles: static/css/journey.css
- Posts: content/posts/
- Static synthetic v2.4 report: static/forensynth/v2.4-demo/index.html

Content is authored repository material. Review screenshots and exports for sensitive
data before publishing. Synthetic examples must remain clearly labeled.