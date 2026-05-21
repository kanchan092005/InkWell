const API_BASE = '/api';
const Auth = {
  getToken: () => localStorage.getItem('token'),
  getUser:  () => JSON.parse(localStorage.getItem('user') || 'null'),
  isLoggedIn: () => !!localStorage.getItem('token'),
  save: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
async function api(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = Auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${path}`, opts);
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
function toast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => el.remove(), 300);
  }, 3500);
}
function renderNav(activePage = '') {
  const user = Auth.getUser();
  const isLoggedIn = Auth.isLoggedIn();
  const pages = { home: 'index.html', cart: 'cart.html', orders: 'orders.html' };

  document.querySelector('nav .nav-links').innerHTML = isLoggedIn
    ? `<span class="nav-user">Hello, ${user.name.split(' ')[0]} 👋</span>
       <a href="index.html" ${activePage==='home'?'style="color:var(--paper)"':''}>Shop</a>
       <a href="cart.html" id="nav-cart-link" ${activePage==='cart'?'style="color:var(--paper)"':''}>
         Cart <span class="cart-badge" id="nav-cart-count">0</span>
       </a>
       <a href="orders.html" ${activePage==='orders'?'style="color:var(--paper)"':''}>Orders</a>
       <a href="#" class="btn-nav" onclick="logout()">Logout</a>`
    : `<a href="index.html">Shop</a>
       <a href="login.html" class="btn-nav">Login</a>
       <a href="register.html">Register</a>`;

  if (isLoggedIn) updateCartCount();
}

async function updateCartCount() {
  try {
    const data = await api('GET', '/cart');
    const count = (data.cart?.items || []).reduce((s, i) => s + i.quantity, 0);
    const el = document.getElementById('nav-cart-count');
    if (el) el.textContent = count;
  } catch (_) {}
}

function logout() {
  Auth.clear();
  toast('Logged out successfully', 'success');
  setTimeout(() => window.location.href = 'index.html', 800);
}
