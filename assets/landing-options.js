// Shared by the static review and the opt-in WordPress templates.
(() => {
  const root = document.querySelector('.lp');
  if (!root) return;
  const photos = Array.from(root.querySelectorAll('[data-caption]'));
  const controls = root.querySelector('.lp-gallery-nav');
  let position = 0;
  controls.hidden = false;
  controls.querySelectorAll('button').forEach((button, index) => {
    button.addEventListener('click', async () => {
      position = (position + (index === 0 ? -1 : 1) + photos.length) % photos.length;
      const next = photos[position];
      const image = next.querySelector('img');
      image.loading = 'eager';
      // Keep the current photograph visible while the next one loads.
      try {
        await image.decode();
      } catch {
        if (next === photos[position]) controls.querySelector('span').textContent = 'Photo unavailable';
        return;
      }
      if (next !== photos[position]) return;
      photos.forEach(photo => { photo.hidden = photo !== next; });
      controls.querySelector('span').textContent = next.dataset.caption;
    });
  });

  const options = root.querySelector('.lp-options');
  const extra = options.querySelector('.lp-extra');
  const summary = root.querySelector('.lp-selection');
  const clinic = root.querySelector('[data-demo-enquiry] select');
  const message = root.querySelector('.wpcf7 textarea[name="your-message"]');
  const chat = Array.from(document.querySelectorAll('.lp-chat, .lp-clinic .under, .whatsapp-float, .menu a'))
    .filter(a => a.getAttribute('href').startsWith('https://wa.me/'))
    .map(a => [a, new URL(a.href)]);
  let lastDraft = '';

  function update() {
    const selected = options.querySelector('input:checked');
    const plus = extra && selected === options.querySelectorAll('input')[1];
    if (extra) {
      extra.hidden = !plus;
      options.querySelector('p').textContent = selected.dataset.details;
    } else if (clinic && clinic.value !== selected.value) {
      clinic.value = selected.value;
    }
    const topic = extra ? selected.value + (plus ? ' with ' + extra.querySelector('select').value : '')
                        : 'Spinal decompression at ' + selected.value;
    const draft = 'Hello Chirotherapy, could I check fees and availability for ' + topic + '?';
    summary.textContent = topic;
    summary.hidden = false;
    const status = root.querySelector('[data-demo-enquiry] [role="status"]');
    if (status) status.textContent = '';
    if (message && (!message.value || message.value === lastDraft)) {
      message.value = draft;
      lastDraft = draft;
    }
    // Only amend existing WhatsApp destinations. The packaged review has none.
    for (const [a, original] of chat) {
      const link = new URL(original);
      const branch = a.closest('.lp-clinic')?.querySelector('h3').textContent;
      if (branch && !extra) continue;
      const text = branch ? draft.slice(0, -1) + ' at ' + branch + '?' : draft;
      link.searchParams.set('text', text);
      a.href = link.href;
    }
  }
  options.addEventListener('change', update);
  if (!extra && clinic) {
    clinic.addEventListener('change', () => {
      const match = Array.from(options.querySelectorAll('input')).find(input => input.value === clinic.value);
      if (match) {
        match.checked = true;
        update();
      } else {
        summary.textContent = 'Spinal decompression';
      }
    });
  }
  update();
})();
