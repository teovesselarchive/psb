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

function partyPlan(guests,slices,trays,prices) {
  if (!Number.isSafeInteger(guests) || guests<1 || ![2,3].includes(slices) ||
      !Number.isSafeInteger(guests*slices+7) || !Number.isSafeInteger(trays) ||
      trays<0) return null;
  const pies=Math.ceil(guests*slices/8);
  const low=pies*prices.low,high=pies*prices.high,salad=trays*prices.tray;
  if (!Number.isSafeInteger(high+salad)) return null;
  return {pies,slices:pies*8,low,high,salad};
}
if ($('.calculator')) {
  const guests=$('#guests'),trays=$('#trays'),result=$('#estimate'),feed=$('#feed-all');
  const {low,high,tray}=$('.calculator').dataset;
  const prices={low:Number(low),high:Number(high),tray:Number(tray)};
  const dollar=n=>'$'+n.toLocaleString('en-US');
  const range=(a,b)=>a===b?dollar(a):dollar(a)+'–'+dollar(b);
  function line(label,detail,amount,cls=''){
    const row=ui('div','estimate-row '+cls);
    const description=ui('div','');
    description.append(ui('strong','heavy',label),ui('small','',detail));
    row.append(description,ui('b','estimate-price heavy',amount));
    return row;
  }
  function updateEstimate(){
    const n=guests.valueAsNumber,t=trays.valueAsNumber;
    const slices=Number($('input[name="hunger"]:checked').value);
    const plan=partyPlan(n,slices,t,prices);
    $('#subtract').disabled=!(n>1);
    $('#tray-minus').disabled=!(t>0);
    const suggested=Math.ceil(n/6);
    feed.disabled=!partyPlan(n,slices,0,prices);
    feed.textContent=feed.disabled?'Enough for everyone':('Serve everyone · '+suggested+(suggested===1?' tray':' trays'));
    if(!plan){
      result.textContent=feed.disabled?'Enter a whole number of guests, starting at 1.':'Enter a whole number of trays, starting at 0.';
      return;
    }
    const quantity=(count,label)=>count+' '+label+(count===1?'':'s');
    result.replaceChildren(
      ui('div','crew-count',quantity(n,'guest')+' · '+slices+' slices each'),
      line(quantity(plan.pies,'pie'),range(prices.low,prices.high)+' each · '+plan.slices+' slices',range(plan.low,plan.high)),
      line(quantity(t,'salad tray'),dollar(prices.tray)+' each'+(t?' · Serves about '+t*6:''),dollar(plan.salad)),
      line('Estimated total','Before tax and delivery',range(plan.low+plan.salad,plan.high+plan.salad),'estimate-total')
    );
  }
  function counter(input,minus,plus){
    for(const [id,step] of [[minus,-1],[plus,1]]) {
      $(id).onclick=()=>{
        const min=Number(input.min);
        input.value=Math.max(min,Math.floor(input.valueAsNumber||0)+step);
        updateEstimate();
      };
    }
  }
  counter(guests,'#subtract','#add');
  counter(trays,'#tray-minus','#tray-plus');
  feed.onclick=()=>{trays.value=Math.ceil(guests.valueAsNumber/6);updateEstimate()};
  $('.calculator').addEventListener('input',updateEstimate);
  window.addEventListener('pageshow',updateEstimate);
  $('.calculator').hidden=false;
  updateEstimate();
}

