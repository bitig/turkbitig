// Copyright (C) turkbitig.com. All Rights Reserved.

(() => {
  const DIACRITIC_RE = /[çğıöşü]/;
  const FOLD_MAP = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u' };

  function trLower(str) {
    return str.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
  }

  function foldTurkish(str) {
    return trLower(str).replace(/[çğıöşü]/g, ch => FOLD_MAP[ch] || ch);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const main = document.querySelector('main');
    if (!main) return;

    const lists = Array.from(main.querySelectorAll('ol'));
    if (lists.length === 0) return;

    const groups = lists.map(ol => {
      let heading = ol.previousElementSibling;
      if (!heading || !/^H[2-4]$/.test(heading.tagName)) {
        heading = null;
      }
      const items = Array.from(ol.querySelectorAll('li')).map(li => {
        const raw = li.textContent || '';
        return {
          el: li,
          tr: trLower(raw),
          folded: foldTurkish(raw)
        };
      });
      return { ol, heading, items };
    });

    const totalItems = groups.reduce((sum, g) => sum + g.items.length, 0);
    if (totalItems < 10) return;

    const anchorTarget = main.querySelector('.alpha-nav') || lists[0];
    const bar = document.createElement('div');
    bar.className = 'filter-bar';

    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'filter-input';
    input.placeholder = 'Listede ara...';
    input.setAttribute('aria-label', 'Listede ara');
    input.autocomplete = 'off';
    input.spellcheck = false;

    const count = document.createElement('span');
    count.className = 'filter-count';
    count.textContent = `${totalItems} kayıt`;

    bar.appendChild(input);
    bar.appendChild(count);
    anchorTarget.parentNode.insertBefore(bar, anchorTarget);

    const alphaNav = main.querySelector('.alpha-nav');

    function applyFilter() {
      const q = input.value.trim();
      if (!q) {
        for (const g of groups) {
          g.ol.hidden = false;
          if (g.heading) g.heading.hidden = false;
          for (const item of g.items) item.el.hidden = false;
        }
        if (alphaNav) alphaNav.hidden = false;
        count.textContent = `${totalItems} kayıt`;
        return;
      }

      const qTr = trLower(q);
      const useStrict = DIACRITIC_RE.test(qTr);
      const qFold = useStrict ? qTr : foldTurkish(q);

      let visible = 0;
      for (const g of groups) {
        let groupVisible = 0;
        for (const item of g.items) {
          const hay = useStrict ? item.tr : item.folded;
          const match = hay.includes(qFold);
          item.el.hidden = !match;
          if (match) {
            groupVisible++;
            visible++;
          }
        }
        g.ol.hidden = groupVisible === 0;
        if (g.heading) g.heading.hidden = groupVisible === 0;
      }

      if (alphaNav) alphaNav.hidden = true;
      count.textContent = `${visible} / ${totalItems} sonuç`;
    }

    input.addEventListener('input', applyFilter);
  });
})();
