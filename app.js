/* Lustregothique store behaviour. Data first, then rendering, then events. */
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

/* ---------- Data lives in data.js: LG_ROOMS, CATALOG, MENU, TILES, TRENDING, COUNTRIES ---------- */
const ROOMS = window.LG_ROOMS, RKEYS = ROOMS.map(r => r.key), roomOf = k => ROOMS.find(r => r.key === k) || ROOMS[1];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = n => String(n).padStart(2, '0');
const roomItems = k => k === 'available' ? CATALOG : CATALOG.filter(p => p.room === k);
const goAttrs = (room, o = {}) => `href="#${room}" data-go="${room}"${o.cat ? ` data-gcat="${esc(o.cat)}"` : ''}${o.brand ? ` data-gbrand="${esc(o.brand)}"` : ''}${o.sort ? ` data-gsort="${esc(o.sort)}"` : ''}`;


/* ---------- State ---------- */
let currency = 'USD', country = 'United States', lastFocus = null;
try { const s = JSON.parse(localStorage.getItem('lg-locale')); if (s) [country, currency] = s; } catch {}
let bag = [], wish = [], pdpIdx = -1;
try { bag = JSON.parse(localStorage.getItem('lg-bag')) || []; wish = JSON.parse(localStorage.getItem('lg-wish')) || []; } catch {}
const byId = Object.fromEntries(CATALOG.map(p => [p.id, p]));
bag = bag.filter(it => byId[it.id]); wish = wish.filter(id => byId[id]);
const save = () => { try { localStorage.setItem('lg-bag', JSON.stringify(bag)); localStorage.setItem('lg-wish', JSON.stringify(wish)); } catch {} };
const fmt = n => { try { return new Intl.NumberFormat('en-US',{style:'currency',currency,maximumFractionDigits:0}).format(n); } catch { return '$'+n; } };

/* ---------- Side menu: rooms, then a second panel slides in ---------- */
const BRANDS = new Set(CATALOG.map(p => p.brand)), CATSET = new Set(CATALOG.map(p => p.cat));
function mlink(t, room){
  if (t === 'The manifesto') return `<a href="#manifesto" data-view="manifesto">${esc(t)}</a>`;
  if (!room) return `<a href="#home" data-soon>${esc(t)}</a>`;
  return `<a ${goAttrs(room, BRANDS.has(t) ? {brand:t} : CATSET.has(t) ? {cat:t} : {})}>${esc(t)}</a>`;
}
const CHEV = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
$('menuL1').innerHTML = `<ul class="l1">${MENU.map((m,i) => `<li><button data-l2="${i}">${esc(m.name)}${m.room ? `<sup>${roomItems(m.room).length}</sup>` : ''}${CHEV}</button></li>`).join('')}</ul>
  <ul class="l1-small"><li><a ${goAttrs('available', {sort:'new'})}>New in</a></li><li><a href="#manifesto" data-view="manifesto">The manifesto</a></li><li><a href="#home" data-soon>Book a private appointment</a></li><li><a href="#home" data-soon>Client service</a></li></ul>`;
function openL2(i){
  const m = MENU[i];
  const all = m.room ? `<p><a class="all" ${goAttrs(m.room)}>View all ${esc(m.name.replace(/^The /, '').toLowerCase())}</a></p>` : '';
  const feat = m.room ? goAttrs(m.room, m.feature[0] === 'New in' ? {sort:'new'} : {}) : 'href="#manifesto" data-view="manifesto"';
  $('menuL2').innerHTML = `<button class="back linkish" data-l1><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Back</button><h2>${esc(m.name)}</h2>${m.groups.map(([h,items]) => `<h3>${esc(h)}</h3><ul>${items.map(x => `<li>${mlink(x, m.room)}</li>`).join('')}</ul>`).join('')}${all}<a class="feature" ${feat}><small>${esc(m.feature[0])}</small><b>${esc(m.feature[1])}</b></a>`;
  $('drawerNav').classList.add('deep'); $('menuL2').setAttribute('aria-hidden','false'); $('menuL1').setAttribute('aria-hidden','true');
  $('menuL2').querySelector('.back').focus();
}
function closeL2(){ $('drawerNav').classList.remove('deep'); $('menuL2').setAttribute('aria-hidden','true'); $('menuL1').setAttribute('aria-hidden','false'); }

$('tileRow').innerHTML = TILES.map(t => `<a class="tile${t.cut ? ' cut' : ''}" ${goAttrs(t.room, {cat:t.cat, brand:t.brand})}><div class="art"><img src="${esc(t.img)}" alt="" loading="lazy"></div><span>${esc(t.name)}</span></a>`).join('');

