/* Design B: unfolds the competition sheet. */
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const section = document.getElementById("competition");
  const sheet = section.querySelector(".sheet");
  let waiting = false;
  function unfold() {
    waiting = false;
    const seen = (innerHeight - section.getBoundingClientRect().top) / (innerHeight * 0.7);
    const angle = still.matches ? 0 : 38 * (1 - Math.min(1, Math.max(0, seen)));
    sheet.style.transform = angle ? `rotateX(${-angle.toFixed(2)}deg)` : "";
  }
  const request = () => {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(unfold);
    }
  };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  still.addEventListener("change", request);
  unfold();
})();
