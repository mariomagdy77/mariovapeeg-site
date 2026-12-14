const products = [
  { id: "xros-4", name: "Vaporesso XROS 4", category: "pods", categoryLabel: "أجهزة بود", price: 1450, emoji: "🔋", description: "بود ذكي عملي بحجم صغير وأداء ثابت." },
  { id: "caliburn-g3", name: "Uwell Caliburn G3", category: "pods", categoryLabel: "أجهزة بود", price: 1380, emoji: "⚡", description: "جهاز خفيف بسحب سلس وشحن سريع." },
  { id: "vape-liquid-mango", name: "سائل مانجو كولد", category: "liquids", categoryLabel: "سوائل إلكترونية", price: 320, emoji: "🥭", description: "نكهة مانجو منعشة بمذاق نضيف ومتوازن." },
  { id: "vape-liquid-mint", name: "سائل نعناع ايس", category: "liquids", categoryLabel: "سوائل إلكترونية", price: 300, emoji: "❄️", description: "نعناع بارد لإحساس منعش طوال اليوم." },
  { id: "disposable-grape", name: "ديسبوزابل عنب ايس", category: "disposables", categoryLabel: "ديسبوزابل", price: 410, emoji: "🍇", description: "جهاز جاهز للاستخدام بنكهات فواكه باردة." },
  { id: "disposable-blueberry", name: "ديسبوزابل توت ايس", category: "disposables", categoryLabel: "ديسبوزابل", price: 410, emoji: "🫐", description: "توت منعش وجاهز للاستخدام بدون صيانة." }
];

