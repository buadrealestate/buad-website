/* BUAD — Al Jumum phases (jumum.html -> /jumum/ + /smartface/): four image panels, one open at a time.
   CEO 2026-12-10: the open phase shows its components one by one (photo + chip lit, 2.6 s each), then the next phase opens.
   Pointing at a chip shows that component and holds it; leaving carries on. A tap shows it and carries on after a pause.
   Hovering or tapping a panel opens it. Built by _work/redesign/phases_photos_1210.py (photos per chip). */
(() => {
  'use strict';
  const box = document.getElementById('phx');
  if (!box) return;
  const STEP = 2600, PAUSE = 7000;
  const panels = [...box.querySelectorAll('.phx__panel')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let k = 0, c = 0, timer = 0, visible = false, held = false, wait = 0;
  const rail = document.getElementById('phr'), stops = rail ? [...rail.querySelectorAll('.phr__st')] : [];
  const parts = p => ({ pics: [...p.querySelectorAll('.phx__img')], tags: [...p.querySelectorAll('.phx__tags li')] });
  function comp(j) {
    c = j;
    const { pics, tags } = parts(panels[k]);
    pics.forEach((m, i) => m.classList.toggle('is-on', i === j));
    tags.forEach((t, i) => t.classList.toggle('is-cur', i === j));
  }
  function open(i, j = 0) {
    if (i !== k || !panels[i].classList.contains('is-open')) {
      k = i;
      panels.forEach((p, n) => { p.classList.toggle('is-open', n === i); p.setAttribute('aria-expanded', n === i); });
      if (rail) { rail.style.setProperty('--p', (i / (stops.length - 1)).toFixed(3)); stops.forEach((st, n) => { st.classList.toggle('is-on', n <= i); st.classList.toggle('is-cur', n === i); }); }
      const bar = panels[i].querySelector('.phx__bar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    }
    comp(j);
  }
  function step() {
    const n = parts(panels[k]).pics.length;
    if (c + 1 < n) comp(c + 1); else open((k + 1) % panels.length);
  }
  function run(delay) {
    clearTimeout(timer);
    const auto = visible && !held && !reduce;
    box.classList.toggle('is-auto', auto && !delay);
    if (auto) timer = setTimeout(() => { box.classList.add('is-auto'); step(); run(); }, delay || STEP);
  }
  const tapped = () => { run(PAUSE); };      // a tap shows its choice, then the show carries on by itself
  stops.forEach((st, i) => st.querySelector('button').addEventListener('click', () => { open(i); tapped(); }));
  panels.forEach((p, i) => {
    if (fine) p.addEventListener('pointerenter', () => { held = true; if (i !== k) open(i); run(); });
    p.addEventListener('click', e => { if (!e.target.closest('.phx__tags li')) { if (i !== k) open(i); tapped(); } });
    p.addEventListener('focus', () => { if (i !== k) open(i); });
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); tapped(); } });
    parts(p).tags.forEach((t, j) => {
      if (fine) { t.addEventListener('pointerenter', () => { held = true; open(i, j); run(); });
                  t.addEventListener('pointerleave', () => { held = false; run(); }); }
      t.addEventListener('click', e => { e.stopPropagation(); open(i, j); if (!fine) tapped(); });
    });
  });
  if (fine) box.addEventListener('pointerleave', () => { held = false; run(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: .35 }).observe(box);
  open(0);
})();
