const CART_KEY = "slory_cart";
const WHATSAPP_NUMBER = "201101812702";

// ================= CART STORAGE =================

// المنتج خلصان؟
function isOutOfStock(id) {
  const p = products.find(p => p.id === id);
  return !!(p && p.outOfStock);
}

function getCart() {
  try {
    // المنتجات الخلصانة بتتشال من السلة
    return (JSON.parse(localStorage.getItem(CART_KEY)) || [])
      .filter(item => !isOutOfStock(item.id));
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {}

  updateCartCount();
  renderSideCart();
}

function updateCartCount() {
  const total = getCart().reduce((sum, item) => sum + item.qty, 0);

  document.querySelectorAll(".cart__count").forEach(el => {
    el.textContent = total;
  });
}

function getCartItems() {
  return getCart()
    .map(item => ({
      ...products.find(p => p.id === item.id),
      qty: item.qty
    }))
    .filter(item => item.name);
}

// ================= ADD TO CART =================

function addToCart(id, qty = 1) {
  if (isOutOfStock(id)) return;

  const cart = getCart();
  const found = cart.find(item => item.id === id);

  if (found) {
    found.qty += qty;
  } else {
    cart.push({ id, qty });
  }

  saveCart(cart);
}

// ================= SIDE CART HTML =================

function createSideCart() {
  if (document.getElementById("sideCart")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <div class="side-cart-overlay" id="sideCartOverlay"></div>

    <aside class="side-cart" id="sideCart" aria-label="Shopping cart">

      <div class="side-cart__header">
        <div>
          <span class="side-cart__subtitle">YOUR SELECTION</span>
          <h2>Shopping Bag</h2>
        </div>

        <button class="side-cart__close" id="closeSideCart"
                aria-label="Close cart">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="side-cart__body" id="sideCartItems"></div>

      <div class="side-cart__footer" id="sideCartFooter">
        <div class="side-cart__subtotal">
          <span>Subtotal</span>
          <strong id="sideCartTotal">0 EGP</strong>
        </div>

        <p class="side-cart__note">
          Shipping calculated at checkout.
        </p>

        <button class="side-cart__checkout" id="sideCartCheckout">
          PROCEED TO CHECKOUT
          <i class="fa-solid fa-arrow-right"></i>
        </button>

        <button class="side-cart__continue" id="continueShopping">
          CONTINUE SHOPPING
        </button>
      </div>

    </aside>
  `);

  document.getElementById("closeSideCart")
    .addEventListener("click", closeSideCart);

  document.getElementById("continueShopping")
    .addEventListener("click", closeSideCart);

  document.getElementById("sideCartOverlay")
    .addEventListener("click", closeSideCart);

  document.getElementById("sideCartCheckout")
    .addEventListener("click", checkoutWhatsApp);

  document.getElementById("sideCartItems")
    .addEventListener("click", handleSideCartActions);
}

// ================= OPEN / CLOSE =================

function openSideCart() {
  createSideCart();
  renderSideCart();

  document.body.classList.add("side-cart-open");

  document.getElementById("sideCart")
    .setAttribute("aria-hidden", "false");
}

function closeSideCart() {
  document.body.classList.remove("side-cart-open");

  const drawer = document.getElementById("sideCart");

  if (drawer) {
    drawer.setAttribute("aria-hidden", "true");
  }
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeSideCart();
});

// ================= RENDER SIDE CART =================

function renderSideCart() {
  const list = document.getElementById("sideCartItems");
  if (!list) return;

  const items = getCartItems();
  const footer = document.getElementById("sideCartFooter");

  if (!items.length) {
    list.innerHTML = `
      <div class="side-cart__empty">
        <i class="fa-solid fa-bag-shopping"></i>
        <h3>Your bag is empty</h3>
        <p>Discover your favorite fragrance at SLORY.</p>
        <a href="products.html">EXPLORE PRODUCTS</a>
      </div>
    `;

    footer.style.display = "none";
    return;
  }

  footer.style.display = "block";

  list.innerHTML = items.map(item => `
    <div class="side-cart-item" data-id="${item.id}">

      <img src="${item.image}" alt="${item.name}">

      <div class="side-cart-item__info">
        <h3>${item.name}</h3>

        <strong>${item.price} EGP</strong>

        <div class="side-cart-item__controls">

          <div class="side-cart-qty">
            <button data-action="dec">−</button>
            <span>${item.qty}</span>
            <button data-action="inc">+</button>
          </div>

          <button class="side-cart-remove" data-action="remove">
            Remove
          </button>

        </div>
      </div>

      <strong class="side-cart-item__total">
        ${item.price * item.qty} EGP
      </strong>

    </div>
  `).join("");

  const total = items.reduce(
    (sum, item) => sum + item.price * item.qty, 0
  );

  document.getElementById("sideCartTotal").textContent =
    total + " EGP";
}

// ================= SIDE CART CONTROLS =================

function handleSideCartActions(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const row = btn.closest(".side-cart-item");
  if (!row) return;

  const id = Number(row.dataset.id);
  let cart = getCart();

  const item = cart.find(i => i.id === id);
  if (!item) return;

  if (btn.dataset.action === "inc") item.qty++;

  if (btn.dataset.action === "dec") {
    item.qty = Math.max(1, item.qty - 1);
  }

  if (btn.dataset.action === "remove") {
    cart = cart.filter(i => i.id !== id);
  }

  saveCart(cart);
}

// ================= ADD BUTTON EVENT =================

document.addEventListener("click", e => {
  const btn = e.target.closest(".btn-cart");
  if (!btn || !btn.dataset.id) return;

  addToCart(Number(btn.dataset.id));

  // Open the side cart automatically
  openSideCart();

  const original = btn.innerHTML;

  btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = original;
    btn.disabled = false;
  }, 1000);
});

// ================= CART PAGE =================

const cartList = document.getElementById("cartItems");

function renderCart() {
  if (!cartList) return;

  const summary = document.getElementById("cartSummary");
  const empty = document.getElementById("cartEmpty");
  const items = getCartItems();

  if (!items.length) {
    cartList.innerHTML = "";
    summary.hidden = true;
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  summary.hidden = false;

  cartList.innerHTML = items.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="${item.name}">

      <div class="cart-item__info">
        <h3>${item.name}</h3>
        <span class="cart-item__price">${item.price} EGP</span>
      </div>

      <div class="qty">
        <button class="qty__btn" data-action="dec">−</button>
        <span>${item.qty}</span>
        <button class="qty__btn" data-action="inc">+</button>
      </div>

      <strong class="cart-item__total">
        ${item.price * item.qty} EGP
      </strong>

      <button class="cart-item__remove" data-action="remove">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
  `).join("");

  const subtotal = items.reduce(
    (sum, i) => sum + i.price * i.qty, 0
  );

  document.getElementById("subtotal").textContent = subtotal + " EGP";
  document.getElementById("total").textContent = subtotal + " EGP";
}

if (cartList) {
  cartList.addEventListener("click", e => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;

    const id = Number(btn.closest(".cart-item").dataset.id);
    let cart = getCart();

    const item = cart.find(i => i.id === id);
    if (!item) return;

    if (btn.dataset.action === "inc") item.qty++;
    if (btn.dataset.action === "dec") {
      item.qty = Math.max(1, item.qty - 1);
    }
    if (btn.dataset.action === "remove") {
      cart = cart.filter(i => i.id !== id);
    }

    saveCart(cart);
    renderCart();
  });
}

