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

  const photos = [...strip.querySelectorAll('a')];
  const viewer = document.querySelector('.work-viewer');
  const frame = viewer.querySelector('.viewer-frame');
  const caption = viewer.querySelector('p');
  const [back, forward, close] = viewer.querySelectorAll('button');
  let current = 0;

  function show(index) {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    const full = new Image();
    full.alt = link.querySelector('img').alt;
    full.src = link.href;
    caption.textContent = link.nextElementSibling.textContent + ' · ' + (current + 1) + ' / ' + photos.length;
    frame.replaceChildren(full);
  }
  photos.forEach((photo, index) => photo.addEventListener('click', event => {
    if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(index);
    viewer.showModal();
  }));
  close.addEventListener('click', () => viewer.close());
  back.addEventListener('click', () => show(current - 1));
  forward.addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  let start;
  frame.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  frame.addEventListener('touchend', e => {
    if (!start) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) show(current + (dx < 0 ? 1 : -1));
    start = null;
  });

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
