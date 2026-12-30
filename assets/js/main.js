/* ==========================================================================
   Mostafa Lotfi — personal website
   Vanilla JavaScript, no dependencies, no build step.
   1. Views + hash routing    3. Copy email
   2. Header state            4. Paper-Piano demo dialog
   ========================================================================== */
(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const $ = (sel, ctx = doc) => ctx.querySelector(sel);
  const $$ = (sel, ctx = doc) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 1. Views + hash routing ---------- */
  const views = {};
  $$('.view').forEach(v => { views[v.dataset.view] = v; });

  const links = $$('[data-view-link]');
  const mainEl = $('#main');
  const header = $('#siteHeader');
  const firstView = 'about';
  const baseTitle = 'Mostafa Lotfi — AI / MLOps Engineer';
  const titles = {
    about: baseTitle,
    projects: 'Projects — Mostafa Lotfi',
    courses: 'Courses — Mostafa Lotfi',
    articles: 'Articles — Mostafa Lotfi',
    contact: 'Contact — Mostafa Lotfi'
  };
  let current = null;
  let ticking = false;

  const isView = name => Object.prototype.hasOwnProperty.call(views, name);
  const hashName = () => location.hash.replace(/^#\/?/, '').toLowerCase();
  const viewFromHash = () => {
    const name = hashName();
    return isView(name) ? name : firstView;
  };

  function showView(name, { focus = false } = {}) {
    if (!isView(name)) name = firstView;
    if (current !== name) {
      Object.keys(views).forEach(key => views[key].classList.toggle('is-active', key === name));
      links.forEach(link => {
        if (!link.classList.contains('nav-link')) return;
        if (link.dataset.viewLink === name) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      doc.title = titles[name] || baseTitle;
      current = name;
    }
    window.scrollTo(0, 0);
    if (focus && mainEl) mainEl.focus({ preventScroll: true });
    syncHeader();
  }

  links.forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const name = link.dataset.viewLink;
      if (!isView(name)) return;
      event.preventDefault();
      const same = current === name;
      if (location.hash !== '#' + name) history.pushState({ view: name }, '', '#' + name);
      if (same) {
        // clicking the active tab again returns to the top
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        if (mainEl) mainEl.focus({ preventScroll: true });
      } else {
        showView(name, { focus: true });
      }
    });
  });

  // Back / forward or a hash edit. Hashes that are not views (such as #main from the
  // skip link) are in-page anchors, so leave the current view alone.
  const onLocationChange = () => {
    const name = hashName();
    if (name && !isView(name)) return;
    showView(name || firstView, { focus: true });
  };
  window.addEventListener('popstate', onLocationChange);
  window.addEventListener('hashchange', onLocationChange);

  const skipLink = $('.skip-link');
  if (skipLink) {
    skipLink.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      window.scrollTo(0, 0);
      if (mainEl) mainEl.focus({ preventScroll: true });
    });
  }

  showView(viewFromHash());
  // a deep link such as /#projects makes the browser scroll to the anchor before the
  // script hides the other views — start at the top of the requested view instead
  if (location.hash) window.scrollTo(0, 0);

  /* ---------- 2. Header hairline on scroll ---------- */
  function syncHeader() {
    ticking = false;
    if (header) header.classList.toggle('is-scrolled', (window.scrollY || 0) > 4);
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(syncHeader); }
  }, { passive: true });
  window.addEventListener('resize', syncHeader);
  syncHeader();

  /* ---------- 3. Copy email ---------- */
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
    } catch (err) { return false; }
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (err) { /* try legacy path */ }
    }
    return legacyCopy(text);
  }

  const copyBtn = $('#copyBtn');
  const copyStatus = $('#copyStatus');
  let copyTimer = 0;
  if (copyBtn) {
    const label = copyBtn.textContent;
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(copyBtn.dataset.copy || '');
      copyBtn.textContent = ok ? 'Copied' : 'Copy failed';
      if (copyStatus) copyStatus.textContent = ok
        ? 'Email address copied to clipboard.'
        : 'Could not copy — please select the address above.';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtn.textContent = label;
        if (copyStatus) copyStatus.textContent = '';
      }, 2600);
    });
  }

  /* ---------- 4. Paper-Piano demo dialog ---------- */
  const dialog = $('#videoDialog');
  const video = $('#paperPianoVideo');
  const openers = $$('[data-video-open]');
  if (dialog && video && typeof dialog.showModal === 'function') {
    const closeBtn = $('[data-dialog-close]', dialog);
    let opener = null;

    openers.forEach(btn => {
      btn.addEventListener('click', event => {
        event.preventDefault();
        opener = btn;
        dialog.showModal();
        root.classList.add('dialog-open');
        const playing = video.play();
        if (playing && typeof playing.catch === 'function') playing.catch(() => {});
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      video.pause();
      root.classList.remove('dialog-open');
      if (opener) { opener.focus({ preventScroll: true }); opener = null; }
    });
  }
  // Without <dialog> support the link simply opens the MP4.

  /* ---------- Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
