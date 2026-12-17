(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:900px)');
  const nav = $('nav'), menu = $('.menu');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Fermer' : 'Menu';
  }
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  function dismiss(e) {
    if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false);
  }
  document.addEventListener('click', dismiss);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  mobile.addEventListener('change', () => setMenu(false));

  const root = document.documentElement;
  const rows = all('.service-row'), layers = all('.stage-image');
  const stage = $('.service-stage'), hero = $('.hero-visual'), ribbon = $('.ribbon');
  const bar = $('.progress');
  let selected = -1;
  function activate(i) {
    if (selected === i || !layers[i]) return;
    selected = i;
    rows.forEach((row,j) => {
      row.classList.toggle('active', j === i);
      layers[j].classList.toggle('active', j === i);
    });
    stage.querySelector('.stage-label').textContent = rows[i].dataset.label;
    stage.style.setProperty('--wash', ['#d5e6e4','#f1d9bd','#d4e5cb','#bedeee','#e5d6c6'][i]);
  }
  rows.forEach((row,i) => {
    row.onfocus = () => activate(i);
    row.onpointerenter = e => { if (e.pointerType === 'mouse') activate(i); };
  });
  const clamp = n => Math.min(1,Math.max(0,n));
  let queued = false;
  function draw() {
    queued = false;
    const full = root.scrollHeight - innerHeight;
    const progress = full > 0 ? clamp(scrollY / full) : 0;
    bar.style.transform = 'scaleX(' + progress + ')';
    if (!calm.matches && hero) {
      const offset = clamp(scrollY / hero.offsetHeight);
      hero.style.setProperty('--shift', 5 * offset + '%');
      hero.style.setProperty('--turn', offset * 135 + 'deg');
      ribbon.style.setProperty('--drift', -progress * 1800 + 'px');
    }
    if (!rows.length) return;
    const mid = innerHeight * (mobile.matches ? .65 : .52);
    let distance = Infinity, index = 0;
    rows.forEach((row,i) => {
      const rect = row.getBoundingClientRect();
      const delta = Math.abs(rect.top + rect.height / 2 - mid);
      if (delta < distance) { index = i; distance = delta; }
    });
    const focused = rows.indexOf(document.activeElement);
    activate(focused >= 0 && rows[focused].matches(':focus-visible') ? focused : index);
  }
  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  }
  for (const target of [stage,hero]) {
    if (!target) continue;
    target.onpointermove = e => {
      if (calm.matches || e.pointerType !== 'mouse') return;
      const r = target.getBoundingClientRect();
      target.style.setProperty('--spot-x', 100 * clamp((e.clientX-r.left)/r.width) + '%');
      target.style.setProperty('--spot-y', 100 * clamp((e.clientY-r.top)/r.height) + '%');
    };
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) if (isIntersecting) {
        target.classList.add('visible');
        observer.unobserve(target);
      }
    }, {rootMargin:'0px 0px 60px'});
    all('.reveal').forEach(node => observer.observe(node));
  }
  function mode() {
    root.classList.toggle('motion', !calm.matches && 'IntersectionObserver' in window);
    schedule();
  }
  calm.addEventListener('change',mode);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  mode();
})();