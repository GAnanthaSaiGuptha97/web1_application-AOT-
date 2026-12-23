/* ==========================================================================
   BEYOND THE WALLS — Phase 3 Parallax, Scroll Reveals & Subtle Atmosphere
   Lightweight, GPU-friendly, disables heavy parallax on mobile/reduced-motion.
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Intersection Observer Scroll Reveals */
  function initScrollReveals() {
    var elements = document.querySelectorAll('.reveal-on-scroll');
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* 2. Selective Smooth Parallax Using requestAnimationFrame */
  function initParallax() {
    if (prefersReducedMotion) return;

    var layers = document.querySelectorAll('[data-parallax]');
    if (!layers.length) return;

    var ticking = false;

    function updateParallax() {
      // Simplify/disable vertical parallax on narrow mobile screens for silky scrolling
      if (window.innerWidth < 768) {
        layers.forEach(function (layer) {
          layer.style.transform = '';
        });
        ticking = false;
        return;
      }

      var vh = window.innerHeight || 800;

      layers.forEach(function (layer) {
        var speed = parseFloat(layer.getAttribute('data-parallax')) || 0.12;
        var parent = layer.parentElement;
        if (!parent) return;

        var rect = parent.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) return;

        var progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        var offset = Math.max(-42, Math.min(42, progress * speed * -150));
        layer.style.transform = 'translate3d(0, ' + offset.toFixed(2) + 'px, 0)';
      });

      ticking = false;
    }

    function requestTick() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    }

    updateParallax();
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick, { passive: true });
  }

  /* 3. Subtle Floating Atmosphere Dust Motes (Hero Only) */
  function initAtmosphereParticles() {
    if (prefersReducedMotion) return;

    var canvas = document.getElementById('atmosphere-canvas');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var particles = [];
    var rafId = null;
    var width = 0;
    var height = 0;
    var isVisible = true;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.5,
        vx: (Math.random() - 0.35) * 0.2,
        vy: -(Math.random() * 0.22 + 0.06),
        alpha: Math.random() * 0.28 + 0.08
      };
    }

    function populate() {
      particles = [];
      var count = width < 768 ? 14 : 26;
      for (var i = 0; i < count; i++) {
        particles.push(createParticle());
      }
    }

    function step() {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -8) {
          p.y = height + 8;
          p.x = Math.random() * width;
        }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, ' + p.alpha + ')';
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(step);
    }

    function start() {
      if (rafId === null && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    resize();
    populate();
    start();

    window.addEventListener('resize', function () {
      resize();
      populate();
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) start();
    });

    if ('IntersectionObserver' in window) {
      var heroObserver = new IntersectionObserver(
        function (entries) {
          isVisible = entries[0].isIntersecting;
          if (isVisible) start();
        },
        { threshold: 0 }
      );
      heroObserver.observe(canvas);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initScrollReveals();
    initParallax();
    initAtmosphereParticles();
  });
})();
