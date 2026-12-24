/* site-effects.js — site-wide one-time scroll reveals and click effects.
   Progressive enhancement: adds [data-fx] attributes + .fx-* classes at runtime.
   If JS or this file fail to load, the site renders exactly as before.
   Respects prefers-reduced-motion. Idempotent. */
(function () {
  'use strict';
  if (window.__fxBooted) return;
  window.__fxBooted = true;

  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---- inject stylesheet once (pages that already link it in <head> are skipped) ---- */
  if (!document.getElementById('fx-css') && !document.querySelector('link[rel="stylesheet"][href="/assets/css/site-effects.css"]')) {
    var l = document.createElement('link');
    l.id = 'fx-css'; l.rel = 'stylesheet'; l.href = '/assets/css/site-effects.css';
    document.head.appendChild(l);
  }
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    var experienceTimeline = document.querySelector('#experience .space-y-16.relative');
    if (experienceTimeline) {
      Array.prototype.forEach.call(experienceTimeline.children, function (entry, index) {
        if (!entry.classList.contains('group')) return;
        var content = entry.querySelector(':scope > div:last-child');
        var heading = content && content.querySelector(':scope > div:first-child h3');
        if (!content || !heading) return;

        var details = document.createElement('div');
        details.className = 'experience-details';
        details.id = 'experience-details-' + (index + 1);
        details.hidden = true;

        var toggle = document.createElement('button');
        toggle.className = 'experience-toggle';
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', details.id);
        var title = document.createElement('span');
        title.textContent = heading.textContent.trim();
        toggle.appendChild(title);

        heading.className = 'experience-heading';
        heading.replaceChildren(toggle);
        content.insertBefore(heading, content.firstElementChild);
        while (content.children.length > 1) {
          details.appendChild(content.children[1]);
        }
        content.appendChild(details);

        toggle.addEventListener('click', function () {
          var expanded = toggle.getAttribute('aria-expanded') === 'true';
          toggle.setAttribute('aria-expanded', String(!expanded));
          details.hidden = expanded;
        });
      });
    }

    if (reduce) return;

    var main = document.querySelector('main') || document.body;
    var exploreMenu = document.querySelector('header#main-header .nav-explore');
    if (exploreMenu) {
      exploreMenu.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape' || !exploreMenu.open) return;
        exploreMenu.open = false;
        exploreMenu.querySelector('summary').focus();
      });
    }

    var portraitStage = document.querySelector('#home .hero-portrait-stage');
    var canTilt = false;
    try {
      canTilt = !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    } catch (e) {}

    if (portraitStage && canTilt) {
      var portraitSurface = portraitStage.querySelector(':scope > div:last-child');
      if (portraitSurface) {
        portraitStage.addEventListener('pointermove', function (event) {
          if (event.pointerType === 'touch') return;
          var bounds = portraitStage.getBoundingClientRect();
          if (!bounds.width || !bounds.height) return;
          var x = (event.clientX - bounds.left) / bounds.width;
          var y = (event.clientY - bounds.top) / bounds.height;
          portraitSurface.style.setProperty('--portrait-tilt-x', ((0.5 - y) * 5).toFixed(2) + 'deg');
          portraitSurface.style.setProperty('--portrait-tilt-y', ((x - 0.5) * 5).toFixed(2) + 'deg');
        });
        portraitStage.addEventListener('pointerleave', function () {
          portraitSurface.style.removeProperty('--portrait-tilt-x');
          portraitSurface.style.removeProperty('--portrait-tilt-y');
        });
      }
    }

    var projectCards = document.querySelectorAll('#projects .flip-card-container');
    if ('IntersectionObserver' in window && projectCards.length) {
      var projectObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('project-card-arrive');
          projectObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

      var columns = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
      Array.prototype.forEach.call(projectCards, function (card, index) {
        card.style.setProperty('--project-stagger', (index % columns) * 520 + 'ms');
        projectObserver.observe(card);
      });
    } else {
      Array.prototype.forEach.call(projectCards, function (card) {
        card.classList.add('project-card-arrive');
      });
    }

    /* ---------- one-time scroll reveals ---------- */
    var revealSel = [
      'main > section', 'main > article', 'main > div',
      'main h1', 'main h2', 'main h3',
      '[class*="card"]', '.glass-card-3d',
      '.footer-col'
    ].join(',');

    /* ---------- flip tiles own their transforms ----------
       .flip-card* / .inventory-flip-* spin with rotateY(180deg) when clicked.
       The scroll-reveal effect below would otherwise write a transform onto
       those very elements: an inline transform on .flip-card-inner beats the
       "flipped" stylesheet rule, so the tile would never flip at all,
       and the reveal transform would wipe the
       rotateY(180deg) that hides the back face. Skip them entirely.
       Click behaviour lives in /assets/js/flip-cards.js. */
    var FLIP_SEL = '.flip-card, .flip-card-container, .flip-card-inner, .flip-card-front, .flip-card-back, ' +
      '.inventory-flip-card, .inventory-flip-inner, .inventory-flip-front, .inventory-flip-back';
    function isFlip(el) {
      try { return !!(el && el.closest && el.closest(FLIP_SEL)); } catch (e) { return false; }
    }

    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('fx-in');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    }

    var groups = new Map(); // parent -> count (for stagger delays)
    function tag(el, kind, i) {
      if (el.hasAttribute('data-fx')) return;
      el.setAttribute('data-fx', kind);
      var parent = el.parentElement;
      if (parent) {
        var n = (groups.get(parent) || 0);
        groups.set(parent, n + 1);
        var d = Math.min(n * 70, 420);
        if (d) el.style.transitionDelay = d + 'ms';
      }
      if (io) io.observe(el);
      else el.classList.add('fx-in');
    }

    try {
      var topSections = main.querySelectorAll(':scope > section, :scope > article, :scope > div');
      topSections.forEach(function (el, idx) {
        tag(el, 'section', idx);
      });
      main.querySelectorAll('h1, h2, h3').forEach(function (el) { tag(el, 'up'); });
      document.querySelectorAll('.footer-col').forEach(function (el, i) {
        tag(el, i % 2 === 0 ? 'left' : 'right');
      });
      main.querySelectorAll('[class*="card"], .glass-card-3d').forEach(function (el) {
        if (isFlip(el)) return;
        // Blog/project grid + pagination own their visibility (6-per-page
        // paging toggles display:none). A reveal transform/opacity on them
        // fights paging: tiles pop up/down above the page numbers on every
        // page change. Leave them static so paging is instant and stable.
        try {
          if (el.closest && (el.closest('#blog-grid') || el.closest('#pagination-numbers') ||
            el.id === 'blog-grid' || el.id === 'pagination-numbers' ||
            el.id === 'search-empty-state' || el.classList.contains('searchable-card') ||
            el.classList.contains('blog-card') || el.classList.contains('filter-pill'))) return;
        } catch (e) {}
        tag(el, 'zoom');
      });
    } catch (e) {}

    /* Safety net: if a one-shot element was tagged but never intersected
       (e.g. layout surprise), reveal it shortly after so nothing stays
       invisible. */
    setTimeout(function () {
      document.querySelectorAll('[data-fx="up"], [data-fx="zoom"], [data-fx="left"], [data-fx="right"]').forEach(function (el) {
        if (!el.classList.contains('fx-in')) el.classList.add('fx-in');
      });
    }, 2600);

    /* ---------- click ripple on buttons ---------- */
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest('button, .btn, [class*="btn-"]');
      if (!b || b.hasAttribute('disabled')) return;
      b.classList.add('fx-ripple-host', 'fx-press');
      var rect = b.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var r = document.createElement('span');
      r.className = 'fx-ripple';
      r.style.width = r.style.height = size + 'px';
      r.style.left = (ev.clientX - rect.left - size / 2) + 'px';
      r.style.top = (ev.clientY - rect.top - size / 2) + 'px';
      b.appendChild(r);
      setTimeout(function () { r.remove(); }, 700);
    }, true);
  });
})();