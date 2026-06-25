/* Checkout page — review cart, fill shipping address, confirm order.
   On success the cart is cleared server-side and we redirect to the
   order success page. */
(function () {
  const { escapeHtml, formatPrice } = window.UI;

  function renderSummary(cart) {
    const box = document.getElementById('checkout-summary');
    box.innerHTML = `
      <h3>Your Order</h3>
      ${cart.items
        .map(
          (i) => `
        <div class="summary-row">
          <span>${escapeHtml(i.name)} × ${i.quantity}</span>
          <span>${formatPrice(i.subtotal)}</span>
        </div>`
        )
        .join('')}
      <div class="summary-total"><span>Total</span><span>${formatPrice(cart.totalPrice)}</span></div>`;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.Auth.requireAuth()) return;

    const form = document.getElementById('checkout-form');
    const summary = document.getElementById('checkout-summary');
    window.UI.showSpinner(summary);

    // Load the cart; bounce back if it's empty.
    let cart;
    try {
      ({ cart } = await window.API.get('/cart'));
    } catch (err) {
      window.UI.toast(err.message, 'error');
      return;
    }
    if (!cart.items.length) {
      window.UI.toast('Your cart is empty', 'info');
      setTimeout(() => (window.location.href = '/products'), 900);
      return;
    }
    renderSummary(cart);

    // Pre-fill the name from the logged-in user.
    const user = window.Auth.getUser();
    if (user) form.fullName.value = user.name;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const shippingAddress = {
        fullName: form.fullName.value.trim(),
        address: form.address.value.trim(),
        city: form.city.value.trim(),
        postalCode: form.postalCode.value.trim(),
        country: form.country.value.trim(),
      };

      // Basic required-field validation.
      const missing = Object.entries(shippingAddress).find(([, v]) => !v);
      if (missing) {
        window.UI.toast('Please fill in all shipping fields', 'error');
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Placing order…';

      try {
        const { order } = await window.API.post('/orders', { shippingAddress });
        window.CartService.refreshBadge();
        window.location.href = `/success?id=${order._id}`;
      } catch (err) {
        window.UI.toast(err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Confirm Order';
      }
    });
  });
})();
