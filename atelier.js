/* PIECE 1F: Optional photo walkthrough. Image assets are decoded when the visitor opens it. */
{
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const canvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height });

function wordmark(sleeve) {
  const ink = canvas(453,136);
  const source = ink.getContext("2d");
  source.clip(new Path2D("M6 120L6 12L452 12L452 76L405 97L368 130L6 130Z"));
  source.drawImage(sleeve,0,0);
  const data = source.getImageData(0,0,ink.width,ink.height);
  for (let i=0;i<data.data.length;i+=4) {
    const luminance = (data.data[i]+data.data[i+1]+data.data[i+2])/3;
    data.data[i+3] *= clamp((132-luminance)/78,0,1);
    data.data[i] = 246;
    data.data[i+1] = 226;
    data.data[i+2] = 189;
  }
  source.putImageData(data,0,0);
  const mark = canvas(820,210);
  const output = mark.getContext("2d");
  output.scale(1.37,1.37);
  output.drawImage(ink,7,0);
  output.strokeStyle = "#f6e2bd";
  output.lineCap = "round";
  output.lineJoin = "round";
  output.lineWidth = 3.9;
  // Extend the photographed sleeve lettering with the cropped-off q, u and e.
  output.stroke(new Path2D("M448 81 Q458 76 469 69 C469 61 456 59 452 76 C449 88 458 95 472 80 L488 63 Q485 80 470 112 Q465 123 458 136 Q463 121 473 108 Q490 88 501 72 C505 66 511 61 513 61 Q507 74 503 83 Q502 90 511 87 Q525 82 535 64 Q531 77 531 84 Q535 91 547 80 Q560 71 559 65 Q555 59 549 71 C542 83 551 91 563 87 Q575 84 589 72"));
  return mark;
}

function photoCutout(bitmap, path, bounds) {
  const [x,y,w,h] = bounds;
  const surface = canvas(Math.ceil(w/2),Math.ceil(h/2));
  const ctx = surface.getContext("2d");
  ctx.scale(surface.width/w,surface.height/h);
  ctx.translate(-x,-y);
  ctx.clip(new Path2D(path));
  ctx.drawImage(bitmap,0,0,bitmap.width,bitmap.height,0,0,1166,1555);
  return surface;
}

