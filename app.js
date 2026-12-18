/* lolgothique — piece 1: opening screen behaviour. Data first, then rendering, then events. */
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

/* ---------- Data (sample placeholders: swap for real catalogue) ---------- */
const MENU = [
  {name:'New in', groups:[['Discover',['The coast edit','Latest arrivals','Back in stock','Bestsellers']]], feature:['Lookbook','Where the tide breaks']},
  {name:'Women', groups:[['Ready-to-wear',['Leather jackets','Denim jackets','Painted denim','Graphic tops','Hoodies and tees','Shirts']],['Shoes',['Boots','Platforms','Heels']],['Accessories',['Bags','Belts','Jewelry']]], feature:['Guide','Caring for painted leather']},
  {name:'Men', groups:[['Ready-to-wear',['Leather jackets','Denim jackets','Painted denim','Shirts','Hoodies and tees']],['Accessories',['Belts','Bags','Jewelry']]], feature:['Edit','The painted shirt']},
  {name:'Jackets', groups:[['By style',['Moto jackets','Denim jackets','Cropped','Studded']],['By finish',['Painted','Splattered','Bleached']]], feature:['Craft','How a jacket is painted']},
  {name:'Denim', groups:[['Denim',['Painted jeans','Denim jackets','Distressed','Wide leg']]], feature:['Story','No two pairs alike']},
  {name:'Gifts', groups:[['Gift ideas',['Gifts for her','Gifts for him','Under $200','Gift cards']]], feature:['Service','Signature gift wrapping']},
  {name:'The House', groups:[['About',['Our story','Craft and studio','Lookbooks']],['Visit',['Stores','Book a private appointment','Client services']]], feature:['Story','Painted by hand']}
];

const TILES = [
  {name:'Leather jackets', img:'img/t-jackets.jpg'},
  {name:'Painted denim', img:'img/t-denim.jpg'},
  {name:'Denim jackets', img:'img/t-denimjacket.jpg'},
  {name:'Graphic tops', img:'img/t-tops.jpg'},
  {name:'Hoodies and tees', img:'img/t-hoodies.jpg'},
  {name:'Shirts', img:'img/t-shirts.jpg'},
  {name:'Boots', img:'img/t-boots.jpg'}
];

const SLIDES = [
  {img:'img/coast-wide.webp', title:'The painted moto jacket', cta:'Discover the jacket', product:'moto', alt:'Painted moto jacket hanging against a sea cliff as surf breaks against the rocks'},
  {img:'img/e/e1.webp', pos:'50% 47%', title:'A contradiction that wears you', cta:'Explore the editorial', target:'editorial', alt:'Model in sunglasses and a painted jacket reclining on a black leather sofa'},
  {img:'img/e/e3.webp', pos:'60% 50%', title:'Painted by hand', cta:'Discover the denim', product:'jeans', alt:'Paint-splattered jeans and black boots stretched out on concrete'},
  {img:'img/hero1.jpg', pos:'50% 59%', title:'Where the tide breaks', cta:'Discover the jacket', product:'moto', alt:'A wave breaking beneath the bone-white painted moto jacket'},
  {img:'img/hero3.jpg', pos:'58% 64%', title:'Studs, splatter, bone white', cta:'See the jacket details', product:'moto', alt:'Close-up of studs, splattered leather and the jacket collar against dark rock'},
  {img:'img/hero4.jpg', pos:'50% 64%', title:'Wild as the coast', cta:'Shop the collection', alt:'Jacket laid across a rock in the sea under a grey sky'}
];

const I = n => 'img/p/' + n + '.jpg';
const CATALOG = [
  {id:'moto', name:'Painted moto jacket', cat:'Leather jackets', price:1450, imgs:[I('jacket-1'),I('jacket-2'),I('jacket-3'),I('jacket-4')], note:'One of a kind', sizes:['XS','S','M','L'], desc:'Bone-white leather moto jacket, painted by hand in black and grey, with studs across the collar, yoke and sleeves. Belted waist, asymmetric zip.'},
  {id:'denimjk', name:'Splatter denim jacket', cat:'Denim jackets', price:680, imgs:[I('denimjacket-1'),I('denimjacket-2')], note:'Bleached and painted', sizes:['S','M','L','XL'], desc:'Black trucker jacket worked with bleach and bone-white paint splatter. Chest flap pockets, metal shanks.'},
  {id:'jeans', name:'Painted wide-leg jeans', cat:'Painted denim', price:520, imgs:[I('jeans-1'),I('jeans-2')], note:'Every pair differs', sizes:['24','26','28','30','32'], desc:'Wide-leg jeans layered in chalk, grey and blue paint, so no two pairs are alike.'},
  {id:'wings', name:'Winged mesh long-sleeve', cat:'Graphic tops', price:180, imgs:[I('tee-1')], note:'Sheer mesh', sizes:['XS','S','M','L'], desc:'Fitted nude mesh top printed with black wings and thorned tribal lines down both sleeves.'},
  {id:'hoodie', name:'Lustre Goth hoodie', cat:'Hoodies and tees', price:220, imgs:[I('hoodie-1'),I('hoodie-2')], note:'Script sleeve', sizes:['S','M','L','XL'], desc:'Pale pink hoodie with a hand-cut graphic patch and the Lustre Goth script down the sleeve.'},
  {id:'skull', name:'Skull print oversized tee', cat:'Hoodies and tees', price:140, imgs:[I('skull-1'),I('skull-2')], note:'Oversized fit', sizes:['S','M','L','XL'], desc:'Oversized tee printed all over with skulls and chains, finished with the Gothique script.'},
  {id:'shirt', name:'Painted tuxedo shirt', cat:'Shirts', price:390, imgs:[I('shirt-1')], note:'Spray painted', sizes:['S','M','L','XL'], desc:'Crisp white pleated tuxedo shirt, spray painted in black across the front and sleeve.'},
  {id:'boots', name:'Patent platform boot', cat:'Boots', price:890, imgs:[I('boots-1'),I('boots-2')], note:'Gold platform', sizes:['36','37','38','39','40','41'], desc:'Black patent mid-calf boot on a gold lugged platform with a stiletto heel.'}
];
const PRODUCTS = CATALOG.map(p => [p.name, p.cat, p.price, p.id]);
const TRENDING = ['Moto jacket','Painted jeans','Hoodie','Platform boots','Gifts under $200'];

