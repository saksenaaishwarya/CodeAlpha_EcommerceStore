/* Thin fetch wrapper around the REST API.
   - Sends the JWT both as a cookie (credentials) and as a Bearer header
     so the app works whether or not third-party cookies are blocked.
   - Throws an Error with the server's message on non-2xx responses,
     so callers can simply try/catch and show err.message. */
(function () {
  const { API_BASE, TOKEN_KEY } = window.APP_CONFIG;

  async function request(method, path, body) {
    const headers = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body ? JSON.stringify(body) : undefined,
    });

    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      /* empty / non-JSON response */
    }

    if (!res.ok) {
      const message = data.message || `Request failed (${res.status})`;
      const error = new Error(message);
      error.status = res.status;
      error.data = data;
      throw error;
    }
    return data;
  }

  window.API = {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    put: (path, body) => request('PUT', path, body),
    del: (path, body) => request('DELETE', path, body),
  };
})();
