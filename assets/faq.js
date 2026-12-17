// Keep the complete FAQ readable offline and without JavaScript.
(() => {
  const root = document.querySelector(".questions");
  if (!root) return;
  const filters = root.querySelector(".question-filters");
  const buttons = [...filters.querySelectorAll("button")];
  const select = filters.querySelector("select");
  const search = root.querySelector("input");
  const status = root.querySelector('[role="status"]');
  const empty = root.querySelector(".question-empty");
  const rows = [...root.querySelectorAll("details")];
  const normalise = text => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const contents = rows.map(row => normalise(row.textContent));
  const list = root.querySelector(".question-list");

  function update() {
    const terms = normalise(search.value).split(" ");
    let count = 0;
    const matches = buttons.map(() => 0);
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(select.value === button.dataset.topic));
    }
    rows.forEach((row, i) => {
      const relevant = terms.every(term => contents[i].includes(term));
      if (relevant) {
        matches[0]++;
        matches[Number(row.dataset.group)]++;
      }
      row.hidden = !relevant || (select.value !== "0" && select.value !== row.dataset.group);
      if (row.hidden) row.open = false;
      else count++;
    });
    buttons.forEach((button, i) => {
      const total = button.querySelector("span");
      if (total) total.textContent = matches[i];
    });
    empty.hidden = count > 0;
    status.textContent = count === 1 ? "1 question" : count + " questions";
  }

  // Coalesce rapid toggles to avoid hitting WebKit’s history update limit.
  let pending;
  function clearAnchor() {
    clearTimeout(pending);
    if (rows.some(row => "#" + row.id === location.hash)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }
  function choose(topic) {
    clearAnchor();
    select.value = topic;
    update();
    if (list.getBoundingClientRect().top < document.querySelector(".header").getBoundingClientRect().bottom) list.scrollIntoView();
  }
  buttons.forEach(button => button.addEventListener("click", () => choose(button.dataset.topic)));
  select.addEventListener("change", () => choose(select.value));
  search.addEventListener("input", () => {
    clearAnchor();
    update();
  });
  empty.querySelector("button").addEventListener("click", () => {
    search.value = "";
    choose("0");
    search.focus();
  });
  function reveal() {
    const row = rows.find(item => "#" + item.id === location.hash);
    if (!row) return;
    search.value = "";
    select.value = "0";
    update();
    row.open = true;
    row.scrollIntoView();
  }
  rows.forEach(row => row.addEventListener("toggle", () => {
    if (row.open) {
      clearTimeout(pending);
      pending = setTimeout(() => {
        if (row.open && !row.hidden && location.hash !== "#" + row.id) {
          history.replaceState(null, "", "#" + row.id);
        }
      }, 180);
    } else if (location.hash === "#" + row.id) clearAnchor();
  }));
  filters.hidden = false;
  search.parentElement.hidden = false;
  update();
  window.addEventListener("hashchange", reveal);
  reveal();
})();
