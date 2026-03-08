import api from './client';

export const authService = {
  register: (data) => api.post('auth/register', data),
  login: (data) => api.post('auth/login', data),
  refreshToken: (refresh) => api.post('auth/refresh', { refresh }),
};

export const productService = {
  getProducts: () => api.get('products/'),
};

export const cartService = {
  getCart: () => api.get('cart/'),
  addToCart: (productId, quantity = 1) => api.post('cart/add/', { product_id: productId, quantity }),
  removeFromCart: (productId) => api.post('cart/remove/', { product_id: productId }),
};
