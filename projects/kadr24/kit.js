const calculator = document.querySelector('#kit-form');
const shiftsSelect = document.querySelector('#shifts');
const quoteLines = document.querySelector('#quote-lines');
const total = document.querySelector('#total');
const jumpTotal = document.querySelector('#jump-total');
const copyStatus = document.querySelector('#copy-status');
const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const rubles = (value) => `${money.format(value)} ₽`;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let totalAnimation;
let copyVersion = 0;

function getQuote() {
  const kit = calculator.querySelector('input[name="kit"]:checked');
  const extras = [...calculator.querySelectorAll('input[name="extra"]:checked')];
  const shifts = Number(shiftsSelect.value);
  const items = [kit, ...extras].map((input) => ({
    name: input.dataset.title,
    price: Number(input.value) * shifts,
  }));
  return { items, shifts, fullPrice: items.reduce((sum, item) => sum + item.price, 0) };
}

function renderQuote() {
  copyVersion += 1;
  const { items, fullPrice } = getQuote();
  quoteLines.replaceChildren(...items.map(({ name, price }) => {
    const line = document.createElement('li');
    const title = document.createElement('span');
    const amount = document.createElement('span');
    title.textContent = name;
    amount.textContent = rubles(price);
    line.append(title, amount);
    return line;
  }));
  document.querySelector('.print-shifts').textContent = 'Срок аренды: ' + shiftsSelect.selectedOptions[0].textContent;
  total.value = rubles(fullPrice);
  jumpTotal.textContent = total.value;
  copyStatus.textContent = '';
  copyStatus.parentElement.querySelector('textarea')?.remove();
}

calculator.addEventListener('change', () => {
  renderQuote();
  if (!reduceMotion.matches) {
    totalAnimation?.cancel();
    totalAnimation = total.animate(
      [{ transform: 'translateY(4px)', opacity: .56, color: '#294c84' }, { transform: 'none', opacity: 1 }],
      { duration: 360, easing: 'cubic-bezier(.2,.65,.3,1)' },
    );
  }
});
document.querySelector('#copy-kit').addEventListener('click', async () => {
  const version = ++copyVersion;
  const { items, shifts, fullPrice } = getQuote();
  const text = [
    'КАДР 24 · демонстрационная смета',
    `Число смен: ${shifts}`,
    ...items.map(({ name, price }) => `${name}: ${rubles(price)}`),
    `Итого: ${rubles(fullPrice)}`,
  ].join('\n');

  try {
    await navigator.clipboard.writeText(text);
    if (version === copyVersion) copyStatus.textContent = 'Смета скопирована.';
  } catch {
    if (version !== copyVersion) return;
    copyStatus.parentElement.querySelector('textarea')?.remove();
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.setAttribute('aria-label', 'Текст сметы');
    copyStatus.after(field);
    field.focus();
    field.select();
    copyStatus.textContent = 'Скопируйте выделенный текст.';
  }
});

renderQuote();
calculator.disabled = false;
document.querySelector('#kit-static-note').hidden = true;
jumpTotal.closest('a').hidden = false;

const printKit = document.querySelector('#print-kit');
printKit.addEventListener('click', () => window.print());
printKit.hidden = false;
