/* ==========================================================================
   Audio Controller — Background music with autoplay-policy compliance
   ========================================================================== */

(function () {
  'use strict';

  let audioEl = null;
  let isMuted = false;
  let isPlaying = false;
  const AUDIO_SRC = 'assets/audio/the_mountain.mp3';
  const FADE_DURATION = 500; // ms

  function initAudio() {
    audioEl = new Audio(AUDIO_SRC);
    audioEl.loop = true;
    audioEl.volume = 0.2;
    audioEl.preload = 'auto';

    // Restore mute preference
    const savedMute = sessionStorage.getItem('magazine-audio-muted');
    if (savedMute === 'true') {
      isMuted = true;
    }
  }

  function startPlayback() {
    if (!audioEl || isPlaying || isMuted) return;

    const playPromise = audioEl.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          isPlaying = true;
          fadeVolume(0, 0.4, FADE_DURATION);
        })
        .catch((err) => {
          console.log('Audio autoplay blocked:', err.message);
        });
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    sessionStorage.setItem('magazine-audio-muted', isMuted);

    if (isMuted) {
      fadeVolume(audioEl.volume, 0, 300, () => {
        audioEl.pause();
        isPlaying = false;
      });
    } else {
      const playPromise = audioEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            isPlaying = true;
            fadeVolume(0, 0.4, FADE_DURATION);
          })
          .catch(() => { });
      }
    }

    updateMuteButton();
  }

  function updateMuteButton() {
    // Button removed from UI
  }

  function fadeVolume(from, to, duration, callback) {
    if (!audioEl) return;

    const startTime = performance.now();
    audioEl.volume = from;

    function step(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out quad
      const eased = 1 - (1 - progress) * (1 - progress);
      audioEl.volume = from + (to - from) * eased;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        audioEl.volume = to;
        if (callback) callback();
      }
    }

    requestAnimationFrame(step);
  }

  // Expose globally
  window.MagazineAudio = {
    init: initAudio,
    start: startPlayback,
    toggleMute: toggleMute
  };
})();