function renderLocale(){
  $('shipTo').textContent = `${country} (${currency})`;
  $('locList').innerHTML = COUNTRIES.map(([c,cur]) => `<button data-c="${esc(c)}" data-cur="${esc(cur)}" aria-current="${c===country}"><span>${esc(c)}</span><span>${esc(cur)}</span></button>`).join('');
}
renderLocale();

function renderSearch(){
  const q = $('q').value.trim().toLowerCase();
  const chips = `<div class="chips">${TRENDING.map(t=>`<button class="chip" data-q="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
  if (!q) { $('searchOut').innerHTML = `<h3>Trending searches</h3>${chips}`; return; }
  const words = q.split(/\s+/).map(w => w.replace(/(es|s)$/, ''));
  const hits = CATALOG.filter(p => { const h = [p.brand, p.name, p.color, p.cat, p.line, p.code || ''].join(' ').toLowerCase(); return words.every(w => h.includes(w)); });
  $('searchOut').innerHTML = hits.length
    ? `<h3>${hits.length} result${hits.length>1?'s':''}</h3><ul class="results">${hits.map(p=>`<li><button class="linkish res" data-pid="${esc(p.id)}"><img src="${esc(p.imgs[0])}" alt="" class="${p.cut ? 'cut' : ''}"><span><small>${esc(p.brand)}</small><br>${esc(p.name)}, ${esc(p.color)}</span></button><span class="price">${esc(fmt(p.price))}</span></li>`).join('')}</ul>`
    : `<h3>No results</h3><p class="empty">Nothing matches “${esc(q)}”. Try a trending search instead.</p>${chips}`;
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
      ? `<p class="empty">Your bag is empty.</p><div class="stack"><a class="btn" href="#available" data-go="available">Continue shopping</a></div>`
      : `<p class="empty">Save pieces you love with the heart icon and they will wait for you here.</p><div class="stack"><a class="btn line" href="#available" data-go="available">Explore the collection</a></div>`;
    return;
  }
  const rows = items.map((it,i) => { const p = byId[it.id]; return `<li><img src="${esc(p.imgs[0])}" alt=""><div><button class="linkish res" data-pid="${esc(p.id)}">${esc(p.name)}</button><small>${it.size ? 'Size ' + esc(it.size) + ' · ' : ''}${esc(fmt(p.price))}</small></div><button class="rm" data-rm="${kind}:${i}">Remove</button></li>`; }).join('');
  const total = kind === 'bag' ? `<div class="total"><span>Subtotal</span><span>${esc(fmt(bag.reduce((t,it) => t + byId[it.id].price, 0)))}</span></div><div class="stack"><button class="btn">Checkout</button><a class="btn line" href="#available" data-go="available">Continue shopping</a></div>` : '';
  $('sideBody').innerHTML = `<ul class="line-items">${rows}</ul>${total}`;
}


/* ---------- Open and close layers ---------- */
const layers = ['drawerNav','drawerSide','searchPanel','localeModal','filterPanel'];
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
  $('menuBtn').setAttribute('aria-expanded','false'); $('filterBtn').setAttribute('aria-expanded','false');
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
  if (e.key === 'Escape') { if (layers.some(l => !$(l).hidden)) closeAll(); else if (pdpIdx > -1) closePdp(); }
  if (pdpIdx > -1 && $('drawerSide').hidden) { if (e.key === 'ArrowRight') stepPdp(1); if (e.key === 'ArrowLeft') stepPdp(-1); }
});

/* carousels: arrow buttons and arrow keys move one item */
const railStep = (rail, dir) => { const it = rail.firstElementChild; rail.scrollBy({left: dir * (it ? it.offsetWidth + 16 : 300), behavior: reduce ? 'auto' : 'smooth'}); };
document.querySelectorAll('[data-rail]').forEach(b => b.addEventListener('click', () => railStep($(b.dataset.rail), +b.dataset.dir)));
document.querySelectorAll('.rail').forEach(r => r.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); railStep(r, 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); railStep(r, -1); } }));


