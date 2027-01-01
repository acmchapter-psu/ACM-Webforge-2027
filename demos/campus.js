/* Design B: moves the "You are here" dot along the route while scrolling. */
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const map = document.querySelector(".map");
  const route = document.getElementById("route");
  const you = document.querySelector(".you");
  const total = route.getTotalLength();
  const START = 868;
  const END = 5120;
  const STEP = 5;
  const SPREAD = 32;

  // Where the route runs behind the competition sign, the button over the door and the FAQ kiosk.
  const covered = [
    [0, 965, 2735, 3200],
    [780, 1340, 3190, 3310],
    [0, 1000, 4760, 4985],
  ];

  // How far along the route each height on the map is. Averaging nearby heights keeps the dot
  // gliding where the route runs sideways, instead of jumping across.
  const reach = [];
  for (let y = START, length = 0; y <= END; y += STEP) {
    while (length < total && route.getPointAtLength(length).y < y) length += 4;
    reach.push(length);
  }
  const first = reach[0];
  const smooth = reach.map((_, index) => {
    let sum = 0;
    for (let i = index - SPREAD; i <= index + SPREAD; i++) {
      sum += i < 0 ? first : reach[Math.min(i, reach.length - 1)];
    }
    return sum / (2 * SPREAD + 1);
  });

  let waiting = false;
  function move() {
    waiting = false;
    const scale = map.offsetWidth / 1440;
    const middle =
      (innerHeight * 0.55 - map.getBoundingClientRect().top) / scale;
    const eased = still.matches ? 0 : Math.min(1, scrollY / (500 * scale));
    const y = START * (1 - eased) + middle * eased;
    const index = Math.max(
      0,
      Math.min(smooth.length - 1, Math.round((y - START) / STEP)),
    );
    const point = route.getPointAtLength(smooth[index]);
    you.style.insetInlineStart = `${point.x / 10}rem`;
    you.style.top = `${point.y / 10}rem`;
    you.classList.toggle("flip", point.x > 1130);
    you.classList.toggle(
      "hidden",
      covered.some(
        ([left, right, top, bottom]) =>
          point.x > left &&
          point.x < right &&
          point.y > top &&
          point.y < bottom,
      ),
    );
  }
  const request = () => {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(move);
    }
  };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  still.addEventListener("change", request);
  move();
})();
