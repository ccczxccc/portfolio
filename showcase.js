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
    } else if (selected === 4 && part) {
      target.searchParams.set('part', part);
      target.hash = 'contact';
    }
    link.href = target;
    link.setAttribute('aria-label', 'Открыть демо «' + project.title + '»');
  }
  const head = frame.querySelector('.example-copy');
  const theme = document.querySelector('meta[name=theme-color]');
  const names = ['kadr24','poster-studio','studio-light','atelier-ink','drive-care'];
  const cards = [...document.querySelectorAll('.project')];
  const hero = frame.closest('.hero');
  const services = document.getElementById('services');
  const bot = document.getElementById('bot-demo');
  const ease = 'cubic-bezier(.2,.72,.24,1)';
  function animate(element,keyframes,duration=500,delay=0) {
    if (motion.matches || !element.animate) return;
    element.getAnimations().filter(a=>a.id==='entrance').forEach(a=>a.cancel());
    element.animate(keyframes,{duration,delay,easing:ease,id:'entrance',fill:'backwards'});
  }
  function palette() {
    // Use real section edges so that open prices, text zoom and late media never desync the theme.
    const line = innerHeight*.44;
    let tone;
    if (hero.getBoundingClientRect().bottom>=line) {
      tone = frame.dataset.work;
      if (tone==='studio-light' && frame.classList.contains('lit')) tone='candle';
    } else if (services.getBoundingClientRect().top>line) {
      const current = cards.findIndex(item=>item.getBoundingClientRect().bottom>=line);
      tone = names[current<0 ? 4 : current];
    } else if (services.getBoundingClientRect().bottom>=line) {
      tone = bot.getBoundingClientRect().top>line ? 'service' : 'booking';
    } else tone = 'prices';
    if (document.body.dataset.palette!==tone) {
      document.body.dataset.palette=tone;
      theme.content=getComputedStyle(document.body).getPropertyValue('--paper').trim();
    }
  }
  let scheduled=false;
  function refreshView() {
    if (!scheduled) requestAnimationFrame(()=>{scheduled=false;palette();});
    scheduled=true;
  }
  for(const name of ['scroll','resize','pageshow']) window.addEventListener(name,refreshView,{passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(refreshView).observe(document.body);

  function sharpen() {
    const index = selected;
    if (index!==3 && index!==4) return;
    const picture=art.querySelector('picture');
    for (const source of picture.querySelectorAll('source')) {
      source.srcset='assets/'+projects[index].media+'-1120.avif';
    }
    const width=Math.max(scene.clientWidth, scene.clientHeight/.78);
    const scale=Math.min(1.64,Math.max(1.18,1100/(width*Math.min(devicePixelRatio,2))));
    art.style.setProperty('--detail',scale);
  }
  function playDetail(index) {
    animate(head,[{opacity:.42,transform:'translateY(7px)'},{opacity:1,transform:'none'}],410);
    animate(widgets[index],[{opacity:.42,transform:'translateY(9px)'},{opacity:1,transform:'none'}],410,45);
    if (index===1) animate(art.querySelector('.ink-red'),[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],630,50);
  }
  // Decode neighbouring covers without competing with the initial hero request.
  const warmed = new Map();
  function warm(index) {
    if (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '')) return;
    const project=projects[(index+projects.length)%projects.length];
    if (warmed.has(project.slug) || project.slug===frame.dataset.work) return;
    const img=new Image();
    img.fetchPriority='low';
    img.decoding='async';
    img.sizes='(max-width: 500px) 1px, (max-width: 700px) 90vw, 48vw';
    img.srcset='assets/'+project.media+'-640.avif 640w, assets/'+project.media+'-1120.avif 1120w';
    warmed.set(project.slug,img);
    img.decode?.().catch(()=>warmed.delete(project.slug));
  }
  function neighbours() {
    if (document.hidden || frame.getBoundingClientRect().bottom<0) return;
    warm(selected+1);
    warm(selected-1);
  }
  window.addEventListener('load',neighbours,{once:true});
  projects.forEach(({button},index)=>{
    button.addEventListener('pointerenter',()=>warm(index),{passive:true});
    button.addEventListener('focus',()=>warm(index));
  });
  let revision=0;
  function select(index, initial=false, direction=index>=selected ? 1 : -1) {
    const ticket=++revision;
    selected=index;
    const project=projects[index];
    const rendered=frame.dataset.work;
    frame.dataset.work=project.slug;
    frame.querySelector('#example-title').textContent=project.title;
    frame.querySelector('.example-copy p').textContent=project.category;
    frame.querySelector('.example-count').textContent='0'+(index+1)+' / 05';
    projects.forEach((entry,i)=>{
      entry.button.setAttribute('aria-pressed',String(i===index));
      widgets[i].hidden=i!==index;
    });
    palette();
    if (initial && project.slug===rendered) return;
    updateLink();
    const current=art.querySelector('picture');
    if (!initial) playDetail(index);
    if (project.slug===rendered && !current.classList.contains("waiting")) {
      animate(current,[{opacity:.82,scale:'1.045'},{opacity:1,scale:'1'}],610);
      return;
    }
    const picture=document.createElement('picture');
    picture.className='waiting';
    const src=document.createElement('source');
    const narrow=document.createElement('source');
    src.type=narrow.type='image/avif';
    src.sizes='(max-width: 700px) 90vw, 48vw';
    src.srcset='assets/'+project.media+'-640.avif 640w, assets/'+project.media+'-1120.avif 1120w';
    narrow.media='(max-width: 500px)';
    narrow.srcset='assets/'+project.media+'-640.avif';
    const photo=new Image();
    photo.decoding='async';
    photo.fetchPriority='high';
    photo.alt='';
    picture.append(narrow,src,photo);
    function ready() {
      if (ticket!==revision || !picture.classList.contains('waiting')) return;
      picture.classList.remove('waiting');
      function clearPreview() {
        if (picture.isConnected) art.style.removeProperty('--pending-cover');
      }
      if (!initial && !motion.matches && picture.animate) {
        const fade=picture.animate([
          {opacity:.55,transform:'translateX('+direction*1.1+'%) scale(1.04)'},
          {opacity:1,transform:'none'}
        ],{duration:380,easing:ease});
        fade.oncancel=fade.onfinish=clearPreview;
      } else clearPreview();
      neighbours();
    }
    // Navigation and controls work even if fetching the full image takes seconds.
    photo.onload=()=>{
      if (ticket!==revision) return;
      if (photo.decode) photo.decode().then(ready,()=>{ if (photo.complete && photo.naturalWidth) ready(); });
      else ready();
    };
    photo.onerror=()=>{
      if (src.isConnected) {narrow.remove();src.remove();}
      else if (ticket===revision) {
        photo.onerror=null;
        photo.src=project.button.firstElementChild.src;
      }
    };
    // Never restyle a departing photo as the next project, even on a slow connection.
    art.style.setProperty('--pending-cover','url("'+project.button.firstElementChild.src+'")');
    current.replaceWith(picture);
    photo.src=project.cover;
    if ((index===3 && frame.classList.contains('zoomed')) || (index===4 && part)) sharpen();
  }
  const move = step => select((selected + step + projects.length) % projects.length,false,step);
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  frame.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.matches('input')) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
    if (strip.contains(event.target) || event.target.closest('.widget')) projects[selected].button.focus();
  });
  let origin, lastSwipe=-Infinity;
  scene.addEventListener('touchstart', e => {
    origin = e.touches.length === 1 && !e.target.closest('button,input,a:not(.example-preview),label') ? e.touches[0] : null;
  }, {passive:true});
  scene.addEventListener('touchend', e => {
    if (!origin || e.touches.length) {origin=null; return;}
    const dx=e.changedTouches[0].clientX-origin.clientX;
    const dy=e.changedTouches[0].clientY-origin.clientY;
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.6) {
      if (e.cancelable) e.preventDefault();
      move(dx<0?1:-1);
      lastSwipe=e.timeStamp;
    } else if (e.cancelable && e.timeStamp-lastSwipe<350 &&
               Math.hypot(dx,dy)<8 && e.target.closest('.example-preview')) {
      // A quick tap after a flick can lose its synthesized click in mobile Chromium.
      e.preventDefault();
      link.click();
    }
    origin=null;
  });

  const [minus,plus] = widgets[0].querySelectorAll('button');
  function setShifts(n) {
    shifts = Math.max(1,Math.min(7,n));
    minus.disabled = shifts===1;
    plus.disabled = shifts===7;
    widgets[0].querySelector('.counter span').textContent = shifts+(shifts===1?' смена':shifts<5?' смены':' смен');
    const result = widgets[0].querySelector('output');
    result.value = (shifts*4200).toLocaleString('ru-RU',{useGrouping:true})+' ₽';
    animate(result,[{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'none'}],180);
    updateLink();
  }
  minus.onclick = () => setShifts(shifts-1);
  plus.onclick = () => setShifts(shifts+1);
  widgets[1].querySelector('input').oninput = e => {
    widgets[1].querySelector('output').value = e.target.value+' мм';
    art.querySelector('.ink-red').style.transform='translateX('+e.target.value*1.9+'%)';
  };
  function toggle(index,mode,on,off) {
    const button=widgets[index].querySelector('button');
    button.onclick=()=>{
      const active=frame.classList.toggle(mode);
      button.setAttribute('aria-pressed',String(active));
      button.textContent=active?off:on;
      if (mode==='zoomed') {
        art.style.setProperty('--aim','50% 50%');
        if (active) sharpen();
        widgets[3].querySelector('span').textContent=active?'Выберите точку на фото':'Детали рисунка';
      }
      palette();
    };
  }
  toggle(2,'lit','Включить','Выключить');
  toggle(3,'zoomed','Приблизить','Отдалить');
  const parts=widgets[4].querySelectorAll('button');
  parts.forEach((button,i)=>button.onclick=()=>{
    const zone=i?'bumper':'hood';
    part = part===zone?'':zone;
    frame.dataset.part = part;
    if (part) sharpen();
    parts.forEach(b=>b.setAttribute('aria-pressed',String(b===button && !!part)));
    updateLink();
  });
  function aim(event) {
    if (selected !== 3 || !frame.classList.contains('zoomed') || event.target.closest('button,a,.widget')) return;
    const rect=scene.getBoundingClientRect();
    const x=Math.min(100,Math.max(0,(event.clientX-rect.left)*100/rect.width));
    const y=Math.min(100,Math.max(0,(event.clientY-rect.top)*100/rect.height));
    art.style.setProperty('--aim',x+'% '+y+'%');
  }
  scene.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse') aim(e); });
  scene.addEventListener('click',aim);
  scene.addEventListener('touchcancel',()=>{origin=null;},{passive:true});
  window.addEventListener('resize',()=>{
    if ((selected===3 && frame.classList.contains('zoomed')) || (selected===4 && part)) sharpen();
  });
  const underline = document.querySelector('.signature path');
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting || motion.matches) continue;
        if (target===hero) {
          animate(underline,[{strokeDashoffset:1},{strokeDashoffset:0}],940,150);
          playDetail(selected);
        } else if (target.matches('.kit-container,.project-preview')) {
          animate(target,[{clipPath:'inset(5% 0 5% 0 round 18px)',opacity:.68},{clipPath:'inset(0 round 14px)',opacity:1}],690);
          if (target.matches('.kit-container')) {
            animate(target.querySelector('.receipt'),[{transform:'translate(8%,12%) rotate(9deg)'},{transform:'rotate(4deg)'}],790);
          }
        } else {
          animate(target,[{opacity:.68,transform:'translateY(12px)'},{opacity:1,transform:'none'}],560);
        }
      }
    },{threshold:.035});
    document.querySelectorAll('.hero,.section-head,.project-preview:not(.kit-container a),.kit-container,.project-copy,.service-list,.comparison-copy,.chat,.estimate-total,.price-group,.steps li,.questions .display,.contact-inner>div').forEach(el=>observer.observe(el));
  }
  strip.hidden=controls.hidden=frame.querySelector('.live').hidden=false;
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  let resume;
  try {
    const raw=sessionStorage.getItem('lv:resume');
    sessionStorage.removeItem('lv:resume');
    if (raw && !returning) {
      const item=JSON.parse(raw);
      if (item.href===location.href && Date.now()-item.time<30000) resume=item;
    }
  } catch {}
  const restored = resume?.viewer || (returning && history.state?.viewer);
  const requested = restored?.slug || new URLSearchParams(location.search).get('show') || document.body.dataset.show;
  document.addEventListener('click',event=>{
    const a=event.target.closest('.example-preview,.project-preview,.project-name,.kit-container .preview-action');
    if (!a || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0) return;
    const viewer={slug:projects[selected].slug,shifts,part,lit:frame.classList.contains('lit')};
    const card=a.closest('.project') || frame;
    try {
      history.replaceState({...history.state,viewer},'');
      sessionStorage.setItem('lv:demo',JSON.stringify({
        href:location.href,path:a.pathname,time:Date.now(),viewer,y:scrollY,width:innerWidth,
        card:card.id,offset:card.getBoundingClientRect().top
      }));
    } catch {}
  });
  select(Math.max(0,projects.findIndex(p=>p.slug===requested)),true);
  if (restored) {
    if (Number.isInteger(restored.shifts) && restored.shifts>1) setShifts(restored.shifts);
    if (restored.lit) widgets[2].querySelector('button').click();
    if (restored.part) parts[restored.part==='hood'?0:1].click();
  }
  if (resume) {
    const anchor=document.getElementById(resume.card) || frame;
    function restorePosition() {
      const top=resume.width===innerWidth ? resume.y : scrollY+anchor.getBoundingClientRect().top-resume.offset;
      scrollTo({top,behavior:'instant'});
    }
    restorePosition();
    window.addEventListener('pageshow',restorePosition,{once:true});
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
