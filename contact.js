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
    dialog.scrollTop=0;
    document.documentElement.classList.add('writing');
  });
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom) dialog.close();
  });
  dialog.onclose=()=>{
    document.getElementById('form-place').append(form);
    document.documentElement.classList.remove('writing');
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
  let scheduled=false;
  function updatePanel() {
    scheduled=false;
    panel.hidden=dialog.open || hero.getBoundingClientRect().bottom>90 ||
      contact.getBoundingClientRect().top<innerHeight || document.activeElement.matches('textarea,select,input');
  }
  function schedule() {
    if (!scheduled) requestAnimationFrame(updatePanel);
    scheduled=true;
  }
  for(const name of ['scroll','resize','focusin','focusout','pageshow']) window.addEventListener(name,schedule,{passive:true});
  updatePanel();
})();
