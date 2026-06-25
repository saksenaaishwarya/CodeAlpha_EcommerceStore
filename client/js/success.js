/* Order success page — shows the confirmed order id, date, items and
   total fetched from GET /api/orders/:id. */
(function () {
  const { escapeHtml, formatPrice, getParam } = window.UI;

  function formatDate(iso) {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.Auth.requireAuth()) return;
    const box = document.getElementById('success-root');
    const id = getParam('id');

    if (!id) {
      box.innerHTML = '<p class="text-center">No order specified.</p>';
      return;
    }

    try {
      const { order } = await window.API.get(`/orders/${id}`);
      const lines = order.orderItems
        .map(
          (i) => `
          <div class="order-line">
            <img src="${escapeHtml(i.imageUrl)}" alt="${escapeHtml(i.name)}"
                 onerror="this.src='https://placehold.co/100x100?text=No+Image'">
            <span style="flex:1;text-align:left;">${escapeHtml(i.name)} × ${i.quantity}</span>
            <span>${formatPrice(i.price * i.quantity)}</span>
          </div>`
        )
        .join('');

      box.innerHTML = `
        <div class="success-box">
          <div class="success-check">✓</div>
          <h1>Thank you for your order!</h1>
          <p class="page-sub">A confirmation has been recorded for your account.</p>

          <div style="text-align:left;margin:1.5rem 0;">
            <div class="summary-row"><span>Order ID</span><span class="order-id">${order._id}</span></div>
            <div class="summary-row"><span>Date</span><span>${formatDate(order.createdAt)}</span></div>
            <div class="summary-row"><span>Status</span><span>${escapeHtml(order.status)}</span></div>
            <hr style="border:none;border-top:1px solid var(--color-border);margin:1rem 0;">
            ${lines}
            <div class="summary-total"><span>Total Paid</span><span>${formatPrice(order.totalPrice)}</span></div>
          </div>

          <div style="display:flex;gap:.75rem;justify-content:center;flex-wrap:wrap;">
            <a href="/orders" class="btn btn-outline">View My Orders</a>
            <a href="/products" class="btn">Continue Shopping</a>
          </div>
        </div>`;
    } catch (err) {
      box.innerHTML = `<p class="text-center">${escapeHtml(err.message)}</p>`;
    }
  });
})();
