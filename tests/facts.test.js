const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { loadWebForge } = require("../tools/site.js");

const WebForge = loadWebForge(path.join(__dirname, ".."));
WebForge.facts = {
  date: "2027-03-14",
  missing: null,
  place: { en: "Online", ar: "عن بُعد" },
  max: 4,
};
WebForge.addText({
  "test.place": { en: "Place: {place}", ar: "المكان: {place}" },
});

test("writes a date out in both languages", () => {
  assert.match(WebForge.fact("date", "en"), /Sunday.*14 March 2027/);
  assert.match(WebForge.fact("date", "ar"), /الأحد.*14 مارس.*2027/);
});

test("shows a missing fact as to be announced", () => {
  assert.equal(WebForge.fact("missing", "en"), "To be announced");
  assert.equal(WebForge.fact("missing", "ar"), "يُعلن لاحقًا");
});

test("puts facts inside texts", () => {
  assert.equal(WebForge.text("test.place", "en"), "Place: Online");
  assert.equal(WebForge.text("test.place", "ar"), "المكان: عن بُعد");
});

test("shows numbers as they are", () =>
  assert.equal(WebForge.fact("max", "en"), "4"));

test("reports a mistyped fact or key", () => {
  assert.throws(() => WebForge.fact("plase", "en"), /Unknown fact/);
  assert.throws(() => WebForge.text("test.plase", "en"), /Unknown text/);
});

test("refuses the same key twice", () => {
  assert.throws(
    () => WebForge.addText({ "test.place": { en: "a", ar: "ب" } }),
    /used twice/,
  );
});
