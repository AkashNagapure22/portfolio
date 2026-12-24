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
      var experienceEntries = Array.prototype.slice.call(experienceTimeline.children).filter(function (entry) {
        return entry.classList.contains('group');
      });
      var experiencePanel = document.createElement('section');
      experiencePanel.className = 'experience-detail-panel';
      experiencePanel.id = 'experience-detail-panel';
      experiencePanel.hidden = true;
      experiencePanel.setAttribute('role', 'tabpanel');
      experiencePanel.tabIndex = 0;

      var panelHeading = document.createElement('div');
      panelHeading.className = 'experience-panel-heading';
      var panelTitle = document.createElement('h3');
      panelTitle.className = 'experience-panel-title';
      var panelMeta = document.createElement('div');
      panelMeta.className = 'experience-panel-meta';
      var panelEmployer = document.createElement('p');
      panelEmployer.className = 'experience-panel-employer';
      var panelPeriod = document.createElement('p');
      panelPeriod.className = 'experience-panel-period';
      panelHeading.appendChild(panelTitle);
      panelMeta.appendChild(panelEmployer);
      panelMeta.appendChild(panelPeriod);
      panelHeading.appendChild(panelMeta);

      var panelBody = document.createElement('div');
      panelBody.className = 'experience-panel-body';
      experiencePanel.appendChild(panelHeading);
      experiencePanel.appendChild(panelBody);

      var activeEntry = null;
      var activeToggle = null;
      var activeDetails = null;
      var experienceTabs = [];
      function activateExperience(entry, toggle, details, focusToggle) {
        if (activeDetails && activeDetails !== details) {
          activeDetails.hidden = true;
          activeEntry.appendChild(activeDetails);
          activeToggle.setAttribute('aria-selected', 'false');
          activeToggle.tabIndex = -1;
        }
        details.hidden = false;
        panelBody.replaceChildren(details);
        panelTitle.textContent = toggle.querySelector('.experience-option-title').textContent;
        panelEmployer.textContent = toggle.querySelector('.experience-option-employer').textContent;
        panelPeriod.textContent = toggle.querySelector('.experience-option-period').textContent;
        experiencePanel.setAttribute('aria-labelledby', toggle.id);
        experiencePanel.hidden = false;
        toggle.setAttribute('aria-selected', 'true');
        toggle.tabIndex = 0;
        activeEntry = entry;
        activeToggle = toggle;
        activeDetails = details;
        if (focusToggle) toggle.focus();
      }

      experienceTimeline.className = 'experience-list';
      experienceTimeline.setAttribute('role', 'tablist');
      experienceTimeline.setAttribute('aria-orientation', 'vertical');
      experienceTimeline.setAttribute('aria-label', 'Work experience roles');
      experienceEntries.forEach(function (entry) {
        var content = entry.querySelector(':scope > div:last-child');
        var heading = content && content.querySelector(':scope > div:first-child h3');
        if (!content || !heading) return;

        var details = document.createElement('div');
        details.className = 'experience-details';
        details.hidden = true;

        var toggle = document.createElement('button');
        toggle.className = 'experience-toggle';
        toggle.type = 'button';
        toggle.id = 'experience-tab-' + experienceTabs.length;
        toggle.setAttribute('role', 'tab');
        toggle.setAttribute('aria-selected', 'false');
        toggle.setAttribute('aria-controls', experiencePanel.id);
        toggle.tabIndex = -1;
        var titleText = heading.textContent.trim();
        var title = document.createElement('span');
        title.className = 'experience-option-title';
        title.textContent = titleText;
        var company = heading.parentElement.querySelector('p');
        var employer = document.createElement('span');
        employer.className = 'experience-option-employer';
        employer.textContent = company ? company.textContent.trim() : '';
        var date = heading.parentElement.parentElement.querySelector('span.work-date, span.font-mono');
        var period = document.createElement('span');
        period.className = 'experience-option-period';
        period.textContent = date ? date.textContent.trim() : '';
        toggle.appendChild(title);
        if (employer.textContent) toggle.appendChild(employer);
        if (period.textContent) toggle.appendChild(period);
        experienceTabs.push(toggle);

        var roleHeadingContainer = heading.parentElement.parentElement;
        heading.remove();
        if (company) company.remove();
        if (date) date.remove();
        if (!roleHeadingContainer.textContent.trim()) roleHeadingContainer.remove();
        while (content.firstElementChild) {
          details.appendChild(content.firstElementChild);
        }
        entry.className = 'experience-entry';
        entry.replaceChildren(toggle, details);

        toggle.addEventListener('click', function () {
          activateExperience(entry, toggle, details, false);
        });
        toggle.addEventListener('keydown', function (event) {
          var currentIndex = experienceTabs.indexOf(toggle);
          var nextIndex = currentIndex;
          if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % experienceTabs.length;
          } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
            nextIndex = (currentIndex - 1 + experienceTabs.length) % experienceTabs.length;
          } else if (event.key === 'Home') {
            nextIndex = 0;
          } else if (event.key === 'End') {
            nextIndex = experienceTabs.length - 1;
          } else {
            return;
          }
          event.preventDefault();
          var nextToggle = experienceTabs[nextIndex];
          var nextEntry = nextToggle.parentElement;
          var nextDetails = nextToggle === activeToggle
            ? activeDetails
            : nextEntry.querySelector('.experience-details');
          activateExperience(nextEntry, nextToggle, nextDetails, true);
        });
      });
      if (experienceTabs.length) {
        var experienceWorkspace = document.createElement('div');
        experienceWorkspace.className = 'experience-workspace';
        experienceTimeline.parentNode.insertBefore(experienceWorkspace, experienceTimeline);
        experienceWorkspace.appendChild(experienceTimeline);
        experienceWorkspace.appendChild(experiencePanel);
        var firstToggle = experienceTabs[0];
        activateExperience(firstToggle.parentElement, firstToggle, firstToggle.parentElement.querySelector('.experience-details'), false);
      }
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

    var projectStrip = document.querySelector('#projects > .max-w-7xl > .grid');
    if ('IntersectionObserver' in window && projectStrip) {
      var projectObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          projectStrip.classList.add('projects-track-arrive');
          projectObserver.unobserve(projectStrip);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      projectObserver.observe(projectStrip);
    } else {
      if (projectStrip) projectStrip.classList.add('projects-track-arrive');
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