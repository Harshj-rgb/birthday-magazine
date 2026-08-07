/* ==========================================================================
   Intro Animation — GSAP Timeline
   Falling magazine stack → birthday magazine pop → cover opens → flipbook
   ========================================================================== */

(function () {
  'use strict';

  const TOTAL_DURATION = 3.8; // seconds

  function initIntroAnimation(onComplete) {
    const introContainer = document.querySelector('.intro-container');
    const mocks = document.querySelectorAll('.magazine-mock');
    const mainMock = document.querySelector('.magazine-mock--main');

    if (!introContainer || !mainMock) {
      // No intro elements — skip directly
      if (onComplete) onComplete();
      return;
    }

    // Ensure GSAP is loaded
    if (typeof gsap === 'undefined') {
      console.warn('GSAP not loaded — skipping intro animation');
      introContainer.classList.add('hidden');
      if (onComplete) onComplete();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        // Fade out intro, then fire callback
        gsap.to(introContainer, {
          opacity: 0,
          duration: 0.4,
          ease: 'power2.inOut',
          onComplete: () => {
            introContainer.classList.add('hidden');
            if (onComplete) onComplete();
          }
        });
      }
    });

    // Initial state — all mocks hidden above viewport
    gsap.set(mocks, {
      y: -800,
      opacity: 0,
      rotation: 0,
      scale: 0.85
    });

    // ---- Phase 1: Stack drops in (0 – 1.6s) ----
    const bgMocks = Array.from(mocks).filter(m => !m.classList.contains('magazine-mock--main'));

    bgMocks.forEach((mock, i) => {
      tl.to(mock, {
        y: (i - 1) * 8,             // slight vertical offset for stack effect
        opacity: 0.6 + (i * 0.1),
        rotation: -6 + (i * 4),      // fan-like rotation
        scale: 0.85,
        duration: 0.6,
        ease: 'bounce.out'
      }, i * 0.2);
    });

    // ---- Phase 2: Birthday magazine pops forward (1.2s – 2.4s) ----
    tl.to(mainMock, {
      y: 0,
      opacity: 1,
      rotation: 0,
      scale: 1,
      duration: 0.8,
      ease: 'back.out(1.7)'
    }, 1.0);

    // Push background mocks back slightly
    tl.to(bgMocks, {
      scale: 0.75,
      opacity: 0.3,
      y: 10,
      duration: 0.5,
      ease: 'power2.out',
      stagger: 0.05
    }, 1.6);

    // ---- Phase 3: Main magazine "opens" (2.2s – 3.4s) ----
    // Simulate a cover opening by scaling + fading to white
    tl.to(mainMock, {
      scale: 1.3,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.in'
    }, 2.6);

    // Also fade background mocks
    tl.to(bgMocks, {
      opacity: 0,
      scale: 0.6,
      duration: 0.5,
      ease: 'power2.in'
    }, 2.8);
  }

  // Expose globally
  window.MagazineIntro = { init: initIntroAnimation };
})();
