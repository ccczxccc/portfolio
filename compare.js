(() => {
  const block = document.getElementById('compare');
  const presets = [
    {
      text:'В таблице цена и кнопка записи уходили за край. В карточке услуги обе помещаются на экране телефона.',
      before:'<b>Студия массажа</b><div>Массаж спины　 30 мин　　　 1 800 ₽　 Запись</div><div>Общий массаж　 60 мин　　　 3 200 ₽　 Запись</div><div>Массаж лица　　 45 мин　　　 2 300 ₽　 Запись</div>',
      after:'<svg viewBox="0 0 86 130" fill="none" stroke="#755642" stroke-width="1.1"><circle cx="41" cy="58" r="39" fill="#eed0a6" stroke="none"/><path d="M28 119Q56 93 42 21M43 40Q53 19 39 5Q33 22 43 40ZM44 50Q47 27 66 27Q61 45 44 50ZM46 60Q45 33 24 31Q25 51 46 60ZM46 74Q56 43 75 50Q67 65 46 74ZM44 82Q40 52 13 54Q26 75 44 82ZM41 97Q61 66 73 78Q62 93 41 97ZM39 103Q36 80 7 78Q17 98 39 103Z"/></svg><b>Массаж спины</b><span>30 минут　·　1 800 ₽</span><em>Выбрать время　↗</em>'
    },
    {
      text:'На старой странице можно было только догадываться, что продаёт салон. Сейчас видны сами светильники и ссылка на коллекцию.',
      before:'<b>СВЕТ • САЛОН</b><span>ГЛАВНАЯ　 МАГАЗИН　 НОВОСТИ</span><span>О НАС　 КОНТАКТЫ</span><div>Добро пожаловать на наш сайт!</div>',
      after:'<b>Свет для дома</b><em>Коллекция　↗</em>'
    },
    {
      text:'Для первичной заявки достаточно выбрать время и оставить телефон. Обсудить детали можно, когда мастер перезвонит.',
      before:'<b>Анкета клиента</b><div>Фамилия, имя, отчество</div><div>Телефон и почта</div><div>Адрес проживания</div><div>Комментарий к визиту</div>',
      after:'<time>Июнь<i>18</i>Пятница</time><b>Запись на стрижку</b><span>14:30　·　45 мин</span><span>+7 (___) ___-__-__</span><em>Записаться　↗</em>'
    },
    {
      text:'Камеру и свет оплачивают посменно. Выбираете три смены — сайт сам умножает оба тарифа на три. Так работает смета в «Кадре 24».',
      before:'<b>Тарифы проката</b><div>Комплект — 4 200 руб./смена</div><div>Свет — 1 500 руб./смена</div><div>Звук — 1 200 руб./смена</div>',
      after:'<b>Камера и свет</b><span>−　　 3 смены　　 +</span><strong>17 100 ₽</strong><em>Сохранить смету　↓</em>'
    }
  ];
  const examples = [
    ['#price-fix','Сколько стоит доработка'],
    ['./projects/studio-light/#scenes','Посмотреть свет в комнате'],
    ['#bot-demo','Попробовать запись в боте'],
    ['./projects/kadr24/?kit=4200&extras=1500&shifts=3#kits','Открыть смету на 17 100 ₽']
  ];
  const go=block.querySelector('.compare-go');
  const range = block.querySelector('input');
  const split = block.querySelector('.split');
  const choices = block.querySelectorAll('.modes button');
  range.step = '0.1';
  range.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') range.stepUp(10);
    else range.stepDown(10);
    range.dispatchEvent(new Event('input', {bubbles:true}));
  });
  let position;
  function slide(value) {
    range.value = value;
    position = range.value;
    const before = Math.round(range.valueAsNumber);
    range.setAttribute('aria-valuetext','До '+before+'%, после '+(100-before)+'%');
    split.style.setProperty('--divide',position+'%');
    if (+value===0 || +value===100) split.dataset.edge=+value ? 'before' : 'after';
    else delete split.dataset.edge;
  }
  function show(index) {
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const changed = split.dataset.mode!==undefined && +split.dataset.mode!==index;
    const sample = presets[index];
    block.querySelector('#change-description').textContent = sample.text;
    block.querySelector('.old').innerHTML = '<div>'+sample.before+'</div>';
    block.querySelector('.new').innerHTML = '<div>'+sample.after+'</div>';
    split.dataset.mode = index;
    const [url,label]=examples[index];
    go.href=url;
    go.textContent=label+(url.startsWith('#')?' ↓':' ↗');
    slide(index===0?20:24);
    if (changed && !block.hidden && split.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      split.animate([{opacity:.72,scale:'.987'}, {opacity:1,scale:'1'}], {duration:360,easing:'ease-out'});
    }
  }
  choices.forEach((button,i)=>button.onclick=()=>show(i));
  range.oninput=()=>slide(range.value);
  block.querySelectorAll('.sides button').forEach((button,i)=>{
    button.onclick=()=>slide(i?0:100);
  });
  window.addEventListener('pageshow',()=>setTimeout(()=>{
    if (range.value!==position) slide(position);
  },0));
  show(0);
  block.hidden=false;
})();
