const API_URL = import.meta.env.VITE_API_URL || 'https://proyecto-idgs9-v1.onrender.com';
const API_APP_TOKEN = import.meta.env.VITE_API_APP_TOKEN || '';

// Cliente HTTP genérico con doble JWT (x-api-token + Authorization Bearer)
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    'x-api-token': API_APP_TOKEN,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (window.location.pathname !== '/' && window.location.pathname !== '/login') {
      window.location.href = '/';
    }
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.message || 'Sesión expirada o credenciales inválidas.');
  }

  if (response.status === 403) {
    throw new Error('Acceso restringido: no tienes permisos para esta acción.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Error HTTP ${response.status}`);
  }

  return data;
}

// --- Auth ---
export function loginRequest({ email, password }) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export function registerRequest({ nombre, matricula, email, password }) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ nombre, matricula, email, password, rol: 'USER' })
  });
}

// --- Libros (Proyecto A) ---
export async function getBooks(search = '', categoria = '') {
  const params = new URLSearchParams();
  if (search.trim()) params.append('search', search.trim());
  if (categoria) params.append('categoria', categoria);
  const query = params.toString() ? `?${params.toString()}` : '';
  const data = await apiFetch(`/api/books${query}`);
  return Array.isArray(data) ? data : data.books || data.data || [];
}

export async function getCategories() {
  const data = await apiFetch('/api/books/categories');
  return Array.isArray(data) ? data : data.categories || data.data || [];
}

// --- Préstamos de Libros (Proyecto A) ---
export function createLoan({ bookId, userId, fechaDevolucionEstimada }) {
  return apiFetch('/api/loans/books', {
    method: 'POST',
    body: JSON.stringify({ bookId, userId, fechaDevolucionEstimada })
  });
}

export async function getMyLoans() {
  const data = await apiFetch('/api/loans/books');
  return Array.isArray(data) ? data : data.loans || data.data || [];
}
