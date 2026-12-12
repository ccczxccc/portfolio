(() => {
  const panel = document.getElementById('estimate');
  const job = panel.querySelector('select');
  const range = panel.querySelector('output');
  const options = [...panel.querySelectorAll('input')];
  const list = panel.querySelector('ul');
  const note = document.getElementById('estimate-note');
  const services = new Map();
  const money = n => new Intl.NumberFormat('ru-RU',{useGrouping:true}).format(n);
  for (const item of document.querySelectorAll('.price-item')) {
    const title = item.querySelector('.price-title').textContent.trim();
    const label = item.querySelector('.price-range').textContent.trim();
    const values = label.replace(/\s/g,'').match(/\d+/g)?.map(v=>Number(v)*(label.includes('тыс')?1000:1));
    services.set(item.id,{title,label,values});
    if (values) job.add(new Option(title,item.id));
    const extra = item.querySelector('.price-extra');
    const check = extra?.querySelector('input');
    const contact = item.querySelector('.button-price');
    function updateDraft() {
      const summary=title+(check?.checked?' и подключение внешнего сервиса':'');
      contact.dataset.service = summary;
      contact.href='https://t.me/levvxff?text='+encodeURIComponent('Здравствуйте, Лев! Интересует услуга «'+summary+'».');
    }
    updateDraft();
    if (extra) {
      check.onchange=updateDraft;
      extra.hidden=false;
    }
  }
  function calculate() {
    const website=['price-landing','price-website','price-catalog'].includes(job.value);
    const bot=job.value.startsWith('price-bot');
    const lines=[services.get(job.value)];
    const pending=[];
    for(const input of options) {
      const visible = {
        'price-form':website, 'price-bot-leads':!bot,
        editor:website, integration:job.value!=='price-fix'
      }[input.value];
      input.parentElement.hidden=!visible;
      if (!visible) input.checked=false;
      if (!input.checked) continue;
      if (services.has(input.value)) lines.push({...services.get(input.value),title:input.value==='price-form'?'Калькулятор по прайсу':'Бот для заявок'});
      else pending.push(input.value==='editor'?'Редактор сайта':'Интеграция');
    }
    const total = [0,1].map(i=>money(lines.reduce((sum,line)=>sum+line.values[i],0))).join('–')+' ₽';
    const rows = [...lines,...pending.map(title=>({title,label:'отдельно'}))];
    list.replaceChildren(...rows.map(row=>{
      const li=document.createElement('li');
      const price=document.createElement('span');
      price.textContent=row.label;
      li.append(row.title,price);
      return li;
    }));
    if (range.value && range.value!==total && range.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      range.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
    }
    range.value=total;
    note.textContent=pending.length?'Подключения и редактор уточню отдельно. В сумму они не входят.':'Сумма за разработку. Домен, хостинг и платные сервисы сюда не входят.';
    document.getElementById('estimate-talk').dataset.service = lines.map(l=>l.title).join(' + ')+' ('+total+')'+
      (pending.length?'\nОтдельно хочу обсудить — '+pending.join(', '):'');
  }
  panel.onchange=calculate;
  calculate();
  panel.hidden=false;
  function openPrice(behavior) {
    const item=document.getElementById(location.hash.slice(1));
    if(item?.classList.contains('price-item')) {
      item.open=true;
      item.scrollIntoView({block:'start',behavior});
    }
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a && a.hash && a.hash===location.hash && !e.defaultPrevented && e.button===0 &&
      !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) openPrice('auto');
  });
  openPrice('instant');
  window.addEventListener('hashchange',()=>openPrice('auto'));
})();