/* ---------- Home: the showroom. The 3D house lives in showroom.js; this is the copy around it ---------- */
const srSec = $('showroomSec');
$('roomIndex').innerHTML = ROOMS.map((r,i) => `<li><a ${goAttrs(r.key)} data-ri="${r.key}"><span class="idx">${pad(i+1)}</span><b>${esc(r.label)}</b><small>${esc(r.blurb)}</small><span class="n">${roomItems(r.key).length} pieces &rarr;</span></a></li>`).join('');
let srShown = null, srHover = null;
function srCaption(k){
  if (!k || k === srShown) return; srShown = k;
  const r = roomOf(k), i = RKEYS.indexOf(k);
  $('srRoom').innerHTML = `<p class="idx">${pad(i+1)} / ${pad(ROOMS.length)}</p><h2>${esc(r.title)}</h2><p>${esc(r.blurb)}</p><a class="sr-count" ${goAttrs(k)}>${roomItems(k).length} pieces</a>`;
  if (!reduce) $('srRoom').animate([{opacity:0, transform:'translateY(8px)'},{opacity:1, transform:'none'}], {duration:450, easing:'cubic-bezier(.2,.8,.2,1)'});
  document.querySelectorAll('[data-ri]').forEach(a => a.classList.toggle('on', a.dataset.ri === k));
}
const frontNow = () => srHover || (window.LG_frontRoom ? window.LG_frontRoom() : 'available');
addEventListener('lg:roomhover', e => { srHover = e.detail; srCaption(frontNow()); });
setInterval(() => { if (curView === 'home' && !document.hidden) srCaption(frontNow()); }, 400);
srCaption('available');
$('srEnter').addEventListener('click', () => { const k = frontNow(); if (window.LG_showroomEnter) window.LG_showroomEnter(k); else window.LG_enterRoom(k); });
$('srPrev').addEventListener('click', () => window.LG_showroomStep && window.LG_showroomStep(-1));
$('srNext').addEventListener('click', () => window.LG_showroomStep && window.LG_showroomStep(1));
document.querySelectorAll('[data-ri]').forEach(a => {
  a.addEventListener('pointerenter', () => { srHover = a.dataset.ri; srCaption(srHover); });
  a.addEventListener('pointerleave', () => { srHover = null; });
});
/* the house calls this when you walk into a room */
window.LG_enterRoom = k => go(k, {});

/* category tiles wipe in as they scroll into view */
const drawIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drawn'); drawIO.unobserve(e.target); } }), {threshold:.25});
document.querySelectorAll('.tile').forEach(tl => drawIO.observe(tl));


/* ---------- Piece 2: the shop. Rooms as tabs, a filter and sort drawer with counts, applied chips,
   2 or 4 per row, load more. Built on how Hermès, Givenchy, Saint Laurent and SSENSE list products. ---------- */
const grid = $('grid'), EASE = 'cubic-bezier(.7,0,.2,1)', PAGE = 12;
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>';
const heartBtn = (p, extra='') => `<button class="icon heart ${extra}" data-wish="${esc(p.id)}" aria-pressed="${wish.includes(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">${HEART}</button>`;
const PRICE = [['u500',0,500],['500-1k',500,1000],['1k-2k',1000,2000],['2k+',2000,null]];
const priceLabel = k => { const [,lo,hi] = PRICE.find(b => b[0] === k); return hi == null ? `${fmt(lo)} and above` : lo ? `${fmt(lo)} to ${fmt(hi)}` : `Under ${fmt(hi)}`; };
const SIZE_ORDER = ['XS','S','M','L','XL','24','26','28','30','32','36','37','38','39','40','41','FR 36','FR 38','One size'];
const SW = {Black:'#111',White:'#fff',Bone:'#e9e4d8',Grey:'#8d8a86',Blue:'#4a6a94',Navy:'#1f2a44',Pink:'#e8c4c8',Red:'#9c1c24',Purple:'#6c4c8c',Green:'#5d6b4a',Gold:'linear-gradient(135deg,#a8842c,#f1d58a,#a8842c)',Silver:'linear-gradient(135deg,#9a9a9a,#f4f4f4,#8a8a8a)'};
const FACETS = [
  {k:'cat',    label:'Category', get:p => [p.cat]},
  {k:'brand',  label:'Designer', get:p => [p.brand]},
  {k:'gender', label:'Gender',   get:p => [p.gender]},
  {k:'color',  label:'Color',    get:p => p.colors, swatch:true},
  {k:'size',   label:'Size',     get:p => p.sizes, order:SIZE_ORDER},
  {k:'price',  label:'Price',    get:p => [PRICE.find(b => p.price >= b[1] && (b[2] == null || p.price < b[2]))[0]], order:PRICE.map(b => b[0]), name:priceLabel}
];
const SORTS = [['rec','Recommended'],['new','New in'],['asc','Price: low to high'],['desc','Price: high to low']];
const sel = Object.fromEntries(FACETS.map(f => [f.k, new Set()]));
const openGroups = new Set(['cat','brand']);
let room = 'available', sort = 'rec', cols = 4, limit = PAGE;
const nSel = () => FACETS.reduce((t,f) => t + sel[f.k].size, 0);
const resetSel = () => FACETS.forEach(f => sel[f.k].clear());
const passes = (p, skip) => FACETS.every(f => f.k === skip || !sel[f.k].size || f.get(p).some(v => sel[f.k].has(v)));
function shown(){
  const l = roomItems(room).filter(p => passes(p));
  if (sort === 'new') l.sort((a,b) => b.added.localeCompare(a.added));
  if (sort === 'asc') l.sort((a,b) => a.price - b.price);
  if (sort === 'desc') l.sort((a,b) => b.price - a.price);
  return l;
}
/* each value with how many pieces you would see if you picked it */
function facetVals(f){
  const base = roomItems(room), counts = new Map();
  for (const p of base) for (const v of new Set(f.get(p))) if (!counts.has(v)) counts.set(v, 0);
  for (const p of base) if (passes(p, f.k)) for (const v of new Set(f.get(p))) counts.set(v, counts.get(v) + 1);
  const o = f.order, vals = [...counts.keys()].sort((a,b) => o ? ((o.indexOf(a) + 1 || 99) - (o.indexOf(b) + 1 || 99)) || a.localeCompare(b) : a.localeCompare(b));
  return vals.map(v => [v, counts.get(v), f.name ? f.name(v) : v]);
}

