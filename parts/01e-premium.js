/* PREMIUM v7 — scroll indikatori, bo‘lim indikatori, sokin pauza */
(() => {
  'use strict';
  const docEl = document.documentElement;
  const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isReduced = () => !!(reduced && reduced.matches);

  /* 1. Sahifa scroll indikatori: yupqa RGB chiziq */
  const bar = document.createElement('div');
  bar.className = 'sf-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  let raf = 0;
  const paint = () => {
    raf = 0;
    const max = docEl.scrollHeight - window.innerHeight;
    const p = max > 40 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.setProperty('--sf-p', p.toFixed(4));
    bar.classList.toggle('on', p > 0.005 && p < 0.995);
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  paint();

  /* 2. Navigatsiya indikatori: ko‘rinib turgan bo‘lim nomi */
  const links = () => Array.from(document.querySelectorAll('.nav-links a[href^="#"]'))
    .filter((a) => !(a.getAttribute('href') || '').startsWith('#/'));
  let current = '';
  const mark = (id) => {
    if (id === current) return;
    current = id;
    links().forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  };
  const spy = () => {
    const ls = links();
    if (!ls.length) { current = ''; return; }
    const line = window.innerHeight * 0.32;
    let best = '';
    ls.forEach((a) => {
      const t = document.getElementById((a.getAttribute('href') || '').slice(1));
      if (!t) return;
      const r = t.getBoundingClientRect();
      if (r.top <= line && r.bottom > 0) best = t.id;
    });
    mark(best);
  };
  let spyRaf = 0;
  window.addEventListener('scroll', () => { if (!spyRaf) spyRaf = requestAnimationFrame(() => { spyRaf = 0; spy(); }); }, { passive: true });
  const refresh = () => { mark(''); current = '#'; spy(); };
  window.addEventListener('hashchange', () => setTimeout(refresh, 120));
  document.addEventListener('click', () => setTimeout(refresh, 400), { passive: true });
  refresh();

  /* 2b. Imkoniyatlar kartalari: ikkita BorderBeam nuri (offset 50%) */
  const BEAM = ['#84fab0', '#8fd3f4', '#0000'];
  const beamGradient = 'linear-gradient(to left, ' + BEAM.join(', ') + ')';
  const mountBeams = () => {
    document.querySelectorAll('.card.feat').forEach((card) => {
      if (card.querySelector(':scope > .sf-beam')) return;
      const wrap = document.createElement('span');
      wrap.className = 'sf-beam';
      wrap.setAttribute('aria-hidden', 'true');
      wrap.style.setProperty('--gradient', beamGradient);
      wrap.style.setProperty('--size', '200px');
      wrap.style.setProperty('--beam-dur', '6s');
      for (let i = 0; i < 2; i += 1) {
        const beam = document.createElement('i');
        /* ikkinchi nur yarim davr orqaga suriladi = offset 50 */
        beam.style.setProperty('--beam-delay', i === 0 ? '0s' : '-3s');
        wrap.appendChild(beam);
      }
      card.appendChild(wrap);
    });
  };
  mountBeams();
  const prevReveals = window.initReveals;
  if (typeof prevReveals === 'function' && !prevReveals.__sfBeam) {
    const wrapped = function () {
      const out = prevReveals.apply(this, arguments);
      mountBeams();
      return out;
    };
    wrapped.__sfBeam = true;
    window.initReveals = wrapped;
  }
  const rootEl = document.getElementById('app') || document.getElementById('root');
  if (rootEl && window.MutationObserver) {
    let beamRaf = 0;
    new MutationObserver(() => {
      if (beamRaf) return;
      beamRaf = requestAnimationFrame(() => { beamRaf = 0; mountBeams(); });
    }).observe(rootEl, { childList: true, subtree: true });
  }

  /* 3. Ko‘rinmas tab: harakat to‘xtaydi, qaytganda davom etadi */
  document.addEventListener('visibilitychange', () => {
    docEl.classList.toggle('sf-paused', document.hidden);
  });

  /* 4. Sensorli ekranda bosish javobi: 150 ms "pressed" holati */
  if (!isReduced()) {
    document.addEventListener('pointerdown', (e) => {
      const t = e.target.closest && e.target.closest('.card.feat, .step-card, .integration, .plan');
      if (!t) return;
      t.classList.add('sf-press');
      setTimeout(() => t.classList.remove('sf-press'), 170);
    }, { passive: true });
  }
})();
