/* ============================================================
   Bolt & Weft — storefront logic
   All state is client-side. Cart persists via localStorage.
   ============================================================ */

const PRODUCTS = [
  {
    id: "cotton-shibori-indigo",
    name: "Shibori Indigo Cotton",
    category: "cotton",
    swatchClass: "pat-cotton2",
    composition: "100% cotton, quilting weight",
    width: "44 in",
    price: 14.5,
    desc: "Hand-dipped indigo with a soft resist pattern. Reads almost solid from across the room."
  },
  {
    id: "cotton-dried-marigold",
    name: "Dried Marigold Calico",
    category: "cotton",
    swatchClass: "pat-cotton",
    composition: "100% cotton, quilting weight",
    width: "44 in",
    price: 12.0,
    desc: "A small-scale print in warm ochre and rust. Plays well as a quilt background."
  },
  {
    id: "linen-natural-heavy",
    name: "Undyed Heavy Linen",
    category: "linen",
    swatchClass: "pat-linen",
    composition: "100% European flax linen",
    width: "58 in",
    price: 22.0,
    desc: "Substantial enough to hold its shape — good for aprons, curtains, and slipcovers."
  },
  {
    id: "linen-sage-washed",
    name: "Sage Washed Linen",
    category: "linen",
    swatchClass: "pat-linen2",
    composition: "100% linen, stone-washed",
    width: "56 in",
    price: 24.0,
    desc: "Pre-softened so it drapes from the first cut. A muted, dusty green."
  },
  {
    id: "wool-herringbone-olive",
    name: "Olive Herringbone Wool",
    category: "wool",
    swatchClass: "pat-wool",
    composition: "90% wool / 10% nylon",
    width: "60 in",
    price: 38.0,
    desc: "Suiting-weight herringbone. Presses to a crisp edge for coats and tailored pieces."
  },
  {
    id: "wool-camel-melton",
    name: "Camel Melton Wool",
    category: "wool",
    swatchClass: "pat-wool2",
    composition: "100% wool melton",
    width: "60 in",
    price: 44.0,
    desc: "Dense and felted with no visible weave — cuts clean without fraying."
  },
  {
    id: "silk-madder-dupioni",
    name: "Madder Silk Dupioni",
    category: "silk",
    swatchClass: "pat-silk",
    composition: "100% silk dupioni",
    width: "44 in",
    price: 32.0,
    desc: "Crisp hand with natural slubbing. Holds a sharp pleat for evening pieces."
  },
  {
    id: "silk-ochre-noil",
    name: "Ochre Silk Noil",
    category: "silk",
    swatchClass: "pat-silk2",
    composition: "100% raw silk noil",
    width: "44 in",
    price: 26.0,
    desc: "A matte, cottony-feeling silk with flecks of undyed fiber throughout."
  }
];

const CATEGORY_LABEL = {
  cotton: "Quilting Cotton",
  linen: "Linen",
  wool: "Wool",
  silk: "Silk"
};

const STORAGE_KEY = "boltweft_cart_v1";
const YARD_STEP = 0.5;
const MIN_YARDS = 0.5;

let activeFilter = "all";
let yardageState = {}; // { productId: yards } — pending selection on cards, not yet in cart
let cart = loadCart();

const grid = document.getElementById("productGrid");
const resultCount = document.getElementById("resultCount");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartBackdrop = document.getElementById("cartBackdrop");
const toastEl = document.getElementById("toast");

function loadCart(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  }catch(e){
    return {};
  }
}

function saveCart(){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }catch(e){ /* storage unavailable — cart still works for this session */ }
}

function formatMoney(n){
  return "$" + n.toFixed(2);
}

