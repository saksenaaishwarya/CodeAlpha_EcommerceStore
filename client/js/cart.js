/* Cart page — lists items, update/remove/empty, totals and checkout.
   The cart is persisted in MongoDB, so it survives refresh and login
   from other devices. */
(function () {
  const { escapeHtml, formatPrice } = window.UI;

  function renderEmpty(root) {
    root.innerHTML = `
      <div class="empty-state">
        <div class="icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="/products" class="btn mt-2">Continue shopping</a>
      </div>`;
  }

  function render(cart) {
    const root = document.getElementById('cart-root');

    if (!cart.items.length) {
      renderEmpty(root);
      return;
    }

    const itemsHtml = cart.items
      .map(
        (item) => `
        <div class="cart-item" data-id="${item.product}">
          <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.name)}"
               onerror="this.src='https://placehold.co/200x200?text=No+Image'">
          <div>
            <a href="/product?id=${item.product}" class="ci-name">${escapeHtml(item.name)}</a>
            <div class="ci-price">${formatPrice(item.price)} each · ${escapeHtml(item.category)}</div>
            <div class="ci-controls">
              <div class="ci-qty">
                <button data-dec="${item.product}">−</button>
                <span>${item.quantity}</span>
                <button data-inc="${item.product}">+</button>
              </div>
              <button class="ci-remove" data-remove="${item.product}">Remove</button>
            </div>
          </div>
          <div class="price">${formatPrice(item.subtotal)}</div>
        </div>`
      )
      .join('');

    root.innerHTML = `
      <div class="cart-layout">
        <div>
          <div class="row-between" style="margin-bottom:1rem;">
            <h2 class="section-title" style="margin:0;">Cart (${cart.totalItems})</h2>
            <button class="btn-ghost btn btn-sm" id="empty-cart">Empty cart</button>
          </div>
          ${itemsHtml}
          <a href="/products" class="btn btn-outline mt-2">← Continue shopping</a>
        </div>
        <aside class="summary">
          <h3>Order Summary</h3>
          <div class="summary-row"><span>Items</span><span>${cart.totalItems}</span></div>
          <div class="summary-row"><span>Shipping</span><span>Free</span></div>
          <div class="summary-total"><span>Total</span><span>${formatPrice(cart.totalPrice)}</span></div>
          <a href="/checkout" class="btn btn-block mt-2">Proceed to Checkout</a>
        </aside>
      </div>`;

    wireControls(cart);
  }

  function wireControls(cart) {
    const byId = (id) => cart.items.find((i) => i.product === id);

    document.querySelectorAll('[data-inc]').forEach((b) =>
      b.addEventListener('click', () => updateQty(b.dataset.inc, byId(b.dataset.inc).quantity + 1))
    );
    document.querySelectorAll('[data-dec]').forEach((b) =>
      b.addEventListener('click', () => {
        const item = byId(b.dataset.dec);
        if (item.quantity <= 1) return removeItem(b.dataset.dec);
        updateQty(b.dataset.dec, item.quantity - 1);
      })
    );
    document.querySelectorAll('[data-remove]').forEach((b) =>
      b.addEventListener('click', () => removeItem(b.dataset.remove))
    );
    const emptyBtn = document.getElementById('empty-cart');
    if (emptyBtn) emptyBtn.addEventListener('click', emptyCart);
  }

  async function updateQty(productId, quantity) {
    try {
      const { cart } = await window.API.put(`/cart/${productId}`, { quantity });
      render(cart);
      window.CartService.refreshBadge();
    } catch (err) {
      window.UI.toast(err.message, 'error');
    }
  }

  async function removeItem(productId) {
    try {
      const { cart } = await window.API.del(`/cart/${productId}`);
      render(cart);
      window.CartService.refreshBadge();
      window.UI.toast('Item removed', 'info', 1500);
    } catch (err) {
      window.UI.toast(err.message, 'error');
    }
  }

  async function emptyCart() {
    if (!confirm('Remove all items from your cart?')) return;
    try {
      const { cart } = await window.API.del('/cart');
      render(cart);
      window.CartService.refreshBadge();
    } catch (err) {
      window.UI.toast(err.message, 'error');
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.Auth.requireAuth()) return;
    const root = document.getElementById('cart-root');
    window.UI.showSpinner(root);
    try {
      const { cart } = await window.API.get('/cart');
      render(cart);
    } catch (err) {
      root.innerHTML = `<p class="text-center">${escapeHtml(err.message)}</p>`;
    }
  });
})();
