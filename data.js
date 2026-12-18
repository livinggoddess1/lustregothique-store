/* Lustregothique store data.
   Edit products, rooms, menus and tiles here. Prices, sizes and descriptions are placeholders
   until the real ones are supplied. Photos are the brand's own. */

/* The four rooms of the showroom. Each one opens a part of the shop. */
window.LG_ROOMS = [
  {key:'atelier',   label:'atelier',          title:'The atelier',      blurb:'Made by Lo. Painted, altered and finished by hand, one of one.'},
  {key:'available', label:'available pieces', title:'Available pieces', blurb:'Everything in the house right now, newest first.'},
  {key:'archive',   label:'archive',          title:'The archive',      blurb:'Resale ready-to-wear from Chrome Hearts and Balenciaga, chosen by Lo.'},
  {key:'vault',     label:'vault',            title:'The vault',        blurb:'Silver, chain and leather. Jewelry and accessories.'}
];

const P = n => 'img/p/' + n + '.jpg';
const R = (slug, two = true) => two ? [`img/re/${slug}-0.webp`, `img/re/${slug}-1.webp`] : [`img/re/${slug}-0.webp`];

/* room: atelier (made by Lo), archive (resale clothing) or vault (jewelry and accessories).
   added: the date the piece arrived, used by "New in". cut: photo is a cut-out on a plain ground. */
