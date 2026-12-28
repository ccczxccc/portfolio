const portfolioViewer = (() => {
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
  motion.addEventListener('change',()=>{
    if (!motion.matches) return;
    for (const effect of document.getAnimations?.() || []) {
      if (effect.id==='entrance' || effect.id==='switch-cover') effect.finish();
    }
  });
  let selected = 0, shifts = 1, part = '';
  function updateLink() {
    const project = projects[selected];
    const target = new URL(project.href);
    if (!selected && shifts > 1) {
      target.searchParams.set('shifts', shifts);
    } else if (selected === 1 && offset.valueAsNumber) {
      target.searchParams.set('offset', offset.value);
    } else if (selected === 2 && frame.classList.contains('lit')) {
      target.searchParams.set('scene', 'dinner');
    } else if (selected === 4 && part) {
      target.searchParams.set('part', part);
      target.hash = 'contact';
    }
    link.href = target;
    link.setAttribute('aria-label', 'Открыть демо «' + project.title + '»');
  }
  const head = frame.querySelector('.example-copy');
  const theme = document.querySelector('meta[name=theme-color]');
  const names = projects.map(item=>item.slug);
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
      const full='assets/'+projects[index].media+'-1120.avif';
      if (source.srcset!==full) source.srcset=full;
    }
    const width=Math.max(scene.clientWidth, scene.clientHeight/.78);
    const scale=Math.min(1.64,Math.max(1.18,1100/(width*Math.min(devicePixelRatio,2))));
    art.style.setProperty('--detail',scale);
  }
  function playDetail(index) {
    animate(head,[{opacity:.42,transform:'translateY(7px)'},{opacity:1,transform:'none'}],300);
    animate(widgets[index],[{opacity:.42,transform:'translateY(9px)'},{opacity:1,transform:'none'}],300,25);
    if (index===1) animate(art.querySelector('.ink-red'),[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],440,30);
  }
  // The actual responsive pictures are prepared off-screen, then moved into
  // the scene. A decoded frame never passes through a thumbnail a second time.
  const original=art.querySelector('picture');
  const coverSizes=original.querySelector('source[sizes]').sizes;
  const first=projects.find(p=>p.slug===frame.dataset.work);
  first.picture=original;
  // A supported AVIF can still fail in transit. Apply the same fallback to
  // server-rendered covers (even if their load failed before this script ran).
  function protectPicture(picture,project) {
    const photo=picture.querySelector('img');
    function recover() {
      const sources=picture.querySelectorAll('source');
      const failed=photo.currentSrc;
      sources.forEach(source=>source.remove());
      // Ignore a second AVIF error queued while the WebP is already loading.
      if (failed!==photo.src || !photo.complete || photo.naturalWidth) return;
      photo.onerror=null;
      photo.src=project.button.firstElementChild.src;
    }
    photo.onerror=recover;
    if (photo.complete && !photo.naturalWidth && photo.currentSrc) recover();
  }
  protectPicture(original,first);
  cards.forEach((card,i)=>{
    const cover=card.querySelector('.project-preview picture');
    if (cover) protectPicture(cover,projects[i]);
  });
  const connection=navigator.connection;
  const canWarm=()=>!connection?.saveData && !/2g|3g/.test(connection?.effectiveType || '') &&
    !(connection?.downlink>0 && connection.downlink<2);
  let lightPreview;
  function prepareLight() {
    if (lightPreview || !canWarm()) return;
    lightPreview=new Image();
    lightPreview.fetchPriority='low';
    lightPreview.src='assets/dinner.webp';
    lightPreview.decode?.().catch(()=>{lightPreview=null;});
  }
  function pictureFor(project,preload=false) {
    if (project.media==='light') prepareLight();
    if (project.picture) return project.picture;
    const picture=document.createElement('picture');
    const src=document.createElement('source');
    const narrow=document.createElement('source');
    src.type=narrow.type='image/avif';
    src.sizes=coverSizes;
    src.srcset='assets/'+project.media+'-640.avif 640w, assets/'+project.media+'-1120.avif 1120w';
    narrow.media='(max-width: 500px)';
    narrow.srcset='assets/'+project.media+'-640.avif';
    const photo=new Image();
    photo.decoding='async';
    photo.fetchPriority=preload?'low':'high';
    photo.alt='';
    picture.append(narrow,src,photo);
    project.picture=picture;
    photo.src=project.cover;
    protectPicture(picture,project);
    if (preload) photo.decode?.().catch(()=>{});
    return picture;
  }
  function warm(index) {
    if (!canWarm()) return;
    pictureFor(projects[(index+projects.length)%projects.length],true);
  }
  function neighbours() {
    if (document.hidden || !canWarm() || frame.getBoundingClientRect().bottom<0) return;
    warm(selected+1);
    warm(selected-1);
  }
  function prepareNeighbours() {
    if (!canWarm()) return;
    // Avoid speculative full-size downloads on touch-only devices. Their first
    // gesture gives us the same head start without competing with the cover.
    if (matchMedia('(hover: none)').matches) {
      scene.addEventListener('touchstart',neighbours,{once:true,passive:true});
      return;
    }
    if ('requestIdleCallback' in window) requestIdleCallback(neighbours,{timeout:1200});
    else setTimeout(neighbours,180);
  }
  window.addEventListener('load',prepareNeighbours,{once:true});
  projects.forEach(({button},index)=>{
    button.addEventListener('pointerenter',()=>warm(index),{passive:true});
    button.addEventListener('focus',()=>warm(index));
  });
  function displayPicture(project,initial,direction) {
    const current=art.querySelector('picture');
    const picture=pictureFor(project);
    if (current===picture) {
      if (!initial && !picture.classList.contains('waiting')) {
        animate(current,[{transform:'scale(1.032)'},{transform:'none'}],420);
      }
      return;
    }
    const photo=picture.querySelector('img');
    photo.fetchPriority='high';
    const ready=photo.complete && photo.naturalWidth>0;
    current.querySelector('img').onload=null;
    for (const effect of current.getAnimations()) effect.cancel();
    art.style.removeProperty('--pending-cover');
    picture.classList.toggle('waiting',!ready);
    if (!ready) {
      art.style.setProperty('--pending-cover','url("'+project.button.firstElementChild.src+'")');
    }
    function reveal() {
      if (!picture.isConnected) return;
      picture.classList.remove('waiting');
      const clear=()=>{ if (picture.isConnected) art.style.removeProperty('--pending-cover'); };
      if (initial || motion.matches || !picture.animate) {
        clear();
        return;
      }
      const effect=picture.animate([
        {opacity:ready ? 1 : .35,transform:'translateX('+direction*.8+'%) scale(1.034)'},
        {opacity:1,transform:'none'}
      ],{duration:300,easing:ease,id:'switch-cover'});
      effect.onfinish=clear;
    }
    if (!ready) photo.onload=()=>{
      photo.onload=null;
      reveal();
    };
    current.replaceWith(picture);
    if (ready) reveal();
    if ((selected===3 && frame.classList.contains('zoomed')) || (selected===4 && part)) sharpen();
  }
  function select(index, initial=false, direction=index>=selected ? 1 : -1) {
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
    if (!initial || project.slug!==rendered) {
      updateLink();
      displayPicture(project,initial,direction);
      if (!initial) playDetail(index);
    }
    refreshView();
    if (!initial) neighbours();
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
  function setShifts(n, replay=true) {
    shifts = Math.max(1,Math.min(7,n));
    minus.disabled = shifts===1;
    plus.disabled = shifts===7;
    widgets[0].querySelector('.counter span').textContent = shifts+(shifts===1?' смена':shifts<5?' смены':' смен');
    const result = widgets[0].querySelector('output');
    result.value = (shifts*4200).toLocaleString('ru-RU',{useGrouping:true})+' ₽';
    if (replay) animate(result,[{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'none'}],180);
    if (selected===0) updateLink();
  }
  minus.onclick = () => setShifts(shifts-1);
  plus.onclick = () => setShifts(shifts+1);
  const offset=widgets[1].querySelector('input');
  let ink=0;
  function setOffset(value) {
    offset.value=value;
    ink=offset.valueAsNumber;
    if (selected===1) updateLink();
    const label=offset.value+' мм';
    widgets[1].querySelector('output').value=label;
    offset.setAttribute('aria-valuetext',label);
    art.querySelector('.ink-red').style.transform='translateX('+offset.valueAsNumber*1.9+'%)';
  }
  offset.oninput=()=>setOffset(offset.value);
  function toggle(index,mode,on,off) {
    const button=widgets[index].querySelector('button');
    function set(active) {
      frame.classList.toggle(mode,active);
      button.setAttribute('aria-pressed',String(active));
      button.textContent=active?off:on;
      if (mode==='lit' && selected===index) updateLink();
      if (mode==='zoomed') {
        art.style.setProperty('--aim','50% 50%');
        if (active && selected===index) sharpen();
        widgets[3].querySelector('span').textContent=active?'Выберите точку на фото':'Детали рисунка';
      }
      refreshView();
    }
    button.onclick=()=>set(!frame.classList.contains(mode));
    return set;
  }
  const setLight=toggle(2,'lit','Включить','Выключить');
  const setZoom=toggle(3,'zoomed','Приблизить','Отдалить');
  const parts=widgets[4].querySelectorAll('button');
  function setPart(zone) {
    part=zone;
    frame.dataset.part=part;
    if (part && selected===4) sharpen();
    parts.forEach((b,i)=>b.setAttribute('aria-pressed',String(part===(i?'bumper':'hood'))));
    if (selected===4) updateLink();
  }
  parts.forEach((button,i)=>button.onclick=()=>{
    const zone=i?'bumper':'hood';
    setPart(part===zone?'':zone);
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
        if (!isIntersecting) continue;
        // Decorate each section once. Keep the small signature replay on return.
        if (target!==hero) observer.unobserve(target);
        if (motion.matches) continue;
        if (target===hero) {
          animate(underline,[{strokeDashoffset:1},{strokeDashoffset:0}],660,70);
        } else if (target.matches('.case-screens')) {
          // Move the two screenshots independently without displacing the link.
          animate(target.querySelector('.case-desktop'),[{opacity:.7,transform:'translateY(10px)'},{opacity:1,transform:'none'}],440);
          animate(target.querySelector('.case-phone'),[{opacity:.65,transform:'translateY(16px)'},{opacity:1,transform:'none'}],480,70);
        } else if (target.matches('.kit-container,.project-preview')) {
          animate(target,[{transform:'translateY(8px)',opacity:.8},{transform:'none',opacity:1}],380);
          if (target.matches('.kit-container')) {
            animate(target.querySelector('.receipt'),[{transform:'translate(3%,5%) rotate(6deg)'},{transform:'rotate(4deg)'}],420);
          }
        } else {
          animate(target,[{opacity:.8,transform:'translateY(6px)'},{opacity:1,transform:'none'}],320);
        }
      }
    },{threshold:.035});
    document.querySelectorAll('.hero,.section-head,.project-preview:not(.kit-container a),.kit-container,.steps li,.case-screens,.case-copy,.case-agency,.estimate-total,.bot-description,.contact-inner h2').forEach(el=>observer.observe(el));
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
  const comparison=document.getElementById('compare');
  function snapshot() {
    return {
      slug:projects[selected].slug,shifts,part,ink,
      lit:frame.classList.contains('lit'),zoom:frame.classList.contains('zoomed'),
      aim:art.style.getPropertyValue('--aim'),
      comparison:{mode:comparison.querySelector('.split').dataset.mode,split:comparison.querySelector('input').value}
    };
  }
  function remember() {
    try { history.replaceState({...history.state,viewer:snapshot()},''); } catch {}
  }
  // Keep the controls in step with the artwork even when the browser restores
  // native form fields after our scripts ran, without dispatching input events.
  for (const section of [frame,comparison]) {
    section.addEventListener('click',e=>{ if (e.target.closest('button')) remember(); });
    section.addEventListener('change',remember);
    // Arrow navigation doesn't always generate a change or click.
    section.addEventListener('keydown',e=>{
      if (e.defaultPrevented && e.key.startsWith('Arrow')) remember();
    });
  }
  scene.addEventListener('touchend',e=>{ if(e.defaultPrevented) remember(); },{passive:true});
  window.addEventListener('hashchange',remember);
  window.addEventListener('pagehide',remember);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) remember(); });
  window.addEventListener('pageshow',()=>setTimeout(()=>{
    if (offset.valueAsNumber!==ink) setOffset(ink);
  },0));
  document.addEventListener('click',event=>{
    const a=event.target.closest('.example-preview,.project-preview,.project-name,.kit-container .preview-action,.compare-go[href^="./projects/"]');
    if (!a || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0) return;
    const viewer=snapshot();
    const card=a.closest('.project, .comparison') || frame;
    try {
      history.replaceState({...history.state,viewer},'');
      sessionStorage.setItem('lv:demo',JSON.stringify({
        href:location.href,path:a.pathname,time:Date.now(),viewer,y:scrollY,width:innerWidth,
        card:card.id, height:innerHeight, inquiry:history.state?.inquiry,
        target:a.matches('.compare-go')?'compare':a.matches('.project-name')?'title':a.matches('.preview-action')?'calculator':'cover'
      }));
    } catch {}
  });
  function restore(saved) {
    const requested=saved?.slug || new URLSearchParams(location.search).get('show') || document.body.dataset.show;
    select(Math.max(0,projects.findIndex(p=>p.slug===requested)),true);
    if (!saved) return;
    if (Number.isInteger(saved.shifts) && shifts!==saved.shifts) setShifts(saved.shifts,false);
    if (Number.isFinite(saved.ink) && ink!==saved.ink) setOffset(saved.ink);
    if (saved.lit) setLight(true);
    if (saved.zoom) {
      setZoom(true);
      if (saved.aim) art.style.setProperty('--aim',saved.aim);
    }
    if (['hood','bumper'].includes(saved.part)) setPart(saved.part);
    if (saved.comparison) {
      const button=comparison.querySelectorAll('.modes button')[Number(saved.comparison.mode)];
      if (button?.getAttribute('aria-pressed')==='false') button.click();
      const slider=comparison.querySelector('input');
      slider.value=saved.comparison.split;
      slider.dispatchEvent(new Event('input'));
    }
    remember();
  }
  restore(resume?.viewer || history.state?.viewer);
  if (resume) {
    // Restore the calculator on an explicit demo return, before contact.js initializes.
    if(resume.inquiry) {
      try { history.replaceState({...history.state,inquiry:resume.inquiry},''); } catch {}
    }
    const card=document.getElementById(resume.card);
    const target=resume.target==='compare' ? '.compare-go' : resume.target==='title' ? '.project-name' :
      resume.target==='calculator' ? '.preview-action' : '.project-preview';
    const focusTarget=card?.querySelector(target) || link;
    const anchor=card ? focusTarget : scene;
    let interrupted=false;
    const cancel=()=>{interrupted=true;};
    const gestures=['wheel','touchstart','pointerdown','keydown'];
    for (const name of gestures) window.addEventListener(name,cancel,{passive:true});
    function restorePosition() {
      if (interrupted) return;
      const rotated=innerWidth!==resume.width || Math.abs(innerHeight-resume.height)>120;
      const rect=anchor.getBoundingClientRect();
      // A pixel offset in portrait can put the entire card below a landscape screen.
      const center=scrollY+rect.top+rect.height/2-innerHeight/2;
      const top=rotated && (card || resume.y>0) ? center : resume.y;
      scrollTo({top,behavior:'instant'});
    }
    restorePosition();
    window.addEventListener('pageshow',()=>{
      restorePosition();
      if (!interrupted && document.activeElement===document.body) focusTarget.focus({preventScroll:true});
      for (const name of gestures) window.removeEventListener(name,cancel);
    },{once:true});
  }
  return {snapshot,restore};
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
