'use strict';
// Uses the common navigation and dish dialog in shop.js.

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
        const { pie, slice, name } = image.dataset;
        if (mode) image.removeAttribute('srcset');
        else image.srcset = pie.replace('.webp','-540.webp')+' 540w, '+pie+' 1190w';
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
