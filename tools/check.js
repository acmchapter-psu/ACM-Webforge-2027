/*
 * Looks for mistakes across the site. Run: npm run check
 *
 * Reports missing translations, pages with an old menu, footer or text, text that skips the
 * translation files, broken links between pages, and leftovers from last year.
 */
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const { listPages, loadWebForge, renderPage } = require("./site.js");

const LEFTOVERS = /\b(2026|jam|variant)\b/i;
const placeholders = (text) => (text.match(/\{[\w.]+\}/g) || []).sort().join();

function checkSite(root) {
  const problems = [];
  const read = (file) =>
    fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");
  const list = (folder) =>
    fs.readdirSync(path.join(root, folder)).map((name) => `${folder}/${name}`);
  const pages = listPages(root);
  const scripts = [...list("js"), ...list("content")].filter((file) =>
    file.endsWith(".js"),
  );
  const WebForge = loadWebForge(root);

  // Translations
  const source = [...pages, ...list("js")].map(read).join("\n");
  for (const [key, entry] of Object.entries(WebForge.texts)) {
    if (!entry.en) problems.push(`Text "${key}" has no English`);
    if (!entry.ar) problems.push(`Text "${key}" has no Arabic`);
    if (!entry.en || !entry.ar) continue;
    if (!/[\u0600-\u06FF]/.test(entry.ar.replace(/\{.*?\}/g, "ا"))) {
      problems.push(`Text "${key}" is not translated to Arabic`);
    }
    if (placeholders(entry.en) !== placeholders(entry.ar)) {
      problems.push(`Text "${key}" uses different facts in English and Arabic`);
    }
    // js/registration-rules.js builds the error keys from field names.
    if (!source.includes(`"${key}"`) && !key.startsWith("register.error.")) {
      problems.push(`Text "${key}" is not used`);
    }
  }

  const documents = {};
  for (const page of pages)
    documents[page] = new JSDOM(read(page)).window.document;

  for (const page of pages) {
    const html = read(page);
    const document = documents[page];

    // Shared parts and text
    try {
      const expected = renderPage(html, page, WebForge);
      if (expected !== html) {
        const part = (text, name) => text.split(`shared:${name} -->`)[1];
        const names = { head: "head", header: "menu", footer: "footer" };
        const old = Object.keys(names).filter(
          (name) => part(expected, name) !== part(html, name),
        );
        const what = old.length
          ? old.map((name) => names[name]).join(" and ")
          : "text";
        problems.push(
          `${page}: the ${what} is out of date. Run "npm run sync"`,
        );
      }
    } catch (error) {
      problems.push(`${page}: ${error.message.replace(`${page}: `, "")}`);
      continue;
    }

    // A page that does not load the text files it needs would fail in the browser.
    const loaded = [...document.querySelectorAll('script[src^="content/"]')]
      .map((script) => script.getAttribute("src").replace("content/", ""))
      .filter(
        (file) =>
          file !== "facts.js" &&
          fs.existsSync(path.join(root, "content", file)),
      );
    const pageTexts = loadWebForge(root, loaded).texts;
    const wanted = new Set(
      [...html.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)].map(
        (match) => match[1],
      ),
    );
    for (const key of wanted) {
      if (!pageTexts[key])
        problems.push(`${page}: does not load the file that contains "${key}"`);
    }

    // Text typed straight into the page
    const walker = document.createTreeWalker(document.documentElement, 4);
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      const text = walker.currentNode.textContent.trim();
      if (
        !/\p{L}/u.test(text) ||
        parent.closest("script, style, [lang]:not(html)")
      )
        continue;
      if (
        parent.dataset.i18n ||
        parent.dataset.fact ||
        parent.localName === "noscript"
      )
        continue;
      problems.push(
        `${page}: "${text.slice(0, 40)}" is not in the translation files`,
      );
    }

    // Links and files
    for (const element of document.querySelectorAll("[href], [src]")) {
      const link = element.getAttribute("href") ?? element.getAttribute("src");
      if (/^(https?:|mailto:)/.test(link)) continue;
      const [target, anchor] = link.split("#");
      const file = decodeURI((target || page).split("?")[0]);
      if (!link || !fs.existsSync(path.join(root, file))) {
        problems.push(`${page}: broken link "${link}"`);
      } else if (
        anchor &&
        documents[file] &&
        !documents[file].getElementById(anchor)
      ) {
        problems.push(
          `${page}: "${link}" points to a section that does not exist`,
        );
      }
    }
  }

  // Leftovers from last year
  for (const file of [...pages, ...scripts]) {
    read(file)
      .split("\n")
      .forEach((line, index) => {
        const match = line.match(LEFTOVERS);
        if (match)
          problems.push(`${file}:${index + 1}: leftover "${match[0]}"`);
      });
  }

  return problems;
}

module.exports = { checkSite };

if (require.main === module) {
  const problems = checkSite(path.join(__dirname, ".."));
  problems.forEach((problem) => console.log("- " + problem));
  console.log(
    problems.length
      ? `${problems.length} problem(s) found.`
      : "No problems found.",
  );
  process.exitCode = problems.length ? 1 : 0;
}
