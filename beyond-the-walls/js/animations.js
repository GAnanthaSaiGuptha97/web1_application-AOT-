/* ==========================================================================
   BEYOND THE WALLS — Visual Animations, Scroll Reveals & Atmosphere
   Lightweight, GPU-friendly, respects prefers-reduced-motion.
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
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.12
      }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* 2. Subtle Scroll Parallax Using requestAnimationFrame */
  function initParallax() {
    if (prefersReducedMotion) return;

    var layers = document.querySelectorAll('[data-parallax]');
    if (!layers.length) return;

    var ticking = false;

    function updateParallax() {
      var vh = window.innerHeight || 800;

      layers.forEach(function (layer) {
        var speed = parseFloat(layer.getAttribute('data-parallax')) || 0.1;
        var parent = layer.parentElement;
        if (!parent) return;

        var rect = parent.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;

        var progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        var offset = Math.max(-44, Math.min(44, progress * speed * -140));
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

  /* 3. Subtle Atmospheric Ash / Dust / Ember Particles */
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
      var isEmber = Math.random() < 0.16;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isEmber ? Math.random() * 1.6 + 0.7 : Math.random() * 1.9 + 0.5,
        vx: (Math.random() - 0.35) * 0.24,
        vy: -(Math.random() * 0.28 + 0.08),
        alpha: isEmber ? Math.random() * 0.45 + 0.2 : Math.random() * 0.28 + 0.08,
        color: isEmber ? '180, 118, 86' : '229, 224, 213'
      };
    }

    function populate() {
      particles = [];
      var count = width < 768 ? 18 : 34;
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
        ctx.fillStyle = 'rgba(' + p.color + ', ' + p.alpha + ')';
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
