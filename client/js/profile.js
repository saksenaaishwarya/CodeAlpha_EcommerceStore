/* Profile page — shows the authenticated user's details (fetched live
   from GET /api/auth/profile) plus a quick order count. */
(function () {
  const { escapeHtml } = window.UI;

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.Auth.requireAuth()) return;
    const root = document.getElementById('profile-root');
    window.UI.showSpinner(root);

    try {
      const [{ user }, { count }] = await Promise.all([
        window.API.get('/auth/profile'),
        window.API.get('/orders'),
      ]);

      root.innerHTML = `
        <div class="form-card" style="max-width:520px;">
          <div style="text-align:center;margin-bottom:1.5rem;">
            <div style="width:80px;height:80px;border-radius:50%;margin:0 auto .75rem;
                        background:var(--color-primary);color:#fff;font-size:2rem;font-weight:700;
                        display:flex;align-items:center;justify-content:center;">
              ${escapeHtml(user.name.charAt(0).toUpperCase())}
            </div>
            <h2>${escapeHtml(user.name)}</h2>
            <p class="muted">${escapeHtml(user.email)}</p>
          </div>
          <ul class="meta-list">
            <li><span>Role</span><span>${escapeHtml(user.role)}</span></li>
            <li><span>Member since</span><span>${formatDate(user.createdAt)}</span></li>
            <li><span>Total orders</span><span>${count}</span></li>
          </ul>
          <div style="display:flex;gap:.75rem;margin-top:1.25rem;">
            <a href="/orders" class="btn btn-outline btn-block">My Orders</a>
            <button id="profile-logout" class="btn btn-danger btn-block">Logout</button>
          </div>
        </div>`;

      document.getElementById('profile-logout').addEventListener('click', () => window.Auth.logout());
    } catch (err) {
      root.innerHTML = `<p class="text-center">${escapeHtml(err.message)}</p>`;
    }
  });
})();
