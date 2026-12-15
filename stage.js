(() => {
  const note = document.querySelector('.stage-note');
  let timer;
  document.addEventListener('click', event => {
    if (!event.target.closest('a[href="#preview-only"]')) return;
    event.preventDefault();
    clearTimeout(timer);
    note.hidden = false;
    timer = setTimeout(() => { note.hidden = true; }, 3500);
  });
})();
