/* ==========================================================================
   BEYOND THE WALLS — Main UI Interactions (Vanilla JS, Web 1.0 Archive)
   No backend, no databases, no dynamic user data.
   ========================================================================== */

(function () {
  'use strict';

  var DOSSIER_INFO = {
    history: {
      code: 'VOLUME II // HISTORICAL RECORD',
      title: 'HUMANITY\u2019S HISTORY',
      body: 'This volume documents the century inside the Walls, the fall of Wall Maria in Year 845, and the sealed royal records surrounding the origin of the Titans. Full archival page construction is scheduled for the next phase.',
      phase: 'STATUS: SEALED \u2014 PHASE II'
    },
    titans: {
      code: 'VOLUME III // FIELD TAXONOMY',
      title: 'TITAN CLASSIFICATIONS',
      body: 'Detailed records covering Pure Titans, Abnormal variants, and the legendary Nine Titans are currently preserved offline pending archival declassification in Phase II.',
      phase: 'STATUS: SEALED \u2014 PHASE II'
    },
    characters: {
      code: 'VOLUME IV // PERSONNEL DOSSIERS',
      title: 'PERSONNEL FILES',
      body: 'Individual service histories of the 104th Cadet Corps, Survey Corps veterans, and key figures across all three Walls will be unsealed as part of Phase III.',
      phase: 'STATUS: SEALED \u2014 PHASE III'
    },
    military: {
      code: 'VOLUME V // REGIMENT COMMAND',
      title: 'MILITARY REGIMENTS',
      body: 'Comprehensive files detailing the Survey Corps, Garrison Regiment, and Military Police Brigade \u2014 including insignia, doctrines, and formations \u2014 are scheduled for Phase III.',
      phase: 'STATUS: SEALED \u2014 PHASE III'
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
      }, 120);
      window.setTimeout(function () {
        opening.setAttribute('aria-hidden', 'true');
      }, 950);
    }

    // If arriving directly at a section hash (other than empty/#home), reveal immediately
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

    // Allow keyboard dismissal with Escape or Enter when focused inside opening screen
    document.addEventListener('keydown', function (event) {
      if (opening.classList.contains('is-dismissed')) return;
      if (event.key === 'Escape') {
        dismissOpening();
      }
    });
  }

  function initHeaderScroll() {
    var header = document.getElementById('site-header');
    if (!header) return;

    function updateHeader() {
      header.classList.toggle('is-scrolled', window.scrollY > 48);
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

  function initActiveNavTracking() {
    var navLinks = document.querySelectorAll('.primary-nav .nav-link');
    var sections = document.querySelectorAll('#home, #history, #titans, #characters, #military, #archives');
    if (!navLinks.length || !sections.length) return;

    function setActive(id) {
      navLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        link.classList.toggle('is-active', href === '#' + id);
      });
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && entry.target.id) {
              setActive(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-35% 0px -55% 0px',
          threshold: 0
        }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }

    // Highlight targeted ledger row briefly on nav click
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

  function initImageFallbacks() {
    var images = document.querySelectorAll('img');
    images.forEach(function (img) {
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
    initActiveNavTracking();
    initDossierModal();
    initImageFallbacks();
  });
})();
