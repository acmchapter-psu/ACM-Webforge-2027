/*
 * Text and event facts in English and Arabic.
 *
 *   WebForge.addText({ "home.title": { en: "...", ar: "..." } })
 *   WebForge.text("home.title", "ar")
 *   WebForge.fact("workshop1.date", "ar")
 *   WebForge.setLanguage("ar")
 *
 * A text can include a fact: "Teams: {team.size}".
 * In HTML: data-i18n="key", data-fact="path", and data-i18n-<attribute> or
 * data-fact-<attribute> for attributes such as content, aria-label and href.
 *
 * Also runs in Node, where the sync, check and test scripts use it.
 */
(function (root) {
  const WebForge = (root.WebForge = root.WebForge || {});
  const STORAGE_KEY = "webforge-language";
  const TO_BE_ANNOUNCED = { en: "To be announced", ar: "يُعلن لاحقًا" };
  const ATTRIBUTES = ["content", "aria-label", "href", "alt"];
  const texts = (WebForge.texts = WebForge.texts || {});

  WebForge.addText = function (entries) {
    for (const key of Object.keys(entries)) {
      if (texts[key]) throw new Error("Text key used twice: " + key);
      texts[key] = entries[key];
    }
  };

  function formatDate(isoDate, language) {
    const locale = language === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB";
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(isoDate + "T00:00:00Z"));
  }

  WebForge.fact = function (path, language) {
    let value = WebForge.facts;
    for (const part of path.split(".")) {
      if (value === null || typeof value !== "object" || !(part in value)) {
        throw new Error("Unknown fact: " + path);
      }
      value = value[part];
    }
    if (value === null) return TO_BE_ANNOUNCED[language];
    if (typeof value === "object") return value[language];
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(value, language);
    return String(value);
  };

  WebForge.text = function (key, language) {
    const entry = texts[key];
    if (!entry) throw new Error("Unknown text: " + key);
    return entry[language].replace(/\{([\w.]+)\}/g, (match, path) =>
      WebForge.fact(path, language),
    );
  };

  WebForge.language = "en";

  /* Fills in every marked element inside `container`. */
  WebForge.applyText = function (container) {
    const language = WebForge.language;
    const fill = (name, lookup) => {
      container.querySelectorAll(`[data-${name}]`).forEach((element) => {
        const value = lookup(element.getAttribute(`data-${name}`), language);
        if (element.textContent !== value) element.textContent = value;
      });
      for (const attribute of ATTRIBUTES) {
        container
          .querySelectorAll(`[data-${name}-${attribute}]`)
          .forEach((element) => {
            element.setAttribute(
              attribute,
              lookup(
                element.getAttribute(`data-${name}-${attribute}`),
                language,
              ),
            );
          });
      }
    };
    fill("i18n", WebForge.text);
    fill("fact", WebForge.fact);
  };

  WebForge.setLanguage = function (language) {
    WebForge.language = language === "ar" ? "ar" : "en";
    const html = document.documentElement;
    html.lang = WebForge.language;
    html.dir = WebForge.language === "ar" ? "rtl" : "ltr";
    WebForge.applyText(document);
    html.classList.remove("lang-pending");
    try {
      localStorage.setItem(STORAGE_KEY, WebForge.language);
    } catch (error) {
      // Private browsing can block storage. The page still works for this visit.
    }
    document.dispatchEvent(new CustomEvent("languagechange"));
  };
})(globalThis);
