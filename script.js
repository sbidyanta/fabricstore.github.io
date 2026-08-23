/* ============================================================
   Bolt & Weft — storefront logic
   Inventory is fetched live from a public Google Sheet (via the free
   opensheet.elk.sh proxy) so a non-technical person can add fabrics,
   update prices, upload photos, and adjust stock just by editing the
   spreadsheet — no code changes, no redeploy. See README.md for setup.
   The cart itself stays client-side, persisted via localStorage.
   ============================================================ */

/* ---- 1. Point this at your own sheet -------------------------------
   Spreadsheet URL looks like:
   https://docs.google.com/spreadsheets/d/PASTE_THIS_PART/edit
   The sheet must be shared as "Anyone with the link → Viewer".
------------------------------------------------------------------- */
const SHEET_ID = "1pUdqF5LE-zusueXa0TxigfEuGnnMhFE-C8PjdOwHjjg";
const SHEET_TAB = "Inventory"; // must match the tab name at the bottom of the sheet

const SHEET_URL = `https://opensheet.elk.sh/${SHEET_ID}/${SHEET_TAB}`;

/* ---- Fallback demo data ---------------------------------------------
   Shown only if SHEET_ID hasn't been set yet, or the sheet can't be
   reached, so the site never looks broken while it's being wired up.
------------------------------------------------------------------- */
const FALLBACK_PRODUCTS = [
  { id: "cotton-shibori-indigo", name: "Shibori Indigo Cotton", category: "Quilting Cotton",
    composition: "100% cotton, quilting weight", width: "44 in", price: 14.5, stock: null, photo_url: "",
    desc: "Hand-dipped indigo with a soft resist pattern. Reads almost solid from across the room." },
  { id: "cotton-dried-marigold", name: "Dried Marigold Calico", category: "Quilting Cotton",
    composition: "100% cotton, quilting weight", width: "44 in", price: 12.0, stock: null, photo_url: "",
    desc: "A small-scale print in warm ochre and rust. Plays well as a quilt background." },
  { id: "linen-natural-heavy", name: "Undyed Heavy Linen", category: "Linen",
    composition: "100% European flax linen", width: "58 in", price: 22.0, stock: null, photo_url: "",
    desc: "Substantial enough to hold its shape — good for aprons, curtains, and slipcovers." },
  { id: "linen-sage-washed", name: "Sage Washed Linen", category: "Linen",
    composition: "100% linen, stone-washed", width: "56 in", price: 24.0, stock: 3, photo_url: "",
    desc: "Pre-softened so it drapes from the first cut. A muted, dusty green." },
  { id: "wool-herringbone-olive", name: "Olive Herringbone Wool", category: "Wool",
    composition: "90% wool / 10% nylon", width: "60 in", price: 38.0, stock: null, photo_url: "",
    desc: "Suiting-weight herringbone. Presses to a crisp edge for coats and tailored pieces." },
  { id: "wool-camel-melton", name: "Camel Melton Wool", category: "Wool",
    composition: "100% wool melton", width: "60 in", price: 44.0, stock: 0, photo_url: "",
    desc: "Dense and felted with no visible weave — cuts clean without fraying." },
  { id: "silk-madder-dupioni", name: "Madder Silk Dupioni", category: "Silk",
    composition: "100% silk dupioni", width: "44 in", price: 32.0, stock: null, photo_url: "",
    desc: "Crisp hand with natural slubbing. Holds a sharp pleat for evening pieces." },
  { id: "silk-ochre-noil", name: "Ochre Silk Noil", category: "Silk",
    composition: "100% raw silk noil", width: "44 in", price: 26.0, stock: null, photo_url: "",
    desc: "A matte, cottony-feeling silk with flecks of undyed fiber throughout." }
];

const SWATCH_PATTERNS = ["pat-cotton", "pat-cotton2", "pat-linen", "pat-linen2", "pat-wool", "pat-wool2", "pat-silk", "pat-silk2"];
function patternFor(category){
  let hash = 0;
  for (let i = 0; i < category.length; i++) hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  return SWATCH_PATTERNS[hash % SWATCH_PATTERNS.length];
}

const STORAGE_KEY = "boltweft_cart_v1";
const YARD_STEP = 0.5;
const MIN_YARDS = 0.5;

let PRODUCTS = [];
let activeFilter = "all";
let yardageState = {};
let cart = loadCart();

const grid = document.getElementById("productGrid");
const resultCount = document.getElementById("resultCount");
const catNav = document.getElementById("catNav");
const dataBanner = document.getElementById("dataBanner");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartBackdrop = document.getElementById("cartBackdrop");
const toastEl = document.getElementById("toast");

