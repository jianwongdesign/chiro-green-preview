// Keep native swiping and a single accessible list. The second copy fills the loop.
(() => {
  const section = document.getElementById("recognition");
  if (!section) return;
  const track = section.querySelector(".recognition-track");
  const list = track.firstElementChild;
  const controls = section.querySelector(".recognition-controls");
  const motion = controls.querySelector('[data-action="motion"]');
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const repeat = list.cloneNode(true);
  repeat.setAttribute("aria-hidden", "true");
  repeat.inert = true;
  track.append(repeat);
  const dots = Array.from(list.children, () =>
    controls.firstElementChild.appendChild(document.createElement("span")));
  const count = dots.length;
  let cycle, step, frame, last, position;
  let visible = false, hovering = false, paused = reduced.matches;

  function progress() {
    const index = Math.round(track.scrollLeft / step) % count;
    dots.forEach((dot, i) => dot.classList.toggle("current", i === index));
  }
  function measure() {
    cycle = repeat.getBoundingClientRect().left - list.getBoundingClientRect().left;
    step = cycle / count;
    position = track.scrollLeft;
    progress();
  }
  function tick(now) {
    const seconds = Math.min(now - last, 50) / 1000;
    last = now;
    position = (position + seconds * 24) % cycle;
    track.scrollLeft = position;
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    motion.classList.toggle("paused", paused);
    const chinese = document.documentElement.lang === "zh-SG";
    motion.setAttribute("aria-label", paused
      ? (chinese ? "开始滚动" : "Start scrolling")
      : (chinese ? "暂停滚动" : "Pause scrolling"));
    if (paused || hovering || !visible || document.hidden) return;
    position = track.scrollLeft;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function pause() {
    paused = true;
    sync();
  }
  function move(direction) {
    pause();
    const current = Math.round(track.scrollLeft / step);
    if (current === 0 && direction < 0) track.scrollLeft += cycle;
    else if (current >= count && direction > 0) track.scrollLeft -= cycle;
    const target = Math.round(track.scrollLeft / step) + direction;
    track.scrollTo({left: target * step, behavior: reduced.matches ? "instant" : "smooth"});
  }
  motion.addEventListener("click", () => {
    paused = !paused;
    sync();
  });
  controls.querySelector('[data-action="previous"]').addEventListener("click", () => move(-1));
  controls.querySelector('[data-action="next"]').addEventListener("click", () => move(1));
  track.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  });
  track.addEventListener("scroll", progress, {passive:true});
  track.addEventListener("focus", pause);
  track.addEventListener("pointerdown", pause);
  track.addEventListener("wheel", event => { if (event.deltaX) pause(); }, {passive:true});
  track.addEventListener("mouseenter", () => { hovering = true; sync(); });
  track.addEventListener("mouseleave", () => { hovering = false; sync(); });
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", () => { paused = reduced.matches; sync(); });
  new ResizeObserver(measure).observe(list);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(track);
  controls.hidden = false;
  measure();
  sync();
})();
