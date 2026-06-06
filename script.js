/* ══════════════════════════════════════════════════════════
   TATLI DURAGI — Premium Interactive Script
   21st.dev-inspired Magic UI interactions
   Spotlight · Magnetic · 3D Tilt · Parallax · Particles
   Meteors · Cursor Glow · Blur-Fade Reveal · Ripple
   ══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ── Globals ───────────────────────────────────────────── */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  /* ── Utilities ─────────────────────────────────────────── */
  function throttle(fn, ms = 16) {
    let last = 0, raf = null;
    return function (...args) {
      const now = performance.now();
      if (now - last >= ms) { last = now; fn.apply(this, args); }
      else if (!raf) raf = requestAnimationFrame(() => { last = performance.now(); raf = null; fn.apply(this, args); });
    };
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function mapRange(v, a, b, c, d) { return ((v - a) * (d - c)) / (b - a) + c; }

  /* ══════════════════════════════════════════════════════════
     1. PRELOADER
     ══════════════════════════════════════════════════════════ */
  function initPreloader() {
    const el = document.getElementById('preloader');
    if (!el) return;

    const hide = () => {
      el.style.transition = 'opacity 0.65s ease, filter 0.65s ease';
      el.style.opacity = '0';
      el.style.filter = 'blur(14px)';
      setTimeout(() => { el.remove(); document.body.classList.add('loaded'); }, 680);
    };

    setTimeout(hide, 2200);
    window.addEventListener('load', () => setTimeout(hide, 280), { once: true });
  }

  /* ══════════════════════════════════════════════════════════
     2. SCROLL PROGRESS BAR
     ══════════════════════════════════════════════════════════ */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;

    const update = throttle(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : '0%';
    }, 16);

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ══════════════════════════════════════════════════════════
     3. GLASS NAV
     ══════════════════════════════════════════════════════════ */
  function initGlassNav() {
    const nav = document.querySelector('.glass-nav');
    if (!nav) return;

    let lastY = 0;

    const update = throttle(() => {
      const y = window.scrollY;
      nav.classList.toggle('visible', y > 60);
      nav.classList.toggle('scrolled', y > 200);

      if (y > lastY && y > 350) {
        nav.style.transform = 'translateX(-50%) translateY(-120%)';
      } else {
        nav.style.transform = nav.classList.contains('visible')
          ? 'translateX(-50%) translateY(0)'
          : 'translateX(-50%) translateY(-130%)';
      }
      lastY = y;
    }, 16);

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ══════════════════════════════════════════════════════════
     4. THEME TOGGLE
     ══════════════════════════════════════════════════════════ */
  function initThemeToggle() {
    const btn  = document.getElementById('themeToggle');
    const sun  = btn?.querySelector('.icon-sun');
    const moon = btn?.querySelector('.icon-moon');
    if (!btn) return;

    const saved = localStorage.getItem('td-theme');
    if (saved === 'light') applyLight();

    btn.addEventListener('click', () => {
      if (document.documentElement.dataset.theme === 'light') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('td-theme', 'dark');
        if (sun)  sun.style.display  = '';
        if (moon) moon.style.display = 'none';
      } else {
        applyLight();
        localStorage.setItem('td-theme', 'light');
      }
    });

    function applyLight() {
      document.documentElement.dataset.theme = 'light';
      if (sun)  sun.style.display  = 'none';
      if (moon) moon.style.display = '';
    }
  }

  /* ══════════════════════════════════════════════════════════
     5. BLUR-FADE SCROLL REVEAL
     ══════════════════════════════════════════════════════════ */
  function initBlurFadeReveal() {
    const els = document.querySelectorAll('.animate-on-scroll');
    if (!els.length) return;

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el    = entry.target;
        const delay = parseInt(el.dataset.delay, 10) || 0;
        setTimeout(() => el.classList.add('visible'), delay);
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    els.forEach(el => obs.observe(el));
  }

  /* ══════════════════════════════════════════════════════════
     6. CATEGORY TABS
     ══════════════════════════════════════════════════════════ */
  function initCategoryTabs() {
    const tabs     = document.querySelectorAll('.category-tab');
    const sections = document.querySelectorAll('.menu-category');
    if (!tabs.length) return;

    tabs.forEach(tab => {
      tab.addEventListener('click', e => {
        e.preventDefault();
        const target = tab.dataset.category;

        // active tab
        tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        // show section
        sections.forEach(sec => {
          const id = sec.id.replace('cat-', '');
          if (id === target) {
            sec.style.display = 'block';
            sec.style.opacity = '0';
            // reinit newly visible animate-on-scroll elements
            sec.querySelectorAll('.animate-on-scroll:not(.visible)').forEach(el => el.classList.add('visible'));
            requestAnimationFrame(() => requestAnimationFrame(() => {
              sec.classList.add('active');
              sec.style.opacity = '';
            }));
          } else {
            sec.classList.remove('active');
            sec.style.opacity = '0';
            setTimeout(() => { sec.style.display = 'none'; sec.style.opacity = ''; }, 300);
          }
        });

        // scroll category nav item into view (mobile)
        tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     7. SPOTLIGHT CARDS
     ══════════════════════════════════════════════════════════ */
  function initSpotlightCards() {
    if (isTouch) return;

    document.querySelectorAll('.menu-card').forEach(card => {
      // Inject spotlight layer
      if (!card.querySelector('.spotlight')) {
        const sp = document.createElement('div');
        sp.className = 'spotlight';
        card.appendChild(sp);
      }

      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - r.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - r.top}px`);
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        card.style.removeProperty('--mouse-x');
        card.style.removeProperty('--mouse-y');
      }, { passive: true });
    });
  }

  /* ══════════════════════════════════════════════════════════
     8. MAGNETIC BUTTONS
     ══════════════════════════════════════════════════════════ */
  function initMagneticButtons() {
    if (prefersReducedMotion || isTouch) return;

    const RADIUS   = 90;
    const STRENGTH = 0.32;

    document.querySelectorAll('.hero-cta, .nav-order-btn, .nav-icon-btn, .back-to-top, .category-tab').forEach(el => {
      let animId = null, tX = 0, tY = 0, cX = 0, cY = 0;

      el.addEventListener('mousemove', e => {
        const r    = el.getBoundingClientRect();
        const cx   = r.left + r.width  / 2;
        const cy   = r.top  + r.height / 2;
        const dX   = e.clientX - cx;
        const dY   = e.clientY - cy;
        const dist = Math.hypot(dX, dY);
        if (dist < RADIUS) {
          const pull = mapRange(dist, 0, RADIUS, STRENGTH, 0);
          tX = dX * pull; tY = dY * pull;
          if (!animId) loop();
        }
      }, { passive: true });

      el.addEventListener('mouseleave', () => {
        tX = 0; tY = 0;
        if (!animId) loop();
      }, { passive: true });

      function loop() {
        cX = lerp(cX, tX, 0.14);
        cY = lerp(cY, tY, 0.14);
        el.style.transform = `translate(${cX}px,${cY}px)`;
        if (Math.abs(cX - tX) > 0.1 || Math.abs(cY - tY) > 0.1) {
          animId = requestAnimationFrame(loop);
        } else {
          el.style.transform = tX === 0 && tY === 0 ? '' : `translate(${tX}px,${tY}px)`;
          animId = null;
        }
      }
    });
  }

  /* ══════════════════════════════════════════════════════════
     9. 3D TILT — Category heroes
     ══════════════════════════════════════════════════════════ */
  function init3DTilt() {
    if (prefersReducedMotion || isTouch) return;

    document.querySelectorAll('.category-hero').forEach(el => {
      const MAX = 7;
      let cRX = 0, cRY = 0, tRX = 0, tRY = 0, raf = null;

      function animate() {
        cRX = lerp(cRX, tRX, 0.09);
        cRY = lerp(cRY, tRY, 0.09);
        el.style.transform = `perspective(1000px) rotateX(${cRX}deg) rotateY(${cRY}deg)`;
        if (Math.abs(cRX - tRX) > 0.01 || Math.abs(cRY - tRY) > 0.01) raf = requestAnimationFrame(animate);
        else raf = null;
      }

      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top)  / r.height;
        tRX = (0.5 - y) * MAX * 2;
        tRY = (x - 0.5) * MAX * 2;
        if (!raf) raf = requestAnimationFrame(animate);
      }, { passive: true });

      el.addEventListener('mouseleave', () => {
        tRX = 0; tRY = 0;
        if (!raf) raf = requestAnimationFrame(animate);
      }, { passive: true });
    });
  }

  /* ══════════════════════════════════════════════════════════
     10. PARALLAX HERO BG
     ══════════════════════════════════════════════════════════ */
  function initParallax() {
    if (prefersReducedMotion) return;
    const img = document.querySelector('.hero-bg-img');
    if (!img) return;

    let cur = 0, tgt = 0, raf = null;

    window.addEventListener('scroll', () => {
      tgt = window.scrollY * 0.28;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });

    function tick() {
      cur = lerp(cur, tgt, 0.10);
      img.style.transform = `translateY(${cur}px) scale(1.1)`;
      if (Math.abs(cur - tgt) > 0.5) raf = requestAnimationFrame(tick);
      else raf = null;
    }
  }

  /* ══════════════════════════════════════════════════════════
     11. PARTICLE SYSTEM — ambient floating dots
     ══════════════════════════════════════════════════════════ */
  function initParticles() {
    if (prefersReducedMotion) return;

    const hero = document.querySelector('.hero');
    if (!hero) return;

    const COUNT = 22;
    const frag  = document.createDocumentFragment();

    // Keyframes
    if (!document.getElementById('particle-kf')) {
      const s = document.createElement('style');
      s.id = 'particle-kf';
      s.textContent = `
        @keyframes pfloat {
          0%,100% { transform:translate(0,0) scale(1);   opacity:0.25; }
          25%      { transform:translate(22px,-38px) scale(1.2); opacity:0.55; }
          50%      { transform:translate(-12px,-72px) scale(0.8); opacity:0.15; }
          75%      { transform:translate(-32px,-38px) scale(1.1); opacity:0.45; }
        }
      `;
      document.head.appendChild(s);
    }

    for (let i = 0; i < COUNT; i++) {
      const p    = document.createElement('div');
      const size = Math.random() * 3 + 2;
      const glow = Math.random() < 0.28;
      Object.assign(p.style, {
        position:     'absolute',
        width:        `${size}px`, height: `${size}px`,
        left:         `${Math.random() * 100}%`,
        top:          `${Math.random() * 100}%`,
        borderRadius: '50%',
        background:   glow
          ? 'radial-gradient(circle, rgba(255,190,60,0.9), rgba(200,120,0,0.1))'
          : `rgba(245,240,220,${Math.random() * 0.45 + 0.12})`,
        boxShadow:    glow ? `0 0 ${size * 3}px rgba(255,170,30,0.35)` : 'none',
        animation:    `pfloat ${Math.random() * 16 + 10}s ${Math.random() * 10}s ease-in-out infinite`,
        pointerEvents:'none', zIndex:'1', willChange:'transform,opacity',
      });
      frag.appendChild(p);
    }

    hero.appendChild(frag);
  }

  /* ══════════════════════════════════════════════════════════
     12. METEOR SYSTEM — shooting stars over hero
     ══════════════════════════════════════════════════════════ */
  function initMeteors() {
    if (prefersReducedMotion) return;

    const hero = document.querySelector('.hero');
    if (!hero) return;

    if (!document.getElementById('meteor-kf')) {
      const s = document.createElement('style');
      s.id = 'meteor-kf';
      s.textContent = `
        @keyframes mfall {
          0%   { transform:translateX(0) translateY(0) rotate(-45deg); opacity:0; }
          5%   { opacity:1; }
          65%  { opacity:0.9; }
          100% { transform:translateX(-280px) translateY(560px) rotate(-45deg); opacity:0; }
        }
      `;
      document.head.appendChild(s);
    }

    for (let i = 0; i < 7; i++) {
      const m = document.createElement('div');
      Object.assign(m.style, {
        position:     'absolute',
        left:         `${Math.random() * 115 - 10}%`,
        top:          '-4%',
        width:        `${Math.random() * 90 + 36}px`,
        height:       '1.5px',
        background:   'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)',
        borderRadius: '999px',
        transform:    'rotate(-45deg)',
        animation:    `mfall ${Math.random() * 2.2 + 1.4}s ${Math.random() * 9}s linear infinite`,
        pointerEvents:'none', zIndex:'2', willChange:'transform,opacity',
      });
      hero.appendChild(m);
    }
  }

  /* ══════════════════════════════════════════════════════════
     13. CURSOR GLOW — desktop only
     ══════════════════════════════════════════════════════════ */
  function initCursorGlow() {
    if (prefersReducedMotion || isTouch) return;

    const glow = document.createElement('div');
    Object.assign(glow.style, {
      position:     'fixed',
      width:        '340px', height:'340px',
      borderRadius: '50%',
      background:   'radial-gradient(circle, rgba(200,169,98,0.07) 0%, rgba(200,169,98,0.02) 45%, transparent 70%)',
      pointerEvents:'none',
      zIndex:       '9997',
      transform:    'translate(-50%,-50%)',
      opacity:      '0',
      willChange:   'left,top',
      transition:   'opacity 0.35s ease',
    });
    document.body.appendChild(glow);

    let gX = 0, gY = 0, cX = 0, cY = 0, raf = null, visible = false;

    document.addEventListener('mousemove', e => {
      gX = e.clientX; gY = e.clientY;
      if (!visible) { glow.style.opacity = '1'; visible = true; }
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; visible = false; }, { passive: true });

    function tick() {
      cX = lerp(cX, gX, 0.11);
      cY = lerp(cY, gY, 0.11);
      glow.style.left = `${cX}px`;
      glow.style.top  = `${cY}px`;
      if (Math.abs(cX - gX) > 0.4 || Math.abs(cY - gY) > 0.4) raf = requestAnimationFrame(tick);
      else raf = null;
    }
  }

  /* ══════════════════════════════════════════════════════════
     14. RIPPLE — click effect on cards
     ══════════════════════════════════════════════════════════ */
  function initRipple() {
    if (!document.getElementById('ripple-kf')) {
      const s = document.createElement('style');
      s.id = 'ripple-kf';
      s.textContent = `
        @keyframes ripple-expand {
          0%   { width:0; height:0; opacity:1; }
          100% { width:520px; height:520px; opacity:0; }
        }
      `;
      document.head.appendChild(s);
    }

    document.querySelectorAll('.menu-card').forEach(card => {
      card.addEventListener('click', e => {
        const r    = card.getBoundingClientRect();
        const rip  = document.createElement('span');
        Object.assign(rip.style, {
          position:     'absolute',
          left:         `${e.clientX - r.left}px`,
          top:          `${e.clientY - r.top}px`,
          width:        '0', height: '0',
          borderRadius: '50%',
          background:   'radial-gradient(circle, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0) 70%)',
          transform:    'translate(-50%,-50%)',
          pointerEvents:'none',
          zIndex:       '10',
          animation:    'ripple-expand 0.72s cubic-bezier(0.16,1,0.3,1) forwards',
        });
        card.appendChild(rip);
        setTimeout(() => rip.remove(), 750);
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     15. LAZY IMAGE FADE-IN
     ══════════════════════════════════════════════════════════ */
  function initLazyImages() {
    if (!document.getElementById('lazy-kf')) {
      const s = document.createElement('style');
      s.id = 'lazy-kf';
      s.textContent = `
        .card-img { opacity:0; transform:scale(0.97); transition:opacity 0.6s ease, transform 0.6s ease; }
        .card-img.li-loaded { opacity:1; transform:scale(1); }
      `;
      document.head.appendChild(s);
    }

    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const img = e.target;
        if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
        img.addEventListener('load', () => img.classList.add('li-loaded'), { once: true });
        if (img.complete && img.naturalWidth > 0) img.classList.add('li-loaded');
        obs.unobserve(img);
      });
    }, { threshold: 0.05, rootMargin: '120px' });

    document.querySelectorAll('.card-img').forEach(img => obs.observe(img));
  }

  /* ══════════════════════════════════════════════════════════
     16. DOCK MAGNIFICATION — category tabs
     ══════════════════════════════════════════════════════════ */
  function initDockMagnification() {
    if (prefersReducedMotion || isTouch) return;

    const tabs = [...document.querySelectorAll('.category-tab')];
    if (tabs.length < 2) return;

    tabs.forEach((tab, i) => {
      tab.addEventListener('mouseenter', () => {
        // skip if active (already scaled by CSS)
        if (tab.classList.contains('active')) return;
        tab.style.transform = 'scale(1.13)';
        if (tabs[i - 1] && !tabs[i - 1].classList.contains('active')) tabs[i - 1].style.transform = 'scale(1.06)';
        if (tabs[i + 1] && !tabs[i + 1].classList.contains('active')) tabs[i + 1].style.transform = 'scale(1.06)';
      }, { passive: true });

      tab.addEventListener('mouseleave', () => {
        if (!tab.classList.contains('active')) tab.style.transform = '';
        if (tabs[i - 1] && !tabs[i - 1].classList.contains('active')) tabs[i - 1].style.transform = '';
        if (tabs[i + 1] && !tabs[i + 1].classList.contains('active')) tabs[i + 1].style.transform = '';
      }, { passive: true });
    });
  }

  /* ══════════════════════════════════════════════════════════
     17. BACK TO TOP
     ══════════════════════════════════════════════════════════ */
  function initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;

    const toggle = throttle(() => btn.classList.toggle('visible', window.scrollY > 420), 120);
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();

    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
  }

  /* ══════════════════════════════════════════════════════════
     18. CARD HOVER SOUND (subtle haptic via vibration API)
     ══════════════════════════════════════════════════════════ */
  function initCardHaptic() {
    if (!isTouch || !navigator.vibrate) return;
    document.querySelectorAll('.menu-card').forEach(card => {
      card.addEventListener('touchstart', () => navigator.vibrate(6), { passive: true });
    });
  }

  /* ══════════════════════════════════════════════════════════
     19. SMOOTH ANCHOR SCROLL
     ══════════════════════════════════════════════════════════ */
  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const offset = 80; // nav height
        const top    = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     20. PRICE COUNT-UP ANIMATION
     ══════════════════════════════════════════════════════════ */
  function initPriceCountUp() {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el  = e.target;
        const raw = el.textContent.replace(/[₺.,]/g, '').trim();
        const end = parseInt(raw, 10);
        if (isNaN(end)) return;

        const prefix   = el.textContent.includes('₺') ? '₺' : '';
        const duration = 900;
        const start    = performance.now();

        function step(now) {
          const prog   = Math.min((now - start) / duration, 1);
          const eased  = 1 - Math.pow(1 - prog, 3);
          const cur    = Math.round(eased * end);
          el.textContent = prefix + cur.toLocaleString('tr-TR');
          if (prog < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.6 });

    document.querySelectorAll('.card-price').forEach(el => obs.observe(el));
  }

  /* ══════════════════════════════════════════════════════════
     21. STAGGER CARDS ON CATEGORY SWITCH
     ══════════════════════════════════════════════════════════ */
  function staggerCategoryCards(cat) {
    cat.querySelectorAll('.menu-card').forEach((card, i) => {
      card.style.opacity    = '0';
      card.style.transform  = 'translateY(20px)';
      card.style.transition = `opacity 0.45s ease ${i * 45}ms, transform 0.45s ease ${i * 45}ms`;
      setTimeout(() => {
        card.style.opacity   = '';
        card.style.transform = '';
      }, 50 + i * 45);
    });
  }

  /* ══════════════════════════════════════════════════════════
     22. PRODUCT DETAIL MODAL
     ══════════════════════════════════════════════════════════ */
  function initProductModal() {
    const modal     = document.getElementById('productModal');
    const backdrop  = document.getElementById('modalBackdrop');
    const closeBtn  = document.getElementById('modalClose');
    const modalImg  = document.getElementById('modalImg');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc  = document.getElementById('modalDesc');
    const modalPrice = document.getElementById('modalPrice');
    const modalPriceOld = document.getElementById('modalPriceOld');
    const modalBadge = document.getElementById('modalBadge');
    const modalTag   = document.getElementById('modalTag');

    if (!modal) return;

    function openModal(card) {
      // Get data from card data-attributes
      const name     = card.dataset.name || '';
      const desc     = card.dataset.desc || '';
      const price    = card.dataset.price || '';
      const priceOld = card.dataset.priceOld || '';
      const badge    = card.dataset.badge || '';
      const tag      = card.dataset.tag || '';

      // Get image src
      const cardImgEl = card.querySelector('.card-img');
      const imgSrc = cardImgEl ? cardImgEl.src : '';

      // Populate modal
      modalTitle.textContent = name;
      modalDesc.textContent  = desc;
      modalPrice.textContent = price;
      modalPriceOld.textContent = priceOld;

      if (imgSrc) {
        modalImg.src = imgSrc;
        modalImg.alt = name;
        modalImg.style.display = '';
      } else {
        modalImg.style.display = 'none';
      }

      if (badge) {
        modalBadge.textContent = badge;
        modalBadge.style.display = '';
      } else {
        modalBadge.style.display = 'none';
      }

      if (tag) {
        modalTag.textContent = tag;
        modalTag.style.display = '';
      } else {
        modalTag.style.display = 'none';
      }

      // Show modal
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    }

    // Attach click to all menu cards
    function bindCards() {
      document.querySelectorAll('.menu-card').forEach(card => {
        // Avoid duplicate binding
        if (card.dataset.modalBound) return;
        card.dataset.modalBound = 'true';

        card.addEventListener('click', e => {
          // Don't open if clicked a link inside
          if (e.target.closest('a')) return;
          openModal(card);
        });
      });
    }

    bindCards();

    // Close handlers
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    // Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });

    // Swipe down to close on mobile
    let startY = 0;
    const container = modal.querySelector('.modal-container');
    container.addEventListener('touchstart', e => {
      startY = e.touches[0].clientY;
    }, { passive: true });

    container.addEventListener('touchmove', e => {
      const deltaY = e.touches[0].clientY - startY;
      if (deltaY > 100 && container.scrollTop <= 0) {
        closeModal();
      }
    }, { passive: true });

    // Re-bind on category switch (new cards may appear)
    document.querySelectorAll('.category-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        setTimeout(bindCards, 100);
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     INIT — ordered for performance
     ══════════════════════════════════════════════════════════ */
  initPreloader();
  initScrollProgress();
  initGlassNav();
  initThemeToggle();
  initBlurFadeReveal();
  initSmoothAnchors();
  initBackToTop();

  // These need DOM paint first
  requestAnimationFrame(() => {
    initCategoryTabs();
    initSpotlightCards();
    initRipple();
    initLazyImages();
    initCardHaptic();
    initDockMagnification();
    initPriceCountUp();
    initProductModal();
  });

  // Heavy visuals last
  if (!prefersReducedMotion) {
    requestAnimationFrame(() => {
      initParticles();
      initMeteors();
      initParallax();
      init3DTilt();
      initMagneticButtons();
      initCursorGlow();
    });
  }

  /* ── Re-run spotlight after tab switches ─────────────── */
  document.querySelectorAll('.category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      setTimeout(() => {
        initSpotlightCards();
        initRipple();
        initLazyImages();
        initPriceCountUp();
        const activeCat = document.querySelector('.menu-category.active');
        if (activeCat) staggerCategoryCards(activeCat);
      }, 80);
    });
  });

});
