/* Shared by sync, check and the tests: reads the site and works out what each page should contain. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const shell = require("./shell.js");

const ATTRIBUTES = "content|aria-label|href|alt";

function listPages(root) {
  return fs
    .readdirSync(root)
    .filter((name) => name.endsWith(".html"))
    .sort();
}

/* Loads the language module, the facts and the given text files as a browser would. */
function loadWebForge(root, contentFiles) {
  const files =
    contentFiles ||
    fs
      .readdirSync(path.join(root, "content"))
      .filter((name) => name !== "facts.js");
  const context = vm.createContext({});
  for (const file of [
    "js/language.js",
    "content/facts.js",
    ...files.map((name) => `content/${name}`),
  ]) {
    vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, {
      filename: file,
    });
  }
  return context.WebForge;
}

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttribute = (text) => escapeHtml(text).replace(/"/g, "&quot;");

function replaceRegion(html, name, content, page) {
  const pattern = new RegExp(
    `(<!-- shared:${name} -->)[\\s\\S]*?(<!-- /shared:${name} -->)`,
  );
  if (!pattern.test(html))
    throw new Error(`${page}: the shared ${name} markers are missing`);
  return html.replace(pattern, (match, start, end) => start + content + end);
}

/* Returns the page with the shared parts and all English text filled in. */
function renderPage(html, page, WebForge) {
  const lookup = { i18n: WebForge.text, fact: WebForge.fact };
  let output = html;
  for (const name of ["head", "header", "footer"]) {
    output = replaceRegion(output, name, shell[name](page), page);
  }
  output = output.replace(/<[a-z][^>]*\sdata-(?:i18n|fact)-[^>]*>/g, (tag) => {
    let result = tag;
    for (const [, kind, attribute, key] of tag.matchAll(
      new RegExp(`\\sdata-(i18n|fact)-(${ATTRIBUTES})="([^"]+)"`, "g"),
    )) {
      const value = escapeAttribute(lookup[kind](key, "en"));
      const existing = new RegExp(`(\\s${attribute}=")[^"]*"`);
      if (!existing.test(result)) {
        throw new Error(
          `${page}: add an empty ${attribute}="" beside data-${kind}-${attribute}`,
        );
      }
      result = result.replace(existing, (match, start) => `${start}${value}"`);
    }
    return result;
  });
  return output.replace(
    /(<([a-z][a-z0-9]*)\b[^>]*\sdata-(i18n|fact)="([^"]+)"[^>]*>)[^<]*(?=<\/\2>)/g,
    (match, tag, name, kind, key) => tag + escapeHtml(lookup[kind](key, "en")),
  );
}

module.exports = { listPages, loadWebForge, renderPage };
