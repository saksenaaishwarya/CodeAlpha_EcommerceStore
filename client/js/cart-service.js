/* Cart operations shared across pages (add to cart, badge count).
   The cart itself lives in MongoDB; these helpers call the API and
   keep the header badge in sync. */
(function () {
  /** Update the header cart badge with the live item count. */
  async function refreshBadge() {
    const badge = document.querySelector('.cart-badge');
    if (!badge) return;
    if (!window.Auth.isLoggedIn()) {
      badge.classList.add('hidden');
      return;
    }
    try {
      const { cart } = await window.API.get('/cart');
      const count = cart.totalItems || 0;
      badge.textContent = count;
      badge.classList.toggle('hidden', count === 0);
    } catch (_) {
      badge.classList.add('hidden');
    }
  }

  /** Add a product to the cart (guards against guests). */
  async function add(productId, quantity = 1) {
    if (!window.Auth.isLoggedIn()) {
      window.UI.toast('Please log in to add items to your cart', 'info');
      setTimeout(() => (window.location.href = '/login?next=' + encodeURIComponent(location.pathname + location.search)), 900);
      return false;
    }
    try {
      await window.API.post('/cart', { productId, quantity });
      window.UI.toast('Added to cart', 'success');
      await refreshBadge();
      return true;
    } catch (err) {
      window.UI.toast(err.message, 'error');
      return false;
    }
  }

  window.CartService = { refreshBadge, add };
})();