const COUNTRIES = [['United States','USD'],['Canada','CAD'],['United Kingdom','GBP'],['France','EUR'],['Germany','EUR'],['Japan','JPY'],['Australia','AUD']];
/* ---------- State ---------- */
let currency = 'USD', country = 'United States', lastFocus = null;
try { const s = JSON.parse(localStorage.getItem('lg-locale')); if (s) [country, currency] = s; } catch {}
let bag = [], wish = [], pdpIdx = -1;
try { bag = JSON.parse(localStorage.getItem('lg-bag')) || []; wish = JSON.parse(localStorage.getItem('lg-wish')) || []; } catch {}
const byId = Object.fromEntries(CATALOG.map(p => [p.id, p]));
bag = bag.filter(it => byId[it.id]); wish = wish.filter(id => byId[id]);
const save = () => { try { localStorage.setItem('lg-bag', JSON.stringify(bag)); localStorage.setItem('lg-wish', JSON.stringify(wish)); } catch {} };
const fmt = n => { try { return new Intl.NumberFormat('en-US',{style:'currency',currency,maximumFractionDigits:0}).format(n); } catch { return '$'+n; } };

/* ---------- Side menu: universes, then a second panel slides in ---------- */
const CATNAMES = new Set(CATALOG.map(p => p.cat));
const mlink = t => `<a href="#shop" data-view="shop" data-setcat="${CATNAMES.has(t) ? esc(t) : 'All'}">${esc(t)}</a>`;
const CHEV = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
$('menuL1').innerHTML = `<ul class="l1">${MENU.map((m,i) => `<li><button data-l2="${i}">${esc(m.name)}${CHEV}</button></li>`).join('')}</ul>
  <ul class="l1-small"><li><a href="#shop" data-view="shop" data-setcat="All">All pieces</a></li><li><a href="#manifesto" data-view="manifesto">The manifesto</a></li><li><a href="#home" data-soon>Book a private appointment</a></li><li><a href="#home" data-soon>Client service</a></li></ul>`;
function openL2(i){
  const m = MENU[i];
  $('menuL2').innerHTML = `<button class="back linkish" data-l1><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Back</button><h2>${esc(m.name)}</h2>${m.groups.map(([h,items]) => `<h3>${esc(h)}</h3><ul>${items.map(x => `<li>${mlink(x)}</li>`).join('')}</ul>`).join('')}<p><a class="all" href="#shop" data-view="shop" data-setcat="All">View all</a></p><a class="feature" href="#shop" data-view="shop" data-setcat="All"><small>${esc(m.feature[0])}</small><b>${esc(m.feature[1])}</b></a>`;
  $('drawerNav').classList.add('deep'); $('menuL2').setAttribute('aria-hidden','false'); $('menuL1').setAttribute('aria-hidden','true');
  $('menuL2').querySelector('.back').focus();
}
function closeL2(){ $('drawerNav').classList.remove('deep'); $('menuL2').setAttribute('aria-hidden','true'); $('menuL1').setAttribute('aria-hidden','false'); }

$('tileRow').innerHTML = TILES.map(t => `<a class="tile" href="#shop" data-cat="${esc(t.name)}"><div class="art"><img src="${esc(t.img)}" alt="" loading="lazy"></div><span>${esc(t.name)}</span></a>`).join('');

function renderLocale(){
  $('shipTo').textContent = `${country} (${currency})`;
  $('locList').innerHTML = COUNTRIES.map(([c,cur]) => `<button data-c="${esc(c)}" data-cur="${esc(cur)}" aria-current="${c===country}"><span>${esc(c)}</span><span>${esc(cur)}</span></button>`).join('');
}
renderLocale();

function renderSearch(){
  const q = $('q').value.trim().toLowerCase();
  if (!q) {
    $('searchOut').innerHTML = `<h3>Trending searches</h3><div class="chips">${TRENDING.map(t=>`<button class="chip" data-q="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
    return;
  }
  const words = q.split(/\s+/);
  const hits = PRODUCTS.filter(([n,c]) => words.every(w => (n+' '+c).toLowerCase().includes(w.replace(/s$/,''))));
  $('searchOut').innerHTML = hits.length
    ? `<h3>${hits.length} result${hits.length>1?'s':''}</h3><ul class="results">${hits.map(([n,c,p,id])=>`<li><button class="linkish res" data-pid="${esc(id)}"><span>${esc(n)}<br><small>${esc(c)}</small></span></button><span>${esc(fmt(p))}</span></li>`).join('')}</ul>`
    : `<h3>No results</h3><p class="empty">Nothing matches “${esc(q)}”. Try a trending search instead.</p><div class="chips">${TRENDING.map(t=>`<button class="chip" data-q="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
}
renderSearch();

