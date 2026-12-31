(() => {
  const views = [...document.querySelectorAll('.view')];
  const back = document.querySelector('.back');
  const where = document.querySelector('.where');
  const wipe = document.querySelector('.wipe');
  const names = { top: 'Навигация', general: 'Правила', cleanings: 'Чистки', norm: 'Норма' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null;
  let timers = [];

  const keyFromHash = () => {
    const k = location.hash.slice(1).replace('-card', '');
    return names[k] ? k : 'top';
  };
  function show(key) {
    views.forEach(v => { v.hidden = v.dataset.view !== key; });
    current = key;
    back.hidden = key === 'top';
    where.textContent = names[key];
    document.querySelectorAll('.bar a').forEach(a => {
      if (a.hash.slice(1) === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    scrollTo(0, 0);
  }
  function go() {
    const key = keyFromHash();
    timers.forEach(clearTimeout);
    wipe.classList.remove('on');
    if (key === current) return;
    if (current === null || calm.matches) { show(key); return; }
    wipe.querySelector('b').textContent = names[key] === 'Навигация' ? 'Флуд' : names[key];
    void wipe.offsetWidth;
    wipe.classList.add('on');
    timers = [setTimeout(() => show(key), 300), setTimeout(() => wipe.classList.remove('on'), 720)];
  }
  addEventListener('hashchange', go);
  go();

  // Свайп влево и вправо листает разделы.
  const order = ['top', 'general', 'cleanings', 'norm'];
  let x = 0, y = 0;
  addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const next = order[order.indexOf(current) + (dx < 0 ? 1 : -1)];
    if (next) location.hash = next;
  }, { passive: true });

  // Параллакс только для мыши на большом экране.
  if (matchMedia('(min-width: 901px) and (hover: hover)').matches && !calm.matches) {
    let frame = 0;
    addEventListener('pointermove', e => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const root = document.querySelector('.view:not([hidden])');
        root.style.setProperty('--mx', `${(e.clientX / innerWidth - .5) * -18}px`);
        root.style.setProperty('--my', `${(e.clientY / innerHeight - .5) * -12}px`);
      });
    }, { passive: true });
  }
})();
