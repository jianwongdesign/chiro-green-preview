// Static review only. The active WooCommerce store never loads this script.
(() => {
  const fees = document.querySelector('#fees-alias a');
  if (fees) {
    const shop = new URL(fees.href);
    shop.search = location.search;
    shop.hash = location.hash;
    location.replace(shop.href);
    return;
  }

  const chinese = document.documentElement.lang === 'zh-SG';
  const menu = document.querySelector('.menu');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (menu?.open && !menu.contains(event.target)) menu.open = false;
  });

  // A visitor can use any booking link after choosing treatment on the home page.
  const choices = document.querySelector('.featured-care');
  if (choices) {
    const bookingLinks = document.querySelectorAll('a[href$="appointment/index.html"]');
    function applyTreatment() {
      const selected = choices.querySelector('input:checked');
      if (!selected) return;
      for (const link of bookingLinks) link.hash = selected.value;
    }
    choices.addEventListener('change', applyTreatment);
    window.addEventListener('pageshow', applyTreatment);
  }

  const root = new URL('../', document.currentScript.src);
  const key = 'chirotherapy-review-v1:' + root.pathname;
  const basket = document.querySelector('[data-basket]');
  const toast = document.querySelector('.cart-toast');
  const rows = [...document.querySelectorAll('[data-key]')];
  const money = cents => '$' + (cents / 100).toLocaleString('en-SG', {minimumFractionDigits:2, maximumFractionDigits:2});
  let items, timer;

  function message(text, link = true) {
    clearTimeout(timer);
    toast.querySelector('span').textContent = text;
    toast.querySelector('a').hidden = !link;
    toast.hidden = false;
    timer = setTimeout(() => { toast.hidden = true; }, 4500);
  }

  function read() {
    items = Object.create(null);
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || '{}');
      for (const [id, qty] of Object.entries(saved)) {
        if (/^[a-z0-9-]+$/.test(id) && Number.isInteger(qty) && qty > 0 && qty <= 99 &&
            (!basket || rows.some(row => row.dataset.key === id))) items[id] = qty;
      }
    } catch { /* Corrupt or unavailable storage starts with an empty cart. */ }
  }

  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify(items));
      return true;
    } catch {
      read();
      message(chinese ? '请允许浏览器存储数据，以试用购物车。' : 'Allow browser storage to try the demo cart.', false);
      return false;
    }
  }

  function render() {
    const count = Object.values(items).reduce((a,b) => a + b, 0);
    const counter = document.querySelector('[data-cart-count]');
    counter.hidden = !count;
    counter.textContent = count;
    counter.parentElement.setAttribute('aria-label', chinese ? `查看购物车，共 ${count} 项` : 'View cart, ' + count + (count === 1 ? ' item' : ' items'));
    if (!basket) return;
    const done = !basket.querySelector('.demo-complete').hidden;
    basket.querySelector('.basket-layout').hidden = !count || done;
    basket.querySelector('.empty-basket').hidden = !!count || done;
    basket.querySelector('.pricing-note').hidden = !count || done;
    let total = 0;
    for (const row of rows) {
      const qty = items[row.dataset.key] || 0;
      row.hidden = !qty;
      if (!qty) continue;
      const line = qty * Number(row.dataset.cents);
      total += line;
      row.querySelector('[data-quantity]').textContent = qty;
      row.querySelector('[data-line]').textContent = money(line);
      row.querySelector('[data-change="-1"]').disabled = qty === 1;
      row.querySelector('[data-change="1"]').disabled = qty === 99;
    }
    basket.querySelector('[data-total]').textContent = money(total);
    basket.querySelector('[data-count]').textContent = count;
  }

  const filters = [...document.querySelectorAll('[data-filter]')];
  if (filters.length) {
    const catalogue = document.querySelector('.shop-catalogue');
    const groups = [...catalogue.querySelectorAll('[data-category]')];
    const status = catalogue.querySelector('.catalogue-status');
    function filter(value) {
      for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === value));
      let count = 0;
      for (const group of groups) {
        group.hidden = value !== '0' && group.dataset.category !== value;
        if (!group.hidden) count += group.querySelectorAll('.store-card').length;
      }
      status.textContent = count + (count === 1 ? ' option' : ' options');
    }
    function followHash() {
      const id = location.hash.slice(1);
      const category = filters.find(button => button.dataset.section === id);
      const item = document.getElementById(id);
      filter(category?.dataset.filter ?? item?.dataset.group ?? '0');
      if (item?.matches('.store-card')) {
        item.focus({preventScroll:true});
        item.scrollIntoView({block:'center'});
      } else if (category) {
        catalogue.scrollIntoView();
      } else if (id === 'all-packages') {
        item.scrollIntoView();
      }
    }
    for (const button of filters) button.onclick = () => {
      filter(button.dataset.filter);
      const fragment = button.dataset.filter === '0' ? '' : '#' + button.dataset.section;
      history.replaceState(null, '', location.pathname + location.search + fragment);
    };
    window.addEventListener('hashchange', followHash);
    followHash();
  }

  const visit = document.querySelector('.visit-selector');
  if (visit) {
    const extra = visit.querySelector('.visit-extra');
    const cart = visit.querySelector('.visit-cart');
    const bookingLinks = document.querySelectorAll('a[href$="/appointment/index.html"]');
    function syncOffer() {
      const sku = visit.querySelector('[name=visit-offer]:checked').value;
      extra.hidden = sku !== 'promo-plus';
      const key = extra.hidden ? sku : extra.querySelector('select').value;
      for (const link of bookingLinks) link.hash = key;
      cart.dataset.add = key;
    }
    visit.addEventListener('change', syncOffer);
    window.addEventListener('pageshow', syncOffer);
    syncOffer();
    cart.hidden = false;
    visit.querySelector('.visit-shop').remove();
  }

  for (const button of document.querySelectorAll('[data-add]')) button.onclick = () => {
    const choice = button.parentElement.querySelector('select, input[name="modality"]:checked');
    const id = button.dataset.add + (choice ? '-' + choice.value.toLowerCase().replaceAll(' ', '-') : '');
    read();
    if (items[id] === 99) return message(chinese ? '已达到数量上限。' : 'Quantity limit reached.');
    items[id] = (items[id] || 0) + 1;
    if (save()) message(chinese ? '已加入购物车' : 'Added to cart');
    render();
  };
  for (const button of document.querySelectorAll('[data-change]')) button.onclick = () => {
    const id = button.closest('[data-key]').dataset.key;
    if (button.dataset.change === 'remove') delete items[id];
    else items[id] = Math.max(1, Math.min(99, items[id] + Number(button.dataset.change)));
    save();
    render();
    if (button.dataset.change === 'remove') basket.querySelector('h1').focus({preventScroll:true});
  };
  const finish = document.querySelector('[data-finish]');
  if (finish) finish.onclick = () => {
    if (!Object.keys(items).length) return;
    items = Object.create(null);
    if (!save()) return;
    basket.querySelector('.demo-complete').hidden = false;
    const heading = basket.querySelector('h1');
    heading.textContent = 'Checkout preview complete';
    render();
    heading.focus();
  };
  addEventListener('pageshow', () => {
    read();
    if (basket && Object.keys(items).length && !basket.querySelector('.demo-complete').hidden) {
      basket.querySelector('.demo-complete').hidden = true;
      basket.querySelector('h1').textContent = 'Checkout';
    }
    toast.hidden = true;
    render();
  });
  read();
  render();
})();
