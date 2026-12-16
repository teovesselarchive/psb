'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const menu=JSON.parse($('#menu-data')?.textContent || '[]');
const assets=JSON.parse($('#image-data')?.textContent || '{}');
const visitURL=$('header a[href$="visit/index.html"]').getAttribute('href');
const tel='tel:+19169175559', feature=$('.feature'), dialog=$('#item'), heroFallback=$('#pie')?.getAttribute('src');
const price=n=>n==null?'—':typeof n==='string'?n:'$'+(Number.isInteger(n)?n:n.toFixed(2));
const ui=(tag,cl,content)=>{const el=document.createElement(tag);if(cl)el.className=cl;if(content!==undefined)el.textContent=content;return el};
document.documentElement.classList.add('js');
const grain=document.createElement('canvas');grain.width=grain.height=150;
const ctx=grain.getContext('2d');
if(ctx){
const pix=ctx.createImageData(150,150);
for(let i=0;i<pix.data.length;i+=4){let shade=Math.floor(Math.random()*256);pix.data[i]=pix.data[i+1]=pix.data[i+2]=shade;pix.data[i+3]=255}
ctx.putImageData(pix,0,0);
document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')');
}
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
function showPhoto(mode){
 const photo=assets[mode?selectedItem[6]:selectedItem[5]];
 $('.dishshot').classList.toggle('portrait',selectedItem[4]==='zio');
 $('.dishshot').hidden=!photo;
 if(photo){$('.dishshot img').src=photo;$('.dishshot img').alt=selectedItem[5]===30?'Chicken wings with celery and ranch':selectedItem[0]+(mode?' slice':'')}
 else $('.dishshot img').removeAttribute('src');
 $('.formats').hidden=!(selectedItem[6]&&assets[selectedItem[6]]);
 $$('.formats button').forEach((el,i)=>el.setAttribute('aria-pressed',String(mode===i)))
}
$$('.formats button').forEach((el,i)=>el.onclick=()=>showPhoto(i));
function openDish(i,j,mode=0){
 const [section,note,labels,rows,options={}]=menu[i];
 selectedItem=rows[j];
 const [name,description,,,key,,,order,award]=selectedItem;
 const title=options.item?.replace('{flavor}',name)||name;
 const special=options.special===name;
 const dips=options.choices?.[key];
 const square=options.url||order;
 $('#dish-title').textContent=title;
 const credit=$('#dish-credit');
 if(credit){
  credit.hidden=!(award||special);
  credit.textContent=award?.label||(special?'Special':'');
 }
 const info=section==='Wings'?note:dips?description+' '+dips.join(' or ')+'.':description;
 $('#dish-info').textContent=info;
 $('#dish-info').hidden=!info;
 $('.pricegrid').replaceChildren(...labels.flatMap((label,k)=>selectedItem[k+2]==null?[]:[ui('span','',(label==='Pie'?'Whole pie':label)+' '+price(selectedItem[k+2]))]));
 let rules=square?'Confirm today’s availability on Square.':'Order at the counter. Call the shop to check availability.';
 if(section==='Pizza') rules=selectedItem[2]==null?'Available as a whole pie. Choose your options on Square.':'Order whole pies online. Slices are available in person while they last.';
 if(section==='Squares') rules='For a whole pan, call at least 24 hours ahead. Individual squares are sold at the shop.';
 if(section==='Salads') rules=note+(title.endsWith('*')?' '+$('#allergy').textContent:'');
 if(options.url) rules='Choose '+name+' on Square before adding the drink to your order.';
 $('#dish-rules').textContent=rules;
 $('#dish-cta').href=section==='Squares'?tel:square||visitURL;
 $('#dish-cta').textContent=section==='Squares'?'Call the Shop':!square?'Visit the Shop':options.url?'Choose Flavor on Square':title==='Half & Half'?'Choose Your Halves':section==='Pizza'?'Order a Whole Pie':'Order on Square';
 showPhoto(mode);dialog.showModal();dialog.scrollTop=0
}
if(dialog){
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
  if (navigator.connection?.saveData) return;
  prepare(wrap(slide+1));
  prepare(wrap(slide-1));
}
function move(frames, duration, easing) {
  if (reduced.matches || !photo.animate) return Promise.resolve();
  const player = photo.animate(frames,{duration,easing,fill:'forwards'});
  return player.finished.catch(()=>{}).then(()=>player.cancel());
}
async function transition() {
  const token = ++generation, index = wanted;
  if (index === slide) return;
  const ready = await prepare(index);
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
 if ($('#pie').complete) warmNeighbors();
 else $('#pie').addEventListener('load',warmNeighbors,{once:true});
 const p=$('#party-photo'),img=p.querySelector('img');
 img.onerror=()=>{img.onerror=null;p.classList.add('noimage');img.src=assets[4]||assets[1]||heroFallback;img.alt='Pizza Supreme Being pizza'};
 if(assets.party){img.src=assets.party;p.classList.remove('noimage')}
 else if(assets[4]){p.classList.add('noimage');img.src=assets[4];img.alt='Hawaiian sourdough pizza'}
 else if(img.complete&&!img.naturalWidth)img.onerror();
 const shop=$('#shop-photo'),visitPic=assets.store||assets[12];
 if(visitPic){const shot=ui('img');shot.alt=assets.store?'Outside Pizza Supreme Being on 14th Street':'Pepperoni slice on a PSB blue tray';shot.loading='lazy';shot.src=visitPic;if(assets.store){const post=ui('a');post.href='https://www.instagram.com/pizzasupremebeing/p/DgIsH07gdrP/';post.style.position='absolute';post.style.inset='0';shot.style.cssText='width:100%;height:100%;object-fit:cover';post.append(shot);shop.replaceChildren(post)}else shop.replaceChildren(shot);shop.classList.toggle('noimage',!assets.store)}
 let posts=[['DgqHu2HvUBe','Zio Trio square'],['DgnIQYespGs','Wings at the shop'],['Dgg5bmHAx1p','A slice at PSB'],['DgbW9CYBi0v','Gustavo at Pizza Supreme Being']].filter(([k])=>assets[k]);let grid=$('.post-grid');grid.replaceChildren();
 for(let [post,alt] of posts){const a=ui('a'),pic=ui('img');a.href='https://www.instagram.com/pizzasupremebeing/p/'+post+'/';pic.alt=alt+' on Instagram';pic.loading='lazy';pic.src=assets[post];a.append(pic);grid.append(a)}
 grid.hidden=!posts.length;
}
mount();
}
