(() => {
  const form=document.querySelector('.contact-form');
  const dialog=document.getElementById('write');
  const text=document.getElementById('contact-text');
  const projectNote=document.getElementById('contact-project');
  const serviceNote=document.getElementById('contact-service');
  const clear=document.getElementById('clear-context');
  const draft=document.getElementById('draft-text');
  const panel=document.querySelector('.quick');
  const params=new URLSearchParams(location.search);
  const projects=[...document.querySelectorAll('.project')];
  let service='';
  let project='';
  function choose(slug) {
    project=projects.find(item=>item.id==='work-'+slug)?.querySelector('h3').textContent || '';
  }
  function message() {
    const greeting=project?'Здравствуйте, Лев! Хочу обсудить сайт по примеру «'+project+'».':'Здравствуйте, Лев! Хочу обсудить проект.';
    return [greeting,service,text.value.trim()].filter(Boolean).join('\n\n');
  }
  function refresh() {
    projectNote.textContent=project?'Вы выбрали пример «'+project+'»':'';
    projectNote.hidden=!project;
    serviceNote.textContent=service;
    serviceNote.hidden=!service;
    clear.hidden=!service && !project;
    draft.textContent=message();
  }
  // The text stays in this tab, including on a refresh. Never put it in a portfolio URL.
  const key='levvxff:message';
  try {
    text.value=(sessionStorage.getItem(key)||'').slice(0,400);
  } catch {}
  choose(params.get('work')||params.get('show')||document.body.dataset.show);
  form.querySelector('details').hidden=false;
  clear.onclick=()=>{
    service=project='';
    refresh();
    text.focus();
  };
  text.oninput=()=>{
    try {
      if(text.value) sessionStorage.setItem(key,text.value);
      else sessionStorage.removeItem(key);
    } catch {}
    refresh();
  };
  form.addEventListener('formdata',e=>e.formData.set('text',message()));
  refresh();
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href="#contact"],a[data-example],a[data-service]');
    if (!a || e.defaultPrevented || e.button!==0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (a.dataset.example) choose(a.dataset.example);
    if (a.dataset.service) service=a.dataset.service;
    refresh();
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
    let timer;
    button.onclick=async()=>{
      try {
        await navigator.clipboard.writeText(getText());
        button.textContent='Скопировано';
      } catch {
        const range=document.createRange();
        range.selectNodeContents(source);
        const selection=window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent='Скопируйте выделенное';
      }
      clearTimeout(timer);
      timer=setTimeout(()=>{button.textContent=label;},2500);
    };
  }
  copy(document.getElementById('copy-draft'),message,draft);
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
  measureHeader();
  if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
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
  sizeSheet();
  updatePanel();
})();