const ACCOUNT = `<p class="empty">Sign in to track orders, manage returns and keep your wishlist on every device.</p><div class="stack"><button class="btn">Sign in</button><button class="btn line">Create an account</button></div>`;
let sideKind = null;
function renderSide(kind){
  sideKind = kind;
  const items = kind === 'bag' ? bag : kind === 'wishlist' ? wish.map(id => ({id})) : null;
  $('sideTitle').textContent = kind === 'bag' ? 'Bag' : kind === 'wishlist' ? 'Wishlist' : 'Account';
  if (!items) { $('sideBody').innerHTML = ACCOUNT; return; }
  if (!items.length) {
    $('sideBody').innerHTML = kind === 'bag'
      ? `<p class="empty">Your bag is empty.</p><div class="stack"><a class="btn" href="#shop" data-view="shop">Continue shopping</a></div>`
      : `<p class="empty">Save pieces you love with the heart icon and they will wait for you here.</p><div class="stack"><a class="btn line" href="#shop" data-view="shop">Explore the collection</a></div>`;
    return;
  }
  const rows = items.map((it,i) => { const p = byId[it.id]; return `<li><img src="${esc(p.imgs[0])}" alt=""><div><button class="linkish res" data-pid="${esc(p.id)}">${esc(p.name)}</button><small>${it.size ? 'Size ' + esc(it.size) + ' · ' : ''}${esc(fmt(p.price))}</small></div><button class="rm" data-rm="${kind}:${i}">Remove</button></li>`; }).join('');
  const total = kind === 'bag' ? `<div class="total"><span>Subtotal</span><span>${esc(fmt(bag.reduce((t,it) => t + byId[it.id].price, 0)))}</span></div><div class="stack"><button class="btn">Checkout</button><a class="btn line" href="#shop" data-view="shop">Continue shopping</a></div>` : '';
  $('sideBody').innerHTML = `<ul class="line-items">${rows}</ul>${total}`;
}


/* ---------- Open and close layers ---------- */
const layers = ['drawerNav','drawerSide','searchPanel','localeModal'];
function openLayer(id){
  closeAll(false);
  lastFocus = document.activeElement;
  $(id).hidden = false;
  if (id !== 'searchPanel' && id !== 'localeModal') $('scrim').hidden = false;
  document.body.classList.add('locked');
  if (id === 'drawerNav') $('menuBtn').setAttribute('aria-expanded','true');
  const f = id === 'searchPanel' ? $('q') : $(id).querySelector('button,a,input');
  f && f.focus();
}
function closeAll(restore = true){
  layers.forEach(l => $(l).hidden = true);
  $('scrim').hidden = true;
  $('menuBtn').setAttribute('aria-expanded','false');
  closeL2();
  if (pdpIdx < 0) document.body.classList.remove('locked');
  if (restore && lastFocus) { lastFocus.focus(); lastFocus = null; }
}

/* ---------- Events ---------- */
$('menuBtn').addEventListener('click', () => openLayer('drawerNav'));
$('searchBtn').addEventListener('click', () => openLayer('searchPanel'));
$('localeBtn').addEventListener('click', () => openLayer('localeModal'));
$('scrim').addEventListener('click', () => closeAll());
$('localeModal').addEventListener('click', e => { if (e.target.id === 'localeModal') closeAll(); });
document.querySelectorAll('[data-drawer]').forEach(b => b.addEventListener('click', () => { closePdp(true); renderSide(b.dataset.drawer); openLayer('drawerSide'); }));
$('drawerNav').addEventListener('click', e => {
  const b = e.target.closest('[data-l2]'); if (b) return openL2(+b.dataset.l2);
  if (e.target.closest('[data-l1]')) { closeL2(); $('menuL1').querySelector('[data-l2]').focus(); }
});

document.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) closeAll(!e.target.closest('a'));
  const chip = e.target.closest('[data-q]');
  if (chip) { $('q').value = chip.dataset.q; renderSearch(); $('q').focus(); }
  const loc = e.target.closest('[data-c]');
  if (loc) {
    country = loc.dataset.c; currency = loc.dataset.cur;
    try { localStorage.setItem('lg-locale', JSON.stringify([country, currency])); } catch {}
    renderLocale(); renderSearch(); renderGrid(false); renderProducts(); if (pdpIdx > -1) renderInfo(); closeAll();
  }
});

$('q').addEventListener('input', renderSearch);

document.addEventListener('keydown', e => {
  if ($('atelier').open) return;
  if (e.key === 'Escape') { if (layers.some(l => !$(l).hidden)) closeAll(); else if (pdpIdx > -1) closePdp(); }
  if (pdpIdx > -1 && $('drawerSide').hidden) { if (e.key === 'ArrowRight') stepPdp(1); if (e.key === 'ArrowLeft') stepPdp(-1); }
});

/* carousels: arrow buttons and arrow keys move one item */
const railStep = (rail, dir) => { const it = rail.firstElementChild; rail.scrollBy({left: dir * (it ? it.offsetWidth + 16 : 300), behavior: reduce ? 'auto' : 'smooth'}); };
document.querySelectorAll('[data-rail]').forEach(b => b.addEventListener('click', () => railStep($(b.dataset.rail), +b.dataset.dir)));
document.querySelectorAll('.rail').forEach(r => r.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); railStep(r, 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); railStep(r, -1); } }));


/* ---------- PIECE 1D: Full-bleed campaign photographs ---------- */
const hero = $('hero'), frame = $('frame'), loupe = $('loupe');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const reduce = motionPreference.matches;
const duration = 9000;
$('slides').insertAdjacentHTML('beforeend', SLIDES.slice(1).map((slide,i) =>
  `<div class="slide" role="group" aria-roledescription="slide" aria-label="${i+2} of ${SLIDES.length}" aria-hidden="true"><img src="${esc(slide.img)}" style="object-position:${esc(slide.pos || '50% 50%')}" alt="${esc(slide.alt)}" loading="lazy"></div>`
).join(''));
$('dots').innerHTML = SLIDES.map(slide =>
  `<button type="button" aria-label="${esc(slide.title)}"><i aria-hidden="true"></i></button>`
).join('');
const slides = [...$('slides').children], dots = [...$('dots').children];
const pause = $('heroPause');
let cur = -1, paused = true, hovering = false, timer;
let heroVisible = true;

