/* Copies the shared menu, footer, facts and English text into every page. Run: npm run sync */
const fs = require("node:fs");
const path = require("node:path");
const { listPages, loadWebForge, renderPage } = require("./site.js");

const root = path.join(__dirname, "..");
const WebForge = loadWebForge(root);
let changed = 0;

for (const page of listPages(root)) {
  const file = path.join(root, page);
  const before = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const after = renderPage(before, page, WebForge);
  if (after !== before) {
    fs.writeFileSync(file, after);
    changed += 1;
    console.log("Updated " + page);
  }
}
console.log(
  changed ? `${changed} page(s) updated.` : "All pages are up to date.",
);
