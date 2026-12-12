(() => {
  const block = document.getElementById('compare');
  const presets = [
    {
      text:'На маленьком экране цена и кнопка уходили за край. Теперь каждая услуга занимает свою строку, а записаться можно одной рукой.',
      before:'<b>Студия массажа</b><div>Массаж спины　 30 мин　　　 1 800 ₽　 Запись</div><div>Общий массаж　 60 мин　　　 3 200 ₽　 Запись</div><div>Массаж лица　　 45 мин　　　 2 300 ₽　 Запись</div>',
      after:'<b>Массаж спины</b><span>30 минут　·　1 800 ₽</span><em>Выбрать время　↗</em>'
    },
    {
      text:'Вместо пяти одинаковых ссылок на первом экране — крупная фотография, название услуги и один понятный переход к работам.',
      before:'<b>СВЕТ • САЛОН</b><span>ГЛАВНАЯ　 МАГАЗИН　 НОВОСТИ</span><span>О НАС　 КОНТАКТЫ</span><div>Добро пожаловать на наш сайт!</div>',
      after:'<b>Свет для дома</b><em>Коллекция　↗</em>'
    },
    {
      text:'Для первичной заявки достаточно выбрать время и оставить телефон. Обсудить детали можно, когда мастер перезвонит.',
      before:'<b>Анкета клиента</b><div>Фамилия, имя, отчество</div><div>Телефон и почта</div><div>Адрес проживания</div><div>Комментарий к визиту</div>',
      after:'<b>Запись на стрижку</b><span>Пятница　·　14:30</span><span>+7 (___) ___-__-__</span><em>Записаться　↗</em>'
    },
    {
      text:'Когда тарифов несколько, человеку легче сразу увидеть итог за все дни. Попробовать такой расчёт можно в «Кадре 24».',
      before:'<b>Тарифы проката</b><div>Комплект — 4 200 руб./смена</div><div>Свет — 1 500 руб./смена</div><div>Звук — 1 200 руб./смена</div>',
      after:'<b>Камера и свет</b><span>−　　 3 смены　　 +</span><strong>17 100 ₽</strong><em>Сохранить смету　↓</em>'
    }
  ];
  const range = block.querySelector('input');
  const split = block.querySelector('.split');
  const choices = block.querySelectorAll('.modes button');
  function slide(value) {
    range.value = value;
    range.setAttribute('aria-valuetext','До '+value+'%, после '+(100-value)+'%');
    split.style.setProperty('--divide',value+'%');
  }
  function show(index) {
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const sample = presets[index];
    block.querySelector('#change-description').textContent = sample.text;
    block.querySelector('.old').innerHTML = '<div>'+sample.before+'</div>';
    block.querySelector('.new').innerHTML = '<div>'+sample.after+'</div>';
    split.dataset.mode = index;
    slide(40);
  }
  choices.forEach((button,i)=>button.onclick=()=>show(i));
  range.oninput=()=>slide(range.value);
  block.querySelectorAll('.sides button').forEach((button,i)=>{
    button.onclick=()=>slide(i?0:100);
  });
  show(0);
  block.hidden=false;
})();
