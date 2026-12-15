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
  for (const input of $$('.calculator input')) input.addEventListener('input',refresh);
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
    if (image.src.includes('?format=')) image.src = image.src.split('?')[0];
    else frame.classList.add('unavailable');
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
    image.src = a.href + '?format=1000w';
  };
}