/* ============================================================
   Fetching + normalizing inventory
   ============================================================ */

function slugify(str){
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function toDriveImageUrl(url){
  if (!url) return "";
  url = url.trim();
  const patterns = [
    /drive\.google\.com\/file\/d\/([^/]+)/,
    /drive\.google\.com\/open\?id=([^&]+)/,
    /drive\.google\.com\/uc\?id=([^&]+)/
  ];
  for (const re of patterns){
    const m = url.match(re);
    if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`;
  }
  return url; // already a plain image URL (Imgur, Cloudinary, etc.)
}

function normalizeRow(row, index){
  const name = (row.name || "").trim();
  const category = (row.category || "Uncategorized").trim();
  const rawStock = (row.stock_yards ?? "").toString().trim();
  const stock = rawStock === "" ? null : Math.max(0, parseFloat(rawStock) || 0); // null = untracked/plentiful
  const rawPrice = (row.price || "0").toString().replace(/[^0-9.]/g, "");

  return {
    id: (row.id && row.id.trim()) || slugify(name) || `item-${index}`,
    name: name || "Unnamed fabric",
    category,
    composition: (row.composition || "").trim(),
    width: (row.width || "").trim(),
    price: parseFloat(rawPrice) || 0,
    stock,
    photoUrl: toDriveImageUrl(row.photo_url || ""),
    swatchClass: patternFor(category),
    desc: (row.description || "").trim()
  };
}

async function fetchProducts(){
  if (!SHEET_ID || SHEET_ID === "YOUR_SHEET_ID_HERE"){
    showBanner("Showing sample fabrics — connect your Google Sheet by setting SHEET_ID in script.js.");
    return FALLBACK_PRODUCTS;
  }
  try{
    const res = await fetch(SHEET_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`Sheet request failed (${res.status})`);
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) throw new Error("Sheet returned no rows");
    hideBanner();
    return rows.map(normalizeRow);
  }catch(err){
    console.error("Could not load inventory sheet:", err);
    showBanner("Couldn't reach the inventory sheet — showing sample fabrics instead.");
    return FALLBACK_PRODUCTS;
  }
}

function showBanner(msg){
  dataBanner.textContent = msg;
  dataBanner.hidden = false;
}
function hideBanner(){
  dataBanner.hidden = true;
}

/* ============================================================
   Cart persistence
   ============================================================ */

function loadCart(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  }catch(e){
    return {};
  }
}
function saveCart(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }catch(e){ /* session-only fallback */ }
}
function formatMoney(n){ return "$" + n.toFixed(2); }

/* ============================================================
   Category pills (built from whatever categories are in the sheet)
   ============================================================ */

function renderCategoryNav(){
  const cats = [...new Set(PRODUCTS.map(p => p.category))].sort();
  catNav.innerHTML = [`<button class="cat-pill is-active" data-filter="all">All bolts</button>`]
    .concat(cats.map(c => `<button class="cat-pill" data-filter="${slugify(c)}">${c}</button>`))
    .join("");

  catNav.querySelectorAll(".cat-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      catNav.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeFilter = btn.dataset.filter;
      renderGrid();
    });
  });
}

/* ============================================================
   Product grid
   ============================================================ */

function inCartYards(id){
  return cart[id] ? cart[id].yards : 0;
}

// How much of this fabric can still be added, accounting for what's
// already sitting in the cart. null stock = untracked/unlimited.
function getAvailable(product){
  if (product.stock === null) return Infinity;
  return Math.max(0, +(product.stock - inCartYards(product.id)).toFixed(1));
}

function renderGrid(){
  const items = PRODUCTS.filter(p => activeFilter === "all" || slugify(p.category) === activeFilter);
  resultCount.textContent = `${items.length} bolt${items.length === 1 ? "" : "s"} on the table`;

  if (items.length === 0){
    grid.innerHTML = `<p class="cart-empty">Nothing in this category right now.</p>`;
    return;
  }

  grid.innerHTML = items.map(p => {
    const available = getAvailable(p);
    if (!(p.id in yardageState)) yardageState[p.id] = MIN_YARDS;
    // Clamp any previously-selected yardage down if stock or cart changed since.
    yardageState[p.id] = available <= 0 ? 0 : Math.min(yardageState[p.id], available);
    const yards = yardageState[p.id];
    const outOfStock = p.stock !== null && available <= 0;
    const stockLabel = p.stock === null ? "" : outOfStock ? "Out of stock" : `${available.toFixed(1)} yd left`;
    const swatchStyle = p.photoUrl ? ` style="background-image:url('${p.photoUrl.replace(/'/g, "%27")}')"` : "";

    return `
      <article class="card ${outOfStock ? "is-out" : ""}" data-id="${p.id}">
        <div class="card-swatch ${p.photoUrl ? "" : p.swatchClass}"${swatchStyle}>
          ${stockLabel ? `<span class="stock-badge ${outOfStock ? "stock-badge-out" : ""}">${stockLabel}</span>` : ""}
        </div>
        <div class="card-body">
          <p class="card-cat">${p.category}</p>
          <h3 class="card-name">${p.name}</h3>
          ${p.desc ? `<p class="card-desc">${p.desc}</p>` : `<p class="card-desc"></p>`}
          <div class="card-meta">
            <span>${p.composition}</span>
            <span>${p.width ? p.width + " wide" : ""}</span>
          </div>
          <div class="card-price">${formatMoney(p.price)} <span>/ yd</span></div>
          <div class="yardage-row">
            <span class="yardage-label">Yardage</span>
            <div class="yardage-control">
              <button type="button" class="yd-minus" aria-label="Decrease yardage" ${outOfStock ? "disabled" : ""}>&minus;</button>
              <span class="yardage-val">${yards.toFixed(1)} yd</span>
              <button type="button" class="yd-plus" aria-label="Increase yardage" ${outOfStock || yards >= available ? "disabled" : ""}>&plus;</button>
            </div>
          </div>
          <button type="button" class="add-btn" ${outOfStock ? "disabled" : ""}>
            ${outOfStock ? "Out of stock" : `Add to cutting list — ${formatMoney(p.price * yards)}`}
          </button>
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
  if (!product) return;
  const available = getAvailable(product);

  if (e.target.closest(".yd-plus")){
    yardageState[id] = Math.min(available, +(yardageState[id] + YARD_STEP).toFixed(1));
    updateCard(card, product, available);
  } else if (e.target.closest(".yd-minus")){
    yardageState[id] = Math.max(MIN_YARDS, +(yardageState[id] - YARD_STEP).toFixed(1));
    updateCard(card, product, available);
  } else if (e.target.closest(".add-btn") && !e.target.closest(".add-btn").disabled){
    addToCart(product, yardageState[id]);
  }
});

function updateCard(card, product, available){
  const yards = yardageState[product.id];
  card.querySelector(".yardage-val").textContent = `${yards.toFixed(1)} yd`;
  card.querySelector(".add-btn").textContent = `Add to cutting list — ${formatMoney(product.price * yards)}`;
  const plusBtn = card.querySelector(".yd-plus");
  if (plusBtn) plusBtn.disabled = yards >= available;
}

/* ============================================================
   Cart
   ============================================================ */

function addToCart(product, yards){
  const available = getAvailable(product);
  if (available <= 0){
    showToast(`No more ${product.name} in stock.`);
    renderGrid();
    return;
  }
  const yardsToAdd = Math.min(yards, available);

  if (cart[product.id]){
    cart[product.id].yards = +(cart[product.id].yards + yardsToAdd).toFixed(1);
  } else {
    cart[product.id] = { yards: yardsToAdd };
  }
  saveCart();
  renderCart();
  renderGrid(); // refresh "X yd left" and disable state now that cart changed
  if (yardsToAdd < yards){
    showToast(`Only ${yardsToAdd.toFixed(1)} yd of ${product.name} was left — added what's in stock.`);
  } else {
    showToast(`Added ${yardsToAdd.toFixed(1)} yd of ${product.name}`);
  }
}

function removeFromCart(id){
  delete cart[id];
  saveCart();
  renderCart();
  renderGrid(); // freed-up stock should reopen the item if it was maxed out
}

function renderCart(){
  const ids = Object.keys(cart).filter(id => PRODUCTS.some(p => p.id === id));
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
    const swatchStyle = product.photoUrl ? ` style="background-image:url('${product.photoUrl.replace(/'/g, "%27")}')"` : "";
    return `
      <div class="cart-item" data-id="${id}">
        <div class="cart-item-swatch ${product.photoUrl ? "" : product.swatchClass}"${swatchStyle}></div>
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

/* ============================================================
   Cart drawer open/close
   ============================================================ */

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
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

/* ============================================================
   Toast
   ============================================================ */

let toastTimer;
function showToast(msg){
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
}

/* ============================================================
   Init
   ============================================================ */

async function init(){
  resultCount.textContent = "Loading the bolts…";
  PRODUCTS = await fetchProducts();
  renderCategoryNav();
  renderGrid();
  renderCart();
}
init();
