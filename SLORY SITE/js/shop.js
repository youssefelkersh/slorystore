const categoryNames = {
  all: "All Categories",
  boxes: "Boxes",
  men: "Men",
  women: "Women",
  unisex: "Unisex"
};

const grid = document.getElementById("productsGrid");
const titleEl = document.getElementById("pageTitle");
const countEl = document.getElementById("productsCount");
const searchInput = document.getElementById("shopSearch");

// نقرا القسم والبحث من اللينك: products.html?category=men&q=oud
const params = new URLSearchParams(window.location.search);
let current = params.get("category") || "all";
if (!categoryNames[current]) current = "all";

let searchText = (params.get("q") || "").trim().toLowerCase();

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

function render() {
  const list = products.filter(p => {
    // 1) فلترة القسم (منتجات unisex بتظهر في Men و Women كمان)
    let inCategory = true;
    if (current !== "all") {
      if (current === "men" || current === "women") {
        inCategory = p.category === current || p.category === "unisex";
      } else {
        inCategory = p.category === current;
      }
    }

    // 2) فلترة البحث (الاسم + القسم + الوصف)
    const text = (
      p.name + " " +
      (categoryNames[p.category] || "") + " " +
      (p.description || "")
    ).toLowerCase();
    const matchesSearch = !searchText || text.includes(searchText);

    return inCategory && matchesSearch;
  });

  titleEl.textContent = categoryNames[current];
  countEl.textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
  document.title = `${categoryNames[current]} | SLORY`;

  grid.innerHTML = list.length
    ? list.map(productCard).join("")
    : `<p class="products-empty">No products found.</p>`;

  // التاب النشط
  document.querySelectorAll(".filter-tabs a").forEach(a => {
    a.classList.toggle("active", a.dataset.cat === current);
  });
}

// البحث أثناء الكتابة
if (searchInput) {
  searchInput.value = params.get("q") || "";

  searchInput.addEventListener("input", () => {
    searchText = searchInput.value.trim().toLowerCase();
    render();
  });

  // لو جاي من أيقونة البحث في الهيدر، افتح الكتابة على طول
  if (params.get("focus") === "search") {
    searchInput.focus();
  }
}

render();