const state = {
  category: "all",
  cart: JSON.parse(localStorage.getItem("marioVapeCart") || "[]")
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function formatPrice(price) {
  return `${price.toLocaleString("ar-EG")} ج.م`;
}

function renderProducts() {
  const grid = $("#product-grid");
  const visible = state.category === "all"
    ? products
    : products.filter((product) => product.category === state.category);

  grid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="product-image" aria-hidden="true">
        <span class="emoji">${product.emoji}</span>
      </div>
      <div class="product-content">
        <p class="product-category">${product.categoryLabel}</p>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button type="button" class="add-to-cart" data-add="${product.id}">أضف للسلة</button>
        </div>
      </div>
    </article>
  `).join("");

  $("#catalog-count").textContent = `عرض ${visible.length} منتجات`;
  $$("[data-add]").forEach((button) => {
    button.addEventListener("click", () => addToCart(button.dataset.add));
  });
}

function saveCart() {
  localStorage.setItem("marioVapeCart", JSON.stringify(state.cart));
  renderCart();
}

function addToCart(productId) {
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) existing.quantity += 1;
  else state.cart.push({ id: productId, quantity: 1 });
  saveCart();
  showToast("تمت إضافة المنتج إلى السلة");
}

function changeQuantity(productId, delta) {
  const item = state.cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) state.cart = state.cart.filter((entry) => entry.id !== productId);
  saveCart();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
}

function cartSummary() {
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = state.cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  return { count, total };
}

function renderCart() {
  const container = $("#cart-items-container");
  const footer = $("#cart-footer");
  const summary = cartSummary();

  $("#cart-count-header").textContent = summary.count;
  $("#cart-count-floating").textContent = summary.count;
  $("#cart-total").textContent = formatPrice(summary.total);

  if (!state.cart.length) {
    container.innerHTML = `<div class="empty-cart">السلة فارغة حالياً</div>`;
  } else {
    container.innerHTML = state.cart.map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      if (!product) return "";
      return `
        <div class="cart-item">
          <div class="cart-item-emoji">${product.emoji}</div>
          <div>
            <div class="cart-item-name">${product.name}</div>
            <div class="cart-item-meta">${formatPrice(product.price)}</div>
            <button type="button" class="remove-btn" data-remove="${product.id}">حذف</button>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-qty="${product.id}" data-delta="-1" aria-label="إنقاص الكمية">−</button>
            <strong>${item.quantity}</strong>
            <button type="button" class="qty-btn" data-qty="${product.id}" data-delta="1" aria-label="زيادة الكمية">+</button>
          </div>
        </div>
      `;
    }).join("");
  }

  $$("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => removeFromCart(button.dataset.remove));
  });
  $$("[data-qty]").forEach((button) => {
    button.addEventListener("click", () => changeQuantity(button.dataset.qty, Number(button.dataset.delta)));
  });

  const clearBtn = $("#clear-cart-btn");
  clearBtn.classList.toggle("hidden", state.cart.length === 0);
  const orderBtn = $("#whatsapp-order-btn");
  orderBtn.disabled = true;
  orderBtn.setAttribute("aria-disabled", "true");
  orderBtn.classList.remove("active");
  footer.classList.toggle("hidden", false);
}

function openCart() {
  $("#cart-drawer").classList.remove("closed");
  $("#cart-drawer").classList.add("open");
  $("#cart-backdrop").classList.remove("closed");
  $("#cart-backdrop").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  $("#cart-drawer").classList.remove("open");
  $("#cart-drawer").classList.add("closed");
  $("#cart-backdrop").classList.remove("open");
  $("#cart-backdrop").classList.add("closed");
  document.body.style.overflow = "";
}

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.remove("translate-y-4", "opacity-0");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("translate-y-4", "opacity-0"), 2200);
}

function createBubbles() {
  const layer = $("#bubbles-layer");
  const bubbles = [
    ["8%", "14%", "72px", "-1s"],
    ["22%", "72%", "46px", "-4s"],
    ["68%", "18%", "58px", "-7s"],
    ["82%", "68%", "88px", "-3s"],
    ["48%", "48%", "34px", "-5s"]
  ];
  layer.innerHTML = bubbles.map(([left, top, size, delay]) =>
    `<span style="left:${left};top:${top};width:${size};height:${size};animation-delay:${delay}"></span>`
  ).join("");
}

function setupAgeModal() {
  const modal = $("#age-modal");
  const confirmed = sessionStorage.getItem("marioVapeAgeConfirmed") === "yes";
  if (confirmed) modal.classList.add("hidden");

  const confirmButton = $("#age-confirm-btn");
  const catButton = $("#cat-enter-btn");
  const enterSite = () => {
    sessionStorage.setItem("marioVapeAgeConfirmed", "yes");
    const smoke = $("#smoke-overlay");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      modal.classList.add("hidden");
      return;
    }

    confirmButton.disabled = true;
    catButton.disabled = true;
    catButton.classList.add("cat-entering");
    smoke.classList.add("active");
    window.setTimeout(() => {
      modal.classList.add("hidden");
      smoke.classList.remove("active");
      confirmButton.disabled = false;
      catButton.disabled = false;
      catButton.classList.remove("cat-entering");
    }, 1350);
  };

  confirmButton.addEventListener("click", enterSite);
  catButton.addEventListener("click", enterSite);

  $("#age-exit-btn").addEventListener("click", () => {
    $("#age-actions").classList.add("hidden");
    $("#age-denied-box").classList.remove("hidden");
  });

  $("#age-retry-btn").addEventListener("click", () => {
    $("#age-denied-box").classList.add("hidden");
    $("#age-actions").classList.remove("hidden");
  });
}

function setupFilters() {
  $$("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      $$("[data-category]").forEach((tab) => {
        tab.classList.remove("active-tab");
        tab.setAttribute("aria-selected", "false");
      });
      button.classList.add("active-tab");
      button.setAttribute("aria-selected", "true");
      renderProducts();
    });
  });

  $$("[data-nav-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      const filter = link.dataset.navFilter;
      const tab = $(`[data-category="${filter}"]`);
      if (tab) tab.click();
      $("#mobile-menu").classList.add("hidden");
      $("#mobile-menu-btn").setAttribute("aria-expanded", "false");
    });
  });
}

function setupNavigation() {
  $("#mobile-menu-btn").addEventListener("click", () => {
    const menu = $("#mobile-menu");
    const expanded = menu.classList.toggle("hidden") === false;
    $("#mobile-menu-btn").setAttribute("aria-expanded", String(expanded));
  });

  $$(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      $("#mobile-menu").classList.add("hidden");
      $("#mobile-menu-btn").setAttribute("aria-expanded", "false");
    });
  });
}

function setupCart() {
  ["#header-cart-btn", "#hero-open-cart-btn", "#contact-open-cart-btn", "#floating-cart-btn"].forEach((selector) => {
    $(selector).addEventListener("click", openCart);
  });
  $("#close-cart-btn").addEventListener("click", closeCart);
  $("#cart-backdrop").addEventListener("click", closeCart);
  $("#clear-cart-btn").addEventListener("click", () => {
    state.cart = [];
    saveCart();
  });
  $("#customer-note").addEventListener("input", renderCart);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCart();
  });
}

setupAgeModal();
setupFilters();
setupNavigation();
setupCart();
createBubbles();
renderProducts();
renderCart();
closeCart();