const CATALOG = [
  // Atelier: made by Lo
  {id:'moto',    room:'atelier', brand:'Lustregothique', name:'Painted moto jacket',     color:'Bone/Black', colors:['Bone','Black'], cat:'Jackets', gender:'Unisex', price:1450, sizes:['XS','S','M','L'], imgs:[P('jacket-1'),P('jacket-2'),P('jacket-3'),P('jacket-4')], badge:'One of one', added:'2026-12-10', desc:'Bone-white leather moto jacket, painted by hand in black and grey, with studs across the collar, yoke and sleeves. Belted waist, asymmetric zip.'},
  {id:'denimjk', room:'atelier', brand:'Lustregothique', name:'Splatter denim jacket',   color:'Black/Bone', colors:['Black','Bone'], cat:'Jackets', gender:'Unisex', price:680,  sizes:['S','M','L','XL'], imgs:[P('denimjacket-1'),P('denimjacket-2')], badge:'New in', added:'2026-12-12', desc:'Black trucker jacket worked with bleach and bone-white paint splatter. Chest flap pockets, metal shanks.'},
  {id:'jeans',   room:'atelier', brand:'Lustregothique', name:'Painted wide-leg jeans',  color:'Chalk/Blue', colors:['Bone','Blue'],  cat:'Denim',   gender:'Femme',  price:520,  sizes:['24','26','28','30','32'], imgs:[P('jeans-1'),P('jeans-2')], badge:'One of one', added:'2026-12-08', desc:'Wide-leg jeans layered in chalk, grey and blue paint, so no two pairs are alike.'},
  {id:'wings',   room:'atelier', brand:'Lustregothique', name:'Winged mesh long-sleeve', color:'Nude/Black', colors:['Bone','Black'], cat:'Tops',    gender:'Femme',  price:180,  sizes:['XS','S','M','L'], imgs:[P('tee-1')], added:'2026-11-28', desc:'Fitted nude mesh top printed with black wings and thorned tribal lines down both sleeves.'},
  {id:'hoodie',  room:'atelier', brand:'Lustregothique', name:'Lustre Goth hoodie',      color:'Pale pink',  colors:['Pink'],          cat:'Hoodies', gender:'Unisex', price:220,  sizes:['S','M','L','XL'], imgs:[P('hoodie-1'),P('hoodie-2')], badge:'New in', added:'2026-12-14', desc:'Pale pink hoodie with a hand-cut graphic patch and the Lustre Goth script down the sleeve.'},
  {id:'skull',   room:'atelier', brand:'Lustregothique', name:'Skull print oversized tee', color:'Pink/Grey', colors:['Pink','Grey'], cat:'Tanks and tees', gender:'Unisex', price:140, sizes:['S','M','L','XL'], imgs:[P('skull-1'),P('skull-2')], added:'2026-11-20', desc:'Oversized tee printed all over with skulls and chains, finished with the Gothique script.'},
  {id:'shirt',   room:'atelier', brand:'Lustregothique', name:'Painted tuxedo shirt',    color:'White/Black', colors:['White','Black'], cat:'Shirts', gender:'Unisex', price:390, sizes:['S','M','L','XL'], imgs:[P('shirt-1')], badge:'One of one', added:'2026-12-02', desc:'Crisp white pleated tuxedo shirt, spray painted in black across the front and sleeve.'},
  {id:'boots',   room:'atelier', brand:'Lustregothique', name:'Patent platform boot',    color:'Black/Gold', colors:['Black','Gold'], cat:'Boots',  gender:'Femme',  price:890,  sizes:['36','37','38','39','40','41'], imgs:[P('boots-1'),P('boots-2')], added:'2026-11-15', desc:'Black patent mid-calf boot on a gold lugged platform with a stiletto heel.'},

  // Archive: resale ready-to-wear
  {id:'chh1', code:'H1', room:'archive', brand:'Chrome Hearts', name:'Zip hoodie',          color:'White',  colors:['White'], cat:'Hoodies', gender:'Unisex', price:1650, sizes:['M'],  imgs:R('chrome-hearts-h1'), cut:true, added:'2026-12-11'},
  {id:'chh4', code:'H4', room:'archive', brand:'Chrome Hearts', name:'Zip hoodie',          color:'Navy',   colors:['Navy'],  cat:'Hoodies', gender:'Unisex', price:1450, sizes:['L'],  imgs:R('chrome-hearts-h4'), cut:true, added:'2026-12-09'},
  {id:'chj2', code:'J2', room:'archive', brand:'Chrome Hearts', name:'Leather shirt jacket', color:'Black', colors:['Black'], cat:'Jackets', gender:'Unisex', price:4800, sizes:['M'],  imgs:R('chrome-hearts-j2'), cut:true, badge:'Rare', added:'2026-12-13'},
  {id:'balt1', code:'T1', room:'archive', brand:'Balenciaga',   name:'Ruched dot jacket',    color:'Black',  colors:['Black'], cat:'Tops',    gender:'Femme',  price:720,  sizes:['FR 36'], imgs:R('balenciaga-t1'), cut:true, added:'2026-12-01'},
  {id:'chh6', code:'H6', room:'archive', brand:'Chrome Hearts', name:'Zip hoodie',          color:'Camo',   colors:['Green'], cat:'Hoodies', gender:'Unisex', price:1850, sizes:['L'],  imgs:R('chrome-hearts-h6'), cut:true, badge:'Rare', added:'2026-12-06'},
  {id:'balk1', code:'K1', room:'archive', brand:'Balenciaga',   name:'Long-sleeve dress',    color:'Grey',   colors:['Grey'],  cat:'Dresses and sets', gender:'Femme', price:650, sizes:['FR 38'], imgs:R('balenciaga-k1'), cut:true, added:'2026-11-26'},
  {id:'chh5', code:'H5', room:'archive', brand:'Chrome Hearts', name:'Pullover hoodie',     color:'Black',  colors:['Black'], cat:'Hoodies', gender:'Unisex', price:1350, sizes:['XL'], imgs:R('chrome-hearts-h5'), cut:true, added:'2026-11-30'},
  {id:'chj1', code:'J1', room:'archive', brand:'Chrome Hearts', name:'Denim jacket',        color:'Blue',   colors:['Blue'],  cat:'Jackets', gender:'Unisex', price:3200, sizes:['M'],  imgs:R('chrome-hearts-j1'), cut:true, added:'2026-11-22'},
  {id:'balp1', code:'P1', room:'archive', brand:'Balenciaga',   name:'Printed shirt',        color:'Black/White', colors:['Black','White'], cat:'Shirts', gender:'Unisex', price:480, sizes:['M'], imgs:R('balenciaga-p1'), cut:true, added:'2026-11-18'},
  {id:'chh2', code:'H2', room:'archive', brand:'Chrome Hearts', name:'Zip hoodie',          color:'White',  colors:['White'], cat:'Hoodies', gender:'Unisex', price:1550, sizes:['S'],  imgs:R('chrome-hearts-h2'), cut:true, added:'2026-11-16'},
  {id:'cht4', code:'T4', room:'archive', brand:'Chrome Hearts', name:'Cross tank top',      color:'Red',    colors:['Red'],   cat:'Tanks and tees', gender:'Unisex', price:420, sizes:['M'], imgs:R('chrome-hearts-t4'), cut:true, added:'2026-12-04'},
  {id:'bals1', code:'S1', room:'archive', brand:'Balenciaga',   name:'Jacket and skirt set', color:'Black',  colors:['Black'], cat:'Dresses and sets', gender:'Femme', price:1350, sizes:['FR 36'], imgs:R('balenciaga-s1'), cut:true, added:'2026-11-12'},
  {id:'chh7', code:'H7', room:'archive', brand:'Chrome Hearts', name:'Cropped zip hoodie',  color:'Black',  colors:['Black'], cat:'Hoodies', gender:'Unisex', price:1400, sizes:['M'],  imgs:R('chrome-hearts-h7'), cut:true, added:'2026-11-10'},
  {id:'cht5', code:'T5', room:'archive', brand:'Chrome Hearts', name:'Ribbed tank top',     color:'Blue',   colors:['Blue'],  cat:'Tanks and tees', gender:'Unisex', price:380, sizes:['L'], imgs:R('chrome-hearts-t5'), cut:true, added:'2026-11-08'},
  {id:'chz1', code:'Z1', room:'archive', brand:'Chrome Hearts', name:'Zip jacket',          color:'Black',  colors:['Black'], cat:'Jackets', gender:'Unisex', price:2400, sizes:['M'],  imgs:R('chrome-hearts-z1'), cut:true, added:'2026-11-06'},
  {id:'cht1', code:'T1', room:'archive', brand:'Chrome Hearts', name:'Ribbed tank top',     color:'White',  colors:['White'], cat:'Tanks and tees', gender:'Unisex', price:350, sizes:['M'], imgs:R('chrome-hearts-t1'), cut:true, added:'2026-11-04'},
  {id:'chh3', code:'H3', room:'archive', brand:'Chrome Hearts', name:'Zip hoodie',          color:'Grey',   colors:['Grey'],  cat:'Hoodies', gender:'Unisex', price:1300, sizes:['L'],  imgs:R('chrome-hearts-h3'), cut:true, added:'2026-11-02'},
  {id:'cht3', code:'T3', room:'archive', brand:'Chrome Hearts', name:'Racer tank top',      color:'Black',  colors:['Black'], cat:'Tanks and tees', gender:'Unisex', price:390, sizes:['S'], imgs:R('chrome-hearts-t3'), cut:true, added:'2026-10-30'},
  {id:'chts1', code:'Ts1', room:'archive', brand:'Chrome Hearts', name:'Horseshoe tee',     color:'Purple', colors:['Purple'], cat:'Tanks and tees', gender:'Unisex', price:420, sizes:['L'], imgs:R('chrome-hearts-ts1'), cut:true, added:'2026-10-28'},
  {id:'cht2', code:'T2', room:'archive', brand:'Chrome Hearts', name:'Scroll tank top',     color:'White',  colors:['White'], cat:'Tanks and tees', gender:'Unisex', price:380, sizes:['M'], imgs:R('chrome-hearts-t2'), cut:true, added:'2026-10-26'},

  // Vault: jewelry and accessories
  {id:'chn1', code:'N1', room:'vault', brand:'Chrome Hearts', name:'Cross chain necklace',  color:'Silver', colors:['Silver'], cat:'Jewelry', gender:'Unisex', price:3600, sizes:['One size'], imgs:R('chrome-hearts-n1'), cut:true, badge:'Rare', added:'2026-12-07'},
  {id:'chclutch', code:'Clutch', room:'vault', brand:'Chrome Hearts', name:'Cross clutch bag', color:'Silver', colors:['Silver'], cat:'Bags', gender:'Unisex', price:1900, sizes:['One size'], imgs:R('chrome-hearts-clutch-bag'), cut:true, added:'2026-12-03'},
  {id:'chb1', code:'B1', room:'vault', brand:'Chrome Hearts', name:'Leather and silver bracelet', color:'Black/Silver', colors:['Black','Silver'], cat:'Jewelry', gender:'Unisex', price:950, sizes:['One size'], imgs:R('chrome-hearts-b1'), cut:true, added:'2026-11-24'},
  {id:'chb4', code:'B4', room:'vault', brand:'Chrome Hearts', name:'Leather and silver bracelet', color:'Black/Silver', colors:['Black','Silver'], cat:'Jewelry', gender:'Unisex', price:1100, sizes:['One size'], imgs:R('chrome-hearts-b4'), cut:true, added:'2026-11-14'},
  {id:'chb2', code:'B2', room:'vault', brand:'Chrome Hearts', name:'Fancy chain bracelet', color:'Silver', colors:['Silver'], cat:'Jewelry', gender:'Unisex', price:2800, sizes:['One size'], imgs:R('chrome-hearts-b2'), cut:true, added:'2026-11-03'},
  {id:'chb3', code:'B3', room:'vault', brand:'Chrome Hearts', name:'Paper chain bracelet', color:'Silver', colors:['Silver'], cat:'Jewelry', gender:'Unisex', price:1600, sizes:['One size'], imgs:R('chrome-hearts-b3', false), cut:true, added:'2026-10-29'}
];
for (const p of CATALOG) {
  p.line = p.room === 'atelier' ? 'Made by Lo' : 'Resale';
  if (!p.desc) p.desc = `${p.brand} ${p.name.toLowerCase()} in ${p.color.toLowerCase()}, from the Lustregothique ${p.room}. Pre-owned and checked by hand by Lo.`;
}

