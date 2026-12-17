(() => {
  const calendar = document.querySelector("#booking-calendar");
  if (!calendar) return;

  const days = document.querySelector("#booking-days");
  const monthLabel = document.querySelector("#booking-month");
  const previous = document.querySelector("#previous-month");
  const time = document.querySelector("#request-time");
  const care = document.querySelector("#request-care");
  function readTreatment() {
    const requested = location.hash.slice(1);
    if (Array.from(care.options).some(option => option.value === requested)) care.value = requested;
  }
  readTreatment();
  window.addEventListener("hashchange", () => {
    readTreatment();
    updateRequest();
  });
  const email = document.querySelector("#request-email");
  const singapore = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Singapore", year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", hourCycle: "h23",
  });
  const formatMonth = new Intl.DateTimeFormat("en-SG", { month: "long", year: "numeric", timeZone: "UTC" });
  const formatDate = new Intl.DateTimeFormat("en-SG", { dateStyle: "full", timeZone: "UTC" });

  function nowInSingapore() {
    const parts = Object.fromEntries(singapore.formatToParts(new Date()).map(part => [part.type, Number(part.value)]));
    return { day: Date.UTC(parts.year, parts.month - 1, parts.day), hour: parts.hour };
  }
  function monthStart(day, offset = 0) {
    const date = new Date(day);
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1);
  }
  const dayLength = 86400000;
  let month = monthStart(nowInSingapore().day);
  let selected = null;

  function branch() {
    return calendar.querySelector('input[name="branch"]:checked').value;
  }
  function windows(day, now) {
    if (day < now.day) return [];
    const weekday = new Date(day).getUTCDay();
    if (weekday === 0 && branch() === "Orchard") return [];
    const sessions = weekday === 0 || weekday === 6 ? [["10am–5pm", 17]]
      : weekday === 3 ? [["3pm–8pm", 20]] : [["10am–2pm", 14], ["3pm–8pm", 20]];
    return sessions.filter(([, end]) => day > now.day || now.hour < end).map(([label]) => label);
  }
  function updateRequest() {
    document.querySelector("#request-branch").textContent = branch();
    document.querySelector("#request-date").textContent = selected === null ? "Choose a date" : formatDate.format(selected);
    if (selected === null) {
      email.removeAttribute("href");
      email.setAttribute("aria-disabled", "true");
      return;
    }
    const subject = "Appointment request · " + branch();
    const body = [
      "Hello Chirotherapy,", "", "I’d like to request a visit.",
      ...(care.value ? ["Treatment: " + care.selectedOptions[0].text] : []),
      "Clinic: " + branch(), "Preferred date: " + formatDate.format(selected),
      "Preferred time: " + time.value + " (Singapore time)", "",
      "Please let me know if this is available.", "Thank you.",
    ].join("\r\n");
    email.href = "#preview-only";
    email.removeAttribute("aria-disabled");
  }
  function render() {
    const now = nowInSingapore();
    const currentMonth = monthStart(now.day);
    month = Math.max(month, currentMonth);
    const options = selected === null ? [] : windows(selected, now);
    if (!options.length) selected = null;
    const priorTime = time.value;
    time.replaceChildren(new Option(selected === null ? "Choose a date first" : "Any time during opening hours"));
    options.forEach(option => time.add(new Option(option)));
    if (options.includes(priorTime)) time.value = priorTime;
    time.disabled = selected === null;
    updateRequest();

    previous.disabled = month <= currentMonth;
    monthLabel.textContent = formatMonth.format(month);
    const fragment = document.createDocumentFragment();
    const offset = (new Date(month).getUTCDay() + 6) % 7;
    for (let day = month; day < monthStart(month, 1); day += dayLength) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.day = String(day);
      button.textContent = new Date(day).getUTCDate();
      button.disabled = !windows(day, now).length;
      button.setAttribute("aria-label", formatDate.format(day));
      button.setAttribute("aria-pressed", String(day === selected));
      if (day === now.day) button.setAttribute("aria-current", "date");
      if (day === month) button.style.gridColumnStart = String(offset + 1);
      fragment.append(button);
    }
    days.replaceChildren(fragment);
  }

  calendar.addEventListener("change", event => {
    if (event.target.name === "branch") render();
    if (event.target === time || event.target === care) updateRequest();
  });
  days.addEventListener("click", event => {
    const button = event.target.closest("button[data-day]");
    if (!button || button.disabled) return;
    selected = Number(button.dataset.day);
    render();
    days.querySelector('[aria-pressed="true"]')?.focus();
  });
  previous.addEventListener("click", () => { month = monthStart(month, -1); render(); });
  document.querySelector("#next-month").addEventListener("click", () => { month = monthStart(month, 1); render(); });
  email.addEventListener("click", event => {
    const available = selected === null ? [] : windows(selected, nowInSingapore());
    if (!available.length || (time.selectedIndex > 0 && !available.includes(time.value))) {
      event.preventDefault();
      render();
    }
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
  render();
  calendar.hidden = false;
})();
