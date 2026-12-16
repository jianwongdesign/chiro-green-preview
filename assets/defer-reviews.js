// Quotes and the reviews link are already in the HTML. Only defer the animation.
(() => {
  const section = document.getElementById("testimonial");
  if (!section || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const url = new URL(document.currentScript.src);
  url.pathname = url.pathname.replace(/defer-reviews\.js$/, "reviews/testimonials.js");
  function load() {
    const script = document.createElement("script");
    script.src = url.href;
    document.head.appendChild(script);
  }
  if (!("IntersectionObserver" in window)) return load();
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      load();
    }
  }, { rootMargin: "800px 0px" });
  observer.observe(section);
})();
