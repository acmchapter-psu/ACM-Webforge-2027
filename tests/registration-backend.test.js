/* Runs the real form backend against the real Apps Script code, with a made-up Google Sheet. */
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { JSDOM } = require("jsdom");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const COLUMNS = [
  "Timestamp",
  "Full Name",
  "University ID",
  "University Email",
  "Phone Number",
  "Major",
  "Team Name",
  "Team Members",
];

function fakeSheet(name, rows = []) {
  const sheet = {
    rows,
    getName: () => name,
    getLastRow: () => rows.length,
    getLastColumn: () => Math.max(0, ...rows.map((row) => row.length)),
    getMaxRows: () => 1000,
    setFrozenRows() {},
    appendRow: (row) => rows.push(row),
    getRange(row, column, height = 1, width = 1) {
      const range = {
        getDisplayValues: () =>
          Array.from({ length: height }, (_, r) =>
            Array.from({ length: width }, (_, c) =>
              String(rows[row - 1 + r]?.[column - 1 + c] ?? ""),
            ),
          ),
        setValues(values) {
          values.forEach((line, r) => {
            const target = (rows[row - 1 + r] ??= []);
            line.forEach((value, c) => (target[column - 1 + c] = value));
          });
          return range;
        },
        setFontWeight: () => range,
        setNumberFormat: () => range,
      };
      return range;
    },
  };
  return sheet;
}

/* Loads apps-script.gs with stand-ins for the Google services it uses. */
function loadScript(sheets) {
  const cache = new Map();
  const context = vm.createContext({
    console: { log() {}, error() {} },
    SpreadsheetApp: {
      openById: () => ({
        getSheets: () => sheets,
        insertSheet(name) {
          const sheet = fakeSheet(name);
          sheets.push(sheet);
          return sheet;
        },
      }),
      flush() {},
    },
    LockService: {
      getScriptLock: () => ({ waitLock() {}, releaseLock() {} }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (key) => cache.get(key) ?? null,
        put: (key, value) => cache.set(key, value),
        remove: (key) => cache.delete(key),
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: () => null }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: "sha256" },
      computeDigest: (_, text) =>
        crypto.createHash("sha256").update(text).digest(),
      base64EncodeWebSafe: (bytes) => bytes.toString("base64url"),
    },
    HtmlService: {
      XFrameOptionsMode: { ALLOWALL: 1 },
      createHtmlOutput: (html) => ({ setXFrameOptionsMode: () => html }),
    },
  });
  vm.runInContext(read("registration/apps-script.gs"), context);
  return context;
}

/* The reply page sends its message to the page that holds the frame. */
function replyOf(html) {
  let sent;
  const parent = { postMessage: (data) => (sent = data) };
  vm.runInNewContext(html.match(/<script>(.*)<\/script>/s)[1], {
    parent,
    top: parent,
  });
  return { ...sent };
}

function setUp({ origin = "https://script.google.com", change, wait = 5000 } = {}) {
  const sheets = [];
  const script = loadScript(sheets);
  script.setupWebforge262();
  const { window } = new JSDOM("<body></body>", {
    url: "https://example.test/",
    runScripts: "outside-only",
  });
  window.HTMLFormElement.prototype.submit = function () {
    const parameter = Object.fromEntries(new window.FormData(this));
    let data = replyOf(script.doPost({ parameter }));
    if (change) data = change(data);
    window.setTimeout(() =>
      window.dispatchEvent(new window.MessageEvent("message", { origin, data })),
    );
  };
  window.eval(
    read("js/registration-backend.js").replace("WAIT = 30000", `WAIT = ${wait}`),
  );
  return { window, sheets, submit: window.WebForge.backend.submit };
}

const person = (changes) => ({
  fullName: "Test Student",
  universityId: "202012345",
  universityEmail: "student@psu.edu.sa",
  phoneNumber: "0500000000",
  major: "Software Engineering",
  teamName: "Testers",
  teammates: ["a@example.com", "b@example.com"],
  website: "",
  ...changes,
});

test("a registration is saved with every value in the right column", async () => {
  const { submit, sheets, window } = setUp();
  assert.equal((await submit(person())).status, "saved");
  assert.equal(sheets[0].getName(), "Webforge_262");
  assert.deepEqual([...sheets[0].rows[0]], COLUMNS);
  assert.deepEqual(
    [...sheets[0].rows[1]].slice(1),
    [
      "Test Student",
      "202012345",
      "student@psu.edu.sa",
      "0500000000",
      "Software Engineering",
      "Testers",
      "a@example.com, b@example.com",
    ],
  );
  assert.equal(window.document.querySelectorAll("iframe, form").length, 0);
});

test("the same person cannot register twice", async () => {
  const { submit, sheets } = setUp();
  await submit(person());
  const answer = await submit(person({ universityEmail: "other@psu.edu.sa" }));
  assert.equal(answer.status, "rejected");
  assert.match(answer.message.en, /already registered/);
  assert.match(answer.message.ar, /مسجّل/);
  assert.equal(sheets[0].rows.length, 2);
});

for (const [name, changes] of [
  ["a fifth team member", { teammates: ["a@a.co", "b@a.co", "c@a.co", "d@a.co"] }],
  ["an email from outside PSU", { universityEmail: "student@example.com" }],
  ["a missing name", { fullName: "" }],
  ["a filled-in spam field", { website: "https://spam.test" }],
]) {
  test(`the script refuses ${name}`, async () => {
    const { submit, sheets } = setUp();
    assert.equal((await submit(person(changes))).status, "rejected");
    assert.equal(sheets[0].rows.length, 1);
  });
}

for (const [name, options] of [
  ["from another site", { origin: "https://evil.test" }],
  ["to another request", { change: (d) => ({ ...d, requestId: "0" }) }],
  ["that is unclear", { change: (d) => ({ ...d, message: "Error: registration could not be confirmed." }) }],
]) {
  test(`a reply ${name} is never shown as saved`, async () => {
    const { submit } = setUp({ ...options, wait: 60 });
    assert.equal((await submit(person())).status, "unconfirmed");
  });
}

test("setup keeps existing columns and rows, and can run twice", () => {
  const sheet = fakeSheet("Webforge_262", [
    ["Full Name", "Notes"],
    ["Someone", "Keep me"],
  ]);
  const script = loadScript([sheet]);
  script.setupWebforge262();
  script.setupWebforge262();
  assert.deepEqual(sheet.rows[1], ["Someone", "Keep me"]);
  assert.deepEqual(
    [...sheet.rows[0]],
    ["Full Name", "Notes", ...COLUMNS.filter((c) => c !== "Full Name")],
  );
});

test("setup stops if there is data but no headings", () => {
  const sheet = fakeSheet("Webforge_262", [[""], ["Someone"]]);
  assert.throws(() => loadScript([sheet]).setupWebforge262(), /Row 1 is empty/);
});

test("the team limit in the script matches the site", () => {
  const { WebForge } = vm.runInNewContext(
    `${read("content/facts.js")}; globalThis`,
  );
  const script = loadScript([]);
  assert.equal(
    script.REGISTRATION_EVENTS.webforge262.emailListFields.teamMembers,
    WebForge.facts.team.max - 1,
  );
});
