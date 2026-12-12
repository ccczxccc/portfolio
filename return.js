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
    history.replaceState({...history.state,portfolio:entry},'');
    for (const link of document.querySelectorAll('a[href="../../"]')) {
      link.href=url.href;
      link.addEventListener('click',e=>{
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button!==0) return;
        try { sessionStorage.setItem('lv:resume',JSON.stringify({...entry,time:Date.now()})); } catch {}
      });
    }
  } catch {}
})();
