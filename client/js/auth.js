/* Client-side auth state. The JWT and a small user object are cached in
   localStorage so the UI can reflect login state instantly; the server
   still re-verifies the token on every protected request. */
(function () {
  const { TOKEN_KEY, USER_KEY } = window.APP_CONFIG;

  function saveSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch (_) {
      return null;
    }
  }

  function isLoggedIn() {
    return !!localStorage.getItem(TOKEN_KEY);
  }

  /** Redirect guests to login, preserving where they wanted to go. */
  function requireAuth() {
    if (!isLoggedIn()) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/login?next=${next}`;
      return false;
    }
    return true;
  }

  async function logout() {
    try {
      await window.API.post('/auth/logout');
    } catch (_) {
      /* ignore network errors on logout */
    }
    clearSession();
    window.location.href = '/login';
  }

  window.Auth = { saveSession, clearSession, getUser, isLoggedIn, requireAuth, logout };
})();
