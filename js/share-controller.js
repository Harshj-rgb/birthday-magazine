/* ==========================================================================
   Share Controller — Web Share API + Clipboard Fallback + Toast
   ========================================================================== */

(function () {
  'use strict';

  const SHARE_TITLE = "ARIA — Birthday Magazine";
  const SHARE_TEXT = "A special birthday magazine made just for you ✨";

  function initShare() {
    // Cover share button
    const coverShareBtn = document.getElementById('coverShareBtn');
    if (coverShareBtn) {
      coverShareBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Don't trigger page flip
        shareMagazine();
      });
    }

    // Ending share button
    const endShareBtn = document.getElementById('endShareBtn');
    if (endShareBtn) {
      endShareBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        shareMagazine();
      });
    }
  }

  function shareMagazine() {
    const shareUrl = window.location.href;

    // Try Web Share API first (mainly mobile)
    if (navigator.share) {
      navigator.share({
        title: SHARE_TITLE,
        text: SHARE_TEXT,
        url: shareUrl
      }).catch((err) => {
        if (err.name !== 'AbortError') {
          // User didn't cancel — fallback
          copyToClipboard(shareUrl);
        }
      });
    } else {
      // Desktop fallback — copy link
      copyToClipboard(shareUrl);
    }
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('Link copied — share it with friends! ✨'))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showToast('Link copied — share it with friends! ✨');
    } catch (e) {
      showToast('Copy this link: ' + text);
    }
    document.body.removeChild(textarea);
  }

  function showToast(message) {
    const toast = document.getElementById('toastNotification');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // Expose globally
  window.MagazineShare = {
    init: initShare,
    share: shareMagazine,
    showToast: showToast
  };
})();
