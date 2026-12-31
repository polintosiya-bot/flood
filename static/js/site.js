(() => {
  const screens = [...document.querySelectorAll('[data-screen]')];
  const dots = [...document.querySelectorAll('.page-dot')];
  const progressLabel = document.getElementById('progress-label');
  const progressFill = document.getElementById('progress-fill');
  const prev = document.querySelector('.control-prev');
  const next = document.querySelector('.control-next');
  const navFilms = [...document.querySelectorAll('[data-nav-film]')];
  const photoCards = [...document.querySelectorAll('[data-photo-card]')];
  let current = 1;
  let isTransitioning = false;
  let pending = null;
  const names = ['', 'Общие правила', 'Чистки', 'Норма'];
  const sectionName = document.getElementById('section-name');
  const homeName = sectionName?.textContent;
  dots.forEach((dot, i) => { const n = names[i] || 'Главная'; dot.title = n; dot.setAttribute('aria-label', n); });
  if (prev) prev.disabled = true;

  // Look for the user's custom wordmark when it is added to static/images.
  const logoUrl = document.body.dataset.logo;
  const imageCandidates = logoUrl ? [logoUrl] : [];
  document.querySelectorAll('[data-brand-image]').forEach((img) => {
    let candidate = 0;
    const tryNext = () => {
      if (candidate >= imageCandidates.length) {
        img.classList.add('is-missing');
        if (img.closest('.topbar-brand')) img.closest('.topbar-brand').classList.remove('has-image');
        if (img.closest('.home-brand-art')) document.getElementById('home-logo-fallback')?.classList.remove('is-hidden');
        return;
      }
      img.src = imageCandidates[candidate++];
    };
    img.addEventListener('load', () => {
      img.classList.add('is-loaded');
      if (img.closest('.topbar-brand')) img.closest('.topbar-brand').classList.add('has-image');
      if (img.closest('.home-brand-art')) document.getElementById('home-logo-fallback')?.classList.add('is-hidden');
    });
    img.addEventListener('error', tryNext);
    tryNext();
  });

  function closeFilms(except = null) {
    navFilms.forEach((film) => {
      if (film === except) return;
      film.classList.remove('is-open');
      const button = film.querySelector('.nav-film__trigger');
      const menu = film.querySelector('.nav-film__menu');
      button?.setAttribute('aria-expanded', 'false');
      menu?.setAttribute('aria-hidden', 'true');
      if (menu) menu.inert = true;
    });
  }

  function setPhotoCardOpen(card, open) {
    if (!card) return;
    card.classList.toggle('is-open', open);
    const trigger = card.querySelector('[data-photo-trigger]');
    const sheet = card.querySelector('.photo-card__sheet');
    trigger?.setAttribute('aria-expanded', String(open));
    if (sheet) {
      sheet.setAttribute('aria-hidden', String(!open));
      sheet.inert = !open;
    }
    const row = card.closest('.photo-card-row');
    if (row) row.classList.toggle('has-open-card', Boolean(row.querySelector('.photo-card-shell.is-open')));
  }
  function closePhotoCards(except = null) {
    photoCards.forEach(card => {
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (card !== except && !(fine && (card.matches(':hover') || card.contains(document.activeElement)))) {
        setPhotoCardOpen(card, false);
      }
    });
  }
  photoCards.forEach((shell, index) => {
    const trigger = shell.querySelector('[data-photo-trigger]');
    const imageCard = shell.querySelector('.photo-card');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    shell.style.setProperty('--rest-rotation', `${[-3.4, 2.2, -1.7][index % 3]}deg`);

    trigger?.addEventListener('click', () => {
      if (finePointer) {
        // On desktop, hovering reveals the paper menu; click pins it open.
        setPhotoCardOpen(shell, true);
      } else {
        const opening = !shell.classList.contains('is-open');
        closePhotoCards(shell);
        setPhotoCardOpen(shell, opening);
        if (!opening) trigger.blur();
      }
    });

    shell.addEventListener('mouseenter', () => {
      if (finePointer) {
        closePhotoCards(shell);
        setPhotoCardOpen(shell, true);
      }
    });
    shell.addEventListener('mouseleave', () => {
      if (finePointer && !shell.contains(document.activeElement)) setPhotoCardOpen(shell, false);
    });
    shell.addEventListener('focusin', (event) => {
      // Касание открывает меню через click; focusin нужен только для клавиатуры.
      if (!event.target.matches(':focus-visible')) return;
      closePhotoCards(shell);
      setPhotoCardOpen(shell, true);
    });
    shell.addEventListener('focusout', (event) => {
      if (!shell.contains(event.relatedTarget) && !shell.matches(':hover')) setPhotoCardOpen(shell, false);
    });

    if (imageCard && finePointer) {
      imageCard.addEventListener('pointermove', (event) => {
        const rect = imageCard.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        imageCard.style.setProperty('--tilt-x', `${(0.5 - y) * 9}deg`);
        imageCard.style.setProperty('--tilt-y', `${(x - 0.5) * 11}deg`);
        imageCard.style.setProperty('--shine-x', `${x * 100}%`);
        imageCard.style.setProperty('--shine-y', `${y * 100}%`);
      });
      imageCard.addEventListener('pointerleave', () => {
        imageCard.style.setProperty('--tilt-x', '0deg');
        imageCard.style.setProperty('--tilt-y', '0deg');
        imageCard.style.setProperty('--shine-x', '50%');
        imageCard.style.setProperty('--shine-y', '40%');
      });
    }
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-photo-card]')) closePhotoCards();
  });
  navFilms.forEach((film) => {
    const button = film.querySelector('.nav-film__trigger');
    const menu = film.querySelector('.nav-film__menu');
    button.addEventListener('click', () => {
      const opening = !film.classList.contains('is-open');
      closeFilms(film);
      film.classList.toggle('is-open', opening);
      button.setAttribute('aria-expanded', String(opening));
      menu.setAttribute('aria-hidden', String(!opening));
      menu.inert = !opening;
    });
    film.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        closeFilms(film);
        film.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
        menu.setAttribute('aria-hidden', 'false');
        menu.inert = false;
      }
    });
    film.addEventListener('mouseleave', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        film.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
        menu.setAttribute('aria-hidden', 'true');
        menu.inert = true;
      }
    });
    film.addEventListener('focusin', () => {
      film.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      menu.setAttribute('aria-hidden', 'false');
      menu.inert = false;
    });
    film.addEventListener('focusout', (event) => {
      if (!film.contains(event.relatedTarget)) {
        film.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
        menu.setAttribute('aria-hidden', 'true');
        menu.inert = true;
      }
    });
  });

  // Кнопка «назад»: возвращает на уровень выше.
  const backBtn = document.querySelector('[data-back]');
  const wipe = document.querySelector('.wipe');
  const parentOf = () => 1;
  const slugs = ['top', 'general', 'cleanings', 'norm'];
  const fromHash = () => Math.max(1, slugs.indexOf(location.hash.slice(1).replace('-card', '')) + 1);
  function updateBack() {
    if (!backBtn) return;
    backBtn.hidden = current === 1;
    backBtn.querySelector('span').textContent = 'К разделам';
  }
  backBtn?.addEventListener('click', () => go(parentOf()));

  // Переход: шторка закрывает экран, под ней меняется страница.
  let busy = false;
  let queued = null;
  function go(number, updateHash = true) {
    const target = Math.min(4, Math.max(1, Number(number) || 1));
    if (busy) { queued = [target, updateHash]; return; }
    if (target === current) return;
    if (!wipe || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setScreen(target, updateHash); return; }
    busy = true;
    wipe.querySelector('b').textContent = target === 1 ? 'BASTION' : names[target - 1];
    wipe.classList.toggle('is-reverse', target < current);
    wipe.classList.add('is-on');
    window.setTimeout(() => setScreen(target, updateHash), 330);
    window.setTimeout(() => {
      wipe.classList.remove('is-on');
      busy = false;
      if (queued) { const [n, h] = queued; queued = null; go(n, h); }
    }, 800);
  }

  function setScreen(number, updateHash = true) {
    const target = Math.min(4, Math.max(1, Number(number) || 1));
    if (target === current && document.querySelector(`[data-screen="${target}"]`)?.classList.contains('is-active')) {
      closeFilms();
      return;
    }
    if (isTransitioning) { pending = [target, updateHash]; return; }
    isTransitioning = true;
    document.body.classList.remove('is-switching');
    void document.body.offsetWidth;
    document.body.classList.add('is-switching');
    window.setTimeout(() => document.body.classList.remove('is-switching'), 760);
    closeFilms();
    photoCards.forEach(card => setPhotoCardOpen(card, false));
    const old = screens.find(s => Number(s.dataset.screen) === current);
    const nextScreen = screens.find(s => Number(s.dataset.screen) === target);
    if (!nextScreen) { isTransitioning = false; return; }
    if (old) {
      old.classList.remove('is-active');
      old.classList.add('is-leaving');
      old.setAttribute('aria-hidden', 'true');
      old.inert = true;
      window.setTimeout(() => old.classList.remove('is-leaving'), 650);
    }
    nextScreen.inert = false;
    nextScreen.setAttribute('aria-hidden', 'false');
    // Reset each page's internal scroll so it opens at the top.
    nextScreen.querySelectorAll('.screen-inner, .text-vessel, .role-gallery, .rules-scroll').forEach(el => { el.scrollTop = 0; });
    requestAnimationFrame(() => nextScreen.classList.add('is-active'));
    current = target;
    updateBack();
    document.body.classList.add('has-moved');
    dots.forEach(dot => {
      const active = Number(dot.dataset.goSlide) === current;
      dot.classList.toggle('is-current', active);
      if (active) dot.setAttribute('aria-current', 'page');
      else dot.removeAttribute('aria-current');
    });
    if (progressLabel) progressLabel.textContent = `${String(current).padStart(2,'0')} / 04`;
    if (progressFill) progressFill.style.width = `${current / 4 * 100}%`;
    if (prev) prev.disabled = current === 1;
    if (next) next.disabled = current === 4;
    document.body.dataset.currentScreen = String(current);
    if (sectionName) sectionName.textContent = names[current - 1] || homeName;
    if (nextScreen) nextScreen.scrollTop = 0;
    if (updateHash && location.hash !== `#${slugs[current - 1]}`) history.pushState({ screen: current }, '', `#${slugs[current - 1]}`);
    window.setTimeout(() => {
      isTransitioning = false;
      if (pending) { const [n, h] = pending; pending = null; setScreen(n, h); }
    }, 660);
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-go-slide]');
    if (link) {
      event.preventDefault();
      go(link.dataset.goSlide);
    }
    const step = event.target.closest('[data-step]');
    if (step) go(current + Number(step.dataset.step));
  });
    window.addEventListener('popstate', () => go(fromHash(), false));
  if (fromHash() > 1) setScreen(fromHash(), false);

  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = event.target?.tagName?.toLowerCase();
    if (['input','textarea','select'].includes(tag) || event.target?.isContentEditable) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); go(current + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(current - 1); }
    if (!['PageDown', 'PageUp', 'Home'].includes(event.key)) return;
    // Сначала прокручиваем текст и только потом меняем экран.
    event.preventDefault();
    const active = document.querySelector('.screen.is-active');
    const box = [active, ...active.querySelectorAll('.text-vessel, .role-gallery, .rules-scroll')]
      .find(el => el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflowY !== 'visible' && getComputedStyle(el).overflowY !== 'hidden');
    if (event.key === 'Home') {
      if (box && box.scrollTop > 0) box.scrollTop = 0; else go(1);
      return;
    }
    const dir = event.key === 'PageDown' ? 1 : -1;
    const canScroll = box && (dir > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 2 : box.scrollTop > 0);
    if (canScroll) box.scrollBy({ top: dir * box.clientHeight * 0.85 });
    else go(current + dir);
  });

  // Horizontal swipe changes page; vertical reading remains inside each text panel.
  let touchStartX = 0, touchStartY = 0;
  document.addEventListener('touchstart', event => {
    if (!event.touches.length) return;
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', event => {
    if (!event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.35) go(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // A subtle snowfall layer; no external image or library required.
  const snowfield = document.getElementById('snowfield');
  if (snowfield && !window.matchMedia('(max-width: 900px), (pointer: coarse)').matches) {
    const count = window.matchMedia('(max-width: 700px)').matches ? 24 : 42;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('i');
      flake.className = 'snowflake';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty('--duration', `${10 + Math.random() * 16}s`);
      flake.style.setProperty('--delay', `${-Math.random() * 24}s`);
      flake.style.setProperty('--sway', `${-35 + Math.random() * 70}px`);
      flake.style.setProperty('--opacity', `${.18 + Math.random() * .52}`);
      flake.style.width = `${1 + Math.random() * 2.3}px`;
      flake.style.height = flake.style.width;
      snowfield.appendChild(flake);
    }
  }

  // Touch fallback: the first tap opens the film's sub-navigation; another tap selects a destination.
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
    document.querySelectorAll('.nav-film__trigger').forEach(btn => btn.setAttribute('aria-label', `${btn.querySelector('strong')?.textContent || 'Раздел'} — открыть подразделы`));
  }
  document.querySelectorAll('.rule-entry').forEach(entry => {
    entry.addEventListener('toggle', () => entry.classList.toggle('is-open', entry.open));
  });
})();
