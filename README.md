# ACM WebForge 2027

Official website for **ACM WebForge 2027 (WebForge 2027)**.

WebForge 2027 is a web development event for Prince Sultan University (PSU) students, run by the ACM student chapter at PSU. Participants prepare in three in-person workshops, then build a new web app from scratch in a one-day, in-person competition.

**Website:** https://acmchapter-psu.github.io/ACM-Webforge-2027/

## About WebForge 2027

Participants learn how to:

- Turn a brief into a plan for an app
- Design its screens
- Build web applications with AI assistance
- Add sign-in and saved data
- Find and fix bugs
- Use version control
- Publish an app at its own web address
- Help search engines find a site
- Measure and improve how fast it loads
- Adapt to changing requirements
- Present and explain their work

No experience is needed, and students can compete alone or in a team of up to 4.

AI is intentionally part of the event. It can write part or all of an app, but participants are responsible for testing, fixing and explaining the result. The [rules](rules.html) say which AI plans are allowed.

## Event Journey

PLAN → DESIGN → BUILD → DEBUG → PUBLISH → MEASURE → PRESENT

| Stage           | Focus                                                                          |
| --------------- | ------------------------------------------------------------------------------ |
| Workshop 1      | Plan and design                                                                |
| Workshop 2      | Build and debug                                                                |
| Workshop 3      | Publish and measure                                                            |
| Competition day | Build an app for a new brief, handle a changed requirement and present the app |

The website has the dates. Times, rooms and the competition venue will be announced there.

## Website

The website is in English and Arabic, and includes:

- Home
- Workshops, with a page for each one
- Competition
- Rules
- FAQ
- Registration

## Technology and Tools

The event introduces participants to:

- Excalidraw
- Google Stitch
- Claude Design
- Visual Studio Code
- Node.js
- Claude Code
- Git and GitHub
- Firebase
- Vercel
- Cloudflare
- Google Search Console
- Google PageSpeed Insights

The website itself is plain HTML, JavaScript and Tailwind CSS 3, hosted on GitHub Pages.

## Repository Structure

```text
ACM-Webforge-2027/
├── .github/workflows/   Publishes the website
├── assets/              Logos, fonts, styles and the campus drawings
├── content/             Event facts and all text, in both languages
├── js/                  Language switch, menu, FAQ search and registration
├── registration/        The Google Apps Script that saves registrations
├── tests/               Automated tests
├── tools/               The sync and check commands
├── workshop-content/    Slides and checklists for each workshop
├── index.html           Home page
└── ...                  The other pages
```

## Working on the Website

To look at the site, open `index.html` in a browser. To change it, install [Node.js](https://nodejs.org) 20 or newer, then run `npm install` once.

| Command             | What it does                                                               |
| ------------------- | -------------------------------------------------------------------------- |
| `npm run sync`      | Copies the menu, footer, facts and English text into the pages             |
| `npm run build:css` | Rebuilds `assets/styles/site.css`                                          |
| `npm run check`     | Looks for missing translations, outdated pages, broken links and leftovers |
| `npm test`          | Runs the automated tests                                                   |

- **A date, time, place or tool:** edit `content/facts.js`, then run `npm run sync`. `null` shows as "To be announced".
- **Text:** edit the matching file in `content/`, in both languages, then run `npm run sync`. Text typed into an HTML file is overwritten.
- **The menu or footer:** edit `tools/shell.js`, then run `npm run sync`.
- **Colours, fonts and spacing:** edit `assets/styles/input.css`, then run `npm run build:css`. The home page map is laid out in `assets/styles/home.css`, which needs no build.
- **Drawings:** the SVG files in `assets/art/`. Keep words out of them, because Arabic shows them mirrored.
- **Workshop files:** these are in `workshop-content/workshop-1`, `workshop-2` and `workshop-3`. The slides are English only and hold their own text, so edit their HTML directly. `workshop-content/slides.css` sets their colours and fonts. Each workshop's page links to its files and last year's recording.
- **Registration:** the form adds a row to the `Webforge_262` tab of the club's Google Sheet. `js/registration-backend.js` sends it and `registration/apps-script.gs` receives it. The script runs in the club's Google account, so a change to that file only takes effect once it is pasted there and deployed as a new version. Open or close the form in `content/facts.js`.

Run `npm run check` and `npm test` before you commit.

## Publishing

On GitHub, go to **Actions → Publish website → Run workflow** and keep `main` selected. The workflow runs the checks and tests, then publishes the site. Changes do not go live until someone runs it.

## Contact

Questions about the event: [contact the club](https://acmchapter-psu.github.io/acm-psu-website/contact.html) or email acmchapter@psu.edu.sa.

Fonts: Overpass, Alexandria and IBM Plex Sans Arabic, under the licence in `assets/fonts/LICENSE.txt`.
