/* =========================================================
   Tender Trackers — interactions & scroll animations
   GSAP + ScrollTrigger + SplitText · Lenis smooth scroll · Lucide icons
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  if (window.lucide) lucide.createIcons();
  $('#year').textContent = new Date().getFullYear();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  /* ---------- Mobile menu ---------- */
  const menu = $('#menu');
  const menuBtn = $('#menuBtn');
  let lenis = null;
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menuBtn.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}"></i>`;
    if (window.lucide) lucide.createIcons();
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));

  /* ---------- Smooth anchor links ---------- */
  $$('[data-scroll]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || !id.startsWith('#')) return;
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    if (menu.classList.contains('is-open')) setMenu(false);
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- FAQ accordion ---------- */
  $$('.qa').forEach((qa) => {
    const answer = $('.qa__a', qa);
    $('.qa__q', qa).addEventListener('click', () => {
      const opening = !qa.classList.contains('is-open');
      $$('.qa.is-open').forEach((o) => {
        if (o === qa) return;
        o.classList.remove('is-open');
        if (hasGSAP) gsap.fromTo($('.qa__a', o), { height: $('.qa__a', o).scrollHeight }, { height: 0, duration: .5, ease: 'power3.inOut', clearProps: 'height' });
      });
      qa.classList.toggle('is-open', opening);
      if (!hasGSAP) return;
      if (opening) gsap.fromTo(answer, { height: 0 }, { height: answer.scrollHeight, duration: .6, ease: 'power3.out', clearProps: 'height' });
      else gsap.fromTo(answer, { height: answer.scrollHeight }, { height: 0, duration: .5, ease: 'power3.inOut', clearProps: 'height' });
    });
  });

  /* ---------- Contact form (front-end only) ---------- */
  const form = $('#contactForm');
  const note = $('#formNote');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach((f) => {
      let valid = f.value.trim() !== '';
      if (f.type === 'email') valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value);
      if (f.type === 'tel') valid = /^[0-9+\-\s]{10,15}$/.test(f.value);
      f.classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    note.textContent = ok ? 'Thank you! Our team will contact you shortly.' : 'Please fill all required fields correctly.';
    note.className = 'form__note ' + (ok ? 'ok' : 'err');
    if (ok) form.reset();
  });

  // Without GSAP (CDN blocked) the page still works as a static page.
  if (!hasGSAP) { $('#loader').style.display = 'none'; return; }

  gsap.registerPlugin(ScrollTrigger);
  const hasSplit = typeof window.SplitText !== 'undefined';
  if (hasSplit) gsap.registerPlugin(SplitText);

  /* ---------- Lenis smooth scroll ---------- */
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve();

  fontsReady.then(init);

  function init() {
    const split = (el, opts) => (hasSplit ? SplitText.create(el, opts) : null);

    /* ---------- Hero initial states ---------- */
    const heroSplit = split('.hero__title .line', { type: 'words,chars', mask: 'words' });
    gsap.set('.header, .pill-nav', { autoAlpha: 0 });
    gsap.set('.pill-nav', { y: 100, xPercent: -50, x: 0 });
    gsap.set('.header', { y: -40 });
    gsap.set(['.hero__tag', '.hero__sub', '.hero__ctas'], { autoAlpha: 0, y: 30 });
    gsap.set('#heroApp', { autoAlpha: 0, y: 140 });
    gsap.set('.float-card', { autoAlpha: 0, scale: .6 });
    if (heroSplit) gsap.set(heroSplit.chars, { yPercent: 120 });

    /* ---------- Preloader ---------- */
    const num = $('#loaderNum');
    const bar = $('#loaderBar');
    const counter = { v: 0 };
    const tl = gsap.timeline();
    tl.to(counter, {
      v: 100, duration: reduce ? .2 : 1.6, ease: 'power2.inOut',
      onUpdate: () => { num.textContent = Math.round(counter.v); bar.style.width = counter.v + '%'; },
    })
      .to('.loader__inner', { y: -40, autoAlpha: 0, duration: .45, ease: 'power2.in' })
      .to('#loader', { yPercent: -100, duration: .9, ease: 'power4.inOut' }, '-=.1')
      .set('#loader', { display: 'none' })
      .add(heroIntro(), '-=.55');

    function heroIntro() {
      const h = gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: () => { if (lenis) lenis.start(); ScrollTrigger.refresh(); } });
      h.to('.hero__tag', { autoAlpha: 1, y: 0, duration: .8 })
        .to(heroSplit ? heroSplit.chars : '.hero__title', { yPercent: 0, duration: 1.1, stagger: .018 }, '<.1')
        .to('.hero__sub', { autoAlpha: 1, y: 0, duration: .9 }, '-=.7')
        .to('.hero__ctas', { autoAlpha: 1, y: 0, duration: .9 }, '-=.75')
        .to('.header', { autoAlpha: 1, y: 0, duration: .8, clearProps: 'transform' }, '-=.8')
        .to('#heroApp', { autoAlpha: 1, y: 0, duration: 1.4 }, '-=.75')
        .to('.pill-nav', { autoAlpha: 1, y: 0, duration: 1 }, '-=1.1')
        .to('.float-card', { autoAlpha: 1, scale: 1, duration: .8, stagger: .15, ease: 'back.out(1.8)' }, '-=.7')
        .add(() => {
          $$('#heroApp .count').forEach(countUp);
          const path = $('.spark');
          if (path) {
            const len = path.getTotalLength();
            gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.out' });
          }
        }, '-=1');
      return h;
    }

    /* ---------- Helpers ---------- */
    function countUp(el) {
      const to = +el.dataset.to;
      const o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
    }
    $$('.count').filter((el) => !el.closest('#heroApp')).forEach((el) => {
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) });
    });

    /* ---------- Scroll progress + header ---------- */
    gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
    const header = $('#header');
    ScrollTrigger.create({
      trigger: '#hero', start: 'bottom 70px',
      onEnter: () => header.classList.add('is-light'),
      onLeaveBack: () => header.classList.remove('is-light'),
    });
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => header.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 500),
    });


    /* ---------- Hero scroll effects ---------- */
    gsap.fromTo('#heroApp', { rotateX: 24, scale: .9 }, {
      rotateX: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.hero__stage', start: 'top 85%', end: 'top 15%', scrub: true },
    });
    gsap.to('.hero__content', { yPercent: -25, autoAlpha: .15, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '45% top', scrub: true } });
    gsap.to('.float-card--a', { y: -80, ease: 'none', scrollTrigger: { trigger: '.hero__stage', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.float-card--b', { y: -160, ease: 'none', scrollTrigger: { trigger: '.hero__stage', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.hero__orb--1', { y: 300, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__orb--2', { y: -200, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* ---------- Marquees (speed up with scroll velocity) ---------- */
    const m1 = gsap.to('#marquee1', { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
    const m2 = gsap.fromTo('#marquee2', { xPercent: -50 }, { xPercent: 0, duration: 26, ease: 'none', repeat: -1 });
    if (lenis) {
      lenis.on('scroll', ({ velocity }) => {
        const boost = 1 + Math.min(Math.abs(velocity) * 0.35, 6);
        gsap.to([m1, m2], { timeScale: boost, duration: .2, overwrite: true });
        gsap.to([m1, m2], { timeScale: 1, duration: 1.2, delay: .2 });
      });
    }

    /* ---------- Section headings & tags ---------- */
    $$('.split-words').forEach((el) => {
      const s = split(el, { type: 'words', mask: 'words' });
      gsap.from(s ? s.words : el, {
        yPercent: s ? 110 : 0, autoAlpha: s ? 1 : 0, y: s ? 0 : 40, duration: 1, stagger: .06, ease: 'power4.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    });
    $$('.sec-head .tag, .statement .tag, .contact__info .tag, .sec-head p, .contact__info > p').forEach((el) => {
      gsap.from(el, { y: 30, autoAlpha: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    /* ---------- Statement: words fill on scroll ---------- */
    const st = split('#statement', { type: 'words' });
    if (st) {
      gsap.fromTo(st.words, { opacity: .12 }, {
        opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: { trigger: '#statement', start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
    }
    gsap.from('.statement__stats > div', {
      y: 50, autoAlpha: 0, duration: 1, stagger: .12, ease: 'power3.out',
      scrollTrigger: { trigger: '.statement__stats', start: 'top 85%' },
    });

    /* ---------- Responsive scroll scenes ---------- */
    const mm = gsap.matchMedia();

    mm.add('(min-width: 901px)', () => {
      /* Stacking product cards */
      const cards = $$('.pcard');
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, {
          scale: .92, filter: 'brightness(.7)', ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 8rem', scrub: true },
        });
      });

      /* Tender Tracker pinned story */
      const steps = $$('.timeline__step');
      const heads = $$('.story__head');
      const panels = $$('.panel');
      const fill = $('#timelineFill');
      let current = 0;
      const setStep = (i) => {
        if (i === current) return;
        current = i;
        steps.forEach((s, j) => s.classList.toggle('is-active', j <= i));
        heads.forEach((h, j) => h.classList.toggle('is-active', j === i));
        panels.forEach((p, j) => p.classList.toggle('is-active', j === i));
        gsap.fromTo($$('.card, .row', panels[i]), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: .07, ease: 'power3.out', delay: .1, overwrite: true });
      };
      ScrollTrigger.create({
        trigger: '#tender-tracker', pin: '#storyPin', start: 'top top',
        end: () => '+=' + window.innerHeight * 3,
        scrub: true,
        onUpdate: (self) => {
          gsap.set(fill, { scaleX: Math.min(1, self.progress * 1.33) });
          setStep(Math.min(panels.length - 1, Math.floor(self.progress * panels.length)));
        },
      });

      /* Aveno horizontal scroll */
      const pin = $('#avenoPin');
      const amount = () => Math.max(0, pin.scrollWidth - window.innerWidth);
      const hTween = gsap.to(pin, {
        x: () => -amount(), ease: 'none',
        scrollTrigger: { trigger: '#aveno', pin: true, start: 'top top', end: () => '+=' + amount(), scrub: 1, invalidateOnRefresh: true },
      });
      $$('.tool').forEach((tool) => {
        gsap.from(tool, {
          y: 80, rotate: 5, autoAlpha: .2, ease: 'power2.out',
          scrollTrigger: { trigger: tool, containerAnimation: hTween, start: 'left 100%', end: 'left 65%', scrub: true },
        });
      });

      return () => { panels.forEach((p, j) => p.classList.toggle('is-active', j === 0)); };
    });

    mm.add('(max-width: 900px)', () => {
      $$('.panel').forEach((p) => {
        gsap.from(p, { y: 60, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%' } });
      });
    });

    /* Product card content */
    $$('.pcard').forEach((card) => {
      gsap.from($$('.pcard__copy > *', card), {
        y: 40, autoAlpha: 0, duration: .9, stagger: .07, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 75%' },
      });
      gsap.from($('.pcard__art', card), {
        scale: .7, autoAlpha: 0, rotate: -8, duration: 1.3, ease: 'expo.out',
        scrollTrigger: { trigger: card, start: 'top 70%' },
      });
    });

    /* Aveno intro */
    gsap.from('.aveno__intro > *:not(h2)', {
      y: 40, autoAlpha: 0, duration: .9, stagger: .08, ease: 'power3.out',
      scrollTrigger: { trigger: '#aveno', start: 'top 70%' },
    });

    /* Bento */
    gsap.from('.bx', {
      y: 80, autoAlpha: 0, scale: .96, duration: 1, stagger: .1, ease: 'power3.out',
      scrollTrigger: { trigger: '.bento', start: 'top 80%' },
    });
    gsap.from('.aud span', {
      y: 20, autoAlpha: 0, duration: .6, stagger: .05, ease: 'back.out(2)',
      scrollTrigger: { trigger: '.aud', start: 'top 90%' },
    });

    /* FAQ, CTA, contact */
    gsap.from('.qa', { y: 30, autoAlpha: 0, duration: .8, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.faq__list', start: 'top 85%' } });
    gsap.from('.cta__inner > *', { y: 40, autoAlpha: 0, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.cta__inner', start: 'top 90%' } });
    gsap.from('.cinfo li', { x: -40, autoAlpha: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.cinfo', start: 'top 88%' } });
    gsap.from('.form', { y: 80, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.form', start: 'top 88%' } });

    /* Footer giant wordmark */
    const fw = split('#footerWord', { type: 'chars', mask: 'chars' });
    gsap.from(fw ? fw.chars : '#footerWord', {
      yPercent: 100, autoAlpha: fw ? 1 : 0, duration: 1.2, stagger: .035, ease: 'power4.out',
      scrollTrigger: { trigger: '#footerWord', start: 'top 95%' },
    });

    /* ---------- Pointer effects (desktop only) ---------- */
    if (canHover && !reduce) {
      document.body.classList.add('has-cursor');
      const ring = $('#cursor');
      const dot = $('#cursorDot');
      const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' });
      const ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
      const dx = gsap.quickTo(dot, 'x', { duration: .08 });
      const dy = gsap.quickTo(dot, 'y', { duration: .08 });
      window.addEventListener('mousemove', (e) => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); });
      $$('a, button, .tool, .aud span, .choice__opts span').forEach((el) => {
        el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
        el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
      });

      // Hero glow follows mouse
      const hero = $('#hero');
      const glow = $('#heroGlow');
      const gx = gsap.quickTo(glow, 'left', { duration: .8, ease: 'power3' });
      const gy = gsap.quickTo(glow, 'top', { duration: .8, ease: 'power3' });
      hero.addEventListener('mousemove', (e) => {
        const r = hero.getBoundingClientRect();
        gx(e.clientX - r.left); gy(e.clientY - r.top);
      });

      // Magnetic buttons
      $$('.magnetic').forEach((el) => {
        el.addEventListener('mousemove', (e) => {
          const r = el.getBoundingClientRect();
          gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4, ease: 'power3.out' });
        });
        el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1, .4)' }));
      });

      // 3D tilt on bento cards
      $$('.tilt').forEach((el) => {
        el.addEventListener('mousemove', (e) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - .5;
          const py = (e.clientY - r.top) / r.height - .5;
          gsap.to(el, { rotateY: px * 8, rotateX: -py * 8, transformPerspective: 900, duration: .5, ease: 'power2.out' });
        });
        el.addEventListener('mouseleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: .8, ease: 'power3.out' }));
      });
    }

    // Active link in pill nav (created after pins so positions include pin spacing)
    $$('.pill-nav__links a').forEach((a) => {
      const sec = $(a.getAttribute('href'));
      if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top center', end: 'bottom center', refreshPriority: -1, toggleClass: { targets: a, className: 'is-active' } });
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }
})();
