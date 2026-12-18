const categoryNames = {
  boxes: "Boxes",
  men: "Men",
  women: "Women",
  unisex: "Unisex"
};

const HOME_COUNT = 4; // عدد المنتجات اللي هتظهر

function productCard(p) {
  return `
    <article class="product-card">
      <div class="product-card__image">
        ${p.badge ? `<span class="product-card__badge">${p.badge}</span>` : ""}
        <button class="product-card__fav" aria-label="Add to wishlist">
          <i class="fa-regular fa-heart"></i>
        </button>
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
        <button class="btn-cart" data-id="${p.id}">
          <i class="fa-solid fa-bag-shopping"></i> Add to Cart
        </button>
      </div>
    </article>
  `;
}

function renderNewArrivals() {
  const grid = document.getElementById("newArrivalsGrid");
  if (!grid) return;

  // الأحدث الأول (أكبر id)
  const sorted = [...products].sort((a, b) => b.id - a.id);

  // اللي عليهم بادج New الأول، وبعدين باقي المنتجات لحد ما نكمل العدد
  const withBadge = sorted.filter(p => p.badge === "New");
  const others = sorted.filter(p => p.badge !== "New");
  const list = [...withBadge, ...others].slice(0, HOME_COUNT);

  grid.innerHTML = list.map(productCard).join("");
}

renderNewArrivals();