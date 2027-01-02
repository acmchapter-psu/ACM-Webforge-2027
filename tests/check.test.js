const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { checkSite } = require("../tools/check.js");

const root = path.join(__dirname, "..");

/* Copies the site to a temporary folder, breaks one thing, and returns what the check reports. */
function checkBroken(file, from, to) {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "webforge-check-"));
  try {
    for (const name of fs.readdirSync(root)) {
      if (
        ["assets", "content", "js", "tools", "workshop-content"].includes(
          name,
        ) ||
        name.endsWith(".html")
      ) {
        fs.cpSync(path.join(root, name), path.join(copy, name), {
          recursive: true,
        });
      }
    }
    const target = path.join(copy, file);
    const before = fs.readFileSync(target, "utf8");
    assert.ok(before.includes(from), `${file} no longer contains "${from}"`);
    fs.writeFileSync(target, before.replace(from, to));
    return checkSite(copy).join("\n");
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }
}

test("the real site has no problems", () =>
  assert.deepEqual(checkSite(root), []));

for (const [name, file, from, to, expected] of [
  [
    "a missing translation",
    "content/common.js",
    'ar: "الورش"',
    'ar: ""',
    /"nav.workshops" has no Arabic/,
  ],
  [
    "an untranslated text",
    "content/common.js",
    'ar: "الورش"',
    'ar: "Workshops"',
    /"nav.workshops" is not translated/,
  ],
  [
    "a different menu",
    "faq.html",
    ">Rules</a></li>",
    ">Laws</a></li>",
    /faq.html: the menu is out of date/,
  ],
  [
    "old text on a page",
    "content/home.js",
    "Build a web app in a day",
    "Build an app",
    /index.html: the text is out of date/,
  ],
  [
    "text outside the translation files",
    "rules.html",
    "<main",
    "<p>Hello</p><main",
    /rules.html: "Hello" is not in/,
  ],
  [
    "a broken link",
    "index.html",
    'href="faq.html" data-i18n="home.readFaq"',
    'href="fqa.html" data-i18n="home.readFaq"',
    /broken link "fqa.html"/,
  ],
  [
    "a broken section link",
    "index.html",
    'href="#schedule"',
    'href="#shedule"',
    /"#shedule" points to a section/,
  ],
  [
    "a text file that is not loaded",
    "rules.html",
    '<script defer fetchpriority="high" src="content/rules.js"></script>',
    "",
    /rules.html: does not load/,
  ],
  [
    "last year's date",
    "content/facts.js",
    "time: null",
    'date: "2026-10-25"',
    /facts.js:\d+: leftover "2026"/,
  ],
]) {
  test(`reports ${name}`, () =>
    assert.match(checkBroken(file, from, to), expected));
}
