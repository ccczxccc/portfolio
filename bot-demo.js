(() => {
  const log = document.getElementById('bot-log');
  const choices = document.getElementById('bot-choices');
  const reset = document.getElementById('bot-reset');
  choices.hidden = false;
  document.querySelector('.bot-link').hidden = false;
  const greeting = log.firstElementChild.textContent;
  const startText = choices.firstElementChild.textContent;
  function message(text, role='') {
    const bubble = document.createElement('p');
    bubble.className = 'bot-message '+role;
    bubble.textContent = text;
    log.append(bubble);
    log.scrollTop=log.scrollHeight;
  }
  function ask(question,labels,choose) {
    if (question) message(question);
    const buttons=labels.map(label=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.onclick=()=>{
        message(label,'user-message');
        choose(label);
      };
      return button;
    });
    choices.replaceChildren(...buttons);
    buttons[0].focus();
  }
  function dates(weekend) {
    const result=[];
    const day = new Date();
    while(result.length<3) {
      day.setDate(day.getDate()+1);
      if ([0,6].includes(day.getDay())===weekend) {
        result.push(day.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short'}));
      }
    }
    return result;
  }
  function finish(service,day,time) {
    message('Заявка готова\n'+service+'\n'+day+' в '+time+'\n\nВ рабочем боте администратор получил бы данные для подтверждения записи.','result');
    const price=document.createElement('a');
    price.className='text-link';
    price.href='#price-bot-leads';
    price.textContent='Сколько стоит такой бот ↓';
    choices.replaceChildren(price);
    log.focus();
    log.scrollTop=log.scrollHeight;
  }
  function start() {
    reset.hidden=false;
    log.tabIndex=0;
    ask('Какая услуга нужна?', ['Уход за кузовом','Химчистка салона'],service=>{
      ask('Когда удобно приехать?', ['В будни','В выходные'], preference=>{
        const weekend=preference==='В выходные';
        ask('Выберите день', dates(weekend), day=>{
          const times=weekend?['11:00','13:30']:['09:30','12:00','15:00'];
          ask('В какое время?',times,time=>finish(service,day,time));
        });
      });
    });
  }
  choices.firstElementChild.onclick=()=>{
    message(startText,'user-message');
    start();
  };
  reset.onclick=()=>{
    log.replaceChildren();
    message(greeting);
    reset.hidden=true;
    log.tabIndex=-1;
    ask('',[startText],start);
  };
})();
