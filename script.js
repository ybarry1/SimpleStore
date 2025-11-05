const PRODUCTS = [
  { id: 'p001', title: 'Wireless Headphones', price: 89.99, category: 'Audio', rating: 4.6, image: 'https://images.unsplash.com/photo-1518444028785-8f6c79f37a1a?q=80&w=600&auto=format&fit=crop' },
  { id: 'p002', title: 'Smart Watch', price: 129.00, category: 'Wearables', rating: 4.4, image: 'https://images.unsplash.com/photo-1511735111819-9a3f7709049c?q=80&w=600&auto=format&fit=crop' },
  { id: 'p003', title: 'Bluetooth Speaker', price: 59.50, category: 'Audio', rating: 4.3, image: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?q=80&w=600&auto=format&fit=crop' },
  { id: 'p004', title: 'Gaming Mouse', price: 39.99, category: 'Accessories', rating: 4.7, image: 'https://images.unsplash.com/photo-1588495752527-6b4028bf19a2?q=80&w=600&auto=format&fit=crop' },
  { id: 'p005', title: 'Mechanical Keyboard', price: 119.00, category: 'Accessories', rating: 4.8, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop' },
  { id: 'p006', title: '4K Monitor', price: 349.99, category: 'Computers', rating: 4.5, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop' },
  { id: 'p007', title: 'USB-C Hub', price: 29.99, category: 'Accessories', rating: 4.2, image: 'https://images.unsplash.com/photo-1585074906091-4561b4c78d05?q=80&w=600&auto=format&fit=crop' },
  { id: 'p008', title: 'Noise-Cancelling Earbuds', price: 79.00, category: 'Audio', rating: 4.1, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop' },
  { id: 'p009', title: 'Portable SSD 1TB', price: 149.00, category: 'Storage', rating: 4.9, image: 'https://images.unsplash.com/photo-1541799305544-53f7ab7aea3f?q=80&w=600&auto=format&fit=crop' },
  { id: 'p010', title: 'Laptop Stand', price: 24.99, category: 'Accessories', rating: 4.0, image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?q=80&w=600&auto=format&fit=crop' }
];

const els = {
  grid: document.getElementById('productGrid'),
  search: document.getElementById('searchInput'),
  category: document.getElementById('categorySelect'),
  priceRange: document.getElementById('priceRange'),
  priceValue: document.getElementById('priceValue'),
  alerts: document.getElementById('alerts'),
  cartButton: document.getElementById('cartButton'),
  cartCount: document.getElementById('cartCount'),
  cartDrawer: document.getElementById('cartDrawer'),
  cartItems: document.getElementById('cartItems'),
  subtotal: document.getElementById('subtotal'),
  tax: document.getElementById('tax'),
  grand: document.getElementById('grandTotal'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  checkoutModal: document.getElementById('checkoutModal'),
  checkoutForm: document.getElementById('checkoutForm')
};

const STORAGE_KEYS = {
  cart: 'simple-shop:cart',
  filters: 'simple-shop:filters'
};

const state = {
  query: '',
  category: 'all',
  maxPrice: 500,
  cart: new Map()
};

function formatPrice(value){
  return `$${value.toFixed(2)}`;
}

function restore(){
  try{
    const savedCart = JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || '[]');
    savedCart.forEach(({id, qty}) => {
      state.cart.set(id, qty);
    });
  }catch{}
  try{
    const f = JSON.parse(localStorage.getItem(STORAGE_KEYS.filters) || '{}');
    if(typeof f.query === 'string') state.query = f.query;
    if(typeof f.category === 'string') state.category = f.category;
    if(typeof f.maxPrice === 'number') state.maxPrice = f.maxPrice;
  }catch{}
}

function persist(){
  const cartArray = Array.from(state.cart.entries()).map(([id, qty]) => ({id, qty}));
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartArray));
  localStorage.setItem(STORAGE_KEYS.filters, JSON.stringify({
    query: state.query,
    category: state.category,
    maxPrice: state.maxPrice
  }));
}

function uniqueCategories(){
  return Array.from(new Set(PRODUCTS.map(p => p.category))).sort();
}

function buildFilters(){
  const cats = uniqueCategories();
  els.category.innerHTML = '<option value="all">All</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
  els.category.value = state.category;
  els.search.value = state.query;
  els.priceRange.value = String(state.maxPrice);
  els.priceValue.textContent = formatPrice(state.maxPrice);
}

function filteredProducts(){
  const q = state.query.trim().toLowerCase();
  return PRODUCTS.filter(p => {
    const matchesQuery = !q || p.title.toLowerCase().includes(q);
    const matchesCat = state.category === 'all' || p.category === state.category;
    const matchesPrice = p.price <= state.maxPrice;
    return matchesQuery && matchesCat && matchesPrice;
  });
}

function productCard(p){
  const inCartQty = state.cart.get(p.id) || 0;
  return `
    <article class="card" data-id="${p.id}">
      <div class="card-img"><img src="${p.image}" alt="${p.title}"></div>
      <div class="card-body">
        <div class="row"><div class="card-title">${p.title}</div><div class="muted">${p.category}</div></div>
        <div class="row"><div class="price">${formatPrice(p.price)}</div><div class="muted">★ ${p.rating.toFixed(1)}</div></div>
        <div class="row">
          <button class="btn primary add">Add to cart</button>
          <div class="qty" aria-label="Quantity">
            <button class="dec" aria-label="Decrease">−</button>
            <input class="q" type="text" value="${inCartQty}" aria-label="Quantity" readonly>
            <button class="inc" aria-label="Increase">+</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderProducts(){
  const list = filteredProducts();
  els.grid.innerHTML = list.map(productCard).join('');
}

function alert(message){
  els.alerts.textContent = message;
  if(message){
    setTimeout(() => { if(els.alerts.textContent === message) els.alerts.textContent = ''; }, 1600);
  }
}

function recalcTotals(){
  let subtotal = 0;
  state.cart.forEach((qty, id) => {
    const p = PRODUCTS.find(pp => pp.id === id);
    if(p) subtotal += p.price * qty;
  });
  const tax = subtotal * 0.08;
  const total = subtotal + tax;
  els.subtotal.textContent = formatPrice(subtotal);
  els.tax.textContent = formatPrice(tax);
  els.grand.textContent = formatPrice(total);
}

function syncCartCount(){
  let count = 0;
  state.cart.forEach(q => count += q);
  els.cartCount.textContent = String(count);
}

function renderCart(){
  if(state.cart.size === 0){
    els.cartItems.innerHTML = '<div class="muted">Your cart is empty.</div>';
  } else {
    els.cartItems.innerHTML = Array.from(state.cart.entries()).map(([id, qty]) => {
      const p = PRODUCTS.find(pp => pp.id === id);
      if(!p) return '';
      const line = p.price * qty;
      return `
        <div class="cart-item" data-id="${id}">
          <img src="${p.image}" alt="${p.title}">
          <div>
            <div class="row"><strong>${p.title}</strong><span class="muted">${p.category}</span></div>
            <div class="row muted">${formatPrice(p.price)} × ${qty} = ${formatPrice(line)}</div>
            <div class="qty">
              <button class="c-dec">−</button>
              <input class="c-q" type="text" value="${qty}" readonly>
              <button class="c-inc">+</button>
            </div>
          </div>
          <button class="icon-btn remove" title="Remove">🗑️</button>
        </div>
      `;
    }).join('');
  }
  recalcTotals();
  syncCartCount();
}

function addToCart(id, delta = 1){
  const p = PRODUCTS.find(pp => pp.id === id);
  if(!p) return;
  const next = Math.max(0, (state.cart.get(id) || 0) + delta);
  if(next === 0){
    state.cart.delete(id);
  } else {
    state.cart.set(id, next);
  }
  persist();
  renderProducts();
  renderCart();
  alert('Cart updated');
}

function wireGrid(){
  els.grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if(!card) return;
    const id = card.getAttribute('data-id');
    if(e.target.classList.contains('add')){
      addToCart(id, 1);
      return;
    }
    if(e.target.classList.contains('inc')){
      addToCart(id, 1);
      return;
    }
    if(e.target.classList.contains('dec')){
      addToCart(id, -1);
      return;
    }
  });
}

function wireCart(){
  els.cartItems.addEventListener('click', (e) => {
    const item = e.target.closest('.cart-item');
    if(!item) return;
    const id = item.getAttribute('data-id');
    if(e.target.classList.contains('c-inc')){ addToCart(id, 1); }
    if(e.target.classList.contains('c-dec')){ addToCart(id, -1); }
    if(e.target.classList.contains('remove')){ state.cart.delete(id); persist(); renderCart(); alert('Removed'); }
  });
}

function initUI(){
  document.getElementById('year').textContent = String(new Date().getFullYear());
  els.priceValue.textContent = formatPrice(Number(els.priceRange.value));
  document.getElementById('clearFilters').addEventListener('click', () => {
    state.query = '';
    state.category = 'all';
    state.maxPrice = 500;
    buildFilters();
    persist();
    renderProducts();
  });

  els.search.addEventListener('input', () => {
    state.query = els.search.value;
    persist();
    renderProducts();
  });
  els.category.addEventListener('change', () => {
    state.category = els.category.value;
    persist();
    renderProducts();
  });
  els.priceRange.addEventListener('input', () => {
    state.maxPrice = Number(els.priceRange.value);
    els.priceValue.textContent = formatPrice(state.maxPrice);
    persist();
    renderProducts();
  });

  els.cartButton.addEventListener('click', () => els.cartDrawer.showModal());
  els.checkoutBtn.addEventListener('click', () => {
    if(state.cart.size === 0){ alert('Your cart is empty'); return; }
    els.checkoutModal.showModal();
  });

  els.checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(els.checkoutForm);
    const name = (data.get('name') || '').toString().trim();
    const email = (data.get('email') || '').toString().trim();
    const card = (data.get('card') || '').toString().replace(/\s+/g,'');
    const expiry = (data.get('expiry') || '').toString().trim();
    const cvc = (data.get('cvc') || '').toString().trim();
    if(!name || !email.includes('@') || card.length < 12 || !/^[0-9/]+$/.test(expiry) || cvc.length < 3){
      alert('Please check your details');
      return;
    }
    state.cart.clear();
    persist();
    renderProducts();
    renderCart();
    els.checkoutModal.close();
    els.cartDrawer.close();
    alert('Payment successful. Thank you!');
  });
}

function start(){
  restore();
  buildFilters();
  renderProducts();
  renderCart();
  wireGrid();
  wireCart();
  initUI();
}

document.addEventListener('DOMContentLoaded', start);


