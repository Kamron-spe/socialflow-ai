/* SocialFlow AI — Pricing CSS (RGB selected border, limits, responsive grid) */
(function () {
  'use strict';
  const SF = window.SF;
  const css = `
.plan { transition: border-color .25s var(--ease), box-shadow .25s var(--ease), transform .25s var(--ease); }
.plan.selected { border-color: transparent; }
.plan.selected::before { content: ""; position: absolute; inset: -1.5px; border-radius: inherit; padding: 1.5px; background: var(--rgb); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude; animation: rgbspin 4s linear infinite; pointer-events: none; z-index: 2; filter: drop-shadow(0 0 8px rgba(140, 244, 91, .55)); }
.plan.selected { box-shadow: 0 0 0 1px rgba(140, 244, 91,.45), 0 24px 60px rgba(67, 184, 47,.28); transform: translateY(-2px); }
.plan:hover { border-color: var(--border3); }
.plan .plan-cta { margin-top: auto; width: 100%; }
.plan ul { flex: 1 1 auto; }
.plan-limits { display: flex; flex-direction: column; gap: 4px; padding: 8px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); margin: 6px 0; }
.plan-limits .kv { padding: 2px 0; font-size: 12.5px; }
.plan-limits .kv span { color: var(--muted); }
.plan-limits .kv strong { color: var(--text); }
.billing-plans { display: grid; gap: 14px; grid-template-columns: repeat(4, minmax(0, 1fr)); align-items: stretch; }
@media (max-width: 1080px) { .billing-plans { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 560px) { .billing-plans { grid-template-columns: 1fr; } }
.demo-phone .bubble { max-width: 86%; padding: 9px 12px; border-radius: 14px; font-size: 13px; }
.demo-phone .bubble.demo-bubble { animation: demoBubbleIn 2s var(--ease) both; }
@keyframes demoBubbleIn { 0% { opacity: 0; transform: translateY(14px) scale(.96); filter: blur(6px); } 60% { filter: blur(0); } 100% { opacity: 1; transform: none; filter: blur(0); } }
.btn.is-loading { position: relative; color: transparent; }
.btn.is-loading::after { content: ""; position: absolute; width: 16px; height: 16px; border: 2px solid rgba(255,255,255,.35); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
`;
  if (!document.getElementById('pricing-css-inj')) {
    const st = document.createElement('style');
    st.id = 'pricing-css-inj';
    st.textContent = css;
    document.head.appendChild(st);
  }
})();
