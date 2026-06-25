/* Shared UI helpers: toasts, spinners, formatting and safe HTML.
   Exposed on window.UI for use by every page script. */
(function () {
  // Ensure a toast container exists.
  function toastWrap() {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    return wrap;
  }

  /** Show a transient toast notification. type: success | error | info */
  function toast(message, type = 'info', duration = 3000) {
    const wrap = toastWrap();
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
    el.innerHTML = `<strong>${icon}</strong><span>${escapeHtml(message)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.classList.add('hide');
      el.addEventListener('animationend', () => el.remove());
    }, duration);
  }

  /** Render a centered spinner into a container element. */
  function showSpinner(container) {
    if (container) container.innerHTML = '<div class="spinner" role="status" aria-label="Loading"></div>';
  }

  /** Escape user/content strings before injecting into innerHTML. */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /** Format a number as USD currency. */
  function formatPrice(n) {
    return '$' + Number(n || 0).toFixed(2);
  }

  /** Build a star string for a 0–5 rating. */
  function stars(rating) {
    const full = Math.round(rating);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
  }

  /** Read a query-string parameter from the current URL. */
  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  window.UI = { toast, showSpinner, escapeHtml, formatPrice, stars, getParam };
})();
