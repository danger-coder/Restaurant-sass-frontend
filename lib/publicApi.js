// Public-facing API helpers (no auth required)
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Get ownerId from env (set at build time for single-restaurant deployment)
const RESTAURANT_ID = process.env.NEXT_PUBLIC_RESTAURANT_ID || '';

function qs(params = {}) {
  const q = { ...params };
  if (RESTAURANT_ID && !q.restaurant) q.restaurant = RESTAURANT_ID;
  return new URLSearchParams(q).toString();
}

async function get(path, params = {}) {
  const res = await fetch(`${API_URL}/public/${path}?${qs(params)}`, { cache: 'no-store' });
  if (!res.ok) throw new Error((await res.json()).message || 'Error');
  return res.json();
}

async function post(path, body, params = {}) {
  const res = await fetch(`${API_URL}/public/${path}?${qs(params)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error');
  return data;
}

export const publicApi = {
  getSite: (params) => get('site', params),
  getCategories: (params) => get('categories', params),
  getMenu: (params) => get('menu', params),
  getMenuItem: (id) => fetch(`${API_URL}/public/menu/${id}`).then((r) => r.json()),
  placeOrder: (body, params) => post('orders', body, params),
  trackOrder: (id) => fetch(`${API_URL}/public/orders/${id}`).then((r) => r.json()),
  getMyOrders: (params) => get('orders', params),
  submitContact: (body, params) => post('contact', body, params),
};
