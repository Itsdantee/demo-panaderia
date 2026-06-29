
// ---- Estado del carrito ----
let cart = [];

// ---- Referencias DOM ----
const cartBtn      = document.getElementById('cart-btn');
const cartClose    = document.getElementById('cart-close');
const cartOverlay  = document.getElementById('cart-overlay');
const cartDrawer   = document.getElementById('cart-drawer');
const cartCount    = document.getElementById('cart-count');
const cartItems    = document.getElementById('cart-items');
const cartFooter   = document.getElementById('cart-footer');
const cartTotal    = document.getElementById('cart-total');
const btnWhatsapp  = document.getElementById('btn-whatsapp');
const filterBtns   = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');
const addBtns      = document.querySelectorAll('.btn-add');

// =============================================
// FILTROS DE MENU
// =============================================
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    productCards.forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// =============================================
// CARRITO — AGREGAR PRODUCTO
// =============================================
addBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const name  = btn.dataset.name;
    const price = parseInt(btn.dataset.price, 10);

    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name, price, qty: 1 });
    }

    updateCartUI();
    openCart();
    bumpCount();
  });
});

// =============================================
// CARRITO — ABRIR / CERRAR
// =============================================
cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

// =============================================
// CARRITO — RENDER
// =============================================
function updateCartUI() {
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalPrice = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  // Contador navbar
  cartCount.textContent = totalItems;

  // Lista de items
  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="cart-empty">Tu carrito está vacío.</p>';
    cartFooter.style.display = 'none';
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <div class="cart-item__name">${item.name}</div>
      <div class="cart-item__controls">
        <button class="qty-btn" onclick="changeQty(${index}, -1)" aria-label="Quitar uno">−</button>
        <span class="cart-item__qty">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${index}, 1)" aria-label="Agregar uno">+</button>
      </div>
      <div class="cart-item__price">$${(item.price * item.qty).toLocaleString('es-AR')}</div>
    </div>
  `).join('');

  cartTotal.textContent = '$' + totalPrice.toLocaleString('es-AR');
  cartFooter.style.display = 'block';
}

// =============================================
// CARRITO — CAMBIAR CANTIDAD
// =============================================
function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  updateCartUI();
}

// =============================================
// ANIMACION CONTADOR
// =============================================
function bumpCount() {
  cartCount.classList.remove('bump');
  void cartCount.offsetWidth; // reflow para reiniciar animación
  cartCount.classList.add('bump');
  setTimeout(() => cartCount.classList.remove('bump'), 300);
}

// =============================================
// WHATSAPP — CONFIRMAR PEDIDO
// =============================================
btnWhatsapp.addEventListener('click', () => {
  if (cart.length === 0) return;

  const NUMERO_WHATSAPP = '5492665327268'; //

  const totalPrice = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  const lineas = cart.map(item =>
    `• ${item.qty}x ${item.name} — $${(item.price * item.qty).toLocaleString('es-AR')}`
  ).join('\n');

  const mensaje =
    `Hola! Quiero realizar el siguiente pedido:\n\n` +
    `${lineas}\n\n` +
    `*Total: $${totalPrice.toLocaleString('es-AR')}*\n\n` +
    `¿Me confirman el horario para retirar? ¡Gracias!`;

  const url = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, '_blank');
});