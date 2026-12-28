(() => {
  const form=document.querySelector('.contact-form');
  const dialog=document.getElementById('write');
  const text=document.getElementById('contact-text');
  const projectNote=document.getElementById('contact-project');
  const serviceNote=document.getElementById('contact-service');
  const clear=document.getElementById('clear-context');
  const attach=document.getElementById('attach-budget');
  const count=document.getElementById('message-count');
  count.hidden=false;
  const draft=document.getElementById('draft-text');
  const panel=document.querySelector('.quick');
  const params=new URLSearchParams(location.search);
  const projects=[...document.querySelectorAll('.project')];
  const pricing=portfolioPricing;
  const key='levvxff:message';
  const resumeKey='lv:privacy-return';
  let resetDraftCopy;
  function updateDraft() {
    const next=message();
    if (draft.textContent===next) return;
    resetDraftCopy?.();
    draft.textContent=next;
  }
  let context={};
  let service='',project='';
  function message() {
    const greeting=project?'Здравствуйте, Лев! Хочу обсудить сайт по примеру «'+project+'».':'Здравствуйте, Лев! Хочу обсудить проект.';
    return [greeting,service,text.value.trim()].filter(Boolean).join('\n\n');
  }
  function refresh() {
    project=projects.find(item=>item.id==='work-'+context.project)?.querySelector('h3').textContent || '';
    service=context.quote ? pricing.calculate() : pricing.updateTariff(context.tariff);
    projectNote.textContent=project?'Вы выбрали пример «'+project+'»':'';
    projectNote.hidden=!project;
    serviceNote.textContent=service;
    serviceNote.hidden=!service;
    clear.hidden=!service && !project;
    attach.hidden=!project || !pricing.snapshot().dirty;
    attach.textContent=context.quote?'Убрать расчёт':'Приложить мой расчёт';
    clear.textContent=project && service?'Убрать пример':'Убрать выбранное';
    count.textContent=text.value.length+' / '+text.maxLength;
    updateDraft();
  }
  function snapshot() {
    return {budget:pricing.snapshot(),context:{...context}};
  }
  function remember() {
    try {history.replaceState({...history.state,inquiry:snapshot()},'');} catch {}
  }
  function restore(state) {
    pricing.restore(state?.budget);
    context={...state?.context};
    refresh();
    remember();
  }
  // Only an explicit request to discuss a work sets it as the subject. The
  // carousel's initial cover (data-show) describes the link, not the visitor.
  function initialState() {
    if(history.state?.inquiry)return history.state.inquiry;
    if(params.has('resume')) {
      try {
        const saved=JSON.parse(sessionStorage.getItem(resumeKey));
        sessionStorage.removeItem(resumeKey);
        if(saved && Date.now()-saved.time<3600000) {
          if (saved.viewer && typeof portfolioViewer!=='undefined') portfolioViewer.restore(saved.viewer);
          return saved;
        }
      } catch {}
    }
    const job=params.get('quote');
    if(pricing.hasQuote(job))return {budget:{job,options:params.getAll('plus'),dirty:true},context:{quote:true}};
    return {context:{project:params.get('work')}};
  }
  try { text.value=(sessionStorage.getItem(key)||'').slice(0,text.maxLength); } catch {}
  form.querySelector('details').hidden=false;
  restore(initialState());
  // Some browsers fill controls after pageshow without firing change. Repeat
  // the restoration after that step, using the latest entry rather than defaults.
  window.addEventListener('pageshow',()=>{
    setTimeout(()=>{
      if(history.state?.inquiry)restore(history.state.inquiry);
      else refresh();
    },0);
  });
  window.addEventListener('hashchange',remember);
  document.querySelector('.pricing').addEventListener('change',e=>{
    if(e.target.closest('#estimate') && context.quote)delete context.quote;
    if(e.target.closest('.price-extra') && context.tariff)delete context.tariff;
    refresh();
    remember();
  });
  document.querySelectorAll('a[href="privacy.html"]').forEach(link=>link.addEventListener('click',()=>{
    remember();
    const viewer=typeof portfolioViewer==='undefined' ? null : portfolioViewer.snapshot();
    try {sessionStorage.setItem(resumeKey,JSON.stringify({...snapshot(),viewer,time:Date.now()}));} catch {}
  }));
  clear.onclick=()=>{
    if(project && service)delete context.project;
    else context={};
    refresh();remember();text.focus();
  };
  attach.onclick=()=>{
    context.quote=!context.quote;
    refresh();remember();
  };
  text.oninput=()=>{
    try {
      if(text.value)sessionStorage.setItem(key,text.value);
      else sessionStorage.removeItem(key);
    } catch {}
    count.textContent=text.value.length+' / '+text.maxLength;
    updateDraft();
  };
  form.addEventListener('formdata',e=>{
    refresh();
    e.formData.set('text',message());
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href="#contact"],a[data-example],a[data-service]');
    if(!a || e.defaultPrevented || e.button!==0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)return;
    if(a.dataset.example)context={project:a.dataset.example};
    else if(a.id==='estimate-talk')context={quote:true};
    else if(a.classList.contains('button-price'))context={tariff:a.closest('.price-item').id};
    else context={};
    refresh();
    remember();
    if (typeof dialog.showModal!=='function') {
      e.preventDefault();
      location.hash='contact';
      return;
    }
    e.preventDefault();
    dialog.append(form);
    dialog.showModal();
    sizeSheet();
    dialog.scrollTop=0;
    document.documentElement.classList.add('writing');
  });
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom) dialog.close();
  });
  // In-app browsers can change the visible area without resizing the page.
  const viewport=window.visualViewport;
  let viewportFrame=0;
  function sizeSheet() {
    viewportFrame=0;
    if (!viewport) { schedule(); return; }
    const scaled=Math.abs(viewport.scale-1)>.01;
    const height=scaled ? innerHeight : viewport.height;
    const top=scaled ? 0 : Math.max(0,viewport.offsetTop);
    const bottom=Math.max(0,Math.round(innerHeight-height-top));
    const root=document.documentElement;
    const editing=document.activeElement.matches('textarea,input:not([type=range]),select');
    const inset=editing || dialog.open ? 0 : Math.round(top);
    root.style.setProperty('--browser-top',inset+'px');
    root.style.setProperty('--browser-bottom',bottom+'px');
    if (dialog.open) dialog.style.setProperty('--sheet-height',Math.floor(height*.94)+'px');
    schedule();
  }
  function viewportChanged() {
    if (!viewportFrame) viewportFrame=requestAnimationFrame(sizeSheet);
  }
  for(const name of ['scroll','resize']) viewport?.addEventListener(name,viewportChanged,{passive:true});
  for(const name of ['resize','pageshow','focusin','focusout']) window.addEventListener(name,viewportChanged,{passive:true});
  const handle=dialog.querySelector('.dialog-top');
  let drag;
  handle.addEventListener('pointerdown', e=>{
    if (e.target.closest('button') || innerWidth>540 || !e.isPrimary || e.button!==0) return;
    drag=e.clientY;
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e=>{
    if (drag===undefined || !e.isPrimary) return;
    dialog.style.translate='0 '+Math.max(0,e.clientY-drag)+'px';
  });
  function drop(e) {
    if (drag===undefined || !e.isPrimary) return;
    if (e.type==='pointerup' && e.clientY-drag>70) dialog.close();
    dialog.style.removeProperty('translate');
    drag=undefined;
  }
  handle.addEventListener('pointerup',drop);
  handle.addEventListener('pointercancel',drop);
  handle.addEventListener('lostpointercapture',drop);
  dialog.onclose=()=>{
    drag=undefined;
    dialog.style.removeProperty('translate');
    if (dialog.open) return;
    document.getElementById('form-place').append(form);
    document.documentElement.classList.remove('writing');
    viewportChanged();
    updatePanel();
  };
  function copy(button,getText,source) {
    button.hidden=false;
    const label=button.textContent;
    let timer,version=0;
    function reset() {
      version++;
      clearTimeout(timer);
      button.textContent=label;
    }
    button.onclick=async()=>{
      const current=++version;
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(getText());
        if (current!==version) return;
        button.textContent='Скопировано';
      } catch {
        if (current!==version) return;
        const range=document.createRange();
        range.selectNodeContents(source);
        const selection=window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent='Скопируйте выделенное';
      }
      timer=setTimeout(reset,2500);
    };
    return reset;
  }
  resetDraftCopy=copy(document.getElementById('copy-draft'),message,draft);
  copy(document.getElementById('copy-handle'),()=>'@levvxff',document.querySelector('.handle strong'));
  const hero=document.querySelector('.hero');
  const contact=document.getElementById('contact');
  const header=document.querySelector('.site-header');
  const links=[...document.querySelectorAll('.quick a,.header-inner nav a')];
  const targets=[...new Set(links.map(a=>document.querySelector(a.hash)))].sort((a,b)=>
    a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
  function measureHeader() {
    document.documentElement.style.setProperty('--header-size',header.offsetHeight+'px');
  }
  if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
  else window.addEventListener('resize',measureHeader);
  requestAnimationFrame(measureHeader);
  let scheduled=false;
  function updatePanel() {
    scheduled=false;
    const start=header.offsetHeight;
    const active=targets.filter(t=>{
      const rect=t.getBoundingClientRect();
      return rect.top<=start+80 && rect.bottom>start;
    }).pop();
    const hide=dialog.open || hero.getBoundingClientRect().bottom>start+80 ||
      contact.getBoundingClientRect().top<innerHeight || document.activeElement.matches('textarea,select,input[type="text"]');
    if (panel.hidden!==hide) panel.hidden=hide;
    for(const a of links) {
      if(a.hash==='#'+active?.id) {
        if(!a.hasAttribute('aria-current')) a.setAttribute('aria-current','location');
      } else a.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!scheduled) requestAnimationFrame(updatePanel);
    scheduled=true;
  }
  window.addEventListener('scroll',schedule,{passive:true});
  viewportChanged();
  schedule();
})();
