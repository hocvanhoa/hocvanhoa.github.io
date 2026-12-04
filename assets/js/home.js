'use strict';
(() => {
  const search = document.querySelector('#course-search');
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-course]'));
  const sections = Array.from(document.querySelectorAll('[data-grade-section]'));
  const count = document.querySelector('#course-count');
  const empty = document.querySelector('#empty');
  let grade = 'all';
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
  function update() {
    const words = normalize(search.value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const card of cards) {
      const target = normalize(card.dataset.course + ' ' + card.dataset.grade);
      const match = (grade === 'all' || card.dataset.grade === grade) && words.every(w => target.includes(w));
      card.hidden = !match;
      if (match) n++;
    }
    for (const section of sections) section.hidden = !section.querySelector('[data-course]:not([hidden])');
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === grade));
    count.textContent = `${n}/${cards.length} môn-lớp`;
    empty.hidden = n !== 0;
  }
  search.addEventListener('input', update);
  for (const filter of filters) filter.addEventListener('click', () => { grade = filter.dataset.filter; update(); });
  document.querySelector('#reset-filter').addEventListener('click', () => { search.value = ''; grade = 'all'; update(); search.focus(); });
  update();
})();
