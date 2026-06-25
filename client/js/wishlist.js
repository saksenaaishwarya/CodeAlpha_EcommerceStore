/* Lightweight wishlist stored in localStorage (bonus feature).
   Holds an array of product ids. */
(function () {
  const { WISHLIST_KEY } = window.APP_CONFIG;

  function all() {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
    } catch (_) {
      return [];
    }
  }

  function has(id) {
    return all().includes(id);
  }

  function toggle(id) {
    const list = all();
    const idx = list.indexOf(id);
    if (idx === -1) list.push(id);
    else list.splice(idx, 1);
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    return idx === -1; // true = now in wishlist
  }

  window.Wishlist = { all, has, toggle };
})();
