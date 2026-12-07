(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm) document.documentElement.classList.add('js');

  // Menu
  const bar = $('.bar'), burger = $('.burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.documentElement.classList.toggle('locked', open); // the page stays still behind the menu
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  // A tap outside, tabbing past the last link or a wider window also closes it
  const isOpen = () => menu.classList.contains('open');
  document.addEventListener('click', e => {
    if (isOpen() && !bar.contains(e.target)) { e.preventDefault(); e.stopPropagation(); setMenu(false); }
  }, true);
  bar.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !bar.contains(e.relatedTarget)) setMenu(false); });
  matchMedia('(min-width: 1041px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  // Logo tab shrinks on scroll; roots grow as you read "How We Work"
  const how = $('.how'), roots = $('.roots'), actions = $('.actions');
  const onScroll = () => {
    bar.classList.toggle('scrolled', scrollY > 40);
    // On small screens the bar offers contact once the hero buttons are out of sight
    bar.classList.toggle('past', actions.getBoundingClientRect().bottom < bar.offsetHeight);
    if (calm) return;
    const r = how.getBoundingClientRect();
    const p = (innerHeight * 0.8 - r.top) / (r.height * 0.9);
    roots.style.setProperty('--p', Math.min(1, Math.max(0.12, p)).toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Highlight the section being read
  const links = $$('#menu a:not(.btn)');
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    const link = links.find(a => a.hash === '#' + e.target.id);
    if (e.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }), { root: document, rootMargin: '-45% 0px -54% 0px' });
  links.forEach(a => spy.observe($(a.hash)));

  // Plants grow once; numbers count up once. The HTML always holds the final value.
  const once = (els, fn, threshold) => {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); }
    }), { threshold });
    els.forEach(el => io.observe(el));
  };
  once($$('.seasons'), el => el.classList.add('in'), 0.15);
  if (!calm) once($$('[data-count]'), el => {
    const text = el.textContent, [, pre, num, post] = text.match(/^(\D*)(\d+)(.*)$/);
    const t0 = performance.now();
    const step = t => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1100));
      el.textContent = k < 1 ? pre + Math.round(num * (1 - 0.35 * (1 - k) ** 3)) + post : text;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, 0.6);

  // Client logos: a second copy of each row makes the loop seamless
  if (!calm) $$('.lane').forEach(lane => {
    const copy = lane.firstElementChild.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    lane.append(copy);
  });
  const pause = $('.pause');
  pause.addEventListener('click', () => {
    const on = $('.clients').classList.toggle('paused');
    pause.setAttribute('aria-pressed', on);
  });

  // Phones: bios start folded, and all four client quotes share one sliding row
  const phone = matchMedia('(max-width: 620px)'), proof = $('.proof'), quotes = $('.quotes'), more = $$('.big, .plain');
  const fit = () => {
    $$('.bio').forEach(d => { d.open = !phone.matches; });
    (phone.matches ? proof : quotes).append(...more);
  };
  phone.addEventListener('change', fit);
  fit();

  // Client videos: starting one pauses the others
  const videos = $$('.feature video, .videos video');
  videos.forEach(v => v.addEventListener('play', () => videos.forEach(o => { if (o !== v) o.pause(); })));
  // Some videos rest on a clear frame further in; the first play starts from the beginning
  videos.filter(v => 'fromStart' in v.dataset).forEach(v => {
    const rest = parseFloat(v.src.split('#t=')[1]);
    v.addEventListener('play', () => { if (Math.abs(v.currentTime - rest) < 0.5) v.currentTime = 0; }, { once: true });
  });

  // Hero clip plays its five seconds once, then again when the card is hovered or focused
  const peek = $('.peek'), clip = $('.peek video');
  const roll = () => clip.play().catch(() => {});
  if (!calm) {
    once([clip], roll, 0.6);
    ['mouseenter', 'focus'].forEach(t => peek.addEventListener(t, roll));
  }

  // Contact form is a demo: nothing leaves the page
  $('.talk').addEventListener('submit', e => {
    e.preventDefault();
    $('[role=status]', e.target).textContent = 'Thanks! This is a prototype, so nothing was sent.';
  });
})();