/* Side menu: each universe opens a second panel. Links go to a room, optionally with one category picked. */
const MENU = [
  {name:'Available pieces', room:'available', groups:[['By category',['Jackets','Hoodies','Tanks and tees','Tops','Shirts','Denim','Dresses and sets','Boots']],['Accessories',['Jewelry','Bags']]], feature:['New in','The latest arrivals']},
  {name:'The atelier', room:'atelier', groups:[['Made by Lo',['Jackets','Denim','Hoodies','Tops','Shirts','Boots']]], feature:['Craft','How a jacket is painted']},
  {name:'The archive', room:'archive', groups:[['Designers',['Chrome Hearts','Balenciaga']],['Ready-to-wear',['Hoodies','Jackets','Tanks and tees','Dresses and sets','Shirts']]], feature:['Rare','The hardest pieces to find']},
  {name:'The vault', room:'vault', groups:[['Jewelry and accessories',['Jewelry','Bags']]], feature:['Silver','Chain, leather and cross']},
  {name:'The House', groups:[['About',['The manifesto']],['Visit',['Book a private appointment','Client service']]], feature:['Story','Not a fashion brand']}
];

/* "Discover the world" tiles on the homepage */
const TILES = [
  {name:'Made by Lo',     img:'img/t-jackets.jpg', room:'atelier'},
  {name:'Hoodies',        img:'img/re/chrome-hearts-h1-0.webp', room:'available', cat:'Hoodies', cut:true},
  {name:'Jackets',        img:'img/re/chrome-hearts-j2-0.webp', room:'available', cat:'Jackets', cut:true},
  {name:'Painted denim',  img:'img/t-denim.jpg', room:'available', cat:'Denim'},
  {name:'Tanks and tees', img:'img/re/chrome-hearts-t4-0.webp', room:'available', cat:'Tanks and tees', cut:true},
  {name:'Jewelry',        img:'img/re/chrome-hearts-n1-0.webp', room:'vault', cat:'Jewelry', cut:true},
  {name:'Balenciaga',     img:'img/re/balenciaga-t1-0.webp', room:'archive', brand:'Balenciaga', cut:true}
];

const TRENDING = ['Chrome Hearts','Hoodie','Painted','Bracelet','Balenciaga'];
const COUNTRIES = [['United States','USD'],['Canada','CAD'],['United Kingdom','GBP'],['France','EUR'],['Germany','EUR'],['Japan','JPY'],['Australia','AUD']];
