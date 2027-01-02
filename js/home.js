/* The home page map: two-line headings, and the "You are here" dot that follows the road. */
(function () {
  const html = document.documentElement;
  const map = document.getElementById("main");
  const you = map.querySelector(".you");
  const wide = matchMedia("(min-width: 1152px)");
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // data-first-line="2" puts the first two words of a heading on a line of their own.
  function splitHeadings() {
    map.querySelectorAll("[data-first-line]").forEach((heading) => {
      const words = heading.textContent.trim().split(/\s+/);
      const first = words.splice(0, Number(heading.dataset.firstLine));
      heading.textContent = "";
      [first, words].forEach((line, index) => {
        const span = document.createElement("span");
        span.textContent = line.join(" ");
        heading.append(index ? " " : "", span);
      });
    });
  }

  // On the wide map the dot disappears behind these signs: [left, right, top, bottom] in map units.
  // On the narrow one it slides under the text by itself.
  const covered = [
    [0, 965, 2735, 3200],
    [780, 1340, 3190, 3310],
    [0, 1000, 4760, 4985],
  ];
  const STEP = 5;
  let places = [];
  let unit = 1;

  function trace(d) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    const points = [];
    for (let at = 0, total = path.getTotalLength(); at <= total; at += 4) {
      const { x, y } = path.getPointAtLength(at);
      points.push([x, y]);
    }
    return points;
  }
  const roads = new Map();
  function road(element) {
    if (!roads.has(element)) roads.set(element, trace(element.dataset.road));
    return roads.get(element);
  }

  /* Works out where the dot belongs for each height on the map. */
  function measure() {
    let points;
    if (wide.matches) {
      unit = map.offsetWidth / 1440;
      points = road(map);
    } else {
      // Join the pieces of road into one, in the same units as the drawings.
      const scenes = [...map.querySelectorAll(".scene")];
      unit = scenes[0].offsetWidth / 780;
      const left = scenes[0].offsetLeft / unit;
      points = [];
      for (const scene of scenes) {
        const top = scene.offsetTop / unit;
        const last = points[points.length - 1];
        for (let y = last ? last[1] : top; last && y < top; y += 4) {
          points.push([last[0], y]);
        }
        for (const [x, y] of road(scene)) points.push([x + left, y + top]);
      }
    }

    // Averaging nearby heights keeps the dot gliding where the road runs sideways.
    // The wide road begins under the Register button, so the dot starts just below it.
    const start = points[0][1] + (wide.matches ? 32 : 0);
    const end = points[points.length - 1][1];
    const reach = [];
    for (let y = start, index = 0; y <= end; y += STEP) {
      while (index < points.length - 1 && points[index][1] < y) index += 1;
      reach.push(index);
    }
    const SPREAD = 32;
    places = reach.map((_, index) => {
      let sum = 0;
      for (let i = index - SPREAD; i <= index + SPREAD; i += 1) {
        sum += reach[Math.max(0, Math.min(reach.length - 1, i))];
      }
      return points[Math.round(sum / (2 * SPREAD + 1))];
    });
    places[0] = points[reach[0]];
    places.start = start;
    move();
  }

  let waiting = false;
  function move() {
    waiting = false;
    const middle =
      (innerHeight * 0.55 - map.getBoundingClientRect().top) / unit;
    const eased = still.matches ? 0 : Math.min(1, scrollY / (500 * unit));
    const y = places.start * (1 - eased) + middle * eased;
    const index = Math.round((y - places.start) / STEP);
    const [px, py] = places[Math.max(0, Math.min(places.length - 1, index))];
    you.style.insetInlineStart = `${px * unit}px`;
    you.style.top = `${py * unit}px`;
    const room = map.offsetWidth - px * unit;
    you.classList.toggle("flip", room < (wide.matches ? 310 * unit : 170));
    you.classList.toggle(
      "behind",
      wide.matches &&
        covered.some(
          ([left, right, top, bottom]) =>
            px > left && px < right && py > top && py < bottom,
        ),
    );
  }

  addEventListener(
    "scroll",
    () => {
      if (!waiting) requestAnimationFrame(move);
      waiting = true;
    },
    { passive: true },
  );
  document.addEventListener("languagechange", () => {
    splitHeadings();
    html.classList.add("map-ready");
    measure();
  });
  new ResizeObserver(measure).observe(map);
})();
