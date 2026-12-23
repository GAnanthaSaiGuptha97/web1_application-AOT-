/* ==========================================================================
   BEYOND THE WALLS — Main UI Interactions & Page Transitions
   Static Web 1.0 Architecture (No frameworks, no backend)
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var DOSSIER_INFO = {
    history: {
      code: 'VOLUME II // HISTORICAL RECORD',
      title: 'HUMANITY\u2019S HISTORY',
      body: 'This volume documents the century inside the Walls, the fall of Wall Maria in Year 845, and the sealed royal records surrounding the origin of the Titans.',
      phase: 'STATUS: DECLASSIFIED \u2014 OPEN HISTORY'
    },
    titans: {
      code: 'VOLUME III // FIELD TAXONOMY',
      title: 'TITAN CLASSIFICATIONS',
      body: 'Detailed records covering Pure Titans, Abnormal variants, and the legendary Nine Titans are available in the Titan Research Database.',
      phase: 'STATUS: DECLASSIFIED \u2014 OPEN TITANS'
    },
    characters: {
      code: 'VOLUME IV // PERSONNEL DOSSIERS',
      title: 'PERSONNEL FILES',
      body: 'Individual service histories of the 104th Cadet Corps, Survey Corps veterans, and key figures across all three Walls remain scheduled for a future archival phase.',
      phase: 'STATUS: SEALED \u2014 FUTURE PHASE'
    },
    military: {
      code: 'VOLUME V // REGIMENT COMMAND',
      title: 'MILITARY REGIMENTS',
      body: 'Comprehensive files detailing the Survey Corps, Garrison Regiment, and Military Police Brigade \u2014 including insignia, doctrines, and formations \u2014 remain scheduled for a future archival phase.',
      phase: 'STATUS: SEALED \u2014 FUTURE PHASE'
    }
  };

  function initOpeningScreen() {
    var opening = document.getElementById('opening-screen');
    var enterBtn = document.getElementById('enter-archives-btn');

    if (!opening) {
      document.body.classList.remove('is-locked');
      document.body.classList.add('is-entered');
      return;
    }

    function dismissOpening() {
      if (opening.classList.contains('is-dismissed')) return;
      opening.classList.add('is-dismissed');
      document.body.classList.remove('is-locked');
      window.setTimeout(function () {
        document.body.classList.add('is-entered');
      }, 100);
      window.setTimeout(function () {
        opening.setAttribute('aria-hidden', 'true');
      }, 780);
    }

    if (window.location.hash && window.location.hash !== '#home') {
      opening.classList.add('is-dismissed');
      opening.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      document.body.classList.add('is-entered');
      return;
    }

    if (enterBtn) {
      enterBtn.addEventListener('click', dismissOpening);
    }

    document.addEventListener('keydown', function (event) {
      if (opening.classList.contains('is-dismissed')) return;
      if (event.key === 'Escape') dismissOpening();
    });
  }

  function initHeaderScroll() {
    var header = document.getElementById('site-header');
    if (!header) return;

    function updateHeader() {
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    }

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  function initMobileNav() {
    var toggle = document.getElementById('nav-toggle');
    var mobileNav = document.getElementById('mobile-nav');
    if (!toggle || !mobileNav) return;

    var links = mobileNav.querySelectorAll('.mobile-nav-link');

    function setMenuOpen(isOpen) {
      var header = document.getElementById('site-header');
      toggle.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close Navigation Menu' : 'Open Navigation Menu');
      mobileNav.classList.toggle('is-open', isOpen);
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
      if (header) header.classList.toggle('has-menu-open', isOpen);

      var opening = document.getElementById('opening-screen');
      var openingVisible = opening && !opening.classList.contains('is-dismissed');
      if (!openingVisible) {
        document.body.classList.toggle('is-locked', isOpen);
      }
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    links.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1060 && mobileNav.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  function initLedgerHighlights() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function () {
        var targetId = anchor.getAttribute('href').slice(1);
        var row = document.getElementById(targetId);
        if (row && row.classList.contains('ledger-row')) {
          document.querySelectorAll('.ledger-row.is-highlighted').forEach(function (el) {
            el.classList.remove('is-highlighted');
          });
          row.classList.add('is-highlighted');
          window.setTimeout(function () {
            row.classList.remove('is-highlighted');
          }, 2200);
        }
      });
    });
  }

  function initDossierModal() {
    var modal = document.getElementById('dossier-modal');
    if (!modal) return;

    var codeEl = document.getElementById('dossier-modal-code');
    var titleEl = document.getElementById('dossier-modal-title');
    var bodyEl = document.getElementById('dossier-modal-body');
    var phaseEl = document.getElementById('dossier-modal-phase');
    var lastTrigger = null;

    function openModal(key, trigger) {
      var data = DOSSIER_INFO[key];
      if (!data) return;

      lastTrigger = trigger || null;
      codeEl.textContent = data.code;
      titleEl.textContent = data.title;
      bodyEl.textContent = data.body;
      phaseEl.textContent = data.phase;

      modal.hidden = false;
      var closeBtn = modal.querySelector('.modal-close');
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.hidden = true;
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll('[data-dossier]').forEach(function (trigger) {
      trigger.addEventListener('click', function (event) {
        event.preventDefault();
        openModal(trigger.getAttribute('data-dossier'), trigger);
      });
    });

    modal.querySelectorAll('[data-close-modal]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* Smooth Fade Page Transitions for Normal HTML Hyperlinks */
  function initPageTransitions() {
    if (prefersReducedMotion) return;

    // Reset exiting state on bfcache restore (browser Back/Forward)
    window.addEventListener('pageshow', function () {
      document.body.classList.remove('is-exiting');
    });

    document.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      var link = event.target.closest('a[href]');
      if (!link) return;
      if (link.hasAttribute('download') || link.target === '_blank') return;

      var rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;
      if (/^https?:\/\//i.test(rawHref)) return;
      if (/\.svg$/i.test(rawHref)) return;

      // Skip same-page hash jumps like index.html#characters while already on index.html
      var currentFile = window.location.pathname.split('/').pop() || 'index.html';
      var parts = rawHref.split('#');
      if (parts[0] === currentFile && parts.length > 1) return;

      event.preventDefault();
      document.body.classList.add('is-exiting');

      window.setTimeout(function () {
        window.location.href = rawHref;
      }, 220);
    });
  }

  /* Premium Distraction-Free Image Lightbox Viewer */
  function initImageLightbox() {
    var selector = '.intro-media-img, .wall-card-img, .survey-visual-img, .timeline-card-img, .walls-detail-img, .titan-profile-img, .military-banner-img';
    var images = document.querySelectorAll(selector);
    if (!images.length) return;

    var lightbox = document.createElement('div');
    lightbox.id = 'image-lightbox';
    lightbox.className = 'lightbox-modal';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Image Viewer');
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.innerHTML =
      '<div class="lightbox-backdrop" data-close-lightbox></div>' +
      '<button type="button" class="lightbox-close" aria-label="Close Image Viewer" data-close-lightbox>&times;</button>' +
      '<div class="lightbox-content">' +
        '<img src="images/insignias/wings-of-freedom.svg" alt="" class="lightbox-img" id="lightbox-img" />' +
        '<p class="lightbox-caption" id="lightbox-caption"></p>' +
      '</div>';
    document.body.appendChild(lightbox);

    var lbImg = document.getElementById('lightbox-img');
    var lbCaption = document.getElementById('lightbox-caption');
    var lastTrigger = null;

    function openLightbox(img) {
      lastTrigger = img;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      lbCaption.textContent = img.alt || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      var closeBtn = lightbox.querySelector('.lightbox-close');
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (!lightbox.classList.contains('is-open')) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    images.forEach(function (img) {
      img.classList.add('zoomable-trigger');
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', (img.alt || 'View image') + ' — open larger view');
      img.addEventListener('click', function () {
        openLightbox(img);
      });
      img.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(img);
        }
      });
    });

    lightbox.querySelectorAll('[data-close-lightbox]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }

  function initImageFallbacks() {
    var images = document.querySelectorAll('img');
    images.forEach(function (img) {
      if (img.id === 'lightbox-img') return;
      img.addEventListener('error', function () {
        var wrapper = img.parentElement;
        if (wrapper) {
          wrapper.classList.add('has-image-fallback');
        }
        img.setAttribute('data-fallback-applied', 'true');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initOpeningScreen();
    initHeaderScroll();
    initMobileNav();
    initLedgerHighlights();
    initDossierModal();
    initPageTransitions();
    initImageLightbox();
    initImageFallbacks();
  });
})();
