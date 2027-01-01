/* The registration page: shows the right state, checks the form and reports the result. */
(function () {
  const status = WebForge.facts.registration.status;
  const byId = (id) => document.getElementById(id);

  byId("registration-soon").hidden = status !== "soon";
  byId("registration-closed").hidden = status !== "closed";
  byId("registration-open").hidden = status !== "open";
  if (status !== "open") return;

  const form = byId("registration-form");
  const button = byId("submit-button");
  const result = byId("form-result");
  const resultText = byId("form-result-text");
  const resultDetail = byId("form-result-detail");
  const backend = WebForge.backend;
  let sending = false;
  let rejection = null;

  const setText = (element, key) => {
    element.dataset.i18n = key;
    element.textContent = WebForge.text(key, WebForge.language);
  };

  // One email box for each possible teammate.
  const template = byId("teammate-template");
  for (let number = 1; number < WebForge.facts.team.max; number += 1) {
    const field = template.content.cloneNode(true);
    const input = field.querySelector("input");
    input.name = input.id = `teammate${number}`;
    input.setAttribute("aria-describedby", `teammate${number}-error`);
    field.querySelector("label").htmlFor = input.id;
    field.querySelector(".number").textContent = number;
    field.querySelector(".error").id = `teammate${number}-error`;
    byId("teammates").append(field);
  }
  WebForge.applyText(byId("teammates"));

  if (backend.isFake) {
    byId("test-notice").hidden = false;
    setText(button, "register.submitTest");
    byId("test-result").addEventListener("change", (event) => {
      backend.nextStatus = event.target.value;
    });
  }
  const buttonKey = button.dataset.i18n;

  function showErrors(errors) {
    form.querySelectorAll(".error").forEach((element) => {
      const name = element.id.replace(/-error$/, "");
      const input = byId(name);
      if (errors[name]) {
        setText(element, errors[name]);
        input.setAttribute("aria-invalid", "true");
      } else {
        delete element.dataset.i18n;
        element.textContent = "";
        input.removeAttribute("aria-invalid");
      }
      element.hidden = !errors[name];
    });
    const first = form.querySelector('[aria-invalid="true"]');
    if (first) first.focus();
  }

  function showRejection() {
    resultDetail.textContent = rejection
      ? rejection[WebForge.language] || ""
      : "";
  }

  function showResult(key, message) {
    rejection = message || null;
    setText(resultText, key);
    showRejection();
    result.hidden = false;
    result.focus();
  }
  document.addEventListener("languagechange", showRejection);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    result.hidden = true;

    const values = Object.fromEntries(new FormData(form));
    values.teammates = [];
    for (let number = 1; number < WebForge.facts.team.max; number += 1) {
      values.teammates.push(values[`teammate${number}`]);
    }
    const checked = WebForge.checkRegistration(values, WebForge.facts.team.max);
    showErrors(checked.errors || {});
    if (checked.errors) return;

    sending = true;
    button.setAttribute("aria-disabled", "true");
    setText(button, "register.sending");

    let answer;
    try {
      answer = await backend.submit(checked.registration);
    } catch (error) {
      answer = null;
    }

    sending = false;
    button.removeAttribute("aria-disabled");
    setText(button, buttonKey);

    if (answer && answer.status === "saved") {
      form.hidden = true;
      byId("test-notice").hidden = true;
      const success = byId("registration-success");
      setText(
        byId("success-title"),
        backend.isFake ? "register.testSaved" : "register.saved",
      );
      setText(
        byId("success-text"),
        backend.isFake ? "register.testSavedText" : "register.savedText",
      );
      success.hidden = false;
      success.focus();
    } else if (answer && answer.status === "rejected") {
      showResult("register.rejected", answer.message);
    } else {
      showResult("register.unconfirmed");
    }
  });
})();
