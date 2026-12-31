(() => {
  const space = document.querySelector('.home-photo-space');
  if (!space) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 700px), (max-height: 500px)');
  const sources = [...space.querySelectorAll('.ambient-shot img')].map(i => i.src);
  const field = document.createElement('div');
  field.className = 'hang-field';
  field.setAttribute('aria-hidden', 'true');
  space.appendChild(field);
  space.classList.add('hang-on');

  // Телефон: лёгкая гирлянда из снимков над карточками, без физики и размытия.
  if (compact.matches) {
    field.classList.add('hang-field--phone');
    [[10,26,66],[30,48,70],[50,22,64],[70,52,70],[90,30,66]].forEach(([x, y, w], i) => {
      const el = document.createElement('div');
      el.className = 'hang hang--phone';
      el.style.cssText = `left:${x}%;top:${y}px;--w:${w}px;--t:${y + 8}px;animation-delay:${-i * 1.3}s`;
      el.innerHTML = `<div class="hang__thread"></div><div class="hang__card"><img src="${sources[i % sources.length]}" alt="" loading="lazy"></div>`;
      field.appendChild(el);
    });
    return;
  }

  // x %, y %, ширина px, глубина px, стиль
  const layout = [
    [5,20,150,0,'blur'], [95,16,145,0,'a'],
    [36,14,100,-40,'b'], [64,40,108,-30,'b'], [12,60,110,-40,'b'], [88,60,112,-40,'b'],
    [36,58,88,-80,'c'], [64,6,86,-90,'b'], [22,3,82,-100,'c'], [78,4,90,-80,'c'],
    [2,62,86,-100,'c'], [98,64,82,-110,'c'], [50,2,76,-140,'c'], [11,6,72,-140,'b'],
    [89,3,70,-150,'c'], [34,36,70,-160,'c'], [66,70,74,-140,'c'], [3,40,66,-170,'c'],
    [97,40,64,-180,'b'], [28,72,70,-160,'b'], [72,26,62,-190,'c'], [44,74,66,-180,'c']
  ];
  const bodies = [];
  const body = (el, extra) => {
    const b = { el, a: 0, va: 0, y: 0, vy: 0, r: 0, vr: 0, phase: Math.random() * 6.3, last: 0, ...extra };
    bodies.push(b);
    return b;
  };
  const push = (b, x = 0, power = 1) => {
    if (calm.matches || performance.now() - b.last < 350) return;
    b.last = performance.now();
    const side = x < b.el.getBoundingClientRect().left + b.el.offsetWidth / 2 ? 1 : -1;
    b.va += side * 38 * power; b.vy += 190 * power; b.vr += side * 130 * power;
  };
  const listen = (target, b, power) => {
    target.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') push(b, e.clientX, power * .6); });
    target.addEventListener('pointerdown', e => { b.last = 0; push(b, e.clientX, power); });
  };

  layout.forEach(([x, y, w, z, kind], i) => {
    const el = document.createElement('div');
    el.className = `hang hang--${kind}${i > 9 ? ' hang--small-hide' : ''}`;
    el.style.cssText = `left:${x}%;top:${y}%;--w:${w}px`;
    el.innerHTML = `<div class="hang__thread"></div><div class="hang__card"><img src="${sources[i % sources.length]}" alt=""></div>`;
    field.appendChild(el);
    const b = body(el, { z, thread: el.firstChild, amp: 1 });
    listen(el.lastChild, b, 1);
  });
  space.querySelectorAll('.photo-card-shell').forEach(el => {
    listen(el, body(el, { main: true, amp: .55 }), .55);
  });

  const measure = () => bodies.forEach(b => {
    if (b.main) return;
    b.top = b.el.offsetTop + 8;
    b.el.style.setProperty('--t', `${b.top}px`);
    b.el.style.transformOrigin = `50% ${-b.top}px`;
  });
  new ResizeObserver(measure).observe(space);

  let prev = performance.now();
  const tick = now => {
    const dt = Math.min((now - prev) / 1000, .033);
    prev = now;
    requestAnimationFrame(tick);
    if (!space.closest('.screen').classList.contains('is-active')) return;
    bodies.forEach(b => {
      // пружины: качание, растяжение нити и кручение
      b.va += (-22 * b.a - 1.5 * b.va) * dt; b.a += b.va * dt;
      b.vy += (-70 * b.y - 3.2 * b.vy) * dt; b.y += b.vy * dt;
      b.vr += (-14 * b.r - 1.7 * b.vr) * dt; b.r += b.vr * dt;
      const idle = calm.matches || (b.main && (b.el.classList.contains('is-open') || compact.matches)) ? 0 : Math.sin(now / 1400 + b.phase);
      const open = b.main && b.el.classList.contains('is-open');
      // открытая карточка замирает, чтобы по меню было легко попасть
      const still = open ? 0 : 1;
      const angle = (b.a * b.amp + idle * 1.1) * still;
      const twist = (b.r + idle * 7) * still;
      const lift = b.y * b.amp * still;
      if (b.main) {
        b.el.style.transform = compact.matches
          ? `perspective(800px) rotateY(${twist * .8}deg)`
          : `translateY(${lift}px) rotateZ(${angle * .7}deg) rotateY(${twist}deg)`;
      } else {
        b.el.style.transform = `translate3d(0,${lift}px,${b.z}px) rotateZ(${angle}deg) rotateY(${twist * 1.6}deg)`;
        b.thread.style.height = `${b.top}px`;
      }
    });
  };
  requestAnimationFrame(tick);
})();