const key = 'sb_publishable_-9xB4s1eaK1Pqxu_nec-Bw_7dcqxLAi';
const formAPI = 'https://c--71d920d0-7015-4e88-a4d4-eb35fd2b380e-prod.lovable.cloud/rest/v1/rpc/';
const intake = document.querySelector('form.psb-form');
if (intake && window.crypto?.randomUUID) {
  const response = intake.nextElementSibling;
  const submit = intake.querySelector('button[type="submit"]');
  const label = submit.textContent;
  const kind = intake.dataset.kind;
  const resume = intake.elements.namedItem('resume');
  const removeResume = intake.querySelector('.remove-resume');
  if (resume) {
    resume.addEventListener('change',()=>{
      const file=resume.files[0];
      removeResume.hidden=!file;
      resume.setCustomValidity(file && (!/\.pdf$/i.test(file.name) || !file.size || file.size>5*1024*1024)
        ? 'Choose a PDF up to 5 MB, or remove the résumé to apply without it.' : '');
      if (!resume.validity.valid) resume.reportValidity();
    });
    removeResume.addEventListener('click',()=>{
      resume.value='';
      resume.setCustomValidity('');
      removeResume.hidden=true;
      requestId=crypto.randomUUID();
      resume.focus();
    });
  }
  const date = intake.elements.namedItem('date');
  if (date) date.min = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date());
  let requestId = crypto.randomUUID();
  intake.addEventListener('input', e => {
    e.target.setCustomValidity('');
    requestId = crypto.randomUUID();
  });
  intake.addEventListener('submit',async e => {
    e.preventDefault();
    if (submit.disabled) return;
    const data = Object.fromEntries(new FormData(intake));
    const file=resume?.files[0];
    delete data.resume;
    for (const [field,raw] of Object.entries(data)) {
      const input = intake.elements.namedItem(field);
      data[field] = raw.trim();
      if (input.required && !data[field]) input.setCustomValidity('Please fill out this field.');
      if (field==='phone' && raw.replace(/\D/g,'').length<7) input.setCustomValidity('Enter a phone number including the area code.');
    }
    if (!intake.reportValidity()) return;
    submit.disabled=true;
    submit.textContent='Sending…';
    response.textContent='';
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),file?90000:20000);
    try {
      const headers={apikey:key,Authorization:'Bearer '+key};
      const payload={...data,kind,request_id:requestId};
      let url=formAPI+'psb_submit',body;
      if (kind==='careers') {
        url='https://ozsdzcslicalkgbzwozo.supabase.co/functions/v1/psb-apply';
        body=new FormData();
        body.append('payload',JSON.stringify(payload));
        if(file) body.append('resume',file,'resume.pdf');
      } else {
        headers['Content-Type']='application/json';
        body=JSON.stringify({payload});
      }
      const res=await fetch(url,{method:'POST',credentials:'omit',signal:controller.signal,headers,body});
      if (file && [400,413,415,422].includes(res.status)) {
        response.textContent='Check your details and choose a valid PDF up to 5 MB, or remove the résumé and submit without it.';
        return;
      }
      if (!res.ok || (await res.json())?.ok!==true) throw Error('Not confirmed');
      intake.reset();
      intake.hidden=true;
      response.textContent=kind==='careers'?'Thanks! We received your application.':'Thanks! We received your request. Expect a reply within 48 hours. Your event is not booked yet.';
    } catch {
      response.textContent='We couldn’t confirm your submission. Check your details and try again.';
    } finally {
      clearTimeout(timer);
      submit.disabled=false;
      submit.textContent=label;
      response.focus();
    }
  });
  intake.hidden=false;
}

// The real price stays readable until the handwritten artwork loads.
for (const tape of document.querySelectorAll('.product-price[data-price],.price-tag[data-price]')) {
  const amount=tape.dataset.price;
  if (!['35','45','60'].includes(amount)) continue;
  const ink=new Image();
  ink.onload=()=>{
    tape.style.setProperty('--writing','url("'+ink.src+'")');
    tape.classList.add('ink-ready');
  };
  ink.src=new URL('assets/ink-price-'+amount+'.svg',document.currentScript.src).href;
}

const signupForm=document.querySelector('form[data-signup]');
if(signupForm){
  const section=signupForm.closest('.drop-list');
  const message=section.querySelector('[role=status]');
  const button=signupForm.querySelector('button');
  const consent=signupForm.elements.namedItem('consent');
  let joining=false;
  const syncButton=()=>{button.disabled=joining || !consent.checked;};
  consent.addEventListener('change',syncButton);
  window.addEventListener('pageshow',syncButton);
  signupForm.addEventListener('reset',()=>queueMicrotask(syncButton));
  syncButton();
  signupForm.addEventListener('submit',async event=>{
    event.preventDefault();
    if(joining || !consent.checked || !signupForm.reportValidity())return;
    const form=new FormData(signupForm);
    const payload={email:form.get('email').trim(),source:signupForm.dataset.signup,
      consent:form.has('consent'),website:form.get('website')};
    joining=true;
    syncButton();
    button.textContent='Joining…';
    message.textContent='';
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try{
      const res=await fetch(formAPI+'psb_subscribe',{method:'POST',credentials:'omit',
        headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify({payload}),signal:controller.signal});
      if(!res.ok || (await res.json())?.ok!==true)throw Error('Signup failed');
      signupForm.reset();
      signupForm.hidden=true;
      message.textContent='Thanks for signing up for PSB news and merch drops!';
    }catch{
      message.textContent='We couldn’t confirm your signup. Check your email address and try again.';
    }finally{
      clearTimeout(timeout);
      joining=false;
      syncButton();
      button.textContent='Sign me up';
      message.focus();
    }
  });
  section.hidden=false;
}
