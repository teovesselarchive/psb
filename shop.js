'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const menu=JSON.parse($('#menu-data')?.textContent || '[]');
const assets=JSON.parse($('#image-data')?.textContent || '{}');
// Keep a downloaded copy navigable when opened without a web server.
if (location.protocol==='file:') {
 for (const link of $$('a[href$="/"]')) {
  if (link.protocol==='file:') link.href+='index.html';
 }
}
const visitURL=$('header a[href$="visit/"],header a[href$="visit/index.html"]').getAttribute('href');
const orderURL=$('#dish-cta')?.getAttribute('href');
const feature=$('.feature'), dialog=$('#item'), heroFallback=$('#pie')?.getAttribute('src');
const price=n=>n==null?'—':typeof n==='string'?n:'$'+(Number.isInteger(n)?n:n.toFixed(2));
const ui=(tag,cl,content)=>{const el=document.createElement(tag);if(cl)el.className=cl;if(content!==undefined)el.textContent=content;return el};
document.documentElement.classList.add('js');
function nav(open){
 $('header').classList.toggle('open',open);
 const t=$('.nav-button');t.setAttribute('aria-expanded',String(open));t.setAttribute('aria-label',open?'Close navigation':'Open navigation')
}
$('.nav-button').onclick=e=>{
 const open=!$('header').classList.contains('open');
 nav(open);
 if(open && e?.detail===0) $('#links a').focus();
};
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))nav(false)});
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('header a'))nav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('header').classList.contains('open')){nav(false);$('.nav-button').focus()}});
matchMedia('(min-width:851px)').addEventListener('change',()=>nav(false));
let slide=0,available=[],selectedItem;
let selectedDish, cancelDishPhoto;
function displayDishPhoto(photo,alt,mode){
 cancelDishPhoto?.();
 const frame=$('.dishshot');
 const slot=frame.querySelector('img');
 frame.hidden=!photo;
 if(!photo){
   slot.replaceWith(new Image());
   return;
 }
 // Only reuse a thumbnail belonging to this dish and this view.
 const thumb=selectedDish?.querySelector('.pan-photo img,.dip-thumb,.round');
 const preview=thumb?.complete && thumb.naturalWidth &&
   (!thumb.matches('.round') || (thumb.currentSrc===new URL(thumb.dataset.slice,document.baseURI).href)===Boolean(mode));
 const image=new Image();
 image.alt=alt;
 image.fetchPriority='high';
 const placeholder=new Image();
 placeholder.alt='';
 if(preview) placeholder.src=thumb.currentSrc || thumb.src;
 else placeholder.style.visibility='hidden';
 slot.replaceWith(placeholder);
 const finish=preview ? null : globalThis.psbWait?.(frame);
 let active=true;
 cancelDishPhoto=()=>{
   active=false;
   image.onload=image.onerror=null;
   finish?.();
 };
 image.onload=async()=>{
   if(image.decode) await image.decode().catch(()=>{});
   if(!active)return;
   finish?.();
   placeholder.replaceWith(image);
 };
 image.onerror=()=>{
   if(!active)return;
   finish?.();
   if(!preview) frame.hidden=true;
 };
 image.src=photo;
}
function showPhoto(mode){
 const photo=selectedDish?.querySelector('.pan-photo')?.dataset.full || assets[mode?selectedItem[6]:selectedItem[5]];
 const alt=selectedItem[0]+(selectedItem[4]?.endsWith('-wings')?' wings':mode?' slice':'');
 displayDishPhoto(photo,alt,mode);
 $('.formats').hidden=!(selectedItem[6]&&assets[selectedItem[6]]);
 $$('.formats button').forEach((el,i)=>el.setAttribute('aria-pressed',String(mode===i)))
}
$$('.formats button').forEach((el,i)=>el.onclick=()=>showPhoto(i));
function openDish(i,j,mode=0){
 const [section,note,labels,rows,options={}]=menu[i];
 selectedItem=rows[j];
 selectedDish=$('.dish-expand[data-group="'+i+'"][data-item="'+j+'"]')?.closest('.dish');
 const [name,description,,,key,,,orderable,award]=selectedItem;
 const title=options.item?.replace('{flavor}',name)||name;
 const special=options.special===name;
 const dips=options.choices?.[key];
 const online=options.online||orderable;
 $('#dish-title').textContent=title;
 const credit=$('#dish-credit');
 if(credit){
  credit.hidden=!(award||special);
  credit.classList.toggle('marker-special',special&&!award);
  credit.textContent=award?.label||(special?'Special':'');
 }
 const info=section==='Wings'?note:dips?description+' '+dips.join(' or ')+'.':description;
 $('#dish-info').textContent=info;
 $('#dish-info').hidden=!info;
 $('.pricegrid').replaceChildren(...labels.flatMap((label,k)=>selectedItem[k+2]==null?[]:[ui('span','',(label==='Pie'?'Whole pie':label)+' '+price(selectedItem[k+2]))]));
 let rules=online?'Confirm today’s availability on Square.':'Order at the counter. Call the shop to check availability.';
 if(section==='Pizza') rules=selectedItem[2]==null?'Available as a whole pie.':'Order whole pies online. Slices are available in person while they last.';
 if(section==='Squares') rules='For a whole pan, call (916) 917-5559 at least 24 hours ahead. Individual squares are sold at the shop.';
 if(section==='Salads') rules=note;
 if(name.endsWith('*')) rules+=' '+$('#food-advisory').textContent;
 $('#dish-rules').textContent=rules;
 // Browsing a dish never starts an order. Square owns every selection and the cart.
 const link=$('#dish-cta');
 link.href=online?orderURL:visitURL;
 if(online){
   link.target='_blank';
   link.rel='noopener noreferrer';
   link.title='Open Square in a new tab';
 }else{
   for(const attr of ['target','rel','title'])link.removeAttribute(attr);
 }
 $('#dish-cta').textContent=online?'Order Now':'Visit the Shop';
 showPhoto(mode);dialog.showModal();dialog.scrollTop=0
}
if(dialog){
dialog.addEventListener('close',()=>{if(!dialog.open)cancelDishPhoto?.()});
dialog.querySelector('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;let rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()});
}
if (feature) {
// A slide is one decoded photo/label pair. Keep the current pair visible until
// the requested one is ready. Only the latest request can commit a frame.
const caption = $('#current'), tape = $('#tape'), photo = $('.feature-photo');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let wanted = 0, generation = 0, travelling = false, direction = 1;
const cache = new Map();
function wrap(i) { return (i + available.length) % available.length; }
async function loadImage(src, alt) {
  const img = new Image();
  img.alt = alt;
  img.draggable = false;
  if (alt && $('#pie').sizes) {
    img.sizes = $('#pie').sizes;
    img.srcset = src.replace('.webp','-540.webp')+' 540w, '+src+' 1190w';
  }
  if (img.decode) {
    img.src = src;
    await img.decode();
  } else {
    await new Promise((resolve,reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = src;
    });
  }
  return img;
}
function prepare(i) {
  if (cache.has(i)) return cache.get(i);
  const [name,,,,key,id] = menu[0][3][available[i]];
  const task = Promise.all([
    loadImage(assets[id], name+' pizza'),
    loadImage(assets['t-'+key], '').catch(() => ui('span','paper',name))
  ]).then(([image,label]) => {
    image.id = 'pie';
    image.className = 'fromzip';
    image.width = image.height = 646;
    return {image,label,name};
  }).catch(() => { cache.delete(i); return null; });
  cache.set(i,task);
  return task;
}
function warmNeighbors(){
  if (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType||'')) return;
  prepare(wrap(slide+1));
  prepare(wrap(slide-1));
}
function move(frames, duration, easing) {
  if (reduced.matches || document.documentElement.classList.contains('reduce-motion') || !photo.animate) return Promise.resolve();
  const player = photo.animate(frames,{duration,easing,fill:'forwards'});
  return player.finished.catch(()=>{}).then(()=>player.cancel());
}
let finishWait;
async function transition() {
  finishWait?.();
  const token = ++generation, index = wanted;
  if (index === slide) return;
  const finish = finishWait = globalThis.psbWait?.(feature);
  const ready = await prepare(index);
  finish?.();
  if (token !== generation || travelling) return;
  if (!ready) {
    wanted = slide;
    caption.textContent = 'Image unavailable. Still showing '+menu[0][3][available[slide]][0]+'.';
    return;
  }
  travelling = true;
  const still = {transform:'rotate(5deg) scale(1)'};
  const turn = d => ({transform:'rotate('+(5 + d*10)+'deg) scale(.94)'});
  const d = direction;
  await move([still,turn(d)],95,'ease-in');
  if (wanted === index) {
    photo.replaceChildren(ready.image);
    tape.replaceChildren(ready.label);
    tape.setAttribute('aria-label','See '+ready.name+' details');
    caption.textContent = ready.name;
    slide = index;
    warmNeighbors();
    await move([turn(-d),still],220,'cubic-bezier(.18,.74,.24,1)');
  } else {
    await move([turn(d),still],85,'ease-out');
  }
  travelling = false;
  if (wanted !== slide) transition();
}
function displayPie(step) {
  if (available.length < 2) return;
  direction = step;
  wanted = wrap(wanted+step);
  if (travelling) prepare(wanted);
  else transition();
}
tape.onclick = () => openDish(0,available[slide]);
$('#next').onclick = () => displayPie(1);
$('#prev').onclick = () => displayPie(-1);
feature.onkeydown = e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  if (!e.repeat) displayPie(e.key==='ArrowRight'?1:-1);
};
let origin, ignoreTapUntil = 0;
feature.addEventListener('touchstart', e => {
  origin = e.touches.length===1 ? e.touches[0] : null;
},{passive:true});
feature.addEventListener('touchcancel',()=>{origin=null;},{passive:true});
feature.addEventListener('touchend', e => {
  if (!origin || e.touches.length) return;
  const dx=e.changedTouches[0].clientX-origin.clientX, dy=e.changedTouches[0].clientY-origin.clientY;
  origin=null;
  if (Math.abs(dx)>45 && Math.abs(dx)>1.4*Math.abs(dy)) {
    ignoreTapUntil=performance.now()+320;
    displayPie(dx<0?1:-1);
  }
},{passive:true});
feature.addEventListener('click',e=>{
  if (e.detail && performance.now()<ignoreTapUntil) { e.preventDefault(); e.stopPropagation(); }
},true);
function mount(){
 const root=document.documentElement.style;
 if(assets.border){root.setProperty('--border','url("'+assets.border+'")');$$('.checks').forEach(a=>a.classList.add('custom'))}
 if(assets.frame)root.setProperty('--frame','url("'+assets.frame+'")');
 slide=0;available=menu[0][3].map((r,i)=>i).filter(i=>i===0||assets[menu[0][3][i][5]]);
 $('.feature-nav').hidden=available.length<2;
 cache.set(0, Promise.resolve({image:$('#pie'),label:$('#tape img'),name:menu[0][3][available[0]][0]}));
 // Wait for interaction before downloading any additional carousel photos.
 for (const event of ['pointerdown','focusin']) {
   feature.addEventListener(event,warmNeighbors,{once:true,passive:true});
 }
 const p=$('#party-photo'),img=p.querySelector('img');
 img.onerror=()=>{img.onerror=null;p.classList.add('noimage');img.src=assets[4]||assets[1]||heroFallback;img.alt='Pizza Supreme Being pizza'};
 if(assets.party){img.src=assets.party;p.classList.remove('noimage')}
 else if(assets[4]){p.classList.add('noimage');img.src=assets[4];img.alt='Hawaiian sourdough pizza'}
 else if(img.complete&&!img.naturalWidth)img.onerror();
}
mount();
}

// Keep the canvas game out of the initial download. Both controls share one request.
(() => {
  const dialog = document.querySelector('#psb-arcade');
  if (!dialog?.showModal) return;
  const buttons = [...document.querySelectorAll('[data-arcade]')];
  let pending = false;
  function launch(event) {
    if (dialog.dataset.ready) return dialog.dispatchEvent(new Event('psb-play'));
    if (pending) return;
    pending = true;
    const button = event?.currentTarget || buttons[0];
    const done = globalThis.psbWait?.(button);
    const script = document.createElement('script');
    script.src = dialog.dataset.src;
    function finish() {
      pending = false;
      done?.();
      if (!dialog.dataset.ready) {
        script.remove();
        button.setAttribute('aria-label','Game unavailable. Try again');
        button.title = 'Game unavailable. Try again';
        return;
      }
      if (event || location.hash==='#arcade') dialog.dispatchEvent(new Event('psb-play'));
    }
    script.onload = script.onerror = finish;
    document.head.append(script);
  }
  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener('click',launch);
  }
  document.querySelector('.arcade-strip').hidden = false;
  function route() { if (location.hash==='#arcade') launch(); }
  window.addEventListener('hashchange',route);
  route();
})();
