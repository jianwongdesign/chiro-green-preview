// The static demonstration never sends or stores contact details.
// WordPress replaces this fieldset with the clinic's contact form.
const demo = document.querySelector('[data-demo-enquiry]');
if (demo) {
  const status = demo.querySelector('[role="status"]');
  demo.addEventListener('input', () => { status.textContent = ''; });
  demo.querySelector('button').addEventListener('click', () => {
    for (const field of demo.querySelectorAll('input, select')) {
      if (!field.reportValidity()) return;
    }
    const clinic = demo.querySelector('select').value;
    const topic = demo.querySelector('legend').textContent;
    status.textContent = topic + ' for ' + clinic + ' is ready. This preview has not sent a message or booked a visit.';
  });
}

// These menu links scroll within the current page.
const menu = document.querySelector('.menu');
menu?.addEventListener('click', event => {
  if (event.target.closest('a')) menu.open = false;
});
