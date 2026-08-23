/* ============================================================
   Bolt & Weft — design tokens
   ============================================================ */
:root{
  --bg:        #EFE7D8;   /* raw muslin */
  --card:      #FBF8F1;   /* bolt-end cream */
  --ink:       #2A2420;   /* charcoal thread */
  --ink-soft:  #5C5347;
  --indigo:    #2B3358;   /* dye-vat indigo */
  --indigo-dk: #1D2340;
  --madder:    #A63B33;   /* madder-root red */
  --ochre:     #C4933C;   /* dried marigold */
  --line:      #DCD1B8;

  --display: "Fraunces", ui-serif, Georgia, serif;
  --body:    "Inter", ui-sans-serif, system-ui, sans-serif;
  --mono:    "Space Mono", ui-monospace, "SF Mono", monospace;

  --zig: polygon(
    0% 6px, 3% 0, 6% 6px, 9% 0, 12% 6px, 15% 0, 18% 6px, 21% 0, 24% 6px, 27% 0,
    30% 6px, 33% 0, 36% 6px, 39% 0, 42% 6px, 45% 0, 48% 6px, 51% 0, 54% 6px, 57% 0,
    60% 6px, 63% 0, 66% 6px, 69% 0, 72% 6px, 75% 0, 78% 6px, 81% 0, 84% 6px, 87% 0,
    90% 6px, 93% 0, 96% 6px, 100% 0,
    100% 100%, 0% 100%
  );
}

*{ box-sizing:border-box; }
html{ scroll-behavior:smooth; }
body{
  margin:0;
  background:var(--bg);
  color:var(--ink);
  font-family:var(--body);
  font-size:16px;
  line-height:1.5;
  -webkit-font-smoothing:antialiased;
}
img{ max-width:100%; display:block; }
.wrap{ max-width:1180px; margin:0 auto; padding:0 28px; }
a{ color:inherit; }

@media (prefers-reduced-motion: reduce){
  *{ animation-duration:0.001ms !important; animation-iteration-count:1 !important; transition-duration:0.001ms !important; scroll-behavior:auto !important; }
}

:focus-visible{ outline:2px solid var(--indigo); outline-offset:3px; }

/* ============================================================
   Header
   ============================================================ */
.site-header{
  position:sticky; top:0; z-index:40;
  background:rgba(239,231,216,0.92);
  backdrop-filter:blur(6px);
  border-bottom:1px solid var(--line);
}
.header-inner{
  display:flex; align-items:center; justify-content:space-between;
  gap:24px; height:76px;
}
.wordmark{
  font-family:var(--display);
  font-weight:600;
  font-size:1.45rem;
  letter-spacing:-0.01em;
  text-decoration:none;
  color:var(--indigo);
  white-space:nowrap;
}
.wordmark .amp{ font-style:italic; color:var(--madder); }

.cat-nav{
  display:flex; gap:8px;
  overflow-x:auto;
  scrollbar-width:none;
}
.cat-nav::-webkit-scrollbar{ display:none; }
.cat-pill{
  font-family:var(--body);
  font-size:0.85rem; font-weight:500;
  padding:8px 16px;
  border-radius:999px;
  border:1px solid var(--line);
  background:transparent;
  color:var(--ink-soft);
  cursor:pointer;
  white-space:nowrap;
  transition:background .15s ease, color .15s ease, border-color .15s ease;
}
.cat-pill:hover{ border-color:var(--indigo); color:var(--indigo); }
.cat-pill.is-active{
  background:var(--indigo); border-color:var(--indigo); color:#fff;
}

.cart-toggle{
  display:flex; align-items:center; gap:8px;
  background:none; border:1px solid var(--line);
  border-radius:999px;
  padding:8px 14px 8px 12px;
  font-family:var(--body); font-size:0.85rem; font-weight:600;
  color:var(--ink);
  cursor:pointer;
  flex-shrink:0;
}
.cart-toggle:hover{ border-color:var(--indigo); }
.cart-count{
  background:var(--madder); color:#fff;
  font-family:var(--mono); font-size:0.72rem; font-weight:700;
  min-width:20px; height:20px; border-radius:999px;
  display:inline-flex; align-items:center; justify-content:center;
  padding:0 5px;
}

