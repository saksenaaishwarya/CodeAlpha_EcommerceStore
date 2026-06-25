/* Login page — client-side validation then POST /api/auth/login. */
(function () {
  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg || '';
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    if (!form) return;

    // Already logged in? Skip straight to the store.
    if (window.Auth.isLoggedIn()) {
      window.location.href = '/products';
      return;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      showError('email-error', '');
      showError('password-error', '');

      const email = form.email.value.trim();
      const password = form.password.value;
      let valid = true;

      if (!/^\S+@\S+\.\S+$/.test(email)) {
        showError('email-error', 'Enter a valid email address');
        valid = false;
      }
      if (password.length < 6) {
        showError('password-error', 'Password must be at least 6 characters');
        valid = false;
      }
      if (!valid) return;

      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Signing in…';

      try {
        const data = await window.API.post('/auth/login', { email, password });
        window.Auth.saveSession(data.token, data.user);
        window.UI.toast('Welcome back!', 'success', 1500);
        const next = window.UI.getParam('next') || '/products';
        setTimeout(() => (window.location.href = decodeURIComponent(next)), 600);
      } catch (err) {
        window.UI.toast(err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Sign in';
      }
    });
  });
})();
