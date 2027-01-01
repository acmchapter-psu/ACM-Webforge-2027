/* Puts demo headings on fixed lines, separately for English and Arabic. Load before js/site.js. */
(function () {
  // data-lines-en="1 2 2 2" means one word on the first line, then two on each of the next three.
  function setLines() {
    document.querySelectorAll("[data-lines-en]").forEach((heading) => {
      const words = heading.textContent.trim().split(/\s+/);
      const counts = heading
        .getAttribute(`data-lines-${WebForge.language}`)
        .split(" ")
        .map(Number);
      const lines = counts.map((count, index) =>
        (index === counts.length - 1
          ? words.splice(0)
          : words.splice(0, count)
        ).join(" "),
      );
      heading.textContent = "";
      lines.filter(Boolean).forEach((line, index) => {
        const span = document.createElement("span");
        span.textContent = line;
        heading.append(index ? " " : "", span);
      });
    });
  }
  document.addEventListener("languagechange", setLines);
})();
