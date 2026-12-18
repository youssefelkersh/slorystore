const categoryNames = {
  boxes: "Boxes",
  men: "Men",
  women: "Women",
  unisex: "Unisex"
};

const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id"));
const product = products.find(p => p.id === productId);

const detailEl = document.getElementById("productDetail");
const crumbEl = document.getElementById("breadcrumb");

function relatedCard(p) {
  return `
    <article class="product-card">
      <div class="product-card__image">
        ${p.badge ? `<span class="product-card__badge">${p.badge}</span>` : ""}
        <a href="product.html?id=${p.id}">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
        </a>
      </div>
      <div class="product-card__info">
        <span class="product-card__cat">${categoryNames[p.category] || ""}</span>
        <h3 class="product-card__name">
          <a href="product.html?id=${p.id}">${p.name}</a>
        </h3>
        <div class="product-card__price">
          <span class="price">${p.price} EGP</span>
          ${p.oldPrice ? `<span class="price price--old">${p.oldPrice} EGP</span>` : ""}
        </div>
        <button class="btn-cart" data-id="${p.id}" ${p.outOfStock ? 'disabled style="opacity:.5;cursor:not-allowed"' : ""}>
          <i class="fa-solid fa-bag-shopping"></i> ${p.outOfStock ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </article>
  `;
}

function renderProduct() {
  if (!product) {
    detailEl.innerHTML = `
      <div class="product-missing">
        <p>Product not found.</p>
        <a href="products.html" class="btn btn--dark">Back to Shop</a>
      </div>`;
    return;
  }

  document.title = `${product.name} | SLORY`;

  const catName = categoryNames[product.category] || "";
  crumbEl.innerHTML = `
    <a href="index.html">Home</a> /
    <a href="products.html?category=${product.category}">${catName}</a> /
    <span>${product.name}</span>`;

  const gallery = product.images && product.images.length ? product.images : [product.image];
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  detailEl.innerHTML = `
    <div class="gallery">
      <div class="gallery__main">
        ${product.badge ? `<span class="product-card__badge">${product.badge}</span>` : ""}
        <img id="mainImg" src="${gallery[0]}" alt="${product.name}">
      </div>
      ${gallery.length > 1 ? `
        <div class="gallery__thumbs">
          ${gallery.map((src, i) => `
            <img src="${src}" alt="${product.name}" class="${i === 0 ? "active" : ""}">
          `).join("")}
        </div>` : ""}
    </div>

    <div class="product-info">
      <span class="product-card__cat">${catName}</span>
      <h1 class="product-info__name">${product.name}</h1>

      <div class="product-info__price">
        <span class="price">${product.price} EGP</span>
        ${product.oldPrice ? `
          <span class="price price--old">${product.oldPrice} EGP</span>
          <span class="discount">-${discount}%</span>` : ""}
      </div>

      <p class="product-info__desc">
        ${product.description || "No description available yet."}
      </p>

      <div class="product-info__actions">
        <div class="qty" ${product.outOfStock ? "hidden style=\"display:none\"" : ""}>
          <button class="qty__btn" id="qtyDec" aria-label="Decrease">−</button>
          <span id="qtyValue">1</span>
          <button class="qty__btn" id="qtyInc" aria-label="Increase">+</button>
        </div>
        <button class="btn-cart btn-cart--detail" id="addBtn" ${product.outOfStock ? 'disabled style="opacity:.5;cursor:not-allowed"' : ""}>
          <i class="fa-solid fa-bag-shopping"></i> ${product.outOfStock ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  `;

  // تبديل الصور
  document.querySelectorAll(".gallery__thumbs img").forEach(thumb => {
    thumb.addEventListener("click", () => {
      document.getElementById("mainImg").src = thumb.src;
      document.querySelectorAll(".gallery__thumbs img").forEach(t => t.classList.remove("active"));
      thumb.classList.add("active");
    });
  });

  // الكمية
  let qty = 1;
  const qtyValue = document.getElementById("qtyValue");
  document.getElementById("qtyInc").addEventListener("click", () => {
    qty++;
    qtyValue.textContent = qty;
  });
  document.getElementById("qtyDec").addEventListener("click", () => {
    qty = Math.max(1, qty - 1);
    qtyValue.textContent = qty;
  });

  // إضافة للسلة
  // إضافة للسلة وفتح السلة الجانبية
const addBtn = document.getElementById("addBtn");

addBtn.addEventListener("click", () => {
  addToCart(product.id, qty);

  // فتح السلة الجانبية
  if (typeof openSideCart === "function") {
    openSideCart();
  }

  const original = addBtn.innerHTML;
  addBtn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
  addBtn.disabled = true;

  setTimeout(() => {
    addBtn.innerHTML = original;
    addBtn.disabled = false;
  }, 1200);
});

  // منتجات مشابهة
  const related = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  if (related.length) {
    document.getElementById("relatedGrid").innerHTML = related.map(relatedCard).join("");
    document.getElementById("relatedSection").hidden = false;
  }
}

renderProduct();