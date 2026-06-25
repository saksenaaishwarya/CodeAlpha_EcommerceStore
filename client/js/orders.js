/* Order history page — lists all orders for the logged-in user. */
(function () {
  const { escapeHtml, formatPrice } = window.UI;

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  function orderCard(order) {
    const lines = order.orderItems
      .map(
        (i) => `
        <div class="order-line">
          <img src="${escapeHtml(i.imageUrl)}" alt="${escapeHtml(i.name)}"
               onerror="this.src='https://placehold.co/100x100?text=No+Image'">
          <span style="flex:1;">${escapeHtml(i.name)} × ${i.quantity}</span>
          <span>${formatPrice(i.price * i.quantity)}</span>
        </div>`
      )
      .join('');

    return `
      <div class="order-card">
        <div class="order-head">
          <div>
            <div class="order-id">#${order._id}</div>
            <small>Placed on ${formatDate(order.createdAt)}</small>
          </div>
          <span class="status-pill">${escapeHtml(order.status)}</span>
        </div>
        ${lines}
        <div class="summary-total"><span>Total</span><span>${formatPrice(order.totalPrice)}</span></div>
      </div>`;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.Auth.requireAuth()) return;
    const root = document.getElementById('orders-root');
    window.UI.showSpinner(root);

    try {
      const { orders } = await window.API.get('/orders');
      if (!orders.length) {
        root.innerHTML = `
          <div class="empty-state">
            <div class="icon">📦</div>
            <h3>No orders yet</h3>
            <p>When you place an order it will appear here.</p>
            <a href="/products" class="btn mt-2">Start shopping</a>
          </div>`;
        return;
      }
      root.innerHTML = orders.map(orderCard).join('');
    } catch (err) {
      root.innerHTML = `<p class="text-center">${escapeHtml(err.message)}</p>`;
    }
  });
})();
