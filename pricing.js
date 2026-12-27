// The catalogue, calculator and Telegram preview share the same numeric prices.
const portfolioPricing = (() => {
  const panel = document.getElementById('estimate');
  const job = panel.querySelector('select');
  const range = panel.querySelector('output');
  const options = [...panel.querySelectorAll('input')];
  const list = panel.querySelector('ul');
  const note = document.getElementById('estimate-note');
  const services = new Map();
  const talk=document.getElementById('estimate-talk');
  const integration=document.getElementById('integration-title');
  const money=new Intl.NumberFormat('ru-RU',{useGrouping:true});
  let dirty=false;
  for (const item of document.querySelectorAll('.price-item')) {
    const title = item.querySelector('.price-title').textContent.trim();
    const label = item.querySelector('.price-range').textContent.trim();
    const values=item.hasAttribute('data-min') ? [Number(item.dataset.min),Number(item.dataset.max)] : null;
    const extra=item.querySelector('.price-extra');
    const check=extra?.querySelector('input');
    const link=item.querySelector('.button-price');
    services.set(item.id,{title,label,values,check,link});
    if(values)job.add(new Option(title,item.id));
    if(extra)extra.hidden=false;
    link.addEventListener('click',()=>updateTariff(item.id));
    check?.addEventListener('change',()=>updateTariff(item.id));
    updateTariff(item.id);
  }
  function updateTariff(id) {
    const service=services.get(id);
    if(!service)return '';
    const summary=service.title+(service.check?.checked?' и подключение внешнего сервиса':'');
    service.link.dataset.service=summary;
    service.link.href='https://t.me/levvxff?text='+encodeURIComponent('Здравствуйте, Лев! Интересует услуга «'+summary+'».');
    return summary;
  }
  function snapshot() {
    return {
      job:job.value, options:options.filter(el=>el.checked).map(el=>el.value), dirty,
      services:[...services.keys()].filter(id=>services.get(id).check?.checked)
    };
  }
  function calculate() {
    const website=['price-landing','price-website','price-catalog'].includes(job.value);
    const bot=job.value.startsWith('price-bot');
    const lines=[services.get(job.value)];
    const pending=[];
    integration.textContent=bot?'Связать бота с CRM или другим сервисом':'Связать сайт с Telegram или CRM';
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
    const total = [0,1].map(i=>money.format(lines.reduce((sum,line)=>sum+line.values[i],0))).join('–')+' ₽';
    const rows = [...lines,...pending.map(title=>({title,label:'отдельно'}))];
    list.replaceChildren(...rows.map(row=>{
      const li=document.createElement('li');
      const price=document.createElement('span');
      price.textContent=row.label;
      li.append(row.title,price);
      return li;
    }));
    if (range.value && range.value!==total && range.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      range.getAnimations().filter(a=>a.id==='price-change').forEach(a=>a.cancel());
      range.animate([{opacity:.72,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{id:'price-change',duration:190,easing:'ease-out'});
    }
    range.value=total;
    const separate=bot?'Сервер и платные сервисы оплачиваются отдельно.':
      website?'Домен, хостинг и платные сервисы оплачиваются отдельно.':'Платные сервисы оплачиваются отдельно.';
    note.textContent=(pending.length?'В сумму входят только позиции с ценой. ':'')+separate;
    talk.dataset.service=lines.map(l=>l.title).join(' + ')+' ('+total+')'+
      (pending.length?'\nОтдельно хочу обсудить — '+pending.join(', '):'');
    // A modified click or a new tab must also carry the estimate, without personal text.
    const url=new URL(location.pathname,location.origin);
    url.searchParams.set('quote',job.value);
    for(const input of options)if(input.checked)url.searchParams.append('plus',input.value);
    url.hash='contact';
    talk.href=url.href;
    return talk.dataset.service;
  }
  function restore(state) {
    const valid=services.get(state?.job)?.values;
    job.value=valid ? state.job : 'price-landing';
    dirty=Boolean(valid && state.dirty);
    for(const input of options)input.checked=Boolean(valid && state.options?.includes(input.value));
    for(const [id,service] of services) {
      if(service.check)service.check.checked=Boolean(valid && state.services?.includes(id));
      updateTariff(id);
    }
    calculate();
  }
  panel.addEventListener('change',()=>{ dirty=true;calculate(); });
  talk.addEventListener('click',calculate);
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
  return {snapshot, restore, calculate, updateTariff, hasQuote:id=>Boolean(services.get(id)?.values)};
})();
