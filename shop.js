'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const menu=JSON.parse($('#menu-data')?.textContent || '[]');
const assets=JSON.parse($('#image-data')?.textContent || '{}');
const orderURL='https://curbyourpickup.square.site/';
const tel='tel:+19169175559', feature=$('.feature'), dialog=$('#item'), heroFallback=$('#pie')?.getAttribute('src');
const price=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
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
let catIndex=0,slide=0,available=[],selectedItem,category=0;
const cats=$('.subnav');
if(cats) menu.forEach((group,i)=>{const b=ui('button','',group[0]);b.type='button';b.setAttribute('aria-controls','items');b.onclick=()=>renderCategory(i);cats.append(b)});
function renderCategory(i){
 catIndex=i;const [section,note,labels,rows]=menu[i];
 Array.from(cats.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 $('#menu-note').textContent=note;$('#allergy').hidden=i!==3;
 const list=$('#items');list.replaceChildren();list.classList.toggle('twoprice',labels.length===2);
 const size=Math.ceil(rows.length/2);
 for(let start=0;start<rows.length;start+=size){
  let group=ui('div','menu-group'),head=ui('div','menu-head');
  head.setAttribute('aria-hidden','true');
  [section,...labels].forEach(t=>head.append(ui('span','',t)));group.append(head);
  rows.slice(start,start+size).forEach((item,index)=>{
   const [name,info,p1,p2]=item,b=ui('button','menu-row');
   b.type='button';b.setAttribute('aria-haspopup','dialog');b.onclick=()=>openDish(i,start+index);
   const namebox=ui('span','namebox');namebox.append(ui('span','menu-title',name));
   if(name==='Al Pastor')namebox.append(ui('span','special','SPECIAL'));
   let plus=ui('span','more','+');plus.setAttribute('aria-hidden','true');namebox.append(plus);b.append(namebox);
   labels.forEach((label,k)=>{const val=ui('b','',price(item[k+2]));val.prepend(ui('span','sr',label+' '));b.append(val)});
   if(info)b.append(ui('span','description',info));
   group.append(b)
  });
  list.append(group)
 }
 let cta=$('#buy');cta.href=i===1?tel:orderURL;cta.textContent=i===1?'Call for a Whole Pan':'Order Online'
}
function showPhoto(mode){
 const photo=assets[mode?selectedItem[6]:selectedItem[5]];
 $('.dishshot').classList.toggle('portrait',selectedItem[4]==='zio');
 $('.dishshot').hidden=!photo;
 if(photo){$('.dishshot img').src=photo;$('.dishshot img').alt=selectedItem[0]+(mode?' slice':'')}
 else $('.dishshot img').removeAttribute('src');
 $('.formats').hidden=!(selectedItem[6]&&assets[selectedItem[6]]);
 $$('.formats button').forEach((el,i)=>el.setAttribute('aria-pressed',String(mode===i)))
}
$$('.formats button').forEach((el,i)=>el.onclick=()=>showPhoto(i));
function openDish(i,j,mode=0){
 category=i;const [section,note,labels,rows]=menu[i];selectedItem=rows[j];
 const [title,description]=selectedItem;
 $('#dish-title').textContent=title;
 $('#dish-info').textContent=description;
 $('.pricegrid').replaceChildren(...labels.map((label,k)=>ui('span','',(label==='Pie'?'Whole pie':label)+' '+price(selectedItem[k+2]))));
 $('#dish-rules').textContent=i===0?'Order whole pies online. Slices are available in person while they last.':i===1?'For a whole pan, call at least 24 hours ahead. Individual squares are sold at the shop.':i===3?note+(title.endsWith('*')?' '+$('#allergy').textContent:''):'Check today’s availability when ordering.';
 $('#dish-cta').href=i===1?tel:orderURL;
 $('#dish-cta').textContent=i===1?'Call the Shop':i===0?'Order a Whole Pie':'Order Online';
 showPhoto(mode);dialog.showModal();dialog.scrollTop=0
}
if(dialog){
dialog.querySelector('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;let rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()});
}
if (feature) {
const caption=$('#current'),tape=$('#tape'),pie=$('#pie');
function displayPie(step=0){
 slide=(slide+step+available.length)%available.length;
 const id=available[slide],row=menu[0][3][id],name=row[0],key=row[4],file=assets[row[5]];
 pie.classList.toggle('fromzip',!!file);
 pie.src=file||heroFallback;pie.alt=name+' pizza';caption.textContent=name;
 const label=assets['t-'+key];
 if(label){const tapeImg=ui('img');tapeImg.src=label;tapeImg.alt='';tape.replaceChildren(tapeImg)}
 else tape.replaceChildren(ui('span','paper',name));
 tape.setAttribute('aria-label','See '+name+' details');
 if(!label)tape.querySelector('span').style.fontSize=name.length>11?'clamp(1.04rem,2.1vw,2.2rem)':'';
 if(step){feature.dataset.new='false';void feature.offsetWidth;feature.dataset.new='true'}
}
tape.onclick=()=>openDish(0,available[slide]);
$('#next').onclick=()=>displayPie(1);$('#prev').onclick=()=>displayPie(-1);
feature.onkeydown=e=>{if(available.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();displayPie(e.key==='ArrowRight'?1:-1)}};
let startX=0,startY=0;
feature.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true});
feature.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(available.length>1&&Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy))displayPie(dx<0?1:-1)},{passive:true});
function mount(){
 const root=document.documentElement.style;
 if(assets.border){root.setProperty('--border','url("'+assets.border+'")');$$('.checks').forEach(a=>a.classList.add('custom'))}
 if(assets.frame)root.setProperty('--frame','url("'+assets.frame+'")');
 slide=0;available=menu[0][3].map((r,i)=>i).filter(i=>i===0||assets[menu[0][3][i][5]]);
 $('.feature-nav').hidden=available.length<2;displayPie();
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
renderCategory(0);
mount();
}
