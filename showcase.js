(() => {
  const frame = document.querySelector('.hero-example');
  const scene = frame.querySelector('.scene');
  const art = frame.querySelector('.art');
  const controls = frame.querySelector('.example-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const strip = frame.querySelector('.example-strip');
  const link = frame.querySelector('.example-preview');
  const widgets = [...frame.querySelectorAll('.widget')];
  const projects = [...document.querySelectorAll('.project-preview[data-cover]')].map((item, index) => {
    const card = item.closest('.project');
    const href = item.href.split('#')[0];
    const slug = new URL(href).pathname.split('/').filter(Boolean).pop();
    const button = document.createElement('button');
    const title = card.querySelector('h3').textContent;
    button.type = 'button';
    button.setAttribute('aria-label', title);
    const thumb = new Image(220,110);
    thumb.alt = '';
    thumb.src = 'assets/thumb-' + slug + '.webp';
    button.append(thumb);
    button.addEventListener('click', () => select(index));
    strip.append(button);
    return {href, slug, button, title, cover:item.dataset.cover,
      category:card.querySelector('.category').textContent,
      media:['kadr','print','light','ink','auto'][index]};
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0, shifts = 1, part = '';
  function updateLink() {
    const project = projects[selected];
    const target = new URL(project.href);
    if (!selected && shifts > 1) {
      target.searchParams.set('shifts', shifts);
      target.hash = 'kits';
    } else if (selected === 4 && part) {
      target.searchParams.set('part', part);
      target.hash = 'contact';
    }
    link.href = target;
    link.setAttribute('aria-label', 'Открыть демо «' + project.title + '»');
  }
  function select(index, initial=false) {
    selected = index;
    const project = projects[index];
    const rendered = frame.dataset.work;
    frame.dataset.work = project.slug;
    frame.querySelector('#example-title').textContent = project.title;
    frame.querySelector('.example-copy p').textContent = project.category;
    frame.querySelector('.example-count').textContent = '0' + (index+1) + ' / 05';
    projects.forEach((entry,i) => {
      entry.button.setAttribute('aria-pressed',String(i===index));
      widgets[i].hidden = i!==index;
    });
    if (initial && project.slug === rendered) return;
    updateLink();
    const picture = document.createElement('picture');
    const src = document.createElement('source');
    src.type = 'image/avif';
    src.sizes = '(max-width: 700px) 90vw, 48vw';
    src.srcset = 'assets/'+project.media+'-640.avif 640w, assets/'+project.media+'-1120.avif 1120w';
    const photo = new Image();
    photo.alt = '';
    const narrow = document.createElement('source');
    narrow.media='(max-width: 500px)';
    narrow.type=src.type;
    narrow.srcset='assets/'+project.media+'-640.avif';
    picture.append(narrow,src,photo);
    photo.onerror = () => {
      if (src.isConnected) {narrow.remove(); src.remove();}
      else photo.onerror = null;
    };
    photo.src = project.cover;
    art.style.backgroundImage = 'url("' + project.button.firstElementChild.src + '")';
    art.querySelector('picture').replaceWith(picture);
    if (!motion.matches) {
      picture.animate([{clipPath:'polygon(0 0,14% 0,0 100%,0 100%)'},
        {clipPath:'polygon(0 0,116% 0,100% 100%,0 100%)'}], {duration:420,easing:'cubic-bezier(.22,.74,.28,1)'});
    }
  }
  const move = step => select((selected + step + projects.length) % projects.length);
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  frame.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.matches('input')) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
    if (strip.contains(event.target) || event.target.closest('.widget')) projects[selected].button.focus();
  });
  let origin;
  scene.addEventListener('touchstart', e => {
    origin = e.touches.length === 1 && !e.target.closest('button,input,a,label') ? e.touches[0] : null;
  }, {passive:true});
  scene.addEventListener('touchend', e => {
    if (!origin) return;
    const dx=e.changedTouches[0].clientX-origin.clientX;
    const dy=e.changedTouches[0].clientY-origin.clientY;
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.6) move(dx<0?1:-1);
    origin=null;
  }, {passive:true});

  const [minus,plus] = widgets[0].querySelectorAll('button');
  function setShifts(n) {
    shifts = Math.max(1,Math.min(7,n));
    minus.disabled = shifts===1;
    plus.disabled = shifts===7;
    widgets[0].querySelector('.counter span').textContent = shifts+(shifts===1?' смена':shifts<5?' смены':' смен');
    const result = widgets[0].querySelector('output');
    result.value = (shifts*4200).toLocaleString('ru-RU',{useGrouping:true})+' ₽';
    if (!motion.matches) result.animate([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'none'}],180);
    updateLink();
  }
  minus.onclick = () => setShifts(shifts-1);
  plus.onclick = () => setShifts(shifts+1);
  widgets[1].querySelector('input').oninput = e => {
    widgets[1].querySelector('output').value = e.target.value+' мм';
    art.querySelector('.ink-red').style.transform='translateX('+e.target.value*3+'%)';
  };
  function toggle(index,mode,on,off) {
    const button=widgets[index].querySelector('button');
    button.onclick=()=>{
      const active=frame.classList.toggle(mode);
      button.setAttribute('aria-pressed',String(active));
      button.textContent=active?off:on;
    };
  }
  toggle(2,'lit','Включить','Выключить');
  toggle(3,'zoomed','Приблизить','Отдалить');
  const parts=widgets[4].querySelectorAll('button');
  parts.forEach((button,i)=>button.onclick=()=>{
    const zone=i?'bumper':'hood';
    part = part===zone?'':zone;
    frame.dataset.part = part;
    parts.forEach(b=>b.setAttribute('aria-pressed',String(b===button && !!part)));
    updateLink();
  });
  strip.hidden=controls.hidden=frame.querySelector('.live').hidden=false;
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const restored = returning && history.state?.viewer;
  const requested = restored?.slug || new URLSearchParams(location.search).get('show') || document.body.dataset.show;
  // Browser history owns the scroll position. Restore the selected slide after a cache miss.
  link.addEventListener('click', () => {
    try {
      history.replaceState({...history.state,viewer:{slug:projects[selected].slug,shifts,part}},'');
    } catch {}
  });
  select(Math.max(0,projects.findIndex(p=>p.slug===requested)),true);
  if (restored) {
    if (Number.isInteger(restored.shifts) && restored.shifts>1) setShifts(restored.shifts);
    if (restored.part) parts[restored.part==='hood'?0:1].click();
  }
})();

// Cross-document transitions are optional. Never animate a second, off-screen copy.
window.addEventListener('pageswap', event => {
  if (!event.viewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = event.activation?.entry?.url;
  const active = [...document.querySelectorAll('.project-preview,.example-preview')]
    .find(a => a.href === target && a.getBoundingClientRect().bottom > 0 && a.getBoundingClientRect().top < innerHeight);
  if (!active || new URL(target).hash) return;
  const scene = active.closest('.scene') || active;
  scene.style.viewTransitionName='project-scene';
  event.viewTransition.finished.finally(() => scene.style.removeProperty('view-transition-name'));
});
