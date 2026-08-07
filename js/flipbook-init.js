/* ==========================================================================
   Flipbook Init — StPageFlip + Click-Zone Navigation
   Right half → next page, Left half → previous page
   Includes debounce to prevent page-skipping bug
   ========================================================================== */

(function () {
  'use strict';

  let pageFlip = null;
  let totalPages = 0;
  let isFlipLocked = false;       // Debounce guard to prevent double-flips
  const FLIP_LOCK_MS = 900;       // Must be slightly longer than flippingTime (800ms)

  function initFlipbook() {
    const container = document.getElementById('magazine');
    const pages = document.querySelectorAll('#magazine .page');

    if (!container || pages.length === 0) {
      console.warn('Flipbook: no container or pages found');
      return;
    }

    if (typeof St === 'undefined' || !St.PageFlip) {
      console.warn('StPageFlip library not loaded');
      return;
    }

    totalPages = pages.length;

    // Initialize StPageFlip
    pageFlip = new St.PageFlip(container, {
      width: 550,
      height: 733,
      size: 'stretch',
      maxShadowOpacity: 0.5,
      showCover: true,
      mobileScrollSupport: false,
      clickEventForward: false,   // We handle clicks ourselves
      useMouseEvents: true,
      swipeDistance: 30,
      showPageCorners: true,
      flippingTime: 800,
      usePortrait: true,
      startZIndex: 0,
      autoSize: true,
      maxWidth: 1100,
      maxHeight: 1500,
      minWidth: 280,
      minHeight: 380,
      drawShadow: true,
      startPage: 0
    });

    pageFlip.loadFromHTML(pages);

    // ---- Click-Zone Navigation ----
    container.addEventListener('click', handleClickZone);

    // ---- Cursor Hints ----
    container.addEventListener('mousemove', handleCursorHint);
    container.addEventListener('mouseleave', () => {
      container.style.cursor = 'default';
    });

    // ---- Keyboard Navigation ----
    document.addEventListener('keydown', handleKeyNav);

    // ---- Page Change Events ----
    pageFlip.on('flip', (e) => {
      updatePageIndicator(e.data);
      triggerPageEntranceAnimation(e.data);
      checkEndingPage(e.data);
    });

    // Initial page indicator
    updatePageIndicator(0);

    return pageFlip;
  }

  /**
   * Lock flipping for FLIP_LOCK_MS to prevent double-flip (page-skipping).
   * StPageFlip's own drag + our click handler can fire simultaneously,
   * causing pages to skip. This debounce prevents that.
   */
  function lockFlip() {
    isFlipLocked = true;
    setTimeout(() => {
      isFlipLocked = false;
    }, FLIP_LOCK_MS);
  }

  /**
   * Safely flip to the next page with debounce guard.
   */
  function safeFlipNext() {
    if (!pageFlip || isFlipLocked) return;
    lockFlip();
    pageFlip.flipNext();
  }

  /**
   * Safely flip to the previous page with debounce guard.
   */
  function safeFlipPrev() {
    if (!pageFlip || isFlipLocked) return;
    lockFlip();
    pageFlip.flipPrev();
  }

  function handleClickZone(e) {
    if (!pageFlip || isFlipLocked) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const midpoint = rect.width / 2;

    if (clickX > midpoint) {
      safeFlipNext();
    } else {
      safeFlipPrev();
    }
  }

  function handleCursorHint(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const midpoint = rect.width / 2;

    if (mouseX > midpoint) {
      e.currentTarget.style.cursor = 'e-resize';
    } else {
      e.currentTarget.style.cursor = 'w-resize';
    }
  }

  function handleKeyNav(e) {
    if (!pageFlip || isFlipLocked) return;

    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      safeFlipNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      safeFlipPrev();
    }
  }

  function updatePageIndicator(pageIndex) {
    const indicator = document.getElementById('pageIndicator');
    if (indicator) {
      indicator.textContent = (pageIndex + 1) + ' / ' + totalPages;
    }
  }

  function triggerPageEntranceAnimation(pageIndex) {
    // Remove active class from all pages
    const pages = document.querySelectorAll('#magazine .page');
    pages.forEach(p => p.classList.remove('page-active'));

    // Add active class to current page for CSS entrance animations
    if (pages[pageIndex]) {
      pages[pageIndex].classList.add('page-active');
    }
  }

  function checkEndingPage(pageIndex) {
    if (pageIndex === totalPages - 1) {
      // Last page reached — trigger typewriter animation
      if (typeof window.MagazineEnding !== 'undefined') {
        window.MagazineEnding.startTypewriter();
      }
    }
  }

  function getPageFlip() {
    return pageFlip;
  }

  function goToFirstPage() {
    if (pageFlip) {
      pageFlip.flip(0);
    }
  }

  // Expose globally — includes flipNext/flipPrev for nav buttons
  window.MagazineFlipbook = {
    init: initFlipbook,
    getPageFlip: getPageFlip,
    goToFirstPage: goToFirstPage,
    flipNext: safeFlipNext,
    flipPrev: safeFlipPrev
  };
})();