function scheduleSlide(){
  clearTimeout(timer);
  if (paused || hovering || !heroVisible || document.hidden) return;
  timer = setTimeout(() => go(cur + 1), duration);
}

function go(i){
  i = (i + SLIDES.length) % SLIDES.length;
  if (i === cur) return;
  slides.forEach((element,k) => {
    element.classList.toggle('prev', k === cur);
    element.classList.toggle('on', k === i);
    element.setAttribute('aria-hidden', String(k !== i));
  });
  dots.forEach((dot,k) => dot.setAttribute('aria-pressed', String(k === i)));
  const slide = SLIDES[i];
  const action = slide.product
    ? `<a class="campaign-link" href="#shop" data-campaign-product="${esc(slide.product)}">${esc(slide.cta)}</a>`
    : slide.target
      ? `<a class="campaign-link" href="#${esc(slide.target)}">${esc(slide.cta)}</a>`
      : `<a class="campaign-link" href="#shop" data-view="shop" data-setcat="All">${esc(slide.cta)}</a>`;
  $('heroCopy').innerHTML = `<h1>${esc(slide.title)}</h1>${action}`;
  cur = i;
  loupe.classList.remove('on');
  scheduleSlide();
}

dots.forEach((dot,i) => dot.addEventListener('click', () => go(i)));
function setPaused(next){
  paused = next;
  pause.setAttribute('aria-label', next ? 'Play campaign slideshow' : 'Pause campaign slideshow');
  pause.innerHTML = next
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
  scheduleSlide();
}
pause.addEventListener('click', () => setPaused(!paused));
$('atelierOpen').addEventListener('click', () => setPaused(true));
motionPreference.addEventListener('change', event => { if (event.matches) setPaused(true); });
document.addEventListener('visibilitychange', scheduleSlide);
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  scheduleSlide();
}).observe(hero);
go(0);

$('dots').addEventListener('keydown', event => {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  go(cur + (event.key === 'ArrowRight' ? 1 : -1));
  dots[cur].focus();
});

let swipeStart = null;
frame.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse') swipeStart = [event.clientX,event.clientY];
});
frame.addEventListener('pointerup', event => {
  if (!swipeStart) return;
  const dx = event.clientX - swipeStart[0], dy = event.clientY - swipeStart[1];
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
  swipeStart = null;
});
frame.addEventListener('pointercancel', () => { swipeStart = null; });

frame.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return;
  hovering = true;
  scheduleSlide();
});
frame.addEventListener('pointerleave', () => {
  hovering = false;
  loupe.classList.remove('on');
  scheduleSlide();
});
frame.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const img = slides[cur].querySelector('img');
  if (!img.naturalWidth) return;
  const bounds = frame.getBoundingClientRect();
  const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
  const cover = Math.max(bounds.width / img.naturalWidth, bounds.height / img.naturalHeight);
  const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(value => parseFloat(value) / 100);
  const width = img.naturalWidth * cover, height = img.naturalHeight * cover;
  const u = (x - (bounds.width - width) * px) / width;
  const v = (y - (bounds.height - height) * py) / height;
  const zoom = 2.35, radius = 70;
  loupe.style.left = x + 'px';
  loupe.style.top = y + 'px';
  loupe.style.backgroundImage = `url('${img.currentSrc || img.src}')`;
  loupe.style.backgroundSize = `${width * zoom}px ${height * zoom}px`;
  loupe.style.backgroundPosition = `${radius - u * width * zoom}px ${radius - v * height * zoom}px`;
  loupe.classList.add('on');
});

/* category tiles wipe in as they scroll into view */
const drawIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drawn'); drawIO.unobserve(e.target); } }), {threshold:.25});
document.querySelectorAll('.tile').forEach(tl => drawIO.observe(tl));

/* ---------- Piece 2: listing with animated filtering ---------- */
const grid = $('grid'), EASE = 'cubic-bezier(.7,0,.2,1)';
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>';
const CATS = ['All', ...new Set(CATALOG.map(p => p.cat))];
let curCat = 'All';
const shown = () => CATALOG.filter(p => curCat === 'All' || p.cat === curCat);
const heartBtn = (p, extra='') => `<button class="icon heart ${extra}" data-wish="${esc(p.id)}" aria-pressed="${wish.includes(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">${HEART}</button>`;

