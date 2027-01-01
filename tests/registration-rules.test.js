const test = require("node:test");
const assert = require("node:assert/strict");
require("../js/registration-rules.js");

const valid = {
  fullName: "Test Student",
  universityId: "202012345",
  universityEmail: "student@psu.edu.sa",
  phoneNumber: "0500000000",
  major: "Software Engineering",
  teamName: "Testers",
  teammates: [],
};
const check = (changes) =>
  globalThis.WebForge.checkRegistration({ ...valid, ...changes }, 4);

test("accepts someone competing alone", () => {
  const { registration, errors } = check({ teammates: ["", " ", undefined] });
  assert.equal(errors, undefined);
  assert.equal(registration.fullName, "Test Student");
  assert.deepEqual(registration.teammates, []);
});

test("accepts a full team and trims the emails", () => {
  const { registration } = check({
    teammates: [" a@example.com ", "b@example.com", "c@example.com"],
  });
  assert.deepEqual(registration.teammates, [
    "a@example.com",
    "b@example.com",
    "c@example.com",
  ]);
});

for (const [field, value] of [
  ["fullName", "  "],
  ["universityId", ""],
  ["universityId", "20201234"],
  ["universityId", "2020123456"],
  ["universityId", "20201234a"],
  ["universityEmail", ""],
  ["universityEmail", "@psu.edu.sa"],
  ["universityEmail", "student@example.com"],
  ["universityEmail", "student@psu.edu.sa.example.com"],
  ["phoneNumber", ""],
  ["phoneNumber", "05000000000"],
  ["phoneNumber", "050000000"],
  ["phoneNumber", "1500000000"],
  ["major", ""],
  ["teamName", ""],
]) {
  test(`rejects ${field} "${value}" and nothing else`, () => {
    assert.deepEqual(check({ [field]: value }), {
      errors: { [field]: `register.error.${field}` },
    });
  });
}

for (const phone of [
  "0500000000",
  "500000000",
  "050 000 0000",
  "050-000-0000",
  "٠٥٠٠٠٠٠٠٠٠",
]) {
  test(`accepts phone "${phone}"`, () => {
    assert.match(
      check({ phoneNumber: phone }).registration.phoneNumber,
      /^0?500000000$/,
    );
  });
}

test("accepts a university ID typed in Arabic digits", () => {
  assert.equal(
    check({ universityId: "٢٠٢٠١٢٣٤٥" }).registration.universityId,
    "202012345",
  );
});

test("accepts capital letters in the university email", () => {
  assert.ok(check({ universityEmail: "Student@PSU.edu.sa" }).registration);
});

test("points at the teammate email that is wrong", () => {
  const { errors } = check({ teammates: ["a@example.com", "not-an-email"] });
  assert.deepEqual(errors, { teammate2: "register.error.teammate" });
});

test("sends a repeated teammate email once", () => {
  const { registration } = check({
    teammates: ["a@example.com", "a@example.com"],
  });
  assert.deepEqual(registration.teammates, ["a@example.com"]);
});

test("rejects more teammates than a team can have", () => {
  const teammates = [
    "a@example.com",
    "b@example.com",
    "c@example.com",
    "d@example.com",
  ];
  assert.deepEqual(check({ teammates }).errors, {
    teammate4: "register.error.teamSize",
  });
});

test("passes the hidden spam field on", () => {
  assert.equal(check({ website: "spam" }).registration.website, "spam");
});
