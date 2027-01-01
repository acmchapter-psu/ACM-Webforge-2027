const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const root = path.join(__dirname, "..");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* Opens register.html with its real scripts and registration open, whatever the live status is.
   `prepare` can change facts or the backend first. */
function openPage(prepare = () => {}) {
  const html = fs.readFileSync(path.join(root, "register.html"), "utf8");
  const dom = new JSDOM(html, {
    url: "https://example.test/register.html",
    runScripts: "outside-only",
  });
  const { window } = dom;
  const scripts = [...window.document.querySelectorAll("script[src]")].map(
    (s) => s.getAttribute("src"),
  );
  for (const script of scripts) {
    if (script === "js/register.js") {
      window.WebForge.facts.registration.status = "open";
      prepare(window.WebForge);
    }
    // The real backend would post to the club's sheet, so the page gets a fake one.
    const file =
      script === "js/registration-backend.js"
        ? "tests/fake-backend.js"
        : script;
    window.eval(fs.readFileSync(path.join(root, file), "utf8"));
  }
  const byId = (id) => window.document.getElementById(id);
  return {
    window,
    byId,
    fill(changes = {}) {
      const values = {
        fullName: "Test Student",
        universityId: "202012345",
        universityEmail: "student@psu.edu.sa",
        phoneNumber: "0500000000",
        major: "Software Engineering",
        teamName: "Testers",
        ...changes,
      };
      for (const [id, value] of Object.entries(values)) byId(id).value = value;
    },
    send() {
      byId("registration-form").dispatchEvent(
        new window.Event("submit", { bubbles: true, cancelable: true }),
      );
    },
  };
}

/* A backend that records what it receives and gives the answer it is told to. */
function backend(answer, isFake = false) {
  return {
    isFake,
    received: [],
    submit(registration) {
      this.received.push(registration);
      return answer();
    },
  };
}

test("the fake backend can give all three results", async () => {
  const { window } = openPage();
  for (const status of ["saved", "rejected", "unconfirmed"]) {
    window.WebForge.backend.nextStatus = status;
    assert.equal((await window.WebForge.backend.submit({})).status, status);
  }
});

test("the fake backend is labelled and never says you are registered", async () => {
  const page = openPage();
  assert.equal(page.byId("test-notice").hidden, false);
  assert.equal(page.byId("submit-button").textContent, "Send test");
  page.fill();
  page.send();
  await wait(700);
  assert.equal(page.byId("registration-success").hidden, false);
  assert.equal(page.byId("success-title").textContent, "Test finished");
  assert.match(page.byId("success-text").textContent, /you are not registered/);
});

test("saved: hides the form and confirms", async () => {
  const fake = backend(async () => ({ status: "saved" }));
  const page = openPage((WebForge) => (WebForge.backend = fake));
  assert.equal(page.byId("test-notice").hidden, true);
  page.fill({ teammate1: "a@example.com", teammate3: "b@example.com" });
  page.send();
  await wait(10);
  assert.equal(page.byId("registration-form").hidden, true);
  assert.equal(page.byId("success-title").textContent, "You are registered");
  assert.deepEqual(
    [...fake.received[0].teammates],
    ["a@example.com", "b@example.com"],
  );
});

test("rejected: shows the reason and keeps the answers", async () => {
  const message = { en: "Already registered.", ar: "مسجّل من قبل." };
  const page = openPage((WebForge) => {
    WebForge.backend = backend(async () => ({ status: "rejected", message }));
  });
  page.fill();
  page.send();
  await wait(10);
  assert.equal(page.byId("form-result").hidden, false);
  assert.equal(
    page.byId("form-result-detail").textContent,
    "Already registered.",
  );
  assert.equal(page.byId("fullName").value, "Test Student");
  assert.equal(page.byId("registration-success").hidden, true);
  page.window.WebForge.setLanguage("ar");
  assert.equal(page.byId("form-result-detail").textContent, "مسجّل من قبل.");
  assert.equal(page.byId("fullName").value, "Test Student");
});

for (const [name, answer] of [
  ["an unconfirmed answer", async () => ({ status: "unconfirmed" })],
  ["a failed request", async () => Promise.reject(new Error("offline"))],
  ["an answer it does not understand", async () => undefined],
]) {
  test(`${name}: warns before sending again and keeps the answers`, async () => {
    const page = openPage((WebForge) => (WebForge.backend = backend(answer)));
    page.fill();
    page.send();
    await wait(10);
    assert.match(
      page.byId("form-result-text").textContent,
      /could not confirm/,
    );
    assert.equal(page.byId("registration-success").hidden, true);
    assert.equal(page.byId("major").value, "Software Engineering");
  });
}

test("a second click while sending is ignored", async () => {
  const slow = backend(
    () =>
      new Promise((resolve) =>
        setTimeout(() => resolve({ status: "saved" }), 30),
      ),
  );
  const page = openPage((WebForge) => (WebForge.backend = slow));
  page.fill();
  page.send();
  page.send();
  await wait(60);
  assert.equal(slow.received.length, 1);
});

test("a mistake is shown beside its field, focused and not sent", async () => {
  const unused = backend(async () => ({ status: "saved" }));
  const page = openPage((WebForge) => (WebForge.backend = unused));
  page.fill({ universityId: "123", teammate2: "nope" });
  page.send();
  await wait(10);
  assert.equal(unused.received.length, 0);
  assert.match(page.byId("universityId-error").textContent, /9 digits/);
  assert.equal(page.byId("universityId").getAttribute("aria-invalid"), "true");
  assert.equal(page.byId("teammate2-error").hidden, false);
  assert.equal(page.window.document.activeElement.id, "universityId");
  assert.equal(page.byId("fullName").value, "Test Student");

  page.window.WebForge.setLanguage("ar");
  assert.match(page.byId("universityId-error").textContent, /9 أرقام/);

  page.byId("universityId").value = "202012345";
  page.byId("teammate2").value = "";
  page.send();
  await wait(10);
  assert.equal(page.byId("universityId-error").hidden, true);
  assert.equal(unused.received.length, 1);
});

for (const status of ["soon", "closed"]) {
  test(`registration "${status}" shows its message instead of the form`, () => {
    const page = openPage(
      (WebForge) => (WebForge.facts.registration.status = status),
    );
    assert.equal(page.byId(`registration-${status}`).hidden, false);
    assert.equal(page.byId("registration-open").hidden, true);
  });
}
