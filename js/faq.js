/* Filters the questions as the visitor types, in whichever language is showing. */
(function () {
  const search = document.getElementById("faq-search");
  const status = document.getElementById("faq-status");
  const groups = document.querySelectorAll("[data-faq-group]");

  // Ignore case, Arabic vowel marks and the different forms of alef, ya and ta marbuta.
  const simplify = (text) =>
    text
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");

  function filter() {
    const words = simplify(search.value).split(/\s+/).filter(Boolean);
    let found = 0;
    groups.forEach((group) => {
      let foundInGroup = 0;
      group.querySelectorAll("details").forEach((item) => {
        const text = simplify(item.textContent);
        const matches = words.every((word) => text.includes(word));
        item.hidden = !matches;
        if (matches) foundInGroup += 1;
      });
      group.hidden = foundInGroup === 0;
      found += foundInGroup;
    });

    const key = !words.length ? null : found ? "faq.found" : "faq.notFound";
    status.textContent = key
      ? WebForge.text(key, WebForge.language).replace("[count]", found)
      : "";
  }

  search.addEventListener("input", filter);
  document.addEventListener("languagechange", filter);
})();
