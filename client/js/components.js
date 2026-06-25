/* Reusable render helpers shared by the home and products pages,
   so the product-card markup lives in exactly one place. */
(function () {
  const { escapeHtml, formatPrice, stars } = window.UI;

  /** Build the HTML for a single product card. */
  function productCard(p) {
    const inStock = p.stock > 0;
    const wished = window.Wishlist.has(p._id);
    return `
      <article class="product-card" data-id="${p._id}">
        <div class="product-thumb">
          <span class="badge ${inStock ? 'in' : 'out'}">
            ${inStock ? 'In stock' : 'Out of stock'}
          </span>
          <a href="/product?id=${p._id}">
            <img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}"
                 loading="lazy"
                 onerror="this.src='https://placehold.co/600x450?text=No+Image'">
          </a>
        </div>
        <div class="product-body">
          <span class="product-category">${escapeHtml(p.category)}</span>
          <h3 class="product-name">
            <a href="/product?id=${p._id}">${escapeHtml(p.name)}</a>
          </h3>
          <div class="rating">${stars(p.rating)}<span>(${p.rating.toFixed(1)})</span></div>
          <p class="product-desc">${escapeHtml(p.description)}</p>
          <div class="product-foot">
            <span class="price">${formatPrice(p.price)}</span>
            <div style="display:flex;gap:.4rem;align-items:center;">
              <button class="wishlist-btn ${wished ? 'active' : ''}"
                      data-wish="${p._id}" title="Wishlist">♥</button>
              <button class="btn btn-sm add-cart-btn" data-add="${p._id}"
                      ${inStock ? '' : 'disabled'}>
                ${inStock ? 'Add' : 'Sold out'}
              </button>
            </div>
          </div>
        </div>
      </article>`;
  }

  /** Render a list of products into a grid container and wire buttons. */
  function renderProductGrid(container, products) {
    if (!products.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="icon">🔍</div>
          <h3>No products found</h3>
          <p>Try adjusting your search or filters.</p>
        </div>`;
      return;
    }
    container.innerHTML = products.map(productCard).join('');

    container.querySelectorAll('[data-add]').forEach((btn) =>
      btn.addEventListener('click', () => window.CartService.add(btn.dataset.add))
    );
    container.querySelectorAll('[data-wish]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const now = window.Wishlist.toggle(btn.dataset.wish);
        btn.classList.toggle('active', now);
        window.UI.toast(now ? 'Added to wishlist' : 'Removed from wishlist', 'info', 1500);
      })
    );
  }

  window.Components = { productCard, renderProductGrid };
})();
