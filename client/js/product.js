/* Product details page — large image, full description, quantity
   selector, add to cart and related products. */
(function () {
  const { escapeHtml, formatPrice, stars, getParam } = window.UI;

  function render(product) {
    const root = document.getElementById('detail');
    const inStock = product.stock > 0;
    const max = Math.max(product.stock, 1);

    root.innerHTML = `
      <div class="detail-img">
        <img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}"
             onerror="this.src='https://placehold.co/600x600?text=No+Image'">
      </div>
      <div class="detail-info">
        <span class="product-category">${escapeHtml(product.category)}</span>
        <h1>${escapeHtml(product.name)}</h1>
        <div class="rating">${stars(product.rating)}<span>(${product.rating.toFixed(1)} rating)</span></div>
        <div class="price">${formatPrice(product.price)}</div>
        <p class="desc">${escapeHtml(product.description)}</p>

        <ul class="meta-list">
          <li><span>Availability</span>
            <span>${inStock ? `${product.stock} in stock` : 'Out of stock'}</span></li>
          <li><span>Category</span><span>${escapeHtml(product.category)}</span></li>
        </ul>

        <div class="qty-selector ${inStock ? '' : 'hidden'}">
          <button id="qty-minus" aria-label="Decrease">−</button>
          <input id="qty" type="number" value="1" min="1" max="${max}" />
          <button id="qty-plus" aria-label="Increase">+</button>
        </div>

        <div style="display:flex;gap:.75rem;flex-wrap:wrap;">
          <button class="btn btn-block add-btn" id="add-btn" ${inStock ? '' : 'disabled'}>
            ${inStock ? '🛒 Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>`;

    if (!inStock) return;

    const qty = document.getElementById('qty');
    document.getElementById('qty-minus').addEventListener('click', () => {
      qty.value = Math.max(1, Number(qty.value) - 1);
    });
    document.getElementById('qty-plus').addEventListener('click', () => {
      qty.value = Math.min(max, Number(qty.value) + 1);
    });
    qty.addEventListener('change', () => {
      let v = Number(qty.value);
      if (isNaN(v) || v < 1) v = 1;
      if (v > max) v = max;
      qty.value = v;
    });

    document.getElementById('add-btn').addEventListener('click', () =>
      window.CartService.add(product._id, Number(qty.value))
    );
  }

  function renderRelated(related) {
    const wrap = document.getElementById('related');
    const grid = document.getElementById('related-grid');
    if (!related.length) {
      wrap.classList.add('hidden');
      return;
    }
    window.Components.renderProductGrid(grid, related);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const id = getParam('id');
    const root = document.getElementById('detail');
    if (!id) {
      root.innerHTML = '<p class="text-center">No product specified.</p>';
      return;
    }
    window.UI.showSpinner(root);
    try {
      const { product, related } = await window.API.get(`/products/${id}`);
      document.title = `${product.name} · ShopEase`;
      render(product);
      renderRelated(related);
    } catch (err) {
      root.innerHTML = `
        <div class="empty-state">
          <div class="icon">😕</div>
          <h3>Product not found</h3>
          <p>${escapeHtml(err.message)}</p>
          <a href="/products" class="btn mt-2">Back to products</a>
        </div>`;
    }
  });
})();
