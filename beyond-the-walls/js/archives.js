/* ==========================================================================
   BEYOND THE WALLS — Phase 2 Archive Interactions (Vanilla JS, Static Web 1.0)
   Visual interactions only: timeline progress, wall schematic focus,
   static category filtering, and classified document folio viewer.
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Animated Timeline Spine Progression (history.html) */
  function initTimelineProgress() {
    var wrapper = document.querySelector('.timeline-wrapper');
    var bar = document.getElementById('timeline-progress');
    if (!wrapper || !bar) return;

    if (prefersReducedMotion) {
      bar.style.height = '100%';
      return;
    }

    var ticking = false;

    function updateProgress() {
      var rect = wrapper.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var total = rect.height;
      var passed = vh * 0.65 - rect.top;
      var pct = Math.max(0, Math.min(100, (passed / total) * 100));
      bar.style.height = pct.toFixed(1) + '%';
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    }

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* 2. Interactive Concentric Wall Schematic Focus (walls.html) */
  function initWallSchematic() {
    var frame = document.getElementById('walls-schematic-frame');
    var buttons = document.querySelectorAll('.schematic-btn');
    if (!frame || !buttons.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var focus = btn.getAttribute('data-wall-focus') || 'all';
        frame.setAttribute('data-focus', focus);
        buttons.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
      });
    });
  }

  /* 3. Static Visual Filtering (titans.html & archives.html) */
  function initStaticFilters() {
    var filterGroups = document.querySelectorAll('[data-filter-group]');
    if (!filterGroups.length) return;

    filterGroups.forEach(function (group) {
      var targetSelector = group.getAttribute('data-filter-target');
      var items = targetSelector ? document.querySelectorAll(targetSelector) : [];
      var buttons = group.querySelectorAll('.filter-btn');

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var filter = btn.getAttribute('data-filter');

          buttons.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });

          items.forEach(function (item) {
            var cat = item.getAttribute('data-category');
            var match = filter === 'all' || cat === filter;
            item.classList.toggle('is-hidden-filter', !match);
          });

          // Toggle category section headers on titans.html cleanly
          document.querySelectorAll('[data-section-cat]').forEach(function (section) {
            var secCat = section.getAttribute('data-section-cat');
            section.style.display = (filter === 'all' || secCat === filter) ? '' : 'none';
          });
        });
      });
    });
  }

  /* 4. Classified Document Opening Folio Modal (archives.html) */
  function initFolioViewer() {
    var modal = document.getElementById('folio-modal');
    if (!modal) return;

    var stampEl = document.getElementById('folio-stamp');
    var titleEl = document.getElementById('folio-title');
    var idEl = document.getElementById('folio-id');
    var catEl = document.getElementById('folio-cat');
    var dateEl = document.getElementById('folio-date');
    var bodyEl = document.getElementById('folio-body');
    var contextEl = document.getElementById('folio-context');
    var redactBtn = document.getElementById('folio-redact-btn');
    var lastTrigger = null;

    function openDocument(card, trigger) {
      var tpl = card.querySelector('template.doc-full-content');
      if (!tpl) return;

      lastTrigger = trigger || card;
      modal.classList.remove('is-declassified');

      stampEl.textContent = card.getAttribute('data-stamp') || 'CLASSIFIED';
      titleEl.textContent = card.getAttribute('data-title') || 'ARCHIVAL RECORD';
      idEl.textContent = 'DOC ID: ' + (card.getAttribute('data-id') || 'UNKNOWN');
      catEl.textContent = 'DIVISION: ' + (card.getAttribute('data-division') || 'ARCHIVE');
      dateEl.textContent = 'FILED: ' + (card.getAttribute('data-date') || 'UNDATED');
      contextEl.textContent = card.getAttribute('data-context') || '';

      bodyEl.innerHTML = '';
      bodyEl.appendChild(tpl.content.cloneNode(true));

      if (redactBtn) {
        var hasRedactions = bodyEl.querySelector('.redacted') !== null;
        var redactLabel = redactBtn.querySelector('.btn-label') || redactBtn;
        redactBtn.style.display = hasRedactions ? '' : 'none';
        redactLabel.textContent = 'DECLASSIFY REDACTIONS';
      }

      modal.hidden = false;
      document.body.classList.add('is-locked');
      var closeBtn = modal.querySelector('.folio-close');
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.hidden = true;
      modal.classList.remove('is-declassified');
      document.body.classList.remove('is-locked');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll('[data-open-doc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.doc-card');
        if (card) openDocument(card, btn);
      });
    });

    if (redactBtn) {
      redactBtn.addEventListener('click', function () {
        var revealed = modal.classList.toggle('is-declassified');
        var redactLabel = redactBtn.querySelector('.btn-label') || redactBtn;
        redactLabel.textContent = revealed ? 'RESTORE REDACTIONS' : 'DECLASSIFY REDACTIONS';
      });
    }

    modal.querySelectorAll('[data-close-folio]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTimelineProgress();
    initWallSchematic();
    initStaticFilters();
    initFolioViewer();
  });
})();
