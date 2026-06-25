/* Global frontend configuration.
   API_BASE is relative because the frontend is served by the same
   Express server that hosts the API. */
window.APP_CONFIG = {
  API_BASE: '/api',
  TOKEN_KEY: 'shopease_token',
  USER_KEY: 'shopease_user',
  WISHLIST_KEY: 'shopease_wishlist',
  PAGE_SIZE: 8,
};