function renderFilters(){
  $('filters').innerHTML = CATS.map(c => `<button class="chip" data-filter="${esc(c)}" aria-pressed="${c === curCat}">${esc(c)}<sup>${c === 'All' ? CATALOG.length : CATALOG.filter(p => p.cat === c).length}</sup></button>`).join('');
}
const pad = n => String(n).padStart(2, '0');
function cardHTML(p){
  const n = CATALOG.indexOf(p) + 1;
  return `<article class="card" data-id="${esc(p.id)}">
    <button class="ph" data-open="${esc(p.id)}" aria-label="View ${esc(p.name)}"><img src="${esc(p.imgs[0])}" alt="${esc(p.name)}" loading="lazy">${p.imgs[1] ? `<img class="alt" src="${esc(p.imgs[1])}" alt="" loading="lazy">` : ''}<span class="quick">View the piece</span></button>
    ${heartBtn(p)}
    <p class="idx">${pad(n)} / ${pad(CATALOG.length)} · ${esc(p.cat)}</p><h3>${esc(p.name)}</h3><p class="price">${esc(fmt(p.price))}</p><p class="swatch">${esc(p.note)}</p></article>`;
}
function renderGrid(animate = true){
  const list = shown();
  $('countLine').textContent = `${list.length} piece${list.length === 1 ? '' : 's'}${curCat === 'All' ? '' : ' in ' + curCat.toLowerCase()}`;
  if (!animate || reduce) { grid.innerHTML = list.map(cardHTML).join(''); return; }
  const keep = new Set(list.map(p => p.id)), old = {};
  const leaving = [...grid.children].filter(c => !keep.has(c.dataset.id));
  const paint = () => {
    grid.querySelectorAll('.card').forEach(c => old[c.dataset.id] = c.getBoundingClientRect());
    grid.innerHTML = list.map(cardHTML).join('');
    [...grid.children].forEach((c,i) => {
      const o = old[c.dataset.id];
      if (o) { const n = c.getBoundingClientRect(); c.animate([{transform:`translate(${o.left - n.left}px,${o.top - n.top}px)`},{transform:'none'}], {duration:650, easing:EASE}); }
      else c.animate([{opacity:0, transform:'translateY(40px) scale(.96)'},{opacity:1, transform:'none'}], {duration:700, delay:i * 70, easing:'cubic-bezier(.2,.8,.2,1)', fill:'backwards'});
    });
  };
  if (!leaving.length) return paint();
  Promise.all(leaving.map((c,i) => c.animate([{opacity:1},{opacity:0, transform:'scale(.94)'}], {duration:220, delay:i * 25, fill:'forwards'}).finished)).then(paint);
}
function setCat(c){ if (c === curCat) return; curCat = c; renderFilters(); renderGrid(); $('crumbCat').textContent = c === 'All' ? 'All pieces' : c; }
renderFilters(); renderGrid(false);

/* ---------- Piece 2B: product page that grows out of the photo ---------- */
const pdp = $('pdp'), stage = $('pdpStage');
let pdpList = [], imgIdx = 0, selSize = null, busy = false;
const curP = () => byId[pdpList[pdpIdx]];
const rectKF = r => ({left:r.left + 'px', top:r.top + 'px', width:r.width + 'px', height:r.height + 'px'});
function ghost(src, r){ const g = document.createElement('img'); g.src = src; g.className = 'ghost'; g.alt = ''; Object.assign(g.style, rectKF(r)); document.body.appendChild(g); return g; }

