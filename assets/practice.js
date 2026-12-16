(() => {
  const frame = document.querySelector(".practice-frame");
  if (!frame) return;
  const motion = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  let pending = 0;
  let x, y;

  function reset() {
    cancelAnimationFrame(pending);
    pending = 0;
    frame.classList.remove("is-tilted");
  }

  function tilt() {
    pending = 0;
    const rect = frame.getBoundingClientRect();
    const u = (x - rect.left) / rect.width;
    const v = (y - rect.top) / rect.height;
    if (u < 0 || u > 1 || v < 0 || v > 1) return reset();
    frame.style.setProperty("--pitch", (0.5 - v) * 10 + "deg");
    frame.style.setProperty("--yaw", (u - 0.5) * 13 + "deg");
    frame.style.setProperty("--light-x", u * 100 + "%");
    frame.style.setProperty("--light-y", v * 100 + "%");
    frame.classList.add("is-tilted");
  }

  frame.addEventListener("pointermove", event => {
    if (!motion.matches || event.pointerType !== "mouse") return;
    x = event.clientX;
    y = event.clientY;
    if (!pending) pending = requestAnimationFrame(tilt);
  });
  frame.addEventListener("pointerleave", reset);
  frame.addEventListener("pointercancel", reset);
  motion.addEventListener("change", reset);
  window.addEventListener("blur", reset);
})();
