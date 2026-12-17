'use strict';
// Uses the common navigation and dish dialog in shop.js.

if ($('.pizza-grid')) {
  let slice = 0;
  const candidates = new Map($$('.round').map(img=>[img,img.srcset]));
  const picker = $('.size-picker');
  picker.hidden = false;
  const modes = $$('.size-picker button');
  modes.forEach((button, mode) => {
    button.onclick = () => {
      slice = mode;
      modes.forEach((b,i) => b.setAttribute('aria-pressed', String(mode === i)));
      $('.pizza-grid').classList.toggle('slices', !!mode);
      for (const image of $$('.round')) {
        const { pie, slice, name } = image.dataset;
        if (mode) image.removeAttribute('srcset');
        else image.srcset = candidates.get(image);
        image.src = mode ? slice : pie;
        image.alt = name + (mode ? ' pizza slice' : ' sourdough pizza');
      }
    };
  });
  for (const button of $$('.dish-expand')) {
    button.hidden = false;
    const i = Number(button.dataset.group), j = Number(button.dataset.item);
    button.onclick = () => openDish(i, j, i === 0 ? slice : 0);
  }
  const links = $$('.menu-jump a');
  const sections = links.map(link => $(link.hash));
  const sticky = $('.menu-jump');
  let active=-1, scheduled=false;
  function updateSection() {
    scheduled=false;
    const cutoff = $('header').offsetHeight + sticky.offsetHeight + 85;
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= cutoff) current = i;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = links.length-1;
    if(current===active)return;
    active=current;
    links.forEach((a,i) => {
      if (current === i) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  updateSection();
  window.addEventListener('scroll',()=>{
    if(!scheduled){scheduled=true;requestAnimationFrame(updateSection)}
  },{passive:true});
  window.addEventListener('resize',updateSection);
}

for (const image of $$('.shop-img')) {
  const frame = image.closest('.product-shot');
  image.onload = () => frame.classList.remove('unavailable');
  image.onerror = () => {
    frame.classList.add('unavailable');
  };
  if (image.complete && !image.naturalWidth) image.onerror();
}
const angles = $$('.angles a');
for (const a of angles) {
  a.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    for (const option of angles) option.setAttribute('aria-current', String(a === option));
    const image = $('#main-img');
    image.alt = a.dataset.label;
    image.src = a.href;
  };
}

function partyPlan(guests, slices, salad) {
  if (!Number.isSafeInteger(guests) || guests < 1 || guests > Number.MAX_SAFE_INTEGER/100) return null;
  const pies = Math.max(5,Math.ceil(guests * slices / 8));
  const trays = salad ? Math.ceil(guests / 6) : 0;
  const lines = [guests + (guests === 1 ? ' guest' : ' guests') + ' · ' + slices + ' slices each'];
  if (trays) lines.push(trays + (trays === 1 ? ' salad tray' : ' salad trays') + ' · $' + (trays*78).toLocaleString('en-US') + ' for salad');
  const minimum = guests * slices <= 32;
  return {total:pies+' pies · '+(pies*8)+' slices',lines,minimum};
}
if ($('.calculator')) {
 const guests=$('#guests'), result=$('#estimate');
 function updateEstimate(){
  const n=guests.valueAsNumber;
  const plan=partyPlan(n,Number($('input[name="hunger"]:checked').value),$('#salad').checked);
  $('#subtract').disabled=!(n>1);
  if(!plan){result.textContent='Enter a whole number of guests, starting at 1.';return}
  result.replaceChildren(ui('strong','',plan.total),...plan.lines.map(line=>ui('span','',line)));
  if(plan.minimum)result.append(ui('small','','Includes the five-pie minimum.'));
 }
 for(const [id,step] of [['add',1],['subtract',-1]]){
  $('#'+id).onclick=()=>{
   guests.value=Math.max(1,Math.floor(guests.valueAsNumber||0)+step);
   updateEstimate();
  };
 }
 $('.calculator').addEventListener('input',updateEstimate);
 window.addEventListener('pageshow',updateEstimate);
 $('.calculator').hidden=false;
 updateEstimate();
}