function renderThumbs(){
  const p = curP();
  $('pdpThumbs').innerHTML = p.imgs.length > 1 ? p.imgs.map((src,k) => `<button data-thumb="${k}" aria-label="Photo ${k+1}" aria-current="${k === imgIdx}"><img src="${esc(src)}" alt=""></button>`).join('') : '';
  $('pdpPos').textContent = `${pad(pdpIdx + 1)} / ${pad(pdpList.length)}`;
}
function renderInfo(){
  const p = curP();
  $('pdpInfo').innerHTML = `<p class="cat">${esc(p.cat)} · ${esc(p.note)}</p><h1 id="pdpName">${esc(p.name)}</h1><p class="pr">${esc(fmt(p.price))}</p>
    <div><p class="label">Size</p><div class="sizes">${p.sizes.map(z => `<button data-size="${esc(z)}" aria-pressed="${z === selSize}">${esc(z)}</button>`).join('')}</div><p class="err" id="sizeErr" aria-live="polite"></p></div>
    <div class="buy"><button class="btn" id="addBag">Add to bag</button>${heartBtn(p)}</div>
    <details open><summary>Description</summary><p>${esc(p.desc)}</p></details>
    <details><summary>Care</summary><p>Spot clean painted areas with a soft, dry cloth. Do not machine wash or tumble dry.</p></details>
    <details><summary>Delivery and returns</summary><p>Complimentary delivery and 30-day returns.</p></details>`;
}
function setStage(src, how){
  const img = new Image(); img.src = src; img.alt = curP().name;
  const olds = [...stage.querySelectorAll('img')];
  stage.appendChild(img);
  if (reduce || !how) { olds.forEach(o => o.remove()); return img; }
  if (how === 'fade') {
    img.animate([{opacity:0, transform:'scale(1.04)'},{opacity:1, transform:'none'}], {duration:500, easing:'ease-out'}).onfinish = () => olds.forEach(o => o.remove());
  } else { // slide between products: old drifts away, new wipes in from the side
    const d = how;
    olds.forEach(o => o.animate([{transform:'none', opacity:1},{transform:`translateX(${-d * 18}%)`, opacity:.2}], {duration:800, easing:EASE, fill:'forwards'}));
    img.animate([{clipPath: d > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', transform:`translateX(${d * 12}%) scale(1.08)`},{clipPath:'inset(0)', transform:'none'}], {duration:800, easing:EASE}).onfinish = () => olds.forEach(o => o.remove());
  }
  return img;
}
function openPdp(id, list, fromImg){
  pdpList = list; pdpIdx = list.indexOf(id); imgIdx = 0; selSize = null;
  lastFocus = document.activeElement;
  const img = setStage(curP().imgs[0]); renderThumbs(); renderInfo();
  pdp.hidden = false; pdp.scrollTop = 0; document.body.classList.add('locked');
  if (fromImg && !reduce) {
    const r0 = fromImg.getBoundingClientRect(), r1 = stage.getBoundingClientRect();
    img.style.visibility = 'hidden';
    pdp.animate([{backgroundColor:'rgba(251,250,247,0)'},{backgroundColor:'rgba(251,250,247,1)'}], {duration:450});
    [$('pdpInfo'), document.querySelector('.pdp-top'), $('pdpThumbs')].forEach(el => el.animate([{opacity:0},{opacity:1}], {duration:400, delay:250, fill:'backwards'}));
    const g = ghost(fromImg.currentSrc || fromImg.src, r0);
    g.animate([rectKF(r0), rectKF(r1)], {duration:700, easing:EASE}).onfinish = () => { img.style.visibility = ''; g.remove(); };
  }
  $('pdpClose').focus();
}
function closePdp(instant){
  if (pdpIdx < 0) return;
  const returnFocus = lastFocus?.matches('[data-campaign-product]') ? lastFocus : null;
  const p = curP(), card = document.querySelector(`.view:not([hidden]) [data-id="${p.id}"] .ph img`);
  const done = () => { pdp.hidden = true; pdpIdx = -1; stage.innerHTML = ''; if (layers.every(l => $(l).hidden)) document.body.classList.remove('locked'); returnFocus?.focus({preventScroll:true}); };
  if (instant || reduce) return done();
  const cr = card && card.getBoundingClientRect();
  const visible = cr && cr.bottom > 0 && cr.top < innerHeight;
  const simg = stage.querySelector('img:last-child');
  if (visible && simg) {
    const g = ghost(simg.src, stage.getBoundingClientRect());
    pdp.animate([{opacity:1},{opacity:0}], {duration:350, fill:'forwards'}).onfinish = () => { done(); pdp.getAnimations().forEach(a => a.cancel()); };
    g.animate([rectKF(stage.getBoundingClientRect()), rectKF(cr)], {duration:650, easing:EASE}).onfinish = () => g.remove();
    card.closest('.card').querySelector('.ph').focus({preventScroll:true});
  } else {
    pdp.animate([{opacity:1, transform:'none'},{opacity:0, transform:'translateY(30px)'}], {duration:350, easing:'ease-in', fill:'forwards'}).onfinish = () => { done(); pdp.getAnimations().forEach(a => a.cancel()); };
  }
}
function stepPdp(d){
  if (busy || pdpList.length < 2) return; busy = true; setTimeout(() => busy = false, 450);
  pdpIdx = (pdpIdx + d + pdpList.length) % pdpList.length; imgIdx = 0; selSize = null;
  setStage(curP().imgs[0], d); renderThumbs();
  if (reduce) return renderInfo();
  $('pdpInfo').classList.add('out');
  setTimeout(() => { $('pdpInfo').classList.remove('out'); renderInfo(); }, 230);
  pdp.scrollTo({top:0, behavior:'smooth'});
}
$('pdpClose').addEventListener('click', () => closePdp());
$('pdpPrev').addEventListener('click', () => stepPdp(-1));
$('pdpNext').addEventListener('click', () => stepPdp(1));
let psx = null;
stage.addEventListener('pointerdown', e => { psx = e.clientX; });
stage.addEventListener('pointerup', e => { if (psx !== null && Math.abs(e.clientX - psx) > 50) stepPdp(e.clientX < psx ? 1 : -1); psx = null; });
stage.style.touchAction = 'pan-y';

/* ---------- Bag, wishlist, toast ---------- */
function updateCounts(bump){
  $('bagCount').textContent = bag.length;
  document.querySelector('[data-drawer=bag]').setAttribute('aria-label', `Bag, ${bag.length} item${bag.length === 1 ? '' : 's'}`);
  if (bump) { const c = $('bagCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
}
let toastT;
function toast(msg){ const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function addToBag(){
  const p = curP();
  if (!selSize) { $('sizeErr').textContent = 'Choose a size first.'; $('pdpInfo').querySelector('.sizes').animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}], {duration:300}); return; }
  bag.push({id:p.id, size:selSize}); save();
  const simg = stage.querySelector('img:last-child'), target = document.querySelector('[data-drawer=bag]').getBoundingClientRect();
  if (simg && !reduce) {
    const sr = stage.getBoundingClientRect(), w = Math.min(160, sr.width * .4), r0 = {left: sr.left + sr.width/2 - w/2, top: sr.top + sr.height/2 - w*.625, width:w, height:w*1.25};
    const g = ghost(simg.src, r0);
    g.animate([{...rectKF(r0), opacity:1, borderRadius:'2px'}, {left:(r0.left + target.left)/2 + 'px', top:Math.min(r0.top, target.top) - 60 + 'px', width:w*.5 + 'px', height:w*.62 + 'px', opacity:1, borderRadius:'30%', offset:.55}, {...rectKF({left:target.left + 10, top:target.top + 10, width:20, height:24}), opacity:.2, borderRadius:'50%'}], {duration:900, easing:'cubic-bezier(.5,0,.3,1)'}).onfinish = () => { g.remove(); updateCounts(true); };
  } else updateCounts(true);
  toast(`Added to your bag: ${p.name}, size ${selSize}`);
}
function toggleWish(id){
  const on = !wish.includes(id);
  wish = on ? [...wish, id] : wish.filter(x => x !== id); save();
  document.querySelectorAll(`[data-wish="${id}"]`).forEach(b => b.setAttribute('aria-pressed', String(on)));
  toast(on ? `Saved to your wishlist: ${byId[id].name}` : 'Removed from your wishlist');
  if (sideKind === 'wishlist' && !$('drawerSide').hidden) renderSide('wishlist');
}
updateCounts(false);

document.addEventListener('click', e => {
  const t = e.target;
  const campaignProduct = t.closest('[data-campaign-product]');
  if (campaignProduct) {
    e.preventDefault();
    setPaused(true);
    return openPdp(campaignProduct.dataset.campaignProduct, CATALOG.map(product => product.id), null);
  }
  const f = t.closest('[data-filter]'); if (f) return setCat(f.dataset.filter);
  const tile = t.closest('[data-cat]');
  if (tile) { e.preventDefault(); curCat = tile.dataset.cat; renderFilters(); renderGrid(false); nav('shop'); return; }
  const w = t.closest('[data-wish]'); if (w) return toggleWish(w.dataset.wish);
  const o = t.closest('[data-open]'); if (o) return openPdp(o.dataset.open, o.closest('#prodRow') ? CATALOG.map(p => p.id) : shown().map(p => p.id), o.querySelector('img'));
  const pid = t.closest('[data-pid]');
  if (pid) { closeAll(false); return openPdp(pid.dataset.pid, CATALOG.map(p => p.id), document.querySelector(`.view:not([hidden]) [data-id="${pid.dataset.pid}"] .ph img`)); }
  const th = t.closest('[data-thumb]');
  if (th) { imgIdx = +th.dataset.thumb; setStage(curP().imgs[imgIdx], 'fade'); renderThumbs(); return; }
  const sz = t.closest('[data-size]');
  if (sz) { selSize = sz.dataset.size; $('pdpInfo').querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', String(b === sz))); $('sizeErr').textContent = ''; return; }
  if (t.closest('#addBag')) return addToBag();
  const rm = t.closest('[data-rm]');
  if (rm) { const [k,i] = rm.dataset.rm.split(':'); if (k === 'bag') bag.splice(+i, 1); else wish.splice(+i, 1); save(); updateCounts(false); renderSide(k); document.querySelectorAll('[data-wish]').forEach(b => b.setAttribute('aria-pressed', String(wish.includes(b.dataset.wish)))); }
});

/* ---------- Piece 3: editorial collage ---------- */
const COLLAGE = [
  {img:'img/e/e1.webp', x:'3%',  y:'3%',  w:'30%', s:.10, r:'-1deg', alt:'Model in sunglasses on a leather sofa'},
  {img:'img/e/e0.webp', x:'25%', y:'16%', w:'25%', s:.22, r:'1deg', alt:'Model in a painted jacket and gloves'},
  {img:'img/e/e2.webp', x:'69%', y:'2%',  w:'26%', s:.06, r:'1.5deg', alt:'Close view of painted denim and silver rings'},
  {img:'img/e/e3.webp', x:'44%', y:'40%', w:'40%', s:.16, r:'-1deg', alt:'Painted jeans and black boots on concrete', wide:true},
  {img:'img/p/jacket-2.jpg', x:'8%', y:'58%', w:'27%', s:.28, r:'-2deg', alt:'Painted moto jacket on dark rock'},
  {img:'img/p/shirt-1.jpg', x:'73%', y:'66%', w:'21%', s:.04, r:'2deg', alt:'Spray painted tuxedo shirt'}
];
const CAPS = [{t:'The beautiful and the broken.', x:'47%', y:'31%', s:.3},{t:'seen but not held.', x:'38%', y:'84%', s:.12}];
const col = $('collage');
col.innerHTML = COLLAGE.map(c => `<figure class="ph-e${c.wide ? ' wide' : ''}" style="--x:${c.x};--y:${c.y};--w:${c.w};--r:${c.r}" data-s="${c.s}"><img src="${esc(c.img)}" alt="${esc(c.alt)}" loading="lazy"></figure>`).join('')
  + CAPS.map(c => `<p class="cap" style="--x:${c.x};--y:${c.y}" data-s="${c.s}" aria-hidden="true"><span>${esc(c.t)}</span></p>`).join('');
const inIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); inIO.unobserve(e.target); } }), {threshold:.2});
col.querySelectorAll('.ph-e,.cap').forEach(el => inIO.observe(el));
document.querySelectorAll('.promo,.split').forEach(el => inIO.observe(el));