function renderGrid(){
  const items = PRODUCTS.filter(p => activeFilter === "all" || p.category === activeFilter);
  resultCount.textContent = `${items.length} bolt${items.length === 1 ? "" : "s"} on the table`;

  grid.innerHTML = items.map(p => {
    if (!(p.id in yardageState)) yardageState[p.id] = MIN_YARDS;
    const yards = yardageState[p.id];
    return `
      <article class="card" data-id="${p.id}">
        <div class="card-swatch ${p.swatchClass}"></div>
        <div class="card-body">
          <p class="card-cat">${CATEGORY_LABEL[p.category]}</p>
          <h3 class="card-name">${p.name}</h3>
          <p class="card-desc">${p.desc}</p>
          <div class="card-meta">
            <span>${p.composition}</span>
            <span>${p.width} wide</span>
          </div>
          <div class="card-price">${formatMoney(p.price)} <span>/ yd</span></div>
          <div class="yardage-row">
            <span class="yardage-label">Yardage</span>
            <div class="yardage-control">
              <button type="button" class="yd-minus" aria-label="Decrease yardage">&minus;</button>
              <span class="yardage-val">${yards.toFixed(1)} yd</span>
              <button type="button" class="yd-plus" aria-label="Increase yardage">&plus;</button>
            </div>
          </div>
          <button type="button" class="add-btn">Add to cutting list — ${formatMoney(p.price * yards)}</button>
        </div>
      </article>
    `;
  }).join("");
}

grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const id = card.dataset.id;
  const product = PRODUCTS.find(p => p.id === id);

  if (e.target.closest(".yd-plus")){
    yardageState[id] = +(yardageState[id] + YARD_STEP).toFixed(1);
    updateCard(card, product);
  } else if (e.target.closest(".yd-minus")){
    yardageState[id] = Math.max(MIN_YARDS, +(yardageState[id] - YARD_STEP).toFixed(1));
    updateCard(card, product);
  } else if (e.target.closest(".add-btn")){
    addToCart(product, yardageState[id]);
  }
});

function updateCard(card, product){
  const yards = yardageState[product.id];
  card.querySelector(".yardage-val").textContent = `${yards.toFixed(1)} yd`;
  card.querySelector(".add-btn").textContent = `Add to cutting list — ${formatMoney(product.price * yards)}`;
}

function addToCart(product, yards){
  if (cart[product.id]){
    cart[product.id].yards = +(cart[product.id].yards + yards).toFixed(1);
  } else {
    cart[product.id] = { yards };
  }
  saveCart();
  renderCart();
  showToast(`Added ${yards.toFixed(1)} yd of ${product.name}`);
}

function removeFromCart(id){
  delete cart[id];
  saveCart();
  renderCart();
}

function renderCart(){
  const ids = Object.keys(cart);
  cartCountEl.textContent = ids.length;

  if (ids.length === 0){
    cartItemsEl.innerHTML = `<p class="cart-empty">Nothing on the cutting table yet.<br>Add a swatch to get started.</p>`;
    cartTotalEl.textContent = formatMoney(0);
    return;
  }

  let total = 0;
  cartItemsEl.innerHTML = ids.map(id => {
    const product = PRODUCTS.find(p => p.id === id);
    const yards = cart[id].yards;
    const lineTotal = product.price * yards;
    total += lineTotal;
    return `
      <div class="cart-item" data-id="${id}">
        <div class="cart-item-swatch ${product.swatchClass}"></div>
        <div class="cart-item-info">
          <p class="cart-item-name">${product.name}</p>
          <p class="cart-item-meta">${yards.toFixed(1)} yd &times; ${formatMoney(product.price)}</p>
          <button type="button" class="cart-item-remove">Remove</button>
        </div>
        <div class="cart-item-price">${formatMoney(lineTotal)}</div>
      </div>
    `;
  }).join("");

  cartTotalEl.textContent = formatMoney(total);
}

cartItemsEl.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".cart-item-remove");
  if (!removeBtn) return;
  const item = e.target.closest(".cart-item");
  removeFromCart(item.dataset.id);
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (Object.keys(cart).length === 0){
    showToast("Add something to your cutting list first.");
    return;
  }
  showToast("This is a demo — no order was placed.");
});

/* Category filter */
document.querySelectorAll(".cat-pill").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    activeFilter = btn.dataset.filter;
    renderGrid();
  });
});

/* Cart drawer open/close */
const cartToggle = document.getElementById("cartToggle");
const cartClose = document.getElementById("cartClose");

function openCart(){
  cartDrawer.classList.add("is-open");
  cartBackdrop.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartToggle.setAttribute("aria-expanded", "true");
}
function closeCart(){
  cartDrawer.classList.remove("is-open");
  cartBackdrop.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartToggle.setAttribute("aria-expanded", "false");
}
cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCart();
});

/* Toast */
let toastTimer;
function showToast(msg){
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
}

/* Init */
renderGrid();
renderCart();