function finishFascia(photo,mark) {
  const base = canvas(photo.width,photo.height);
  const ctx = base.getContext("2d");
  ctx.drawImage(photo,0,0);
  const clean = ctx.getImageData(0,0,base.width,base.height);
  const original = new Uint8ClampedArray(clean.data);
  const letters = mark.getContext("2d").getImageData(0,0,mark.width,mark.height).data;
  const ink = [231,217,177];
  const luminance = (r,g,b) => .213*r+.715*g+.072*b;
  const fade = (a,b,v) => {
    const p=clamp((v-a)/(b-a),0,1);
    return p*p*(3-2*p);
  };
  const sample = (x,y) => {
    const ix=clamp(Math.round(x),0,base.width-1);
    const iy=clamp(Math.round(y),0,base.height-1);
    return (iy*base.width+ix)*4;
  };
  const fascia = [
    { corners:[[64,276],[386,249],[386,308],[67,327]], repair:[.206,.614,.208,.866], name:[.194,.652,.265,.813]},
    { corners:[[417,251],[840,211],[841,278],[422,301]], repair:[.271,.671,.14,.838], name:[.214,.748,.178,.813]},
  ];
  for (const {corners,repair,name} of fascia) {
    const [[ax,ay],[bx,by],[cx,cy],[dx,dy]]=corners.map(([x,y])=>[x*base.width/1000,y*base.height/750]);
    const ux=bx-ax,uy=by-ay,vx=dx-ax,vy=dy-ay;
    const qx=cx-dx-ux,qy=cy-dy-uy;
    const at=(u,v)=>[ax+ux*u+vx*v+qx*u*v,ay+uy*u+vy*v+qy*u*v];
    const inverse=(x,y)=>{
      let u=(x-ax)/ux,v=(y-ay-uy*u)/vy;
      for(let i=0;i<3;i++){
        const [px,py]=at(u,v);
        const a=ux+qx*v,b=vx+qx*u,c=uy+qy*v,d=vy+qy*u;
        const determinant=a*d-b*c;
        u+=((x-px)*d-(y-py)*b)/determinant;
        v+=((y-py)*a-(x-px)*c)/determinant;
      }
      return [u,v];
    };
    const [ul,ur,vt,vb]=repair;
    const [nl,nr,nt,nb]=name;
    const xMin=Math.floor(Math.min(ax,bx,cx,dx)),xMax=Math.ceil(Math.max(ax,bx,cx,dx));
    const yMin=Math.floor(Math.min(ay,by,cy,dy)),yMax=Math.ceil(Math.max(ay,by,cy,dy));
    for(let y=yMin;y<yMax;y++) for(let x=xMin;x<xMax;x++){
      const [u,v]=inverse(x+.5,y+.5);
      if(u<.08||u>.86||v<.07||v>.94) continue;
      const j=sample(x,y);
      const region=fade(ul-.033,ul,u)*(1-fade(ur,ur+.033,u))*fade(vt-.11,vt,v)*(1-fade(vb,vb+.11,v));
      const left=sample(...at(ul-.035,v));
      const right=sample(...at(ur+.045,v));
      const donor=sample(...at(u,.09+v*.04));
      const near=sample(...at(u,.111+v*.04));
      const shade=clamp((u-ul)/(ur-ul),0,1);
      const baseLight=luminance(original[left],original[left+1],original[left+2])*(1-shade)+luminance(original[right],original[right+1],original[right+2])*shade;
      const sourceLight=luminance(original[j],original[j+1],original[j+2]);
      // Suppress the original pale paint while preserving the darker patina and grain.
      const remove=region*fade(4,23,sourceLight-baseLight);
      const grain=clamp((original[donor]-original[near])*.37,-9,9);
      const s=(u-nl)/(nr-nl),t=(v-nt)/(nb-nt);
      let opacity=0;
      if(s>=0&&s<1&&t>=0&&t<1){
        const mx=Math.floor(s*mark.width),my=Math.floor(t*mark.height);
        opacity=letters[(my*mark.width+mx)*4+3]/255*.84;
      }
      for(let channel=0;channel<3;channel++){
        const reference=original[left+channel]*(1-shade)+original[right+channel]*shade;
        const paint=original[j+channel]*(1-remove)+(reference+grain)*remove;
        const color=ink[channel]+(paint-140)*.28+grain*.26;
        clean.data[j+channel]=paint*(1-opacity)+color*opacity;
      }
    }
  }
  // Remove the prior shop's small vinyl lettering from the brass window rails.
  for (const [left,right,top,bottom] of [[177,236,468,475],[586,668,466,473]]) {
    const a=Math.round(left*base.width/1000),b=Math.round(right*base.width/1000);
    const c=Math.round(top*base.height/750),d=Math.round(bottom*base.height/750);
    for(let y=c-2;y<=d+2;y++) for(let x=a-3;x<=b+3;x++){
      const alpha=fade(a-3,a,x)*(1-fade(b,b+3,x))*fade(c-2,c,y)*(1-fade(d,d+2,y));
      const target=sample(x,y), donor=sample(x,d+3+(y-c)%2);
      for(let ch=0;ch<3;ch++) clean.data[target+ch]=clean.data[target+ch]*(1-alpha)+original[donor+ch]*alpha;
    }
  }
  ctx.putImageData(clean,0,0);
  return base;
}

