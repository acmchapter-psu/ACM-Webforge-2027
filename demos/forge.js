/* Design A: heats the steel bar as the reader scrolls through the competition section. */
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const section = document.getElementById("competition");
  const line = document.getElementById("heatline");
  const brackets = section.querySelectorAll(".br");
  const length = line.getTotalLength();
  let waiting = false;
  function heat() {
    waiting = false;
    const box = section.getBoundingClientRect();
    const seen = Math.min(
      1,
      Math.max(0, (innerHeight * 0.75 - box.top) / (box.height * 0.72)),
    );
    const hot = still.matches ? 1 : Math.min(1, 0.2 + seen * 1.05);
    line.style.strokeDasharray = `${length} ${length}`;
    line.style.strokeDashoffset = length * (1 - hot);
    brackets.forEach((bracket) => {
      bracket.style.opacity = still.matches
        ? 1
        : Math.min(1, 0.35 + Math.max(0, seen - 0.7) * 4);
    });
  }
  const request = () => {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(heat);
    }
  };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  still.addEventListener("change", request);
  heat();
})();
