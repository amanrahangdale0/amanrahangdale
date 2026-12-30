const filters = document.querySelector('.filters');
const buttons = [...filters.querySelectorAll('button')];
const cards = [...document.querySelectorAll('[data-category]')];
const result = document.querySelector('.result-count');

function selectFilter(button) {
  const filter = button.dataset.filter;
  for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
  for (const card of cards) card.hidden = filter !== 'all' && card.dataset.category !== filter;
  const count = cards.filter((card) => !card.hidden).length;
  result.textContent = count === 1 ? '1 project' : `${count} projects`;
}

for (const button of buttons) button.addEventListener('click', () => selectFilter(button));
filters.hidden = result.hidden = false;
selectFilter(buttons[0]);