/* ---------- Piece 4: manifesto (the brand's own words) ---------- */
const MANIFESTO = [
  ['Lustregothique is not a fashion brand.','It’s a contradiction that wears you.'],
  ['We make pieces for the in-between.','The beautiful and the broken.','The soft and the severe.','The part of you that still believes','even after everything.'],
  ['We don’t follow trends.','We follow transmissions.','Each piece is a signal —','handmade, altered, and one of one.','Some are whispers.','Some are warnings.','None are made to be safe.'],
  ['Lustregothique is not streetwear.','It’s not luxury.','It’s a language.','A memory.','A refusal to die.'],
  ['We design for the ones','who carry too much','and still choose to create.','For the romantic.','The lost.','The divine.','The ones becoming.'],
  ['This is not for everyone.','It was never meant to be.']
];
$('manText').innerHTML = MANIFESTO.map(st => `<p class="stanza">${st.map(l => `<span class="ml">${esc(l)}</span>`).join('')}</p>`).join('');
const lines = [...document.querySelectorAll('#manText .ml')];
document.querySelectorAll('.manifesto .hand').forEach(el => inIO.observe(el));
const typed = $('typed'), TYPE = 'I BECAME ART THROUGH DAMAGE.';
const typeIO = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return; typeIO.disconnect();
  if (reduce) { typed.textContent = TYPE; typed.classList.add('done'); return; }
  let k = 0; const tick = () => { typed.textContent = TYPE.slice(0, ++k); if (k < TYPE.length) setTimeout(tick, 60 + Math.random() * 90); else setTimeout(() => typed.classList.add('done'), 1200); }; tick();
}, {threshold:1});
typeIO.observe(typed);

