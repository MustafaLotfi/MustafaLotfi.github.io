/* ==========================================================================
   Mostafa Lotfi — personal website
   Vanilla JavaScript, no dependencies, no build step.
   1. Tabs + hash routing        5. Magnetic buttons
   2. Header + scroll progress   6. Copy email + toast
   3. Scroll reveal              7. Projects: filter, previews, dialog
   4. Count-up stats + parallax
   ========================================================================== */
(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const $ = (sel, ctx = doc) => ctx.querySelector(sel);
  const $$ = (sel, ctx = doc) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- 1. Tabs + hash routing ---------- */
  const views = { about: $('#view-about'), projects: $('#view-projects') };
  const tabs = $$('.tab');
  const pill = $('#tabPill');
  const mainEl = $('#main');
  const baseTitle = 'Mostafa Lotfi — AI / MLOps Engineer';
  let currentView = null;

  function viewFromHash() {
    const h = location.hash.replace(/^#\/?/, '').toLowerCase();
    return h === 'projects' ? 'projects' : 'about';
  }

  function movePill(animate = true) {
    const active = tabs.find(t => t.getAttribute('aria-current') === 'page');
    if (!active || !pill) return;
    if (!animate) pill.style.transition = 'none';
    pill.style.width = active.offsetWidth + 'px';
    pill.style.transform = `translateX(${active.offsetLeft}px)`;
    if (!animate) {
      void pill.offsetWidth; // flush so the jump is instant
      pill.style.transition = '';
    }
  }

  function showView(name, { scroll = true, focus = false, animatePill = true } = {}) {
    if (!views[name]) name = 'about';
    const same = currentView === name;

    if (!same) {
      Object.keys(views).forEach(key => {
        if (views[key]) views[key].hidden = key !== name;
      });
      currentView = name;
      tabs.forEach(t => {
        if (t.dataset.viewLink === name) t.setAttribute('aria-current', 'page');
        else t.removeAttribute('aria-current');
      });
      doc.title = name === 'projects' ? `Projects — ${baseTitle}` : baseTitle;
      movePill(animatePill);
      if (scroll) window.scrollTo(0, 0);
      if (focus && mainEl) mainEl.focus({ preventScroll: true });
      requestAnimationFrame(syncHeader);
    } else if (scroll && focus) {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
  }

  $$('[data-view-link]').forEach(link => {
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const name = link.dataset.viewLink === 'projects' ? 'projects' : 'about';
      showView(name, { scroll: true, focus: true });
      if (location.hash !== '#' + name) history.pushState({ view: name }, '', '#' + name);
    });
  });

  window.addEventListener('popstate', () => showView(viewFromHash(), { focus: true }));
  window.addEventListener('hashchange', () => showView(viewFromHash(), { focus: true }));

  // initial view (no entrance scroll on first paint)
  showView(viewFromHash(), { scroll: false });
  // a deep link like /#projects makes the browser jump to the anchor before the
  // script hides the other view — land on the top of the requested view instead
  if (location.hash) window.scrollTo(0, 0);

  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => movePill(false));
  window.addEventListener('load', () => movePill(false));
  window.addEventListener('resize', () => movePill(false));

  /* ---------- 2. Header state + scroll progress ---------- */
  const header = $('#siteHeader');
  const progress = $('#progress');
  let scrollRaf = 0;

  function syncHeader() {
    scrollRaf = 0;
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (progress) {
      const max = root.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = `scaleX(${p.toFixed(4)})`;
    }
  }
  function requestSync() {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(syncHeader);
  }
  window.addEventListener('scroll', requestSync, { passive: true });
  window.addEventListener('resize', requestSync);
  syncHeader();

  /* ---------- 3. Scroll reveal ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealIO = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => revealIO.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- 4. Count-up stats + hero parallax ---------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    if (!isFinite(target)) return;
    if (reduceMotion.matches) { el.textContent = String(target); return; }
    const duration = 1500;
    const start = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    el.textContent = '0';
    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      el.textContent = String(Math.round(target * ease(t)));
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = String(target);
    };
    requestAnimationFrame(step);
  }
  const counters = $$('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    const countIO = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          countIO.unobserve(entry.target);
          animateCount(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(el => countIO.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  // portrait tilt + floating chips follow the pointer across the hero
  const portrait = $('#portraitWrap');
  const hero = $('.hero');
  if (portrait && hero && finePointer.matches && !reduceMotion.matches) {
    let pRaf = 0, tx = 0, ty = 0;
    const applyTilt = () => {
      pRaf = 0;
      portrait.style.setProperty('--mx', tx.toFixed(3));
      portrait.style.setProperty('--my', ty.toFixed(3));
    };
    hero.addEventListener('pointermove', e => {
      const r = portrait.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width * 1.15)));
      ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.height * 1.15)));
      if (!pRaf) pRaf = requestAnimationFrame(applyTilt);
    });
    hero.addEventListener('pointerleave', () => {
      tx = 0; ty = 0;
      if (!pRaf) pRaf = requestAnimationFrame(applyTilt);
    });
  }

  /* ---------- 5. Magnetic buttons ---------- */
  if (finePointer.matches && !reduceMotion.matches) {
    $$('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / r.width;
        const y = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = `translate(${(x * 6).toFixed(2)}px, ${(y * 5).toFixed(2)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- 6. Copy email + toast ---------- */
  const toast = $('#toast');
  const toastMsg = $('#toastMsg');
  const toastIcon = $('#toastIcon');
  const TOAST_ICON = {
    ok: '<path d="m4 12.5 5 5L20 6.5"/>',
    warn: '<circle cx="12" cy="12" r="9"/><path d="M12 11.2v5M12 7.8v.01"/>'
  };
  let toastTimer = 0;

  function showToast(message, ok = true) {
    if (!toast) return;
    toastMsg.textContent = message;
    toast.classList.toggle('is-warn', !ok);
    if (toastIcon) toastIcon.innerHTML = ok ? TOAST_ICON.ok : TOAST_ICON.warn;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), ok ? 2300 : 4200);
  }

  function legacyCopy(text) {
    try {
      const ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      doc.body.appendChild(ta);
      ta.select();
      const ok = doc.execCommand('copy');
      ta.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) { /* fall through to legacy path */ }
    }
    return legacyCopy(text);
  }

  $$('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const ok = await copyText(btn.dataset.copy);
      showToast(ok ? 'Email copied to clipboard' : 'Copy blocked — email: ' + btn.dataset.copy, ok);
    });
  });

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  $$('[data-top]').forEach(btn => {
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' }));
  });

  /* ---------- 7. Projects: data, previews, filters, dialog ---------- */
  const ICON = {
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4 18.3 4.3 18.3 4.3c.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.45 6.2 20.5l1.1-6.47L2.6 9.45l6.5-.95L12 2.6Z"/></svg>',
    fork: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="5" r="2.2"/><circle cx="12" cy="19" r="2.2"/><path d="M6 7.2v2.3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7.2M12 12.5v4.3"/></svg>',
    arrow: '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 4.9 12 4.9 12 4.9s-7 0-8.9.5A3 3 0 0 0 1 7.5 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.5 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12 31 31 0 0 0 23 7.5ZM9.8 15.2V8.8l6 3.2-6 3.2Z"/></svg>'
  };

  const PROJECTS = {
    'paper-piano': {
      title: 'Paper-Piano', category: 'Computer Vision', year: '2022', repo: 'MustafaLotfi/Paper-Piano',
      facts: [{ icon: 'star', text: '94 stars' }, { icon: 'fork', text: '9 forks' }, { text: 'Python' }, { text: 'Apache-2.0' }],
      media: { type: 'video', src: 'assets/video/paper-piano.mp4', poster: 'assets/img/paper-piano.webp', alt: 'Paper-Piano demo video' },
      desc: 'Paper-Piano turns two ordinary cameras into a virtual music keyboard. In Music Control mode, hand gestures and their movement control playback — play, pause, volume, next track. In Paper Piano mode, a top-view camera maps each hand onto keys drawn on a sheet of paper, while a front camera decides whether the hand actually touched the table.',
      points: [
        'Two modes: <strong>Music Control</strong> by hand gesture, and <strong>Paper Piano</strong> played on hand-drawn keys.',
        'Hand landmarks from both camera views are processed together at every frame with MediaPipe and OpenCV.',
        'Prototyped in just <strong>3 days</strong> as a fun experiment — still my most-starred repository (94 stars, 9 forks).'
      ],
      tags: ['Python', 'OpenCV', 'MediaPipe', 'Computer Vision'],
      links: [{ label: 'View on GitHub', href: 'https://github.com/MustafaLotfi/Paper-Piano', style: 'primary', icon: 'github' }]
    },
    'owleye': {
      title: 'Owleye', category: 'Computer Vision', year: '2021 — present', repo: 'MustafaLotfi/Owleye',
      facts: [{ icon: 'star', text: '16 stars' }, { icon: 'fork', text: '2 forks' }, { text: 'Python · Jupyter' }, { text: 'Apache-2.0' }],
      media: { type: 'images', items: [
        { src: 'assets/img/owleye-cover.webp', alt: 'Two webcam frames with tracked eye boxes and iris points on a face' },
        { src: 'assets/img/owleye-fixations.webp', alt: 'Plot of an eye-track scanpath on screen with detected fixations' },
        { src: 'assets/img/owleye-app.webp', alt: 'Owleye desktop application window with calibration and sampling controls' }
      ] },
      desc: 'Owleye turns an ordinary webcam into a free, open-source eye tracker. It extracts 468 face landmarks with MediaPipe, derives head pose and iris positions, and feeds them — together with eye crops — into a CNN that predicts where on screen you are looking. A short calibration collects samples and fine-tunes the model for your own screen, lighting and camera.',
      points: [
        'Base CNN models reach <strong>95.9%</strong> horizontal and <strong>85.4%</strong> vertical accuracy on test data.',
        'Calibration dataset: 20 subjects, ~221,000 samples — then the model is personalised per user.',
        'Blink removal with Eye Aspect Ratio, I–VT fixation detection and an in/out-of-screen classifier.',
        'Grew out of my M.Sc. thesis on driver hazard-perception assessment; shipped as source code and a Windows executable.'
      ],
      tags: ['Python', 'TensorFlow', 'MediaPipe', 'CNN', 'Eye Tracking'],
      links: [
        { label: 'View on GitHub', href: 'https://github.com/MustafaLotfi/Owleye', style: 'primary', icon: 'github' },
        { label: 'Watch demo', href: 'https://www.youtube.com/watch?v=E6OmzGhSAgI', style: 'outline', icon: 'yt' }
      ]
    },
    'airboard': {
      title: 'Airboard', category: 'Computer Vision', year: '2022', repo: 'MustafaLotfi/Airboard',
      facts: [{ icon: 'star', text: '13 stars' }, { icon: 'fork', text: '1 fork' }, { text: 'Python' }],
      media: { type: 'images', items: [
        { src: 'assets/img/airboard-anim.webp', still: 'assets/img/airboard.webp', alt: 'Writing in the air while strokes appear on the webcam feed' }
      ] },
      desc: 'A real-time air-writing toy. MediaPipe hand landmarks track your fingertip, OpenCV renders each stroke onto the webcam feed, and on-frame buttons let you switch colors, erase or clear the canvas. Press q when you are done and the session is saved as a video.',
      points: [
        'Real-time hand tracking with lightweight MediaPipe models.',
        'On-frame controls: pen, eraser and two colors (CLR1 / CLR2).',
        'Exports your air-written whiteboard session as a video file.'
      ],
      tags: ['Python', 'OpenCV', 'MediaPipe', 'Computer Vision'],
      links: [{ label: 'View on GitHub', href: 'https://github.com/MustafaLotfi/Airboard', style: 'primary', icon: 'github' }]
    },
    'vehicle': {
      title: 'Vehicle Lateral Control', category: 'Robotics & Control', year: '2022', repo: 'MustafaLotfi/Vehicle-Lateral-Control',
      facts: [{ icon: 'star', text: '30 stars' }, { icon: 'fork', text: '5 forks' }, { text: 'MATLAB' }, { text: 'Apache-2.0' }],
      media: { type: 'images', items: [
        { src: 'assets/img/vehicle-anim.webp', still: 'assets/img/vehicle.webp', alt: 'Simulation of a vehicle tracking a harmonic reference path' },
        { src: 'assets/img/vehicle-diagram.webp', alt: 'Bicycle model and variables diagram of the vehicle', fit: 'contain' }
      ] },
      desc: 'Lateral control of a nonholonomic vehicle modelled as a simple bicycle model. The robot follows a harmonic reference trajectory and a modified PID controller steers it; gradient-descent optimization searches for the PID gains that minimise tracking error. Implemented as a MATLAB simulation with state-space dynamics.',
      points: [
        'Simple bicycle model — suitable for low-speed vehicles below 15 km/h.',
        'Modified PID controller tuned automatically with gradient descent.',
        'Harmonic reference path with full simulation, diagrams and derivations in the repository.'
      ],
      tags: ['MATLAB', 'Control', 'PID', 'Gradient Descent', 'Simulation'],
      links: [{ label: 'View on GitHub', href: 'https://github.com/MustafaLotfi/Vehicle-Lateral-Control', style: 'primary', icon: 'github' }]
    },
    'multi-robot': {
      title: 'Multi-Robot Parking Control', category: 'Robotics & Control', year: '2022', repo: 'MustafaLotfi/Multi-Robot-Parking-Control',
      facts: [{ icon: 'star', text: '15 stars' }, { icon: 'fork', text: '4 forks' }, { text: 'MATLAB' }, { text: 'MIT' }],
      media: { type: 'images', items: [
        { src: 'assets/img/multi-robot-anim.webp', still: 'assets/img/multi-robot.webp', alt: 'Nine robots parking at their target circles without collisions' },
        { src: 'assets/img/multi-robot-2-anim.webp', still: 'assets/img/multi-robot-2.webp', alt: 'Two robots parking at assigned destinations' },
        { src: 'assets/img/multi-robot-diagram.webp', alt: 'Potential-field setup diagram for the robots', fit: 'contain' }
      ] },
      desc: 'Multiple holonomic robots are driven from their starting positions to target destinations without colliding. Instead of planning trajectories upfront, every robot is steered by a potential field computed at each time step from robot–robot and robot–wall distances and directions. Scenarios cover 2 and 9 robots, with nearest or predetermined destinations.',
      points: [
        'Potential-field control computed in real time from pairwise distances and directions.',
        'Scenarios: 2 robots (nearest or assigned spots) and 9 robots (assigned spots).',
        'No explicit trajectory planning needed — collision-free parking emerges from the field.'
      ],
      tags: ['MATLAB', 'Robotics', 'Control', 'Potential Fields', 'Simulation'],
      links: [{ label: 'View on GitHub', href: 'https://github.com/MustafaLotfi/Multi-Robot-Parking-Control', style: 'primary', icon: 'github' }]
    },
    'inverse': {
      title: 'Optimized Inverse Dynamics Controller', category: 'Robotics & Control', year: '2021', repo: 'MustafaLotfi/Optimized-Inverse-Dynamics-Controller',
      facts: [{ icon: 'star', text: '18 stars' }, { icon: 'fork', text: '3 forks' }, { text: 'MATLAB' }, { text: 'MIT' }],
      media: { type: 'images', items: [
        { src: 'assets/img/inverse-anim.webp', still: 'assets/img/inverse.webp', alt: 'Simulation of the nonlinear mass-spring system under inverse-dynamics control' },
        { src: 'assets/img/inverse-diagram.webp', alt: 'Diagram of the nonlinear mass-spring-damper system', fit: 'contain' }
      ] },
      desc: 'A nonlinear mass-spring-damper system — described by a second-order ODE and disturbed by harmonic noise and white Gaussian noise — is controlled with an optimized inverse-dynamics method. Gradient descent and a genetic algorithm search for the controller coefficients that give the best response.',
      points: [
        'Nonlinear mass-spring-damper plant with harmonic disturbance and Gaussian noise.',
        'Controller coefficients optimised by both gradient descent and a genetic algorithm.',
        'Side-by-side comparison of the simulated system response in MATLAB.'
      ],
      tags: ['MATLAB', 'Inverse Dynamics', 'Genetic Algorithm', 'Optimization'],
      links: [{ label: 'View on GitHub', href: 'https://github.com/MustafaLotfi/Optimized-Inverse-Dynamics-Controller', style: 'primary', icon: 'github' }]
    },
    'aisc': {
      title: 'AI Super Course', category: 'Machine Learning', year: '2023 — 2024', repo: 'MustafaLotfi/AISC-202303',
      facts: [{ icon: 'star', text: '7 stars' }, { text: 'Jupyter Notebook' }, { text: 'Apache-2.0' }],
      media: { type: 'images', items: [{ src: 'assets/img/aisc.webp', alt: 'AI Super Course cover art — 27 sessions of practice and code' }] },
      desc: 'Created for the Artificial Intelligence Super Course that began in February 2023. Each numbered folder is one session and holds that week\'s practices, notebooks, datasets and code — shared publicly so students could revisit everything after class.',
      points: [
        '<strong>27 numbered session folders</strong> with notebooks, data and media.',
        'Hands-on code covering the course\'s machine-learning and computer-vision practices.',
        'Open-sourced under Apache-2.0 and starred by 7 learners.'
      ],
      tags: ['Jupyter Notebook', 'Python', 'Machine Learning', 'Teaching'],
      links: [{ label: 'View on GitHub', href: 'https://github.com/MustafaLotfi/AISC-202303', style: 'primary', icon: 'github' }]
    }
  };

  /* hover / keyboard-focus previews: swap poster for the animated WebP on demand */
  const cards = $$('.project-card');
  cards.forEach(card => {
    const animImg = $('.media-anim', card);
    if (!animImg) return;
    const animSrc = animImg.dataset.anim;
    let loaded = false;
    const play = () => {
      if (reduceMotion.matches) return;
      if (!loaded) {
        loaded = true;
        animImg.addEventListener('load', () => {
          if (card.matches(':hover') || card.contains(doc.activeElement)) card.classList.add('is-playing');
        }, { once: true });
        animImg.src = animSrc;
      } else {
        card.classList.add('is-playing');
      }
    };
    const stop = () => card.classList.remove('is-playing');
    card.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') play(); });
    card.addEventListener('pointerleave', stop);
    card.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) play(); });
    card.addEventListener('focusout', e => { if (!card.contains(e.relatedTarget)) stop(); });
  });

  /* category filters */
  const filterBtns = $$('.filter');
  const filterResult = $('#filterResult');
  let activeFilter = 'all';

  function applyFilter(filter) {
    activeFilter = filter;
    filterBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter)));
    let shown = 0;
    cards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.remove('is-entering');
      if (match) {
        card.classList.remove('is-hidden');
        card.style.setProperty('--d', Math.min(shown, 5) * 55 + 'ms');
        void card.offsetWidth; // restart the entrance animation
        card.classList.add('is-entering');
        shown += 1;
      } else {
        card.classList.add('is-hidden');
      }
    });
    if (filterResult) filterResult.textContent = `Showing ${shown} of ${cards.length}`;
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.filter;
      if (next !== activeFilter) applyFilter(next);
    });
  });

  /* project detail dialog */
  const dialog = $('#projectDialog');
  const dialogBody = $('#pdScroll');
  let lastTrigger = null;

  function openProject(id, trigger) {
    const p = PROJECTS[id];
    if (!p || !dialog || !dialogBody) return;
    lastTrigger = trigger || null;

    const items = p.media.type === 'images' ? p.media.items : [];
    const first = items[0] || {};
    let mediaHtml = '';

    if (p.media.type === 'video') {
      mediaHtml = `<video controls playsinline preload="metadata" poster="${p.media.poster}" aria-label="${p.media.alt}"><source src="${p.media.src}" type="video/mp4">Your browser cannot play this video.</video>`;
    } else {
      const firstSrc = (reduceMotion.matches && first.still) ? first.still : first.src;
      mediaHtml = `<img id="pdMainImg" src="${firstSrc}" alt="${first.alt}" width="1280" height="720">`;
    }

    const thumbsHtml = items.length > 1
      ? `<div class="pd-thumbs" role="group" aria-label="Choose an image">${items.map((it, i) => `<button class="pd-thumb" type="button" data-thumb="${i}" aria-pressed="${i === 0}" aria-label="Show image ${i + 1} of ${items.length}"><img src="${it.still || it.src}" alt="" loading="lazy"></button>`).join('')}</div>`
      : '';

    dialogBody.innerHTML = `
      <div class="pd-media${first.fit === 'contain' ? ' is-contain' : ''}" id="pdMedia">${mediaHtml}</div>
      ${thumbsHtml}
      <div class="pd-body">
        <p class="pd-top">
          <span class="pd-cat">${p.category}</span><span class="sep"></span><span>${p.year}</span><span class="sep"></span><span>${p.repo}</span>
        </p>
        <h2 class="pd-title" id="pdTitle">${p.title}</h2>
        <div class="pd-facts">${p.facts.map(f => `<span class="pd-fact">${f.icon ? ICON[f.icon] : ''}${f.text}</span>`).join('')}</div>
        <p class="pd-desc">${p.desc}</p>
        <p class="pd-sub">Highlights</p>
        <ul class="pd-points">${p.points.map(pt => `<li>${pt}</li>`).join('')}</ul>
        <p class="pd-sub">Stack</p>
        <div class="chips" style="margin-top:0">${p.tags.map(t => `<span class="chip">${t}</span>`).join('')}</div>
        <div class="pd-actions">
          ${p.links.map(l => `<a class="btn ${l.style === 'primary' ? 'btn-primary' : 'btn-outline'}" href="${l.href}" target="_blank" rel="noopener">${l.icon ? ICON[l.icon] : ''}${l.label}${l.style === 'primary' ? '' : ICON.arrow}</a>`).join('')}
        </div>
      </div>`;

    dialogBody.scrollTop = 0;

    $$('[data-thumb]', dialogBody).forEach(btn => {
      btn.addEventListener('click', () => {
        const it = items[Number(btn.dataset.thumb)];
        const img = $('#pdMainImg', dialogBody);
        const mediaBox = $('#pdMedia', dialogBody);
        if (!it || !img || !mediaBox) return;
        img.src = (reduceMotion.matches && it.still) ? it.still : it.src;
        img.alt = it.alt;
        mediaBox.classList.toggle('is-contain', it.fit === 'contain');
        $$('[data-thumb]', dialogBody).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    root.classList.add('dialog-open');
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  $$('.card-open, .icon-btn[data-project]').forEach(trigger => {
    trigger.addEventListener('click', () => openProject(trigger.dataset.project, trigger));
  });

  if (dialog) {
    const closeBtn = $('[data-dialog-close]', dialog);
    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      root.classList.remove('dialog-open');
      dialogBody.querySelectorAll('video').forEach(v => v.pause());
      if (lastTrigger && doc.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    });
  }
})();
