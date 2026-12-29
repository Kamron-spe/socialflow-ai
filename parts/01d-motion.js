/* Global idle motion — 2 s tegilmasa sayt jonlanadi */
/* ---------- global idle: 2 s tegilmasa butun sayt sekin jonlanadi ----------
   Tegilganda harakat to‘xtaydi va elementlar o‘z joyiga qaytadi. */
(() => {
  const docEl = document.documentElement;
  const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const vars = ['--amb-a', '--amb-b', '--amb-c'];
  let idleTimer = 0;
  let ticker = 0;
  const stop = () => {
    if (ticker) { clearInterval(ticker); ticker = 0; }
    vars.forEach((v) => docEl.style.setProperty(v, '0'));
  };
  const start = () => {
    if (ticker || (reduced && reduced.matches)) return;
    vars.forEach((v) => docEl.style.setProperty(v, '1'));
    let i = 0;
    ticker = setInterval(() => {
      if (document.hidden) return;
      i += 1;
      const v = vars[i % vars.length];
      docEl.style.setProperty(v, docEl.style.getPropertyValue(v) === '1' ? '0' : '1');
    }, 2400);
  };
  const wake = () => {
    docEl.classList.remove('sf-idle');
    stop();
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { docEl.classList.add('sf-idle'); start(); }, 2000);
  };
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'touchmove', 'scroll', 'focusin'].forEach((ev) => {
    window.addEventListener(ev, wake, { passive: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { docEl.classList.remove('sf-idle'); stop(); } else wake();
  });
  wake();
})();
