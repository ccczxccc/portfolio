(() => {
  const log=document.getElementById('bot-log');
  const choices=document.getElementById('bot-choices');
  const reset=document.getElementById('bot-reset');
  const greeting=log.firstElementChild.textContent;
  const startText=choices.firstElementChild.textContent;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  choices.hidden=false;
  document.querySelector('.bot-link').hidden=false;
  function show(element) {
    element.focus({preventScroll:true});
    requestAnimationFrame(()=>{
      const bottom=document.querySelector('.quick').getBoundingClientRect();
      const rect=element.getBoundingClientRect();
      const top=document.querySelector('.site-header').getBoundingClientRect().bottom;
      if(rect.bottom>(bottom.height?bottom.top:innerHeight)-6 || rect.top<top)
        element.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
    });
  }
  function message(text,role='') {
    const bubble=document.createElement('p');
    bubble.className='bot-message '+role;
    bubble.textContent=text;
    log.append(bubble);
    log.scrollTop=log.scrollHeight;
    return bubble;
  }
  function ask(question,labels,choose) {
    if(question)message(question);
    const buttons=labels.map(label=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.onclick=()=>{message(label,'user-message');choose(label);};
      return button;
    });
    choices.replaceChildren(...buttons);
    show(buttons[0]);
  }
  function dates(weekend) {
    const result=[];
    const day=new Date();
    while(result.length<3) {
      day.setDate(day.getDate()+1);
      if([0,6].includes(day.getDay())===weekend)
        result.push(day.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short'}));
    }
    return result;
  }
  function askTime(service,day,times) {
    const last=log.lastElementChild;
    ask('В какое время?',times,time=>{
      message('Заявка готова\n'+service+'\n'+day+' в '+time+'\nСвязь — чат с клиентом в Telegram\n\nДемо. Запись не отправлена.','result');
      const price=document.createElement('a');
      price.className='text-link';
      price.href='#price-bot-leads';
      price.textContent='Сколько стоит такой бот ↓';
      const edit=document.createElement('button');
      edit.type='button';
      edit.className='edit-time';
      edit.textContent='Изменить время';
      edit.onclick=()=>{
        while(last.nextSibling)last.nextSibling.remove();
        askTime(service,day,times);
      };
      choices.replaceChildren(price,edit);
      show(log);
      log.scrollTop=log.scrollHeight;
    });
  }
  function start() {
    reset.hidden=false;
    log.tabIndex=0;
    ask('Какая услуга нужна?', ['Уход за кузовом','Химчистка салона'],service=>{
      ask('Когда удобно приехать?', ['В будни','В выходные'],preference=>{
        const weekend=preference==='В выходные';
        ask('Выберите день',dates(weekend),day=>{
          askTime(service,day,weekend?['11:00','13:30']:['09:30','12:00','15:00']);
        });
      });
    });
  }
  choices.firstElementChild.onclick=()=>{message(startText,'user-message');start();};
  reset.onclick=()=>{
    log.replaceChildren();
    message(greeting);
    reset.hidden=true;
    log.tabIndex=-1;
    ask('',[startText],start);
  };
})();
