// Featured game switcher in the hero.
{
  const hero = document.querySelector('.hero');
  const arts = [...hero.querySelectorAll('.stage img')];
  const infos = [...hero.querySelectorAll('.info')];
  const picks = [...hero.querySelectorAll('.pick button:not(.pause)')];
  const pause = document.getElementById('pause');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EVERY = 7000;
  let now = 0, timer = 0, playing = !calm.matches, held = false;

  const load = i => {
    const img = arts[i];
    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
  };

  const show = i => {
    now = (i + picks.length) % picks.length;
    load(now);
    arts.forEach((a, n) => { a.classList.toggle('on', n === now); a.setAttribute('aria-hidden', n !== now); });
    infos.forEach((a, n) => a.classList.toggle('on', n === now));
    picks.forEach((b, n) => b.setAttribute('aria-pressed', n === now));
    hero.style.setProperty('--c', infos[now].dataset.c);
  };

  const run = () => {
    clearInterval(timer);
    if (playing && !held && !document.hidden) timer = setInterval(() => show(now + 1), EVERY);
  };

  const setPlaying = on => {
    playing = on;
    pause.classList.toggle('off', !on);
    pause.setAttribute('aria-label', on ? 'Pause the slideshow' : 'Play the slideshow');
    run();
  };

  picks.forEach((b, i) => b.addEventListener('click', () => { show(i); setPlaying(false); }));
  pause.addEventListener('click', () => setPlaying(!playing));

  // Hold still while someone is reading or using the controls.
  const dock = hero.querySelector('.dock');
  const hold = on => () => { held = on; run(); };
  dock.addEventListener('mouseenter', hold(true));
  dock.addEventListener('mouseleave', hold(false));
  dock.addEventListener('focusin', hold(true));
  dock.addEventListener('focusout', hold(false));
  document.addEventListener('visibilitychange', run);

  // Swipe on phones.
  let x = null;
  const stage = hero.querySelector('.stage');
  stage.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x === null) return;
    const d = e.changedTouches[0].clientX - x;
    x = null;
    if (Math.abs(d) > 45) { show(now + (d < 0 ? 1 : -1)); setPlaying(false); }
  });

  show(0);
  setPlaying(playing);
  addEventListener('load', () => arts.forEach((_, i) => load(i)));
}
