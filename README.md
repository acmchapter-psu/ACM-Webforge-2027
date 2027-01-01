# WebForge 2027

Website for WebForge 2027, a web development event run by the ACM student chapter at Prince Sultan
University. Plain HTML and Tailwind CSS 3, in English and Arabic.

## Run it

Open `index.html` in a browser. The site itself starts at `home.html`; `index.html` is a temporary page
for choosing a design.

To change anything, install [Node.js](https://nodejs.org) 20 or newer, then run `npm install` once.

| Command             | What it does                                                               |
| ------------------- | -------------------------------------------------------------------------- |
| `npm run sync`      | Copies the menu, footer, facts and English text into the pages             |
| `npm run build:css` | Rebuilds `assets/styles/site.css`                                          |
| `npm run check`     | Looks for missing translations, outdated pages, broken links and leftovers |
| `npm test`          | Runs the automated tests                                                   |

## Change something

- **A date, time, place or tool:** `content/facts.js`, then `npm run sync`. `null` shows as "To be announced".
- **Text:** the matching file in `content/`, in both languages, then `npm run sync`. Text typed into an
  HTML file is overwritten.
- **The menu or footer:** `tools/shell.js`, then `npm run sync`.
- **Colours, fonts and spacing:** `assets/styles/input.css`, then `npm run build:css`.
- **Workshop files:** put them in `workshop-content/workshop-1`, `workshop-2` or `workshop-3`, then replace the
  two placeholder lines under "Workshop files" on that workshop's page with links.
- **Registration:** `js/registration-backend.js` is fake and saves nothing. Its first comment explains what
  a real one has to do. Open or close registration in `content/facts.js`.

Run `npm run check` and `npm test` before you commit.

Fonts: IBM Plex Sans Arabic, under the licence in `assets/fonts/LICENSE.txt`.
