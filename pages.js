'use strict';
// Uses the common navigation and dish dialog in shop.js.
for (const button of $$('.print')) {
  button.hidden = false;
  button.onclick = () => window.print();
}

if ($('.pizza-grid')) {
  let slice = 0;
  const picker = $('.size-picker');
  picker.hidden = false;
  const modes = $$('.size-picker button');
  modes.forEach((button, mode) => {
    button.onclick = () => {
      slice = mode;
      modes.forEach((b,i) => b.setAttribute('aria-pressed', String(mode === i)));
      $('.pizza-grid').classList.toggle('slices', !!mode);
      for (const image of $$('.round')) {
        image.src = mode ? image.dataset.slice : image.dataset.pie;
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
  function updateSection() {
    const cutoff = $('header').offsetHeight + sticky.offsetHeight + 85;
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= cutoff) current = i;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = links.length-1;
    links.forEach((a,i) => {
      if (current === i) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  updateSection();
  window.addEventListener('scroll',updateSection,{passive:true});
  window.addEventListener('resize',updateSection);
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
  const guests = $('#guests'), output = $('#estimate'), copy = $('#copy-plan'), status = $('#copied');
  const plus = $('#add'), minus = $('#subtract');
  $('.calculator').hidden = false;
  let plan = '';
  function refresh() {
    const count = guests.valueAsNumber;
    const result = partyPlan(count, Number($('input[name="hunger"]:checked').value), $('#salad').checked);
    status.textContent = '';
    minus.disabled = !(count > 1);
    copy.hidden = !result;
    guests.setAttribute('aria-invalid',String(!result));
    if (!result) {
      plan = '';
      output.textContent = 'Enter a whole number of guests, starting at 1.';
      return;
    }
    const fulfillment = $('input[name="fulfillment"]:checked').value;
    const first=$('#flavor1').value, second=$('#flavor2').value;
    $('#flavor2').disabled = !first;
    $('#salad-type').hidden = !$('#salad').checked;
    const pies = Math.max(5, Math.ceil(count * Number($('input[name="hunger"]:checked').value) / 8));
    if (first) {
      result.lines.push(second && second!==first ?
       Math.ceil(pies/2)+' '+first+' · '+Math.floor(pies/2)+' '+second : pies+' '+first);
    }
    if ($('#salad').checked) result.lines.push($('#variety').value+' salad');
    result.lines.push(fulfillment==='Pickup'?'Pickup at 14th & O':'Delivery requested · $500 minimum');
    output.replaceChildren(ui('strong','',result.total));
    for (const line of result.lines) output.append(ui('p','',line));
    if (result.minimum) output.append(ui('small','','The five-pie catering minimum is included.'));
    plan = [result.total,...result.lines].join('\n');
  }
  for (const b of [plus,minus]) {
    b.onclick = () => {
      guests.value = Math.max(1,(Math.floor(guests.valueAsNumber)||0) + (b === plus ? 1 : -1));
      refresh();
    };
  }
  for (const input of $$('.calculator input, .calculator select')) input.addEventListener('input',refresh);
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(plan);
      status.textContent = 'Plan copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(output);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Plan selected. Choose Copy.';
    }
  };
  window.addEventListener('pageshow',refresh);
  refresh();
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

// A local list can contain items from both stores. Only the provider cart
// decides what is in a paid order. Never store payment or customer details.
if ($('.cart-link') || $('#cart-data')) {
  const key = 'psb.merch.v1';
  const cart = $('#cart-data');
  const products = cart ? JSON.parse(cart.textContent) : [];
  const finder = slug => products.find(p => p.slug === slug);
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(value)) return value.filter(line=>
        line && typeof line.slug==='string' && Number.isInteger(line.qty) &&
        line.qty>=1 && line.qty<=99 && ['','S','M','L','XL'].includes(line.size));
    } catch {}
    return [];
  }
  function write(lines) {
    try { localStorage.setItem(key,JSON.stringify(lines)); return true; }
    catch { return false; }
  }
  const save = $('.save-item');
  if (save) {
    save.hidden = false;
    save.onsubmit = e => {
      e.preventDefault();
      const slug=save.dataset.slug, qty=save.elements.quantity.valueAsNumber;
      const size=save.elements.namedItem('size')?.value || '';
      const lines=read(), previous=lines.find(x=>x.slug===slug && x.size===size);
      let message;
      if (qty + (previous?.qty || 0) > 99) message='Your list can hold 99 of each item.';
      else {
        if (previous) previous.qty += qty;
        else lines.push({slug,qty,size});
        message=write(lines)?'Saved to your list.':'Unable to save on this device. Use the store links above.';
      }
      save.querySelector('[role=status]').textContent=message;
      render();
    };
  }
  function render() {
    const lines = read().filter(l=>!cart || finder(l.slug));
    for (const counter of $$('[data-count]')) counter.textContent=lines.length?'('+lines.reduce((s,l)=>s+l.qty,0)+' saved) ':'';
    if (!cart) return;
    const rows=$('.saved-rows');
    rows.replaceChildren();
    let total=0;
    const updateTotal=()=> {
      total=lines.reduce((sum,l)=>sum+l.qty*finder(l.slug).price,0);
      $('.sum').textContent=lines.length?'List subtotal '+price(total)+' before tax and shipping.':'Your list is empty. Save items from a product page.';
    };
    $('#saved-list').hidden=false;
    lines.forEach((line,index)=>{
      const p=finder(line.slug), name=p.name+(line.size?' · '+line.size:'');
      const row=ui('article','saved-item'),img=ui('img'),details=ui('div');
      img.src=p.photo;img.alt='';
      const heading=ui('h3','heavy',name), links=ui('div','jump-links');
      for (const [href,label] of [[p.pickup,'Pickup ↗'],[p.ship,'Shipping ↗']]) {
        const a=ui('a','',label); a.href=href; a.setAttribute('aria-label',label+' for '+name);links.append(a);
      }
      details.append(heading,links);
      const control=ui('div','adjust');
      const amount=ui('strong','',price(p.price*line.qty));
      const input=ui('input');
      input.type='number';input.min=1;input.max=99;input.step=1;input.value=line.qty;
      input.setAttribute('aria-label','Quantity of '+name);
      input.onchange=()=>{
        const qty=input.valueAsNumber;
        if(Number.isInteger(qty)&&qty>=1&&qty<=99){
          const before=line.qty;
          line.qty=qty;
          if(!write(lines)) line.qty=before;
          amount.textContent=price(line.qty*p.price);
          updateTotal();
        }
        input.value=line.qty;
      };
      const remove=ui('button','inline','Remove');remove.type='button';
      remove.setAttribute('aria-label','Remove '+name);
      remove.onclick=()=>{
        if (write(lines.filter(x=>x!==line))) {
          render();
          const next=$$('.saved-item input');
          (next[Math.min(index,next.length-1)] || $('.saved .heading-line a')).focus();
        }
      };
      control.append(input,amount,remove);row.append(img,details,control);rows.append(row);
    });
    updateTotal();
  }
  window.addEventListener('pageshow',render);
  window.addEventListener('storage',render);
  render();
}
