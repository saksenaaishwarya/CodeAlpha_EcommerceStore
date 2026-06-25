/* Renders the shared header + footer into every page and wires up
   global behaviour (active link, mobile menu, auth-aware nav, cart
   badge). Each page includes <div id="site-header"></div> and
   <div id="site-footer"></div> placeholders. */
(function () {
  function renderHeader() {
    const mount = document.getElementById('site-header');
    if (!mount) return;
    const loggedIn = window.Auth.isLoggedIn();
    const user = window.Auth.getUser();

    const accountLinks = loggedIn
      ? `
        <a href="/orders">Orders</a>
        <a href="/profile">Hi, ${window.UI.escapeHtml((user && user.name.split(' ')[0]) || 'Account')}</a>
        <button class="btn btn-sm btn-outline" id="logout-btn">Logout</button>`
      : `
        <a href="/login">Login</a>
        <a href="/register" class="btn btn-sm">Sign up</a>`;

    mount.innerHTML = `
      <header class="site-header">
        <nav class="nav">
          <a href="/" class="logo">🛍️ ShopEase</a>
          <button class="nav-toggle" aria-label="Toggle menu">☰</button>
          <div class="nav-links">
            <a href="/">Home</a>
            <a href="/products">Products</a>
            <a href="/cart" class="cart-link">Cart
              <span class="cart-badge hidden">0</span>
            </a>
            ${accountLinks}
          </div>
        </nav>
      </header>`;

    // Highlight the current page link.
    const path = window.location.pathname;
    mount.querySelectorAll('.nav-links a').forEach((a) => {
      if (a.getAttribute('href') === path) a.classList.add('active');
    });

    // Mobile menu toggle.
    const toggle = mount.querySelector('.nav-toggle');
    const links = mount.querySelector('.nav-links');
    toggle.addEventListener('click', () => links.classList.toggle('open'));

    // Logout.
    const logoutBtn = mount.querySelector('#logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', () => window.Auth.logout());
  }

  function renderFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;
    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <h4>🛍️ ShopEase</h4>
              <p>A modern demo e-commerce store built with vanilla JS,
                 Express and MongoDB for the CodeAlpha internship.</p>
            </div>
            <div>
              <h4>Shop</h4>
              <ul class="footer-links">
                <li><a href="/products">All Products</a></li>
                <li><a href="/cart">Cart</a></li>
                <li><a href="/orders">Order History</a></li>
              </ul>
            </div>
            <div>
              <h4>Account</h4>
              <ul class="footer-links">
                <li><a href="/login">Login</a></li>
                <li><a href="/register">Register</a></li>
                <li><a href="/profile">Profile</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            &copy; 2026 ShopEase · Built by Aishwarya Saksena · MIT License
          </div>
        </div>
      </footer>`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
    window.CartService.refreshBadge();
  });
})();