function createPhotoWalk(photos, mark, film) {
  const screen=canvas(1280,720);
  film.append(screen);
  const ctx=screen.getContext("2d",{alpha:false});
  const front=finishFascia(photos.exterior,mark), inside=photos.shop, wall=photos.display;
  const garmentA=photos["flatlay-a"], garmentB=photos["flatlay-b"];
  const pieces = [
    { photo:garmentA, bounds:[0,443,496,1017], path:"M0 450 Q74 444 109 505 Q156 572 148 624 Q205 644 257 623 L283 635 Q340 678 389 732 L494 843 L479 935 L470 1248 L446 1284 L333 1323 L220 1376 L0 1453Z" },
    { photo:garmentA, bounds:[282,443,680,1112], path:"M375 446 L461 455 L533 457 L736 445 L761 476 L815 728 L840 936 L888 1129 L915 1351 L961 1555 L685 1555 L661 1430 L598 1177 L583 962 L549 1123 L505 1300 L478 1555 L285 1555 L296 1499 L317 1321 L445 1291 L473 1244 L492 841 L345 675 L356 543Z" },
    { photo:garmentB, bounds:[0,150,681,646], path:"M14 432 L75 278 L188 210 L246 183 L366 178 L432 154 L511 164 L565 209 L674 240 L626 332 L570 349 L534 529 L596 687 L591 732 L478 761 L338 777 L184 791 L145 746 L31 569 L0 502Z" },
    { photo:garmentB, bounds:[523,154,643,808], path:"M524 539 L595 349 L668 263 L730 237 L816 225 L895 155 L929 193 L1023 195 L1057 219 L1035 256 L1166 360 L1166 595 L1115 563 L1072 808 L1037 961 L830 924 L825 839 L698 839 L654 854 L557 809 L599 710Z" },
  ];
  const products=pieces.map(piece=>photoCutout(piece.photo,piece.path,piece.bounds));
  const mix=(a,b,p)=>a+(b-a)*p;
  const ease=p=>p*p*(3-2*p);
  const progress=(time,start,end)=>clamp((time-start)/(end-start),0,1);
  const cover=(image,zoom,anchorX,anchorY)=>{
    const w=screen.width,h=screen.height;
    const ratio=Math.max(w/image.width,h/image.height)*zoom;
    const sw=image.width*ratio,sh=image.height*ratio;
    return [clamp(w*.5-anchorX*sw,w-sw,0),clamp(h*.5-anchorY*sh,h-sh,0),sw,sh];
  };
  function coordinates(box) {
    return (x,y)=>[box[0]+x*box[2],box[1]+y*box[3]];
  }
  function exterior(seconds) {
    const p=progress(seconds,0,8.75);
    const box=cover(front,mix(1.06,2.11,p),mix(.50,.674,ease(p)),mix(.49,.526,p));
    ctx.filter="saturate(.76) contrast(1.04) brightness(.89)";
    ctx.drawImage(front,...box);
    ctx.filter="none";
  }
  const post = canvas(76,420);
  post.getContext("2d").drawImage(photos.exterior,
    photos.exterior.width*.395,photos.exterior.height*.356,photos.exterior.width*.016,photos.exterior.height*.45,
    0,0,post.width,post.height);
  function passPost(seconds,start,end,behind,ahead) {
    const p=ease(progress(seconds,start,end));
    const w=screen.width,h=screen.height;
    const edge=w*mix(1.27,-.27,p);
    const thickness=w*(.12+.08*Math.sin(Math.PI*p));
    behind(seconds);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(edge+thickness,0);ctx.lineTo(w+thickness,0);
    ctx.lineTo(w+thickness,h);ctx.lineTo(edge+thickness-w*.046,h);
    ctx.closePath();
    ctx.clip();
    ahead(seconds);
    ctx.restore();
    ctx.save();
    ctx.translate(edge,0);
    ctx.transform(1,0,-w*.046/h,1,0,0);
    ctx.filter="blur(2.7px) brightness(.41) saturate(.55)";
    ctx.drawImage(post,0,-8,thickness,h+16);
    ctx.restore();
  }
  function interior(seconds) {
    const p=progress(seconds,7.4,21.8);
    const rack=ease(progress(seconds,10.6,19.9));
    const box=cover(inside,mix(1.12,1.65,p),mix(.55,.66,p),mix(.38,.63,p));
    ctx.filter=`saturate(.77) sepia(.10) brightness(${mix(.84,.65,rack)}) blur(${1.65*rack}px)`;
    ctx.drawImage(inside,...box);
    ctx.filter="none";
    if (seconds<=10.6) return;
    const w=screen.width,h=screen.height;
    const unit=Math.min(w/1280,h/720);
    const railX=w*mix(1.10,-.47,rack);
    const railY=h*.29;
    const railLength=930*unit;
    ctx.save();
    ctx.translate(railX,railY);
    ctx.transform(1,-.109,.025,1,0,0);
    const bronze=ctx.createLinearGradient(0,-3*unit,0,13*unit);
    bronze.addColorStop(0,"#211714");
    bronze.addColorStop(.34,"#9f8063");
    bronze.addColorStop(.60,"#6c513f");
    bronze.addColorStop(1,"#1c1513");
    ctx.shadowColor="#15100fba";
    ctx.shadowBlur=12*unit;
    ctx.fillStyle=bronze;
    ctx.fillRect(-36*unit,0,railLength,11*unit);
    ctx.fillRect(-29*unit,0,7*unit,510*unit);
    ctx.fillRect(railLength-55*unit,0,7*unit,510*unit);
    products.forEach((photo,i)=>{
      const x=(88+i*217)*unit,y=49*unit;
      const height=[362,437,325,358][i]*unit;
      const width=[170,218,258,253][i]*unit;
      ctx.lineWidth=3.4*unit;
      ctx.lineCap="round";
      ctx.strokeStyle="#bfa184";
      ctx.beginPath();ctx.moveTo(x,7*unit);ctx.quadraticCurveTo(x+14*unit,-2*unit,x+7*unit,13*unit);ctx.lineTo(x,y);ctx.stroke();
      ctx.lineWidth=9*unit;
      ctx.strokeStyle="#604439";
      ctx.beginPath();ctx.moveTo(x-width*.41,y+30*unit);ctx.lineTo(x,y);ctx.lineTo(x+width*.41,y+30*unit);ctx.stroke();
      ctx.save();
      ctx.translate(x-width*.5,y+7*unit);
      ctx.transform(1,.075,-.036,1,0,0);
      ctx.filter="brightness(.94) contrast(.97)";
      ctx.drawImage(photo,0,0,width,height);
      ctx.restore();
    });
    // The nearer rack upright obscures the sleeve edge outside the source photo.
    const upright=ctx.createLinearGradient(-9*unit,0,16*unit,0);
    upright.addColorStop(0,"#231d19");
    upright.addColorStop(.32,"#534137");
    upright.addColorStop(.58,"#3b302a");
    upright.addColorStop(1,"#1c1715");
    ctx.fillStyle=upright;
    ctx.fillRect(-9*unit,-2*unit,25*unit,511*unit);
    ctx.restore();
  }
  function feature(seconds) {
    const p=ease(progress(seconds,18.8,26));
    const box=cover(wall,mix(1.05,2.05,p),mix(.57,.786,p),mix(.52,.544,p));
    const XY=coordinates(box);
    ctx.filter="saturate(.72) sepia(.16) brightness(.84)";
    ctx.drawImage(wall,...box);
    ctx.filter="none";
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(...XY(.675,.405));ctx.lineTo(...XY(.905,.408));ctx.lineTo(...XY(.910,.663));ctx.lineTo(...XY(.672,.657));ctx.closePath();
    ctx.clip();
    const [x,y]=XY(.667,.402),[right,bottom]=XY(.912,.667);
    const innerW=(bottom-y)*photos.feature.width/photos.feature.height;
    ctx.fillStyle="#1b1715";
    ctx.fillRect(x,y,right-x,bottom-y);
    ctx.drawImage(photos.feature,(x+right-innerW)/2,y,innerW,bottom-y);
    ctx.restore();
  }
  return seconds=>{
    const w=Math.max(1,Math.round(film.clientWidth*Math.min(devicePixelRatio,1.6)));
    const h=Math.max(1,Math.round(film.clientHeight*Math.min(devicePixelRatio,1.6)));
    if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h;}
    if(seconds<7.7) exterior(seconds);
    else if(seconds<8.7) passPost(seconds,7.7,8.7,exterior,interior);
    else if(seconds<21.1) interior(seconds);
    else if(seconds<22.1) passPost(seconds,21.1,22.1,interior,feature);
    else feature(seconds);
  };
}
const dialog = document.getElementById('atelier');
const trigger = document.getElementById('atelierOpen');
const film = dialog.querySelector('.atelier-film');
const play = document.getElementById('atelierPlay');
const timeInput = document.getElementById('atelierTime');
const timeLabel = document.getElementById('atelierClock');
const pace = document.getElementById('atelierPace');
const scene = document.getElementById('atelierScene');
const status = document.getElementById('atelierStatus');
const stops = [...dialog.querySelectorAll('[data-atelier-time]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const end = Number(timeInput.max);
const assets = {
  exterior: 'exterior', shop: 'interior', display: 'display', feature: 'jacket',
  sleeve: 'sleeve', 'flatlay-a': 'flatlay-a', 'flatlay-b': 'flatlay-b',
};
const descriptions = [
  'Street front with Lustre Gothique lettering painted into the weathered fascia',
  'The view inside the shop, with rows of vintage machines and warm display lighting',
  'A rail with the original Lustre Gothique hoodie, painted jeans, wing-print top, and splatter jacket',
  'The original studded moto jacket photograph in a frame',
];

let setup, draw, time = 0, active = -1, playing = false, frame, previousTick;

async function prepare() {
  const photos = Object.fromEntries(await Promise.all(Object.entries(assets).map(async ([key, file]) => {
    const photo = new Image();
    photo.src = `img/atelier/${file}.webp`;
    await photo.decode();
    return [key, photo];
  })));
  draw = createPhotoWalk(photos, wordmark(photos.sleeve), film);
  new ResizeObserver(() => { if (dialog.open) render(); }).observe(film);
}

function render() {
  draw(time);
  timeInput.value = time;
  const display = `0:${String(Math.floor(time)).padStart(2, '0')} / 0:${end}`;
  if (timeLabel.value !== display) timeLabel.value = display;
  const index = stops.findLastIndex(stop => Number(stop.dataset.atelierTime) <= time);
  if (active !== index) {
    active = index;
    scene.textContent = stops[index].textContent;
    film.setAttribute('aria-label', descriptions[index]);
    stops.forEach((stop, i) => stop.setAttribute('aria-pressed', String(i === index)));
  }
}

function setPlaying(next) {
  playing = next;
  cancelAnimationFrame(frame);
  previousTick = undefined;
  play.textContent = next ? 'Pause walk' : time >= end ? 'Replay walk' : 'Play walk';
  if (next) frame = requestAnimationFrame(tick);
}

function tick(now) {
  const elapsed = previousTick === undefined ? 0 : Math.min((now - previousTick) / 1000, .2);
  previousTick = now;
  time = Math.min(end, time + elapsed * Number(pace.value));
  if (time === end) setPlaying(false);
  render();
  if (playing) frame = requestAnimationFrame(tick);
}

function seek(value) {
  time = clamp(value, 0, end);
  setPlaying(false);
  render();
}

trigger.addEventListener('click', async () => {
  dialog.showModal();
  status.hidden = false;
  status.textContent = 'Loading the atelier…';
  try {
    await (setup ??= prepare());
  } catch {
    setup = undefined;
    status.textContent = 'The walkthrough images could not load. Close the atelier and try again.';
    return;
  }
  if (!dialog.open) return;
  status.hidden = true;
  for (const control of [play, timeInput, pace, ...stops]) control.disabled = false;
  seek(0);
  if (!motion.matches) setPlaying(true);
});
dialog.addEventListener('close', () => {
  setPlaying(false);
  trigger.focus({preventScroll:true});
});
play.addEventListener('click', () => {
  if (time === end) seek(0);
  setPlaying(!playing);
});
timeInput.addEventListener('input', () => seek(Number(timeInput.value)));
stops.forEach(stop => stop.addEventListener('click', () => seek(Number(stop.dataset.atelierTime))));
motion.addEventListener('change', event => { if (event.matches && playing) setPlaying(false); });
}
