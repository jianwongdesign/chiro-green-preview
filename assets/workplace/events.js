(() => {
  const strip = document.querySelector('.work-photos');
  const controls = document.querySelector('.work-controls');
  if (!strip || !controls) return;

  const [previous, next] = controls.querySelectorAll('button');
  const sync = () => {
    const end = strip.scrollWidth - strip.clientWidth;
    controls.hidden = end < 2;
    previous.setAttribute('aria-disabled', String(strip.scrollLeft < 2));
    next.setAttribute('aria-disabled', String(strip.scrollLeft >= end - 2));
  };
  [previous, next].forEach((button, i) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
      strip.scrollBy({ left: i ? step : -step });
    });
  });
  strip.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(strip);
  sync();

  const copy = document.querySelector('.work-draft button');
  if (!copy || !navigator.clipboard?.writeText) return;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const status = copy.nextElementSibling;
    const text = copy.previousElementSibling;
    try {
      await navigator.clipboard.writeText(text.textContent);
      status.textContent = 'Copied';
    } catch {
      window.getSelection()?.selectAllChildren(text);
      status.textContent = 'Use your device’s Copy command.';
    }
  });
})();