/* ============================================================
   Hero
   ============================================================ */
.hero{ padding:72px 0 56px; overflow:hidden; }
.hero-inner{
  display:grid; grid-template-columns:1.1fr 0.9fr;
  gap:48px; align-items:center;
}
.hero-eyebrow{
  font-family:var(--mono); font-size:0.78rem; letter-spacing:0.08em;
  text-transform:uppercase; color:var(--madder); margin:0 0 14px;
}
.hero-title{
  font-family:var(--display);
  font-weight:500;
  font-size:clamp(2.6rem, 5.4vw, 4.4rem);
  line-height:0.98;
  letter-spacing:-0.01em;
  margin:0 0 20px;
  color:var(--indigo-dk);
}
.hero-title em{ font-style:italic; color:var(--madder); }
.hero-sub{
  font-size:1.05rem; color:var(--ink-soft); max-width:44ch; margin:0 0 30px;
}
.btn{
  display:inline-flex; align-items:center; justify-content:center;
  font-family:var(--body); font-weight:600; font-size:0.95rem;
  padding:14px 26px; border-radius:8px;
  border:1px solid transparent; cursor:pointer;
  text-decoration:none;
  transition:transform .12s ease, box-shadow .12s ease, background .15s ease;
}
.btn-primary{ background:var(--indigo); color:#fff; }
.btn-primary:hover{ background:var(--indigo-dk); transform:translateY(-1px); }
.btn-block{ width:100%; }

.hero-swatches{ position:relative; height:340px; }
.swatch-stack{ position:relative; width:100%; height:100%; }
.swatch{
  position:absolute; width:78%; height:70%;
  border-radius:2px;
  clip-path:var(--zig);
  box-shadow:0 18px 34px -14px rgba(29,35,64,0.35);
  animation:swatch-in .7s cubic-bezier(.2,.9,.25,1) both;
}
.sw-1{ background:linear-gradient(155deg,#2B3358,#40497A 55%,#2B3358); top:10%; left:2%;  transform:rotate(-7deg);  animation-delay:.05s; }
.sw-2{ background:repeating-linear-gradient(45deg,#A63B33 0 8px,#8f322b 8px 16px); top:2%; left:22%; transform:rotate(4deg); animation-delay:.15s; }
.sw-3{ background:linear-gradient(160deg,#C4933C,#dcae5c 60%,#b9862f); bottom:4%; left:14%; transform:rotate(-3deg); animation-delay:.25s; }
.sw-4{ background:
    linear-gradient(#EFE7D8 1px, transparent 1px) 0 0/14px 14px,
    linear-gradient(90deg, #EFE7D8 1px, transparent 1px) 0 0/14px 14px,
    #6B7A8F;
  top:22%; left:36%; transform:rotate(9deg); animation-delay:.35s; }

@keyframes swatch-in{
  from{ opacity:0; transform:translateY(24px) rotate(var(--r,0deg)) scale(.96); }
  to{ opacity:1; }
}

/* ============================================================
   Shop / product grid
   ============================================================ */
.shop{ padding:36px 0 64px; }
.shop-head{
  display:flex; align-items:baseline; justify-content:space-between;
  border-bottom:1px solid var(--line); padding-bottom:16px; margin-bottom:28px;
  gap:16px; flex-wrap:wrap;
}
.shop-head h2{
  font-family:var(--display); font-weight:500; font-size:1.6rem; margin:0; color:var(--indigo-dk);
}
.shop-count{
  font-family:var(--mono); font-size:0.82rem; color:var(--ink-soft); margin:0;
}

.grid{
  display:grid;
  grid-template-columns:repeat(auto-fill, minmax(258px, 1fr));
  gap:28px 24px;
}

.card{
  background:var(--card);
  border:1px solid var(--line);
  border-radius:4px;
  overflow:hidden;
  display:flex; flex-direction:column;
  transition:box-shadow .18s ease, transform .18s ease;
}
.card:hover{ box-shadow:0 20px 34px -20px rgba(42,36,32,0.35); transform:translateY(-3px); }

.card-swatch{
  height:168px;
  clip-path:var(--zig);
  position:relative;
  background-size:cover;
  background-position:center;
}
.card.is-out{ opacity:0.72; }
.stock-badge{
  position:absolute; top:10px; right:10px;
  background:rgba(251,248,241,0.92); color:var(--ink);
  font-family:var(--mono); font-size:0.68rem; font-weight:700;
  padding:4px 9px; border-radius:999px;
}
.stock-badge-out{ background:var(--madder); color:#fff; }
.card-body{ padding:18px 18px 20px; display:flex; flex-direction:column; gap:10px; flex:1; }
.card-cat{
  font-family:var(--mono); font-size:0.68rem; letter-spacing:0.07em; text-transform:uppercase;
  color:var(--ochre); margin:0;
}
.card-name{
  font-family:var(--display); font-weight:500; font-size:1.15rem; margin:0; color:var(--indigo-dk);
  line-height:1.2;
}
.card-desc{ font-size:0.86rem; color:var(--ink-soft); margin:0; flex:1; }
.card-meta{
  display:flex; justify-content:space-between; align-items:baseline;
  font-family:var(--mono); font-size:0.78rem; color:var(--ink-soft);
}
.card-price{ font-family:var(--mono); font-weight:700; font-size:1.05rem; color:var(--ink); }
.card-price span{ font-weight:400; font-size:0.78rem; color:var(--ink-soft); }

.yardage-row{
  display:flex; align-items:center; justify-content:space-between;
  border:1px solid var(--line); border-radius:6px; padding:6px 8px; margin-top:2px;
}
.yardage-label{ font-family:var(--mono); font-size:0.7rem; color:var(--ink-soft); text-transform:uppercase; letter-spacing:.05em; }
.yardage-control{ display:flex; align-items:center; gap:10px; }
.yardage-control button{
  width:26px; height:26px; border-radius:5px; border:1px solid var(--line);
  background:#fff; cursor:pointer; font-family:var(--mono); font-size:1rem; line-height:1;
  display:flex; align-items:center; justify-content:center; color:var(--indigo);
}
.yardage-control button:hover{ border-color:var(--indigo); }
.yardage-val{ font-family:var(--mono); font-size:0.88rem; min-width:44px; text-align:center; }

.add-btn{
  margin-top:4px;
  background:var(--indigo); color:#fff; border:none; border-radius:6px;
  padding:11px 14px; font-family:var(--body); font-weight:600; font-size:0.88rem;
  cursor:pointer; transition:background .15s ease;
}
.add-btn:hover{ background:var(--indigo-dk); }
.add-btn:active{ transform:translateY(1px); }
.add-btn:disabled,
.yardage-control button:disabled{
  background:var(--line); color:var(--ink-soft); cursor:not-allowed; border-color:var(--line);
  opacity:0.55; filter:grayscale(35%);
}
.add-btn:disabled:hover{ background:var(--line); }

/* swatch fabric patterns by category */
.pat-cotton   { background: repeating-linear-gradient(0deg,#EBDFC4 0 10px,#E4D4AE 10px 20px), repeating-linear-gradient(90deg,rgba(43,51,88,0.08) 0 2px,transparent 2px 20px); }
.pat-linen    { background: linear-gradient(160deg,#DCD1B0,#C9BC94); }
.pat-wool     { background: repeating-linear-gradient(45deg,#5C6B4A 0 6px,#4c5a3c 6px 12px); }
.pat-silk     { background: linear-gradient(135deg,#7A2E44,#B85C73 45%,#7A2E44); }
.pat-cotton2  { background: repeating-linear-gradient(90deg,#2B3358 0 6px,#3c477a 6px 12px); }
.pat-linen2   { background: linear-gradient(160deg,#B7C4B0,#8FA189); }
.pat-wool2    { background: linear-gradient(150deg,#8A745A,#6B5843); }
.pat-silk2    { background: linear-gradient(135deg,#C4933C,#e4b862); }

/* ============================================================
   Notice band
   ============================================================ */
.notice{ background:var(--indigo); color:#EFE7D8; padding:52px 0; }
.notice-inner{ max-width:680px; }
.notice h3{ font-family:var(--display); font-weight:500; font-size:1.4rem; margin:0 0 12px; }
.notice p{ margin:0; color:#C9CEDE; font-size:0.95rem; }

/* ============================================================
   Footer
   ============================================================ */
.site-footer{ padding:28px 0; }
.footer-inner{
  display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;
  font-family:var(--mono); font-size:0.75rem; color:var(--ink-soft);
}

/* ============================================================
   Cart drawer
   ============================================================ */
.cart-backdrop{
  position:fixed; inset:0; background:rgba(29,25,20,0.4);
  opacity:0; pointer-events:none; transition:opacity .2s ease; z-index:50;
}
.cart-backdrop.is-open{ opacity:1; pointer-events:auto; }

.cart-drawer{
  position:fixed; top:0; right:0; height:100%;
  width:min(400px, 92vw);
  background:var(--card);
  box-shadow:-24px 0 48px -24px rgba(0,0,0,0.35);
  transform:translateX(100%);
  transition:transform .25s cubic-bezier(.2,.9,.25,1);
  z-index:51;
  display:flex; flex-direction:column;
}
.cart-drawer.is-open{ transform:translateX(0); }

.cart-drawer-head{
  display:flex; align-items:center; justify-content:space-between;
  padding:22px 22px 16px; border-bottom:1px solid var(--line);
}
.cart-drawer-head h2{ font-family:var(--display); font-weight:500; font-size:1.25rem; margin:0; color:var(--indigo-dk); }
.cart-close{
  background:none; border:none; font-size:1.6rem; line-height:1; cursor:pointer;
  color:var(--ink-soft); padding:4px;
}

.cart-items{ flex:1; overflow-y:auto; padding:14px 22px; display:flex; flex-direction:column; gap:16px; }
.cart-empty{ color:var(--ink-soft); font-size:0.9rem; padding:24px 0; text-align:center; }

.cart-item{ display:flex; gap:12px; align-items:flex-start; }
.cart-item-swatch{ width:46px; height:46px; border-radius:4px; flex-shrink:0; clip-path:var(--zig); background-size:cover; background-position:center; }
.cart-item-info{ flex:1; }
.cart-item-name{ font-family:var(--body); font-weight:600; font-size:0.9rem; margin:0 0 2px; }
.cart-item-meta{ font-family:var(--mono); font-size:0.75rem; color:var(--ink-soft); }
.cart-item-remove{
  background:none; border:none; color:var(--madder); font-size:0.75rem;
  font-family:var(--body); cursor:pointer; padding:0; margin-top:4px;
  text-decoration:underline;
}
.cart-item-price{ font-family:var(--mono); font-size:0.85rem; font-weight:700; white-space:nowrap; }

.cart-foot{ border-top:1px solid var(--line); padding:18px 22px 22px; }
.cart-total-row{
  display:flex; justify-content:space-between; align-items:baseline;
  font-family:var(--body); font-weight:600; margin-bottom:14px;
}
.cart-total-amt{ font-family:var(--mono); font-size:1.2rem; }
.cart-note{ text-align:center; font-size:0.72rem; color:var(--ink-soft); margin:10px 0 0; }

/* ============================================================
   Data banner (shown when running on fallback/demo data)
   ============================================================ */
.data-banner{
  background:var(--ochre); color:var(--ink);
  font-family:var(--body); font-size:0.82rem; font-weight:600;
  text-align:center; padding:9px 16px;
}

/* ============================================================
   Toast
   ============================================================ */
.toast{
  position:fixed; bottom:24px; left:50%; transform:translate(-50%, 16px);
  background:var(--indigo-dk); color:#fff;
  font-family:var(--body); font-size:0.85rem; font-weight:500;
  padding:12px 20px; border-radius:8px;
  opacity:0; pointer-events:none;
  transition:opacity .2s ease, transform .2s ease;
  z-index:60;
}
.toast.is-visible{ opacity:1; transform:translate(-50%, 0); }

/* ============================================================
   Responsive
   ============================================================ */
@media (max-width: 860px){
  .hero-inner{ grid-template-columns:1fr; }
  .hero-swatches{ height:260px; order:-1; }
  .header-inner{ height:auto; padding:14px 0; flex-wrap:wrap; row-gap:12px; }
  .cat-nav{ order:3; width:100%; }
}
@media (max-width: 480px){
  .hero-title{ font-size:2.4rem; }
  .cart-toggle span:not(.cart-count){ display:none; }
}