// ================= WHATSAPP CHECKOUT =================

function checkoutWhatsApp() {
  const items = getCartItems();
  if (!items.length) return;

  const total = items.reduce(
    (sum, i) => sum + i.price * i.qty, 0
  );

  const lines = items.map((item, i) =>
    `${i + 1}. ${item.name} x${item.qty} = ${item.price * item.qty} EGP`
  );

  const message = [
    "Hello SLORY, I would like to place an order:",
    "",
    ...lines,
    "",
    `Total: ${total} EGP`,
    "",
    "Name: ",
    "Phone: ",
    "Address: "
  ].join("\n");

  const url =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank", "noopener");
}

const checkoutBtn = document.getElementById("checkoutBtn");

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", e => {
    e.preventDefault();
    checkoutWhatsApp();
  });
}

// ================= STORAGE SYNC =================

window.addEventListener("storage", e => {
  if (e.key === CART_KEY) {
    updateCartCount();
    renderCart();
    renderSideCart();
  }
});

// ================= INITIALIZE =================

createSideCart();
updateCartCount();
renderCart();
renderSideCart();

// ================= OUT OF STOCK BUTTONS =================
// بيقفل زرار أي منتج خلصان في أي صفحة (حتى لو الكروت اترسمت بعدين)

function markOutOfStockButtons() {
  document.querySelectorAll(".btn-cart[data-id]").forEach(btn => {
    if (btn.dataset.oos || !isOutOfStock(Number(btn.dataset.id))) return;

    btn.dataset.oos = "1";
    btn.disabled = true;
    btn.style.opacity = ".5";
    btn.style.cursor = "not-allowed";
    btn.innerHTML = '<i class="fa-solid fa-bag-shopping"></i> Out of Stock';
  });
}

markOutOfStockButtons();

new MutationObserver(markOutOfStockButtons)
  .observe(document.body, { childList: true, subtree: true });