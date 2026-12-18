(function () {
  'use strict';

  const { UNITS, compare } = window.Calc;
  const KEY = 'unit-price-items-v1';
  const itemsEl = document.querySelector('#items');
  const resultsEl = document.querySelector('#results');

  const uid = () => Math.random().toString(36).slice(2, 9);
  const blank = () => ({ id: uid(), name: '', price: '', qty: '', unit: 'g', packs: '1' });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const data = raw && JSON.parse(raw);
      if (Array.isArray(data) && data.length) return data;
    } catch (e) { /* ignore */ }
    return [blank(), blank()];
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* ignore */ }
  }

  let items = load();

  const fmt = (n) =>
    new Intl.NumberFormat('fa-IR', { maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n);

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function inputField(label, value, attrs, onInput, cls) {
    const wrap = el('label', 'field' + (cls ? ' ' + cls : ''));
    wrap.append(el('span', null, label));
    const input = el('input');
    Object.entries(attrs).forEach(([k, v]) => input.setAttribute(k, v));
    input.value = value;
    input.addEventListener('input', () => onInput(input.value));
    wrap.append(input);
    return wrap;
  }

  function unitField(item) {
    const wrap = el('label', 'field');
    wrap.append(el('span', null, 'واحد'));
    const select = el('select');
    Object.entries(UNITS).forEach(([key, u]) => {
      const opt = el('option', null, u.label);
      opt.value = key;
      select.append(opt);
    });
    select.value = item.unit;
    select.addEventListener('change', () => {
      item.unit = select.value;
      update();
    });
    wrap.append(select);
    return wrap;
  }

  function rowEl(item, i) {
    const card = el('div', 'card');

    const head = el('div', 'row-head');
    head.append(el('span', null, 'کالای ' + fmt(i + 1)));
    const del = el('button', 'icon', 'حذف');
    del.type = 'button';
    del.addEventListener('click', () => {
      if (items.length > 1) items.splice(i, 1);
      else items[0] = blank();
      renderItems();
      update();
    });
    head.append(del);

    const grid = el('div', 'grid');
    grid.append(
      inputField('نام (اختیاری)', item.name, { type: 'text', placeholder: 'مثلاً ماست ۹۰۰ گرمی' },
        (v) => { item.name = v; update(); }, 'wide'),
      inputField('قیمت (تومان)', item.price, { type: 'text', inputmode: 'decimal', autocomplete: 'off' },
        (v) => { item.price = v; update(); }),
      inputField('مقدار', item.qty, { type: 'text', inputmode: 'decimal', autocomplete: 'off' },
        (v) => { item.qty = v; update(); }),
      unitField(item),
      inputField('تعداد بسته', item.packs, { type: 'text', inputmode: 'numeric', autocomplete: 'off' },
        (v) => { item.packs = v; update(); })
    );

    card.append(head, grid);
    return card;
  }

  function renderItems() {
    itemsEl.replaceChildren(...items.map(rowEl));
  }

  function renderResults() {
    const { groups } = compare(items);
    resultsEl.replaceChildren();

    if (!groups.length) {
      resultsEl.append(el('p', 'hint', 'قیمت و مقدار حداقل یک کالا را وارد کن تا نتیجه اینجا نمایش داده شود.'));
      return;
    }

    groups.forEach((g) => {
      const card = el('div', 'card');
      card.append(el('h2', null, 'مقایسه بر اساس ' + g.label + ' · قیمت هر ' + g.refLabel));

      g.rows.forEach((r) => {
        const row = el('div', 'result-row' + (r.isBest && g.rows.length > 1 ? ' best' : ''));

        const top = el('div', 'result-top');
        top.append(el('span', 'result-name', (r.name || '').trim() || 'کالای ' + fmt(r.index + 1)));
        const price = el('span', 'result-price', fmt(r.perRef) + ' ');
        price.append(el('small', null, 'تومان'));
        top.append(price);

        const bar = el('div', 'bar');
        const fill = el('span');
        fill.style.width = Math.max(4, r.barPct) + '%';
        bar.append(fill);

        row.append(top, bar);
        if (g.rows.length > 1) {
          row.append(el('div', 'badge', r.isBest ? 'ارزان‌ترین' : fmt(r.extraPct) + '٪ گران‌تر'));
        }
        card.append(row);
      });

      resultsEl.append(card);
    });
  }

  function update() {
    save();
    renderResults();
  }

  document.querySelector('#add').addEventListener('click', () => {
    items.push(blank());
    renderItems();
    update();
  });

  document.querySelector('#clear').addEventListener('click', () => {
    items = [blank(), blank()];
    renderItems();
    update();
  });

  document.querySelector('#sample').addEventListener('click', () => {
    items = [
      { id: uid(), name: 'ماست ۹۰۰ گرمی', price: '68000', qty: '900', unit: 'g', packs: '1' },
      { id: uid(), name: 'ماست ۲ کیلویی', price: '142000', qty: '2', unit: 'kg', packs: '1' },
      { id: uid(), name: 'دوغ ۶ تایی', price: '120000', qty: '330', unit: 'ml', packs: '6' },
      { id: uid(), name: 'دوغ ۱.۵ لیتری', price: '45000', qty: '1.5', unit: 'l', packs: '1' },
    ];
    renderItems();
    update();
  });

  renderItems();
  renderResults();
})();
