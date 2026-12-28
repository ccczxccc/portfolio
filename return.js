// A failed AVIF must still reveal the original demo photograph.
for (const picture of document.querySelectorAll('.adaptive-cover')) {
  const image=picture.querySelector('img');
  const fallback=()=>picture.querySelector('source')?.remove();
  image.addEventListener('error',fallback,{once:true});
  if (image.complete && !image.naturalWidth) fallback();
}

// Only an intentional return from a demo restores the portfolio. Direct visits stay independent.
(() => {
  try {
    const key='lv:demo';
    const raw=sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    const entry=raw ? JSON.parse(raw) : history.state?.portfolio;
    if (!entry || entry.path!==location.pathname || (raw && Date.now()-entry.time>120000)) return;
    const url=new URL(entry.href);
    const home=new URL('../../',location.href);
    if (url.origin!==home.origin || new URL('.',url).pathname!==home.pathname) return;
    // A native fragment link creates a fresh history entry. Keep the return
    // target there too, so refreshing a deep section does not lose it.
    function remember() {
      if (history.state?.portfolio?.time===entry.time) return;
      try { history.replaceState({...history.state,portfolio:entry},''); } catch {}
    }
    remember();
    window.addEventListener('hashchange',remember);
    window.addEventListener('popstate',remember);
    for (const link of document.querySelectorAll('a[href="../../"]')) {
      link.href=url.href;
      link.addEventListener('click',e=>{
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button!==0) return;
        try { sessionStorage.setItem('lv:resume',JSON.stringify({...entry,time:Date.now()})); } catch {}
      });
    }
  } catch {}
})();
