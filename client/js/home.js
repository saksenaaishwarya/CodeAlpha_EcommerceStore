/* Home page — loads a handful of top-rated products as "Featured". */
(function () {
  document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('featured-grid');
    if (!grid) return;
    window.UI.showSpinner(grid);
    try {
      const { products } = await window.API.get('/products?sort=rating&limit=4');
      window.Components.renderProductGrid(grid, products);
    } catch (err) {
      grid.innerHTML = `<p class="text-center">Could not load products: ${window.UI.escapeHtml(err.message)}</p>`;
    }
  });
})();