function renderTabs(){
  $('roomTabs').innerHTML = ['available','atelier','archive','vault'].map(roomOf).map(r => `<button role="tab" data-tab="${r.key}" aria-selected="${r.key === room}">${esc(r.label)}<sup>${roomItems(r.key).length}</sup></button>`).join('');
  const r = roomOf(room);
  $('crumbCat').textContent = r.title; $('listTitle').textContent = r.title; $('listBlurb').textContent = r.blurb;
}
function renderPanel(){
  const focusSel = document.activeElement && document.activeElement.closest('#fpBody') ? document.activeElement.dataset : null;
  const n = shown().length;
  $('fpBody').innerHTML = `<fieldset class="fp-sort"><legend>Sort by</legend>${SORTS.map(([k,l]) => `<label><input type="radio" name="lgsort" value="${k}"${k === sort ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('')}</fieldset>`
    + FACETS.map(f => { const vals = facetVals(f); if (vals.length < 2 && !sel[f.k].size) return ''; return `<details class="fp-group" data-g="${f.k}"${openGroups.has(f.k) ? ' open' : ''}><summary>${esc(f.label)}${sel[f.k].size ? ` <i>${sel[f.k].size}</i>` : ''}</summary><ul class="${f.swatch ? 'sw' : ''}">${vals.map(([v,c,l]) => { const on = sel[f.k].has(v); return `<li><button data-fv="${f.k}" data-v="${esc(v)}" aria-pressed="${on}"${!c && !on ? ' disabled' : ''}>${f.swatch ? `<i class="dot" style="background:${SW[v] || '#ccc'}"></i>` : '<i class="box"></i>'}<span>${esc(l)}</span><sup>${c}</sup></button></li>`; }).join('')}</ul></details>`; }).join('');
  $('fpDone').textContent = `View ${n} result${n === 1 ? '' : 's'}`;
  $('fpClear').disabled = !nSel() && sort === 'rec';
  if (focusSel && focusSel.fv) { const b = $('fpBody').querySelector(`[data-fv="${focusSel.fv}"][data-v="${CSS.escape(focusSel.v)}"]`); b && b.focus(); }
}
function renderApplied(){
  const chips = FACETS.flatMap(f => [...sel[f.k]].map(v => `<button class="achip" data-unf="${f.k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(f.name ? f.name(v) : v)}">${esc(f.name ? f.name(v) : v)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`));
  if (sort !== 'rec') chips.unshift(`<span class="asort">${esc(SORTS.find(s => s[0] === sort)[1])}</span>`);
  $('applied').innerHTML = chips.length ? chips.join('') + (nSel() ? `<button class="linkish clear" data-clearf>Clear all</button>` : '') : '';
  $('filterN').textContent = nSel() ? ` (${nSel()})` : '';
}
const PROMO = {
  available:{go:'atelier', img:'img/e/e1.webp', k:'The atelier', t:'Made by Lo, one of one', c:'Enter the atelier'},
  atelier:{view:'manifesto', img:'img/e/e0.webp', k:'The House', t:'A contradiction that wears you', c:'Read the manifesto'},
  archive:{go:'vault', img:'img/e/e2.webp', k:'The vault', t:'Silver, chain and leather', c:'Enter the vault'}
};
function promoHTML(){
  const m = PROMO[room]; if (!m) return '';
  return `<a class="card promo-tile" ${m.go ? goAttrs(m.go) : `href="#${m.view}" data-view="${m.view}"`}><img src="${esc(m.img)}" alt="" loading="lazy"><span><small>${esc(m.k)}</small><b>${esc(m.t)}</b><u>${esc(m.c)}</u></span></a>`;
}
function cardHTML(p){
  const name = `${p.name}, ${p.color}`;
  return `<article class="card${p.cut ? ' cut' : ''}" data-id="${esc(p.id)}">
    <div class="ph-wrap">
      <button class="ph" data-open="${esc(p.id)}" aria-label="View ${esc(p.brand)} ${esc(name)}"><img src="${esc(p.imgs[0])}" alt="${esc(p.brand + ' ' + name)}" loading="lazy">${p.imgs[1] ? `<img class="alt" src="${esc(p.imgs[1])}" alt="" loading="lazy">` : ''}${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}${p.imgs.length > 1 ? `<span class="pdots" aria-hidden="true">${p.imgs.map(() => '<i></i>').join('')}</span>` : ''}</button>
      ${heartBtn(p)}
      <button class="qa" data-quick="${esc(p.id)}" aria-expanded="false">Quick add</button>
      <div class="qa-sizes" hidden><p>Select a size</p>${p.sizes.map(z => `<button data-qadd="${esc(p.id)}" data-qs="${esc(z)}">${esc(z)}</button>`).join('')}</div>
    </div>
    <div class="meta"><p class="brand">${esc(p.brand)}</p><h3>${esc(name)}</h3><p class="price">${esc(fmt(p.price))}</p><p class="tag">${p.room === 'atelier' ? 'Made by Lo' : 'Pre-owned · 1 available'}</p></div>
  </article>`;
}
function gridHTML(list){
  if (!list.length) return `<div class="empty-state"><p>No pieces match these filters.</p><button class="btn line" data-clearf>Clear all filters</button></div>`;
  const cards = list.slice(0, limit).map(cardHTML);
  if (!nSel() && list.length > 6 && cards.length > 5) cards.splice(5, 0, promoHTML());
  return cards.join('');
}
function renderMore(list){
  const n = list.length, v = Math.min(limit, n);
  $('more').innerHTML = n ? `<p>${v} product${v === 1 ? '' : 's'} viewed out of ${n}</p><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${v}" aria-label="Products viewed"><i style="width:${(v / n * 100).toFixed(1)}%"></i></div>${v < n ? '<button class="btn line" id="moreBtn">See more products</button>' : ''}` : '';
}
function renderGrid(animate = true){
  const list = shown();
  $('countLine').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
  renderApplied(); renderMore(list);
  if (!$('filterPanel').hidden) renderPanel();
  if (!animate || reduce) { grid.innerHTML = gridHTML(list); return; }
  const keep = new Set(list.slice(0, limit).map(p => p.id)), old = {};
  const leaving = [...grid.children].filter(c => !keep.has(c.dataset.id));
  const paint = () => {
    grid.querySelectorAll('.card[data-id]').forEach(c => old[c.dataset.id] = c.getBoundingClientRect());
    grid.innerHTML = gridHTML(list);
    let k = 0;
    [...grid.children].forEach(c => {
      const o = old[c.dataset.id];
      if (o) { const n = c.getBoundingClientRect(); if (Math.abs(o.left - n.left) + Math.abs(o.top - n.top) > 1) c.animate([{transform:`translate(${o.left - n.left}px,${o.top - n.top}px)`},{transform:'none'}], {duration:650, easing:EASE}); }
      else c.animate([{opacity:0, transform:'translateY(40px) scale(.96)'},{opacity:1, transform:'none'}], {duration:700, delay:Math.min(k++, 12) * 55, easing:'cubic-bezier(.2,.8,.2,1)', fill:'backwards'});
    });
  };
  if (!leaving.length) return paint();
  Promise.all(leaving.map((c,i) => c.animate([{opacity:1},{opacity:0, transform:'scale(.94)'}], {duration:220, delay:Math.min(i, 8) * 20, fill:'forwards'}).finished)).then(paint);
}
function renderShop(animate){ renderTabs(); renderGrid(animate); }
function setCols(n){
  cols = n; grid.dataset.cols = n;
  document.querySelectorAll('[data-setcols]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.setcols === n)));
  if (!reduce) grid.animate([{opacity:.3},{opacity:1}], {duration:400});
}
/* jump into a room, optionally with one filter or sort already picked */
function go(k, o){
  resetSel(); sort = o.sort || 'rec'; limit = PAGE;
  if (o.cat) sel.cat.add(o.cat); if (o.brand) sel.brand.add(o.brand);
  room = RKEYS.includes(k) ? k : 'available';
  renderShop(curView === 'shop');
  nav(room);
}
$('filterBtn').addEventListener('click', () => { renderPanel(); openLayer('filterPanel'); $('filterBtn').setAttribute('aria-expanded','true'); });
$('fpDone').addEventListener('click', () => { closeAll(); $('toolbar').scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); });
$('fpClear').addEventListener('click', () => { resetSel(); sort = 'rec'; limit = PAGE; renderGrid(); renderPanel(); });
$('fpBody').addEventListener('change', e => { if (e.target.name === 'lgsort') { sort = e.target.value; limit = PAGE; renderGrid(); } });
$('fpBody').addEventListener('toggle', e => { const g = e.target.dataset && e.target.dataset.g; if (g) e.target.open ? openGroups.add(g) : openGroups.delete(g); }, true);
$('fpBody').addEventListener('click', e => {
  const b = e.target.closest('[data-fv]'); if (!b) return;
  const s = sel[b.dataset.fv], v = b.dataset.v;
  s.has(v) ? s.delete(v) : s.add(v); limit = PAGE; renderGrid();
});
const hh = () => document.documentElement.style.setProperty('--hh', $('hdr').offsetHeight + 'px');
hh(); addEventListener('resize', hh);
renderShop(false);


/* ---------- Piece 2B: product page that grows out of the photo ---------- */
const pdp = $('pdp'), stage = $('pdpStage');
let pdpList = [], imgIdx = 0, selSize = null, busy = false;
const curP = () => byId[pdpList[pdpIdx]];
const rectKF = r => ({left:r.left + 'px', top:r.top + 'px', width:r.width + 'px', height:r.height + 'px'});
function ghost(src, r, cut){ const g = document.createElement('img'); g.src = src; g.className = 'ghost' + (cut ? ' cut' : ''); g.alt = ''; Object.assign(g.style, rectKF(r)); document.body.appendChild(g); return g; }

function renderThumbs(){
  const p = curP();
  $('pdpThumbs').innerHTML = p.imgs.length > 1 ? p.imgs.map((src,k) => `<button data-thumb="${k}" aria-label="Photo ${k+1}" aria-current="${k === imgIdx}"><img src="${esc(src)}" alt=""></button>`).join('') : '';
  $('pdpPos').textContent = `${pad(pdpIdx + 1)} / ${pad(pdpList.length)}`;
  pdp.classList.toggle('cut', !!p.cut);
}
function renderInfo(){
  const p = curP(), resale = p.room !== 'atelier';
  $('pdpInfo').innerHTML = `<p class="cat">${esc(p.brand)} · ${esc(p.line)}${p.code ? ` · Ref. ${esc(p.code)}` : ''}</p><h1 id="pdpName">${esc(p.name)}</h1><p class="pdp-color">${esc(p.color)}</p><p class="pr">${esc(fmt(p.price))}</p>
    ${p.badge ? `<p class="pdp-badge">${esc(p.badge)}</p>` : ''}
    <div><p class="label">Size${p.sizes.length === 1 ? '' : ' · <button class="linkish" data-soon>Size guide</button>'}</p><div class="sizes">${p.sizes.map(z => `<button data-size="${esc(z)}" aria-pressed="${z === selSize}">${esc(z)}</button>`).join('')}</div><p class="err" id="sizeErr" aria-live="polite"></p></div>
    <div class="buy"><button class="btn" id="addBag">Add to bag</button>${heartBtn(p)}</div>
    <p class="avail">${resale ? 'Pre-owned and checked by hand. One piece available.' : 'Made by hand by Lo. One of one, made to order in four weeks.'}</p>
    <details open><summary>Description</summary><p>${esc(p.desc)}</p></details>
    <details><summary>Details</summary><ul class="specs"><li>Designer: ${esc(p.brand)}</li><li>Category: ${esc(p.cat)}</li><li>Color: ${esc(p.color)}</li>${p.code ? `<li>Reference: ${esc(p.code)}</li>` : ''}<li>Room: ${esc(roomOf(p.room).title)}</li></ul></details>
    <details><summary>${resale ? 'Condition and care' : 'Care'}</summary><p>${resale ? 'Authenticated, cleaned and photographed by Lo before it ships. Store folded, away from sun.' : 'Spot clean painted areas with a soft, dry cloth. Do not machine wash or tumble dry.'}</p></details>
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
    const g = ghost(fromImg.currentSrc || fromImg.src, r0, curP().cut);
    g.animate([rectKF(r0), rectKF(r1)], {duration:700, easing:EASE}).onfinish = () => { img.style.visibility = ''; g.remove(); };
  }
  $('pdpClose').focus();
}
function closePdp(instant){
  if (pdpIdx < 0) return;
  const p = curP(), card = document.querySelector(`.view:not([hidden]) [data-id="${p.id}"] .ph img`);
  const done = () => { pdp.hidden = true; pdpIdx = -1; stage.innerHTML = ''; if (layers.every(l => $(l).hidden)) document.body.classList.remove('locked'); };
  if (instant || reduce) return done();
  const cr = card && card.getBoundingClientRect();
  const visible = cr && cr.bottom > 0 && cr.top < innerHeight;
  const simg = stage.querySelector('img:last-child');
  if (visible && simg) {
    const g = ghost(simg.src, stage.getBoundingClientRect(), p.cut);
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
function addItem(p, size, fromEl){
  bag.push({id:p.id, size}); save();
  const target = document.querySelector('[data-drawer=bag]').getBoundingClientRect();
  if (fromEl && !reduce) {
    const sr = fromEl.getBoundingClientRect(), w = Math.min(160, sr.width * .4), r0 = {left: sr.left + sr.width/2 - w/2, top: sr.top + sr.height/2 - w*.625, width:w, height:w*1.25};
    const g = ghost(p.imgs[0], r0, p.cut);
    g.animate([{...rectKF(r0), opacity:1, borderRadius:'2px'}, {left:(r0.left + target.left)/2 + 'px', top:Math.min(r0.top, target.top) - 60 + 'px', width:w*.5 + 'px', height:w*.62 + 'px', opacity:1, borderRadius:'30%', offset:.55}, {...rectKF({left:target.left + 10, top:target.top + 10, width:20, height:24}), opacity:.2, borderRadius:'50%'}], {duration:900, easing:'cubic-bezier(.5,0,.3,1)'}).onfinish = () => { g.remove(); updateCounts(true); };
  } else updateCounts(true);
  toast(`Added to your bag: ${p.brand} ${p.name}${size === 'One size' ? '' : ', size ' + size}`);
}
function addToBag(){
  if (!selSize) { $('sizeErr').textContent = 'Choose a size first.'; $('pdpInfo').querySelector('.sizes').animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}], {duration:300}); return; }
  addItem(curP(), selSize, stage);
}
function closeQuick(except){ document.querySelectorAll('.qa-sizes:not([hidden])').forEach(q => { if (q !== except) { q.hidden = true; q.previousElementSibling.setAttribute('aria-expanded','false'); } }); }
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
  const tab = t.closest('[data-tab]'); if (tab) return nav(tab.dataset.tab);
  const cv = t.closest('[data-setcols]'); if (cv) return setCols(+cv.dataset.setcols);
  const un = t.closest('[data-unf]'); if (un) { sel[un.dataset.unf].delete(un.dataset.v); limit = PAGE; return renderGrid(); }
  if (t.closest('[data-clearf]')) { resetSel(); sort = 'rec'; limit = PAGE; return renderGrid(); }
  if (t.closest('#moreBtn')) { limit += PAGE; renderGrid(); return; }
  const qk = t.closest('[data-quick]');
  if (qk) { const p = byId[qk.dataset.quick]; if (p.sizes.length === 1) { closeQuick(); return addItem(p, p.sizes[0], qk.closest('.ph-wrap')); } const box = qk.nextElementSibling; closeQuick(box); box.hidden = !box.hidden; qk.setAttribute('aria-expanded', String(!box.hidden)); if (!box.hidden) box.querySelector('button').focus(); return; }
  const qa = t.closest('[data-qadd]'); if (qa) { const p = byId[qa.dataset.qadd]; closeQuick(); return addItem(p, qa.dataset.qs, qa.closest('.ph-wrap')); }
  if (!t.closest('.qa-sizes')) closeQuick();
  const w = t.closest('[data-wish]'); if (w) return toggleWish(w.dataset.wish);
  const o = t.closest('[data-open]'); if (o) return openPdp(o.dataset.open, o.closest('#prodRow') ? NEWIN.map(p => p.id) : shown().slice(0, limit).map(p => p.id), o.querySelector('img'));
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



/* ---------- Home: new in the house ---------- */
const NEWIN = [...CATALOG].sort((a,b) => b.added.localeCompare(a.added)).slice(0, 10);
function renderProducts(){ $('prodRow').innerHTML = NEWIN.map(cardHTML).join(''); }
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
  ['The House', [['The manifesto','manifesto'],['The atelier','atelier'],['The archive','archive'],['The vault','vault']]],
  ['Legal', [['Terms of sale'],['Privacy and cookies'],['Accessibility'],['Sitemap']]]
];
$('footCols').innerHTML = FOOT.map(([h,ls]) => `<details class="fcol"><summary>${esc(h)}</summary><ul>${ls.map(([t,v]) => `<li>${v ? (RKEYS.includes(v) ? `<a ${goAttrs(v)}>${esc(t)}</a>` : `<a href="#${v}" data-view="${v}">${esc(t)}</a>`) : `<a href="#home" data-soon>${esc(t)}</a>`}</li>`).join('')}</ul></details>`).join('');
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

/* ---------- Views: home, shop (one per room) and manifesto, like separate pages ---------- */
const VIEWS = ['home','shop','manifesto'];
let curView = 'home';
function nav(name){ if (location.hash.slice(1) !== name) location.hash = name; else route(name); }
function setTitle(){ document.title = curView === 'home' ? 'Lustregothique' : `${curView === 'shop' ? roomOf(room).title : 'Manifesto'} · Lustregothique`; }
function onViewShown(name){
  if (name === 'shop' && !reduce) [...grid.children].forEach((c,i) => c.animate([{opacity:0, transform:'translateY(36px)'},{opacity:1, transform:'none'}], {duration:700, delay:120 + Math.min(i, 12) * 55, easing:'cubic-bezier(.2,.8,.2,1)', fill:'backwards'}));
  if (name === 'manifesto' && !reduce) onScroll();
  if (name === 'home' && window.LG_showroomReset) window.LG_showroomReset();
  setTitle();
}
function show(name){
  if (!VIEWS.includes(name)) return;
  closeAll(false); if (pdpIdx > -1) closePdp(true);
  if (name === curView) { setTitle(); scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); return; }
  const from = $('v-' + curView), to = $('v-' + name);
  const swap = () => {
    from.hidden = true; to.hidden = false; scrollTo(0, 0); curView = name;
    if (!reduce) to.animate([{opacity:0, transform:'translateY(24px)'},{opacity:1, transform:'none'}], {duration:650, easing:'cubic-bezier(.2,.8,.2,1)'});
    onViewShown(name);
  };
  if (reduce) return swap();
  from.animate([{opacity:1},{opacity:0, transform:'translateY(-12px)'}], {duration:240, easing:'ease-in', fill:'forwards'}).onfinish = () => { swap(); from.getAnimations().forEach(a => a.cancel()); };
}
/* #atelier, #available, #archive and #vault are the shop, opened on that room */
function route(name){
  if (name === 'shop') name = 'available';
  if (RKEYS.includes(name)) {
    if (name !== room) { room = name; resetSel(); sort = 'rec'; limit = PAGE; renderShop(curView === 'shop'); }
    return show('shop');
  }
  show(VIEWS.includes(name) ? name : 'home');
}
addEventListener('hashchange', () => route(location.hash.slice(1)));
document.addEventListener('click', e => {
  const soon = e.target.closest('[data-soon]');
  if (soon) { e.preventDefault(); closeAll(false); return toast(`${soon.textContent.trim()} arrives in a later piece of the template.`); }
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); return go(g.dataset.go, {cat:g.dataset.gcat, brand:g.dataset.gbrand, sort:g.dataset.gsort}); }
  const v = e.target.closest('[data-view]');
  if (!v) return;
  e.preventDefault();
  nav(v.dataset.view);
});
{
  let start = location.hash.slice(1); if (start === 'shop') start = 'available';
  if (RKEYS.includes(start)) { room = start; renderShop(false); start = 'shop'; }
  if (VIEWS.includes(start) && start !== 'home') { $('v-home').hidden = true; $('v-' + start).hidden = false; curView = start; onViewShown(start); }
}

}
