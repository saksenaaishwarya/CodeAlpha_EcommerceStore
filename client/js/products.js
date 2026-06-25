/* Products listing page — search, category/price filters, sorting and
   pagination. State lives in a single object; any change re-queries the
   API with debouncing on the search box. */
(function () {
  const { PAGE_SIZE } = window.APP_CONFIG;

  const state = {
    search: '',
    category: 'all',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
    page: 1,
  };

  let grid, pagination, resultInfo;

  function buildQuery() {
    const q = new URLSearchParams();
    if (state.search) q.set('search', state.search);
    if (state.category && state.category !== 'all') q.set('category', state.category);
    if (state.minPrice) q.set('minPrice', state.minPrice);
    if (state.maxPrice) q.set('maxPrice', state.maxPrice);
    q.set('sort', state.sort);
    q.set('page', state.page);
    q.set('limit', PAGE_SIZE);
    return q.toString();
  }

  async function load() {
    window.UI.showSpinner(grid);
    pagination.innerHTML = '';
    try {
      const data = await window.API.get(`/products?${buildQuery()}`);
      resultInfo.textContent = `${data.total} product${data.total === 1 ? '' : 's'} found`;
      window.Components.renderProductGrid(grid, data.products);
      renderPagination(data.page, data.pages);
    } catch (err) {
      grid.innerHTML = `<p class="text-center">${window.UI.escapeHtml(err.message)}</p>`;
    }
  }

  function renderPagination(current, pages) {
    if (pages <= 1) return;
    let html = `<button ${current === 1 ? 'disabled' : ''} data-page="${current - 1}">‹ Prev</button>`;
    for (let i = 1; i <= pages; i++) {
      html += `<button class="${i === current ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    html += `<button ${current === pages ? 'disabled' : ''} data-page="${current + 1}">Next ›</button>`;
    pagination.innerHTML = html;
    pagination.querySelectorAll('[data-page]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.page = Number(btn.dataset.page);
        load();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
    );
  }

  async function loadCategories(select) {
    try {
      const { categories } = await window.API.get('/products/categories');
      categories.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
      });
    } catch (_) {
      /* non-fatal */
    }
  }

  // Simple debounce so we don't fire a request on every keystroke.
  function debounce(fn, delay = 400) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    grid = document.getElementById('product-grid');
    pagination = document.getElementById('pagination');
    resultInfo = document.getElementById('result-info');
    if (!grid) return;

    const searchInput = document.getElementById('search');
    const categorySelect = document.getElementById('category');
    const sortSelect = document.getElementById('sort');
    const minInput = document.getElementById('min-price');
    const maxInput = document.getElementById('max-price');
    const clearBtn = document.getElementById('clear-filters');

    // Pre-fill search from URL (?search=...) e.g. links from the home page.
    const urlSearch = window.UI.getParam('search');
    if (urlSearch) {
      state.search = urlSearch;
      searchInput.value = urlSearch;
    }

    loadCategories(categorySelect);

    searchInput.addEventListener('input', debounce((e) => {
      state.search = e.target.value.trim();
      state.page = 1;
      load();
    }));
    categorySelect.addEventListener('change', (e) => {
      state.category = e.target.value;
      state.page = 1;
      load();
    });
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      state.page = 1;
      load();
    });
    const priceHandler = debounce(() => {
      state.minPrice = minInput.value;
      state.maxPrice = maxInput.value;
      state.page = 1;
      load();
    });
    minInput.addEventListener('input', priceHandler);
    maxInput.addEventListener('input', priceHandler);

    clearBtn.addEventListener('click', () => {
      Object.assign(state, { search: '', category: 'all', minPrice: '', maxPrice: '', sort: 'newest', page: 1 });
      searchInput.value = '';
      categorySelect.value = 'all';
      sortSelect.value = 'newest';
      minInput.value = '';
      maxInput.value = '';
      load();
    });

    load();
  });
})();
