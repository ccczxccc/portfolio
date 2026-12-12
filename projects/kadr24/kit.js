const calculator = document.querySelector('#kit-form');
const shiftsSelect = document.querySelector('#shifts');
const quoteLines = document.querySelector('#quote-lines');
const total = document.querySelector('#total');
const jumpTotal = document.querySelector('#jump-total');
const copyStatus = document.querySelector('#copy-status');
const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const rubles = (value) => `${money.format(value)} ₽`;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const kits = [...calculator.querySelectorAll('input[name="kit"]')];
const extras = [...calculator.querySelectorAll('input[name="extra"]')];
const presets = [...calculator.querySelectorAll('.presets button')];
let totalAnimation;
let copyVersion = 0;

function applySet(kit, additions) {
  const match = kits.find(input => input.value === kit);
  if (match) match.checked = true;
  extras.forEach(input => { input.checked = additions.includes(input.value); });
}

function getQuote() {
  const kit = kits.find(input => input.checked);
  const added = extras.filter(input => input.checked);
  const shifts = Number(shiftsSelect.value);
  const items = [kit, ...added].map(input => ({
    name: input.dataset.title,
    description: input.closest('label').querySelector('small').textContent,
    rate: Number(input.value),
    price: Number(input.value) * shifts,
  }));
  return {
    items, shifts, kit: kit.value, extras: added.map(input => input.value).join(','),
    fullPrice: items.reduce((sum, item) => sum + item.price, 0),
  };
}

function renderQuote() {
  copyVersion += 1;
  const quote = getQuote();
  const { items, shifts, fullPrice } = quote;
  const active = presets.find(button =>
    button.dataset.kit === quote.kit && button.dataset.extras === quote.extras);
  presets.forEach(button => button.setAttribute('aria-pressed', String(button === active)));
  document.querySelector('#preset-info').textContent = active
    ? items.map(item => item.name).join(' + ')
    : 'Начните с готового набора или выберите технику сами.';
  quoteLines.replaceChildren(...items.map(({ name, rate, price }) => {
    const line = document.createElement('li');
    const title = document.createElement('span');
    const calculation = document.createElement('small');
    const amount = document.createElement('span');
    title.textContent = name;
    calculation.textContent = `${rubles(rate)} × ${shifts}`;
    amount.textContent = rubles(price);
    line.append(title, calculation, amount);
    return line;
  }));
  document.querySelector('.print-shifts').textContent = 'Срок аренды: ' + shiftsSelect.selectedOptions[0].textContent;
  document.querySelector('.print-set p').textContent = items.map(item => item.description).join('. ') + '.';
  total.value = rubles(fullPrice);
  jumpTotal.textContent = total.value;
  copyStatus.textContent = '';
  copyStatus.parentElement.querySelector('textarea')?.remove();
}

function updateQuote() {
  renderQuote();
  if (!reduceMotion.matches && total.animate) {
    totalAnimation?.cancel();
    totalAnimation = total.animate(
      [{ transform: 'translateY(4px)', opacity: .56, color: '#294c84' }, { transform: 'none', opacity: 1 }],
      { duration: 300, easing: 'cubic-bezier(.2,.65,.3,1)' },
    );
  }
}

async function copy(text, label, confirmation) {
  const version = ++copyVersion;
  copyStatus.parentElement.querySelector('textarea')?.remove();
  copyStatus.textContent = '';
  try {
    await navigator.clipboard.writeText(text);
    if (version === copyVersion) copyStatus.textContent = confirmation;
  } catch {
    if (version !== copyVersion) return;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.setAttribute('aria-label', label);
    copyStatus.after(field);
    field.focus();
    field.select();
    copyStatus.textContent = 'Скопируйте выделенный текст.';
  }
}

presets.forEach(button => button.addEventListener('click', () => {
  applySet(button.dataset.kit, button.dataset.extras.split(','));
  updateQuote();
}));
calculator.addEventListener('change', updateQuote);
document.querySelector('#copy-kit').addEventListener('click', () => {
  const { items, shifts, fullPrice } = getQuote();
  const text = [
    'КАДР 24 · демонстрационная смета',
    `Число смен: ${shifts}`,
    ...items.map(({ name, price }) => `${name}: ${rubles(price)}`),
    `Итого: ${rubles(fullPrice)}`,
  ].join('\n');
  copy(text, 'Текст сметы', 'Смета скопирована.');
});

const shareKit = document.querySelector('#share-kit');
shareKit.addEventListener('click', () => {
  const { shifts, kit, extras } = getQuote();
  const url = new URL(location.pathname, location.href);
  url.searchParams.set('kit', kit);
  url.searchParams.set('shifts', shifts);
  if (extras) url.searchParams.set('extras', extras);
  url.hash = 'kits';
  copy(url.href, 'Ссылка на комплект', 'Ссылка скопирована. По ней откроется ваш набор.');
});

const params = new URLSearchParams(location.search);
if (/^[1-7]$/.test(params.get('shifts'))) shiftsSelect.value = params.get('shifts');
applySet(params.get('kit'), (params.get('extras') || '').split(','));
renderQuote();
calculator.disabled = false;
document.querySelector('.presets').hidden = false;
document.querySelector('#kit-static-note').hidden = true;
jumpTotal.closest('a').hidden = false;
shareKit.hidden = false;
const printKit = document.querySelector('#print-kit');
printKit.addEventListener('click', () => window.print());
printKit.hidden = false;