/* one scroll loop drives the collage drift and the manifesto ink */
let sTick = false;
function onScroll(){
  sTick = false;
  const vh = innerHeight, cr = col.getBoundingClientRect();
  if (cr.bottom > 0 && cr.top < vh && innerWidth > 700) {
    const prog = (vh - cr.top) / (vh + cr.height) - .5;
    col.querySelectorAll('[data-s]').forEach(el => el.style.setProperty('--ty', (-prog * +el.dataset.s * 900).toFixed(1) + 'px'));
  }
  const mid = vh * .55;
  for (const l of lines) {
    const r = l.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    const d = Math.abs(r.top + r.height / 2 - mid) / (vh * .45);
    l.style.setProperty('--o', Math.max(.12, Math.min(1, 1.25 - d)).toFixed(2));
  }
}
if (!reduce) { addEventListener('scroll', () => { if (!sTick) { sTick = true; requestAnimationFrame(onScroll); } }, {passive:true}); addEventListener('resize', onScroll); onScroll(); }



/* ---------- Home: products for the theme ---------- */
function renderProducts(){ $('prodRow').innerHTML = CATALOG.map(cardHTML).join(''); }
renderProducts();

/* ---------- Service strip, footer, newsletter ---------- */
const ICONS = {
  truck:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  ret:'<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  cal:'<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
const SERVICES = [['truck','Complimentary delivery','On every order'],['ret','Returns within 30 days','Free and simple'],['cal','Private appointments','In the studio or by video'],['chat','Client service','Monday to Saturday, 10 AM to 7 PM'],['lock','Secure payment','Every order is protected']];
$('services').innerHTML = SERVICES.map(([ic,a,b]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[ic]}</svg><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('');
const FOOT = [
  ['Client services', [['Contact us'],['FAQ'],['Care and repair'],['Book an appointment'],['Find a store']]],
  ['Orders', [['Payment'],['Shipping'],['Track my order'],['Returns and exchanges']]],
  ['The House', [['The manifesto','manifesto'],['Made by Lo','shop'],['Archive'],['Careers']]],
  ['Legal', [['Terms of sale'],['Privacy and cookies'],['Accessibility'],['Sitemap']]]
];
$('footCols').innerHTML = FOOT.map(([h,ls]) => `<details class="fcol"><summary>${esc(h)}</summary><ul>${ls.map(([t,v]) => `<li>${v ? `<a href="#${v}" data-view="${v}" data-setcat="All">${esc(t)}</a>` : `<a href="#home" data-soon>${esc(t)}</a>`}</li>`).join('')}</ul></details>`).join('');
const fcols = [...document.querySelectorAll('.fcol')];
let wideCols = null;
const syncCols = () => { const w = innerWidth > 700; if (w !== wideCols) { wideCols = w; fcols.forEach(d => d.open = w); } };
syncCols(); addEventListener('resize', syncCols);
$('letterForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('letterEmail').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { $('letterMsg').textContent = 'Please enter a valid email address.'; $('letterEmail').focus(); return; }
  $('letterMsg').textContent = 'Thank you. Sign-ups will be collected once a mailing service is connected to this preview.';
  e.target.reset();
});

/* ---------- Views: home, shop and manifesto, like separate pages ---------- */
const VIEWS = ['home','shop','manifesto'];
let curView = 'home';
function nav(name){ if (location.hash.slice(1) !== name) location.hash = name; else show(name); }
function onViewShown(name){
  if (name === 'shop') {
    $('crumbCat').textContent = curCat === 'All' ? 'All pieces' : curCat;
    if (!reduce) [...grid.children].forEach((c,i) => c.animate([{opacity:0, transform:'translateY(36px)'},{opacity:1, transform:'none'}], {duration:700, delay:120 + i * 60, easing:'cubic-bezier(.2,.8,.2,1)', fill:'backwards'}));
  }
  if (name === 'manifesto' && !reduce) onScroll();
  document.title = name === 'home' ? 'Lustregothique' : `${name === 'shop' ? 'Shop' : 'Manifesto'} · Lustregothique`;
}
function show(name){
  if (!VIEWS.includes(name)) return;
  closeAll(false); if (pdpIdx > -1) closePdp(true);
  if (name === curView) { if (name === 'shop') onViewShown('shop'); scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); return; }
  const from = $('v-' + curView), to = $('v-' + name);
  const swap = () => {
    from.hidden = true; to.hidden = false; scrollTo(0, 0); curView = name;
    if (!reduce) to.animate([{opacity:0, transform:'translateY(24px)'},{opacity:1, transform:'none'}], {duration:650, easing:'cubic-bezier(.2,.8,.2,1)'});
    onViewShown(name);
  };
  if (reduce) return swap();
  from.animate([{opacity:1},{opacity:0, transform:'translateY(-12px)'}], {duration:240, easing:'ease-in', fill:'forwards'}).onfinish = () => { swap(); from.getAnimations().forEach(a => a.cancel()); };
}
addEventListener('hashchange', () => show(location.hash.slice(1)));
document.addEventListener('click', e => {
  const soon = e.target.closest('[data-soon]');
  if (soon) { e.preventDefault(); closeAll(false); return toast(`${soon.textContent.trim()} arrives in a later piece of the template.`); }
  const v = e.target.closest('[data-view]');
  if (!v) return;
  e.preventDefault();
  if (v.dataset.setcat && v.dataset.setcat !== curCat) { curCat = v.dataset.setcat; renderFilters(); renderGrid(false); }
  nav(v.dataset.view);
});
{ const start = location.hash.slice(1); if (VIEWS.includes(start) && start !== 'home') { $('v-home').hidden = true; $('v-' + start).hidden = false; curView = start; onViewShown(start); } }

}
