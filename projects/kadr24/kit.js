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
  rememberKit();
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

calculator.disabled = false;
document.querySelector('.presets').hidden = false;
jumpTotal.closest('a').hidden = false;
shareKit.hidden = false;
const printKit = document.querySelector('#print-kit');
printKit.addEventListener('click', () => window.print());
printKit.hidden = false;

// Угол поля зрения меняется пропорционально фокусному расстоянию.
// Масштабируем векторную сцену, чтобы на длинном фокусе не терять детали.
const optics = document.querySelector('#lens-select');
const scene = document.querySelector('.take');
const exposure = document.querySelector('#exposure');
const play = document.querySelector('.roll');
const tram = scene.querySelector('.tram');
const notes = {
  24: 'На 24 мм в кадре весь мост, провода и опоры по краям. Подойдёт для первого общего плана.',
  35: 'На 35 мм фонари обрамляют трамвай. Ещё видно дома на берегу и отражения в воде.',
  50: 'На 50 мм трамвай занимает больше половины кадра. Фонари по краям уже не мешают.',
  85: 'На 85 мм в кадре почти одни вагоны. Уже можно разглядеть пассажиров у окон.',
};
function frame() {
  const lens = optics.querySelector(':checked').value;
  document.querySelector('#lens-note').textContent = notes[lens];
  document.querySelector('.meter').textContent = lens + ' мм';
  scene.style.transform = 'scale(' + lens / 24 + ')';
}
function expose() {
  const value = Number(exposure.value);
  const label = (value > 0 ? '+' : '') + value.toLocaleString('ru-RU') + ' EV';
  document.querySelector('#ev-value').textContent = label;
  exposure.setAttribute('aria-valuetext', label);
  scene.style.filter = 'brightness(' + 2 ** (value / 2.2) + ')';
}
function motion() {
  if (reduceMotion.matches) tram.getAnimations().forEach(animation => animation.cancel());
  play.hidden = reduceMotion.matches;
}
play.addEventListener('click', () => {
  tram.getAnimations().forEach(animation => animation.cancel());
  tram.animate([
    {transform: 'translateX(0px)'},
    {transform: 'translateX(680px)', offset: .53},
    {transform: 'translateX(-610px)', offset: .53},
    {transform: 'translateX(0px)'},
  ], {duration: 4200, easing: 'linear'});
});
optics.disabled = false;
exposure.disabled = false;
optics.addEventListener('change', () => { frame(); rememberKit(); });
exposure.addEventListener('change', rememberKit);
exposure.addEventListener('input', expose);
reduceMotion.addEventListener('change', motion);
// Keep the selection on this history entry, alongside the portfolio return target.
function rememberKit() {
  const {kit, shifts, extras} = getQuote();
  const kadr24 = {kit, shifts, extras, lens: optics.querySelector(':checked').value, ev: exposure.value};
  try { history.replaceState({...history.state, kadr24}, ''); } catch {}
}
function restoreKit() {
  const saved = history.state?.kadr24;
  const params = new URLSearchParams(location.search);
  const shifts = saved?.shifts ?? params.get('shifts');
  if (/^[1-7]$/.test(shifts)) shiftsSelect.value = String(shifts);
  applySet(saved?.kit ?? params.get('kit'), (saved?.extras ?? params.get('extras') ?? '').split(','));
  if (saved) {
    const lens = [...optics.querySelectorAll('input')].find(input => input.value === saved.lens);
    if (lens) lens.checked = true;
    exposure.value = saved.ev;
  }
  renderQuote();
  frame();
  expose();
}
restoreKit();
// Browser form restoration can finish after pageshow/popstate without a change event.
window.addEventListener('pageshow', () => setTimeout(restoreKit, 0));
// Jumping between sections of the same document should not undo a later quote.
// Snapshot before the browser restores older form fields, then resync the totals.
window.addEventListener('popstate', () => {
  rememberKit();
  setTimeout(restoreKit, 0);
});
motion();
window.addEventListener('beforeprint', renderQuote);

if ('IntersectionObserver' in window) {
  const replay = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    replay.unobserve(entry.target);
    if (!reduceMotion.matches) entry.target.classList.add('replay');
  });
  replay.observe(document.querySelector('.hero'));
}
