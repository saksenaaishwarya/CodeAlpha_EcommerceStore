/* Register page — validates fields, confirms password, then POSTs to
   /api/auth/register and logs the user in. */
(function () {
  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg || '';
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('register-form');
    if (!form) return;

    if (window.Auth.isLoggedIn()) {
      window.location.href = '/products';
      return;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      ['name-error', 'email-error', 'password-error', 'confirm-error'].forEach((id) => showError(id, ''));

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const password = form.password.value;
      const confirm = form.confirm.value;
      let valid = true;

      if (name.length < 2) {
        showError('name-error', 'Name must be at least 2 characters');
        valid = false;
      }
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        showError('email-error', 'Enter a valid email address');
        valid = false;
      }
      if (password.length < 6) {
        showError('password-error', 'Password must be at least 6 characters');
        valid = false;
      }
      if (password !== confirm) {
        showError('confirm-error', 'Passwords do not match');
        valid = false;
      }
      if (!valid) return;

      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Creating account…';

      try {
        const data = await window.API.post('/auth/register', { name, email, password });
        window.Auth.saveSession(data.token, data.user);
        window.UI.toast('Account created!', 'success', 1500);
        setTimeout(() => (window.location.href = '/products'), 600);
      } catch (err) {
        window.UI.toast(err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Create account';
      }
    });
  });
})();
