// Rebuild static PSB pages with Node. No third-party packages or network access.
import './lettering.mjs';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const root = fileURLToPath(new URL('../',import.meta.url));
const home = readFileSync(join(root,'index.html'),'utf8');
const extract = pattern => home.match(pattern)[0];
const data = id => JSON.parse(home.split('id="'+id+'">')[1].split('</script>')[0]);
const menu = data('menu-data'), images = data('image-data');
const order = 'order/index.html';
const square = 'https://curbyourpickup.square.site/s/order?location=2TSFGRBJPWWXM';
const areas = {
  "pies": "7ID6QABG6BXZEAMC47BWC5CO",
  "special": "NBU3I4PQ44DZN6JVUGNRLOP2",
  "dips": "TBWT52RFRAXMONTTLIHHAJOU",
  "salads": "PSAY5RNSVTCA4ZXZSNSVLLYU",
  "can": "GSRI55ZP5CHYM7DLKLRBKAYX",
  "glass": "DM4Z2NR623WDV6SSKMOMUUBJ",
  "merch": "SQXGVKJKTK4RDNCBTGRYRBWZ",
  "wine": "OMLLY233SEWKYMSOIZOPAOLC",
  "beer": "6OTRDYTOCWCK4LPIPMHRNIIB"
};
const aisle = id => square+'#'+areas[id];
const shop = 'https://www.pizzasupremebeing.com';
const instagram = 'https://www.instagram.com/pizzasupremebeing/';
const map = extract(/https:\/\/www.google.com\/maps\/[^"]+/);
const caesarNote = "* Consuming raw or undercooked meats, eggs or mayonnaise may increase your risk of foodborne illness.";
const escape = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const money = n => n==null?'—':typeof n==='string'?n:'$'+(Number.isInteger(n)?n:n.toFixed(2));
const local = name => name+'/index.html';
const checks = '<div class="checks custom" aria-hidden="true"></div>';
const stars = '<span class="spark s1" aria-hidden="true"></span><span class="spark s2" aria-hidden="true"></span><span class="spark s3" aria-hidden="true"></span>';
const slizSticker = extract(/<img class="sliz-sticker"[^>]*>/);
const btn = (href,label,cls='') => `<a class="btn${cls?' '+cls:''}" href="${href}">${label}</a>`;
const sign = (id,label) => `<span class="sign sign-${id}"><img src="assets/ink-${id}.svg" alt="${escape(label)}"></span>`;
const ink = (label,cl='') => `<h1 class="headline cooper${cl ? ' '+cl : ''}">${label}</h1>`;
const nav = extract(/<header>[\s\S]+?<\/header>/);
const foot = extract(/<footer>[\s\S]+?<\/footer>/);
const icon = extract(/<link rel="icon".*?>/);
const modal = extract(/<dialog[\s\S]+?<\/dialog>/);
const tones = extract(/<svg class="tape-tones"[\s\S]+?<\/svg>/);
const menuData = extract(/<script type="application\/json" id="menu-data">[\s\S]*?id="image-data">[\s\S]*?<\/script>/);
const ids = menu.map(([name])=>name.toLowerCase().replaceAll(' ','-'));
const sections = parent => menu.map((group,i)=>i).filter(i=>menu[i][4]?.parent===parent);
const mainSections = sections();
const dishTitle = (i,name) => menu[i][4]?.item?.replace('{flavor}',name) || name;

function page(route,title,description,content) {
 const [section] = route.split('/');
 const up = '../'.repeat(route.split('/').length);
 const here = section === route ? 'page':'location';
 const common = html => html.replaceAll('href="#top"','href="index.html"')
  .replaceAll('href="#menu"','href="menu/index.html"')
  .replaceAll('href="#accolades"','href="index.html#accolades"')
  .replaceAll('href="'+local(section)+'"','aria-current="'+here+'" href="'+local(section)+'"');
 const rendered = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#74bcf6">
<title>${escape(title)} | Pizza Supreme Being</title>
<meta name="description" content="${escape(description)}">
<meta property="og:title" content="${escape(title)} | Pizza Supreme Being">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="https://teovesselarchive.github.io/psb/assets/social.jpg?v=sliz">
${icon}
<link rel="stylesheet" href="${up}style.css?v=11">
<link rel="stylesheet" href="${up}pages.css?v=11">
<script defer src="${up}loading.js?v=1"></script>
</head>
<body class="inside ${section}-page" id="top">
${route==='menu'?tones:''}
<a class="skip" href="#main">Skip to content</a>
${common(nav)}
<main id="main" tabindex="-1">
${content}
</main>
${checks}
${common(foot)}
${route==='menu'?modal+'\n'+menuData:''}
<script src="${up}access.js?v=2"></script>
<script src="${up}shop.js?v=9"></script>
<script src="${up}pages.js?v=5"></script>
</body>
</html>`;
 const dest = join(root,local(route));
 mkdirSync(dirname(dest),{recursive:true});
 const html = rendered.replace(/href="((?:(?:merch|menu|visit|catering|careers|accessibility|order|cart|home)\/(?:(?:p\/)?[^/]+\/)?)?index\.html)/g,'href="'+up+'$1')
  .replaceAll('"assets/','"'+up+'assets/');
 writeFileSync(dest,html.replace(/[ \t]+$/gm,'')+'\n');
}

function heading(title,sub,aside=''){
 return `<section class="page-top texture"><div class="wrap"><div>${ink(title)}${sub}</div>${aside}</div></section>${checks}`;
}

const menuLinks = mainSections.map(i=>`<a class="heavy" href="#${ids[i]}">${escape(menu[i][0])}</a>`).join('');
function dishCards(i) {
 const [, ,labels,rows,options={}] = menu[i];
 const grid = ids[i]==='pizza';
 const tag = options.parent?'h4':'h3';
 const cards = rows.map(([name,info,p1,p2,key,id,slice,,credit],j)=>{
  const anchor = credit?.id || key;
  const special = key==='al-pastor' || name===options.special;
  const choices = options.choices?.[key];
  const pic = grid && id ? `<span class="pizza-art"><img class="round" loading="${j<4?'eager':'lazy'}" width="500" height="500" src="${images[id]}" data-pie="${images[id]}" data-slice="${images[slice]}" alt=""><img class="name-tape" loading="lazy" src="${images['t-'+key]}" alt=""></span>`:'';
  return `<li><article class="dish"${anchor?` id="${escape(anchor)}"`:''}>
${pic}
<${tag} class="heavy">${escape(name)}${special?'<span class="special">Special</span>':''}</${tag}>
<div class="numbers heavy">${labels.map((l,k)=>(k?p2:p1)==null?'':`<span class="${k?'whole':'single'}">${l==='Price'?'':l+' '}${money(k?p2:p1)}</span>`).join('')}</div>
${credit?`<span class="dish-credit" id="credit-${i}-${j}">${escape(credit.label)}</span>\n`:''}${info?`<p>${escape(info)}</p>`:''}
${choices?`<ul class="dip-options" aria-label="Dipping sauces">${choices.map(dip=>`<li>${escape(dip)}</li>`).join('')}</ul>\n`:''}<button type="button" class="dish-expand" data-group="${i}" data-item="${j}" aria-label="View details for ${escape(dishTitle(i,name))}"${credit?` aria-describedby="credit-${i}-${j}"`:''} aria-haspopup="dialog" hidden><span aria-hidden="true">+</span></button>
</article></li>`;
 });
 if(!cards.length) return '';
 const splitAt=grid?rows.findIndex(row=>row[2]==null):-1;
 return `<ul class="${grid?'pizza-grid':'food-list'}">${(splitAt<0?cards:cards.slice(0,splitAt)).join('\n')}</ul>
${splitAt<0?'':`<h3 class="extras-title heavy">Whole pies only</h3><ul class="food-list">${cards.slice(splitAt).join('\n')}</ul>`}`;
}

function items(i) {
 const [title,note]=menu[i], id=ids[i], children=sections(title);
 const sides={
  pizza:'<div class="size-picker" role="group" aria-label="Pizza photos" hidden><button type="button" aria-pressed="true">Whole pies</button><button type="button" aria-pressed="false">Slices</button></div>',
  squares:btn('tel:+19169175559','Call for a Pan'),
  drinks:'<span class="soda-cutouts" aria-hidden="true"><img loading="lazy" alt="" src="assets/grape.webp"><img loading="lazy" alt="" src="assets/gatorade.webp"><img loading="lazy" alt="" src="assets/squirt.webp"></span>'
 };
 const wingArt=`<div class="wing-art" aria-hidden="true">${stars}<img src="${images[30]}" width="660" height="660" loading="lazy" alt="">${sign('wings','Flats + Drums')}</div>`;
 return `<section class="menu-section" id="${id}" aria-labelledby="${id}-title">
<div class="group-intro"><div><h2 id="${id}-title">${escape(title)}</h2><p>${escape(note)}</p></div>
${sides[id]||''}</div>
${id==='wings'?wingArt:''}${dishCards(i)}
${children.length?`<div class="menu-subsections">${children.map(k=>`<section id="${ids[k]}" aria-labelledby="${ids[k]}-title">
<h3 class="cooper" id="${ids[k]}-title">${escape(menu[k][0])}</h3>
${dishCards(k)}</section>`).join('\n')}</div>`:''}
${id==='drinks'?`<div class="jump-links"><a href="${aisle('beer')}">Today’s beer</a><a href="${aisle('wine')}">Today’s wine</a></div>`:''}
${id==='salads'?`<p class="footnote" id="allergy">${caesarNote}</p>`:''}
</section>`;
}

const fullMenu = `<div class="menu-paper">
 <nav class="menu-jump" aria-label="Menu categories"><div class="wrap">${menuLinks}</div></nav>
 <div class="wrap all-food">${mainSections.map(items).join('\n')}
 <div class="center-links">${btn(order,'Order Online')}${btn(local('catering'),'Catering','white')}<a href="#top" class="inline heavy">Back to top</a></div>
 </div></div>`;

// Rebuild both views from the same dish rows. Keep the hero images first in the load queue.
const menuRegion = /<!-- full-menu -->[\s\S]*?<!-- \/full-menu -->/;
if(!menuRegion.test(home)) throw new Error('Missing homepage full-menu markers');
const homeMenu = `<!-- full-menu -->
<section id="menu" tabindex="-1" class="inside home-menu" aria-labelledby="menuheading">
<div class="wrap menu-top">
  <h2 id="menuheading">The Menu</h2>
  <svg class="menu-doodle" viewBox="0 0 154 104" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6">
    <g transform="rotate(-7 73 52)">
      <path fill="var(--green)" d="M23 70 99 14c13 3 31 29 28 53l-17 4-1 10c-2 8-8 7-9 1l-1-12-31 1c-6 0-5 9-8 10-4 2-7-2-8-7l-10 1-2 13c-1 9-9 6-9 1V75l-8 1q-6-2 0-6Z"/>
      <path fill="white" d="M21 69 96 10q27 15 27 54c-12 3-22-3-29 0-8 5-11-4-18-2l-25 5c-12 3-20 0-30 2Z"/>
      <path fill="var(--green)" d="M92 18q-9-5-1-12c8-7 21 3 26 9q6 1 7 9c8 4 9 15 10 21 8 15-4 27-14 20-6-5-3-9-7-15-3-5-2-12-9-15-6-5-4-12-12-17Z"/>
      <path d="M99 11q7 1 10 8m14 18 3 5m-1 12 1 4M80 45q6 0 8 4m-35 9 3-2" stroke-width="3"/>
      <g fill="currentColor" stroke="none">
        <ellipse cx="91" cy="31" rx="8" ry="7"/><ellipse cx="69" cy="53" rx="8" ry="6"/><ellipse cx="102" cy="54" rx="9" ry="6"/>
        <path d="M15 21q3 14 13 14-11 1-13 16Q13 36 3 36q10-1 12-15ZM142 57q2 13 11 13-9 1-11 14-1-13-10-13 9-2 10-14Z"/>
      </g>
      <path d="m34 15 6 10m12-17 2 13m16-8-4 7"/>
    </g>
  </svg>
</div>
${fullMenu.replaceAll('loading="eager"','loading="lazy"')}
</section>
<!-- /full-menu -->`;
writeFileSync(join(root,'index.html'),home.replace(menuRegion,()=>homeMenu));

page('menu','Pizza Menu in Sacramento','Explore our sourdough pizzas by the pie or slice, focaccia squares, wings, salads, soft serve and dips. See prices and order online.',
 heading('The Menu',`<p>Whole pies online. Slices at the counter. When the dough goes, so do we.</p>`,
 `<div class="menu-art" aria-hidden="true">${stars}<img class="big-pie" src="assets/heatwave.webp" alt=""><img class="menu-label" src="assets/tape-heatwave.webp" alt=""></div>`)+fullMenu);

function textItems(i) {
 const [, ,labels,rows,options={}] = menu[i];
 if (!rows.length) return '';
 return `<dl>${rows.map(([dish,desc,a,b,key,,,,credit])=>{
  const prices=labels.map((label,index)=>(index?b:a)==null?'':(label==='Price'?'':label==='Pie'?'Whole pie ':label+' ')+money(index?b:a)).filter(Boolean).join(' · ');
  const details=[desc,options.special===dish?'Special':'',credit?.label,...(options.choices?.[key]||[])].filter(Boolean);
  return `<dt class="heavy">${escape(dish)}</dt><dd>${prices}${details.map(x=>'<br>'+escape(x)).join('')}</dd>`;
 }).join('\n')}</dl>`;
}
const txtMenu = mainSections.map(i=>{
 const [name,note]=menu[i];
 return `<section id="text-${ids[i]}"><h3 class="cooper">${escape(name)}</h3><p>${escape(note)}</p>
${textItems(i)}
${sections(name).map(k=>`<h4 class="cooper" id="text-${ids[k]}">${escape(menu[k][0])}</h4>${textItems(k)}`).join('\n')}
${ids[i]==='salads'?'<p class="footnote">'+caesarNote+'</p>':''}</section>`;
}).join('\n');

page('accessibility','Accessibility and Text Menu','Get help with an order, contact the Sacramento shop and read the complete Pizza Supreme Being menu in plain text.',
 `<section class="access-top texture"><div class="wrap reading">
 ${ink('Accessibility')}
 <div class="jump-links"><a href="#text-menu">Skip to the text menu</a></div>
 <div class="access-inner" hidden>
  <fieldset><legend class="heavy">Display settings</legend>
   <label>Higher contrast<input type="checkbox" data-pref="contrast"></label>
   <label>Underline links<input type="checkbox" data-pref="underline"></label>
   <label>Reduce motion<input type="checkbox" data-pref="motion" aria-describedby="motion-info"></label>
  </fieldset>
  <p id="motion-info">Reduce motion turns off decorative animations. In River City Roll, the scenery stays still and the course moves more slowly.</p>
 </div>
 <h2>Need a hand?</h2>
 <p>Call the shop for help reading the menu or placing an order. We’re at 1425 14th St, Suite C, Sacramento, open daily from 11 AM to 9:30 PM or until we sell out of dough.</p>
 <div class="jump-links"><a href="tel:+19169175559">(916) 917-5559</a><a href="mailto:info@pizzasupremebeing.com">info@pizzasupremebeing.com</a></div>
 <h2>Accessibility statement</h2>
 <p>We want everyone to be able to browse the menu, plan a visit and order pizza. Our goal for this site is to meet the <a class="inline" href="https://www.w3.org/TR/WCAG22/">Web Content Accessibility Guidelines (WCAG) 2.2, Level AA</a>.</p>
 <p>Use Tab to move between controls and Escape to close a dialog. You can print the menu using your browser’s Print command.</p>
 <p>Checkout and catering requests open on separate sites. If you get stuck anywhere, <a class="inline" href="mailto:info@pizzasupremebeing.com?subject=Website%20accessibility">email us about an accessibility issue</a> or call the shop. Please tell us which page you were on, what you were trying to do and how we can help.</p>
 </div></section>
 ${checks}
 <div class="white-page"><div id="text-menu" tabindex="-1" class="wrap reading">
 <div class="heading-line"><h2>Text menu</h2></div>
 <nav class="jump-links" aria-label="Text menu sections">${menuLinks.replaceAll('href="#','href="#text-')}</nav>
 ${txtMenu}
 <div class="center-links">${btn(order,'Order Online')}<a class="inline heavy" href="#text-menu">Back to menu</a></div>
 </div></div>`);

const cateringURL=shop+'/catering#block-67688c353774c94dc59e';
page('catering','Pizza Catering in Sacramento','Plan a party with 20-inch sourdough pizzas and salads. Estimate quantities for your group and request catering from Pizza Supreme Being.',
 `<section class="cover texture"><div class="wrap split">
 <div>${ink('Catering')}<p>Five pies gets the party started. Each 20″ sourdough pizza comes in eight big slices. Figure about four people to a pie.</p>
 <div class="pair">${btn('#plan','Plan Your Order')}${btn('#request','Request Catering','white')}</div></div>
 <div class="pie-pile" aria-hidden="true">${stars}<img src="assets/cheese.webp" alt=""><img src="assets/gourmet-veggie.webp" alt=""><img src="assets/pepperoni.webp" alt="">${sign('party','Pizza party?')}</div>
 </div></section>${checks}
 <div class="white-page"><section class="wrap planning" id="plan" aria-labelledby="plan-title">
 <div class="math"><h2 id="plan-title">Party math</h2>
 <p>Two slices per person is a good place to start. Got a few crust fiends on the guest list? Bump it up to three.</p>
 <div class="calculator" hidden>
 <label for="guests" class="heavy">How many people?</label>
 <div class="stepper"><button type="button" aria-label="One fewer guest" id="subtract">−</button><input inputmode="numeric" type="number" min="1" step="1" required id="guests" aria-describedby="estimate" value="24"><button type="button" aria-label="One more guest" id="add">+</button></div>
 <fieldset><legend class="heavy">Slices per person</legend>
 <div class="switches"><label><input type="radio" name="hunger" value="2" checked>2 slices</label><label><input type="radio" name="hunger" value="3">3 slices</label></div></fieldset>
 <fieldset class="delivery-type"><legend class="heavy">How will you get it?</legend>
 <div class="switches"><label><input type="radio" name="fulfillment" value="Pickup" checked>Pickup</label><label><input type="radio" name="fulfillment" value="Delivery">Delivery</label></div>
 <small>Delivery requires a $500 minimum catering order.</small></fieldset>
 <details class="mix"><summary>Choose your pies</summary>
 <p>Pick one flavor or split the order between two. If there’s an extra pie, it goes to your first pick.</p>
 ${[1,2].map(num=>`<label class="heavy" for="flavor${num}">${num===1?'First pick':'Second pick'}</label><select id="flavor${num}"><option value="">${num===1?'Decide later':'Just one flavor'}</option>${menu[0][3].filter(row=>row[2]!=null).map(row=>`<option value="${escape(row[0])}">${escape(row[0])}</option>`).join('')}</select>`).join('')}
 </details>
 <label class="salad"><input type="checkbox" id="salad"> Add salad for the group</label>
 <label id="salad-type" hidden>Salad choice<select id="variety"><option>Caesar</option><option>Wedge</option><option>Seasonal grain</option></select></label>
 </div>
 <p>Caesar, wedge or seasonal grain salad costs $78 per tray. A tray feeds about six people.</p>
 <a class="inline heavy" href="menu/index.html#pizza">Check out the pies</a>
 </div>
 <div class="ticket" id="request">${slizSticker}<h3 class="heavy">Your pizza plan</h3>
 <div id="estimate" aria-live="polite" aria-atomic="true"><p>20 people, 5 pies, 40 slices.</p></div>
 <button type="button" id="copy-plan" hidden>Copy plan</button><span role="status" id="copied"></span>
 <p class="request-note">Copy your plan into the Message field on our form. Add your contact info, address, event date and Pacific time. We’ll send a quote within 48 hours.</p>
 ${btn(cateringURL,'Open Request Form')}<small class="helper">Please send catering questions through the form so the shop phone stays free.</small>
 </div></section></div>`);

function framed(src,alt,label,link) {
 return `<figure class="portrait-photo">${link?'<a href="'+link+'">':''}<img class="picture" src="assets/${src}.webp" alt="${alt}">${link?'</a>':''}${label}</figure>`;
}
const contact = '<a class="heavy inline" href="tel:+19169175559">(916) 917-5559</a>';
const questions = [
 ['Can I order a slice ahead?',`Slices are first come, first served at the counter. Want to order ahead? <a href="${order}">Order a whole pie online</a>.`],
 ['How do I get a whole square pie?',`Call ${contact} at least 24 hours in advance for a whole focaccia pan. For a single square, come by the shop.`],
 ['What happens if you sell out?',`When the dough runs out, we close up for the day. If you’re coming from across town late, give the shop a call before heading over.`],
 ['Feeding a group?',`Five pies or more? <a href="catering/index.html#plan">Plan your order</a> and use our catering form for requests.`]
];
page('visit','Visit Us at 14th and O','Directions, shop hours and the phone number for Pizza Supreme Being in downtown Sacramento. Stop by for a slice at 14th and O.',
 `<section class="cover texture"><div class="wrap split">
 <div>${ink('14th &amp; O')}
 <address>1425 14th St, Suite C<br>Sacramento, CA 95814</address>
 <p><strong>Daily, 11 AM – 9:30 PM</strong><br>We close early if we sell out of dough.</p>
 <div class="pair">${btn(map,'Get Directions')}${btn('tel:+19169175559','(916) 917-5559','white')}</div>
 </div>
 ${framed('instagram-store','Wings and dipping sauce outside Pizza Supreme Being’s front window on 14th Street',sign('sacramento','Sacramento, CA'))}
 </div></section>${checks}
 <div class="white-page"><section class="wrap visit-info"><div>
 <h2>At the shop</h2><p>Grab a slice and a cold beer. Split some wings. Save room for a swirl of soft serve.</p>
 <a href="menu/index.html" class="inline heavy">See the menu</a></div>
 <div class="questions">${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}</div>
 </section>
 <div class="wrap shop-strip">
 ${[['Dgg5bmHAx1p','Al Pastor slice'],['DgnIQYespGs','Chicken wings'],['DgqHu2HvUBe','Zio Trio square']].map(([post,label])=>`<a href="${instagram}p/${post}/"><img loading="lazy" src="assets/instagram-${post}.webp" alt="${label} on Instagram"></a>`).join('')}
 </div><div class="center-links"><a class="heavy inline" href="${instagram}">@pizzasupremebeing</a></div></div>`);

const jobs = [
 ['Baker & pizza maker','Start with the dough. Bake bread, stretch pies and run the oven through the rush.'],
 ['Dishwasher & prep','Help get ingredients ready for service and keep clean pans, plates and tools moving through the kitchen.'],
 ['Cashier & food runner','Talk people through today’s slices, take orders at the counter and get hot pies to the right hands.']
];
const apply = 'mailto:work@pizzasupremebeing.com?subject='+encodeURIComponent('Pizza Supreme Being job application');
page('careers','Careers in Sacramento','Learn about kitchen and counter jobs at Pizza Supreme Being and email a résumé with three references to the team.',
 `<section class="cover texture"><div class="wrap split"><div>
 ${ink('Careers')}<p>We’re an independent pizza shop at 14th &amp; O. If you like working with your hands, learning from the person next to you and eating pizza, we’d love to hear from you.</p>
 ${btn('#apply','How to Apply')}</div>
 ${framed('instagram-Dgg5bmHAx1p','Al Pastor slice on a blue tray',sign('crew','Join the crew'))}
 </div></section>${checks}
 <div class="white-page"><section class="wrap jobs"><h2>Inside PSB</h2>
 <p>We offer flexible schedules, a 401(k) and a chance to learn every day. And yes, there’s pizza.</p>
 <div class="role-list">${jobs.map(([name,desc])=>`<article><h3 class="heavy">${name}</h3><p>${desc}</p></article>`).join('')}</div>
 </section></div>
 <section class="apply" id="apply"><div class="wrap">
 <div><h2>Say hello</h2><p>Email your résumé and three references to <a href="${apply}">work@pizzasupremebeing.com</a>. Let us know which role you’re interested in.</p></div>
 ${btn(apply,'Apply by Email','white')}</div></section>`);

const photos = ['sliz-charm','sliz','jersey','dad-hat','jersey-back','jersey-detail'].map(key=>'assets/'+key+'.webp');
const products = [
 {name:'SLIZ Bag Charm Plush',slug:'sliz-bag-charm-plush',price:35,photos:[[0,'SLIZ bag charm plush']],copy:'A little slice with a big attitude. Clip SLIZ to your bag and take a piece of PSB with you.'},
 {name:'SLIZ Pizza Plushie',slug:'sliz-pizza-plushie',price:45,photos:[[1,'SLIZ pizza plushie']],copy:'Meet the softest slice in the shop. SLIZ looks tough, but this one’s a big softie.'},
 {name:'City of Trees Cropped Jersey',slug:'psb-city-of-trees-jersey',price:60,photos:[[2,'Front of the City of Trees jersey'],[4,'Back of the City of Trees jersey'],[5,'City of Trees jersey size chart']],copy:'A loose, boxy soccer jersey with a cropped hem, raglan sleeves and Sacramento camo. Number 14 is for the block we call home.',note:'Select your size in the shop. All jersey sales are final.'},
 {name:'PSB Dad Hat',slug:'psb-dad-hat',price:35,photos:[[3,'Black PSB dad hat with red embroidery']],copy:'Black cap, red embroidery and a relaxed fit. Dial it in with the adjustable metal buckle at the back.'}
];
const pickupIDs = ['MGUKVFJRMBMO4WMOWK7N6MVV','X6KSGWGWZ6TRGSPHKK4IWMW2','6UVFBTPRGM6UBASVP7ABID7C','PCHYPPDPHFDL47245RNOE5UH'];
products.forEach((p,i)=>{
 p.type=['plushie','plushie','jersey','hats'][i];
 p.pickup=square+'&item='+pickupIDs[i]+'#'+areas.merch;
 p.photo=photos[p.photos[0][0]];
});
const productPath = p => 'merch/p/'+p.slug;
const cart = '<a class="cart-link heavy" href="cart/index.html">Merch cart <span data-count></span></a>';
const gallery = (items) => `<ul class="products">${items.map(p=>`
<li><a href="${local(productPath(p))}"><div class="product-shot"><img class="shop-img" src="${photos[p.photos[0][0]]}" alt=""><span class="price-tag" data-price="${p.price}">${money(p.price)}</span></div>
<div class="product-name heavy">${p.name}</div></a></li>`).join('')}</ul>`;
const shelves = [['merch','All merch'],['merch/plushie','Plushies'],['merch/jersey','Jersey'],['merch/hats','Hats']];
for (const [route,label] of shelves){
 const visible = route==='merch'?products:products.filter(p=>route==='merch/'+p.type);
 const bar = shelves.map(([slug,text])=>`<a class="heavy" ${route===slug?'aria-current="page" ':''}href="${local(slug)}">${text}</a>`).join('');
 page(route,route==='merch'?'Merch':label+' • Merch','Shop PSB hats, jerseys and plushies for pickup in Sacramento or shipping from the merch store.',
 heading(route==='merch'?'Merch':label,`<div class="jump-links">${cart}</div>`, `<div class="merch-art" aria-hidden="true">${stars}${slizSticker}${sign('shop','Pizza forever')}</div>`)+
 `<div class="white-page racks"><div class="wrap">
 <nav class="shelves" aria-label="Merch categories">${bar}</nav>
 ${visible.length===1?`<div class="single-shelf">${gallery(visible)}<div><h2>${visible[0].name}</h2><p>${visible[0].copy}</p>${btn(local(productPath(visible[0])),route==='merch/jersey'?'Details & sizing':'View hat')}</div></div>`:gallery(visible)}
 <div class="center-links"><a class="inline heavy" href="${instagram}">Follow for new drops</a></div></div></div>`);
}
const jerseyGuide = `<details class="size-guide"><summary class="heavy">Jersey measurements in inches</summary>
 <p>Measure across the chest just below the armholes, down the center back from the collar to the hem, and from the shoulder seam to the sleeve edge. Allow 0.6 inches either way.</p>
 <table><caption class="sr">Jersey measurements in inches</caption>
 <thead><tr><th scope="col">Size</th><th scope="col">Chest width</th><th scope="col">Back length</th><th scope="col">Sleeve length</th></tr></thead>
 <tbody>${[
  ['XS','24.8','22.4','8.7'],['S','25.6','23.2','9.1'],['M','26.4','24.0','9.4'],
  ['L','27.2','24.8','9.8'],['XL','28.0','25.6','10.2'],['2XL','29.1','26.4','10.6'],
  ['3XL','30.3','27.2','11.0'],['4XL','31.5','28.0','11.4'],['5XL','32.7','28.7','11.8']
 ].map(([size,chest,back,sleeve])=>`<tr><th scope="row">${size}</th><td>${chest}</td><td>${back}</td><td>${sleeve}</td></tr>`).join('')}</tbody></table>
 </details>`;
for (const p of products){
 const [lead,alt]=p.photos[0];
 page(productPath(p),p.name,p.copy,
 `<div class="wrap trail"><a class="heavy inline" href="merch/index.html">All merch</a>${cart}</div>
 <section class="wrap product-detail"><div>
 <div class="product-shot detail-shot"><img class="shop-img" id="main-img" src="${photos[lead]}" alt="${alt}"></div>
 ${p.photos.length>1?`<div class="angles" aria-label="Product views" role="group">${p.photos.map(([id,label],n)=>`<a href="${photos[id]}" data-label="${label}" aria-current="${n===0?'true':'false'}">${['Front','Back','Size chart'][n]}</a>`).join('')}</div>`:''}
 </div><div class="product-copy">
 <h1 class="cooper">${p.name}</h1><p class="product-price" data-price="${p.price}">${money(p.price)}</p>
 <p>${p.copy}</p>${p.note?'<p>'+p.note+'</p>':''}
 ${p.type==='jersey'?`<a class="inline heavy" href="${photos[5]}" target="_blank" rel="noopener">Open full size chart</a>${jerseyGuide}`:''}
 <div class="buy-options">
 ${btn(escape(p.pickup),'Pick up with pizza')}
 ${btn(shop+'/'+productPath(p),'Ship to me','white')}</div>
 <small>Pick up through Square or order shipping from the PSB merch store. Choose your final options and check out there.</small>
 <form class="save-item" data-slug="${p.slug}" hidden>
 ${p.type==='jersey'?'<label>Size<select name="size"><option>S</option><option>M</option><option>L</option><option>XL</option></select></label>':''}
 <label>Qty<input type="number" name="quantity" value="1" required min="1" max="99" inputmode="numeric"></label>
 <button class="heavy" type="submit">Save to list +</button>
 <span role="status"></span></form></div></section>
 ${checks}
 <section class="white-page related"><div class="wrap"><h2>More merch</h2>${gallery(products.filter(item=>item!==p))}</div></section>`);
}

page('cart','Merch Cart','Review your saved merch, check your shipping cart or pick up PSB gear with a pizza in Sacramento.',
 `<section class="cover texture basket-top"><div class="wrap">
 ${ink('Merch cart')}<p>Shopping for pickup or shipping? Each store has its own cart.</p>
 <div class="pair">${btn(shop+'/cart','Open shipping cart') }${btn(aisle('merch'),'Shop pickup on Square','white')}</div>
 </div></section>${checks}
 <div class="white-page"><div class="wrap saved">
 <section id="saved-list" hidden><h2>Your list</h2>
 <p>Keep your picks here while you shop. Open each item below and add it in the store to check out. Your list stays on this device.</p>
 <div class="saved-rows"></div><p class="heavy sum" aria-live="polite"></p></section>
 <div class="heading-line"><h2>Shop the collection</h2><a href="merch/index.html" class="inline heavy">All merch</a></div>
 ${gallery(products)}
 <script type="application/json" id="cart-data">${JSON.stringify(products.map(p=>({...p,ship:shop+'/'+productPath(p),url:'../'+local(productPath(p))})))}</script>
 </div></div>`);

// Square offers one product selector per drink, even when there are multiple flavors.
const onlineGroups = ['pizza','dips','salads','drinks'].map(id=>{
 const [name,,labels,rows]=menu[ids.indexOf(id)];
 const flavors=sections(name).filter(k=>menu[k][4].url);
 return `<section class="online-group" id="order-${id}"><h3 class="cooper">${id==='pizza'?'Whole pies':name}</h3>
 ${rows.filter(r=>r[7]).map(row=>{
 const amount=row[4]==='sausage-alla-vodka'?48:row[labels.length+1];
 return `<a href="${escape(row[7])}"><span>${escape(row[0])}${row[8]?'<small class="dish-credit">'+escape(row[8].label)+'</small>':''}</span><b>${money(amount)}</b></a>`
 }).join('')}
 ${flavors.map(k=>{
   const [drink,,,variants,options]=menu[k];
   return `<section class="online-flavors"><h4 class="heavy"><a href="${escape(options.url)}">${escape(drink)} <span>${money(variants[0][2])}</span></a></h4>
   <ul>${variants.map(row=>`<li>${escape(row[0])}</li>`).join('')}</ul><small>Choose your flavor on Square.</small></section>`;
 }).join('')}
 ${id==='drinks'?`<div class="jump-links"><a href="${aisle('beer')}">Beer</a><a href="${aisle('wine')}">Wine</a></div>`:''}</section>`;
});
const orderQA=[
 ['How does pickup work?','Pick a time on Square and check it before paying. If we need to move your pickup, we’ll contact you about a new time or a refund. Once the order is ready at the agreed time, we can’t refund it.'],
 ['Who delivers my order?','Square assigns an independent courier. The courier sets the fees and takes responsibility for handling and timing once the order leaves our shop. We recommend pickup. Delivery orders can’t be refunded, including late or missed deliveries.'],
 ['Can I change my order?','We can’t change a paid order. Review your pies, add-ons, pickup or delivery details and time before checkout.'],
 ['Can I order slices or squares?',`Come by the <a href="visit/index.html">slice counter</a> for individual slices and squares. For a whole focaccia pan, call ${contact} at least 24 hours ahead.`],
 ['Ordering for a crowd?',`Our <a href="catering/index.html">catering planner</a> starts at five pies. Send the crew your plan for a quote.`]
];
page('order','Order Pizza Online','Choose your whole pie, sides, salad or drink. See pickup and delivery information for Pizza Supreme Being in Sacramento.',
 `<section class="cover texture order-cover"><div class="wrap split"><div>
 ${ink('Order pizza')}<p>Pick up at 14th &amp; O or choose delivery on Square. Just want a slice? Come say hi at the counter.</p>
 <div class="pair">${btn(square,'Start an order')}${btn('#online','Pick a pie','white')}</div>
 <div class="jump-links"><a href="#ordering-faq">Pickup &amp; delivery FAQ</a></div></div>
 <div class="order-art" aria-hidden="true">${stars}<img src="assets/pepperoni-tray.webp" alt=""><img src="assets/grape.webp" alt=""></div>
 </div></section>${checks}
 <div class="white-page"><div class="wrap online" id="online"><h2>Order by item</h2>
 <p>Choose an item to customize it on Square. Online prices are shown below. The shop has a <a class="inline heavy" href="menu/index.html">bigger menu</a> at the counter.</p>
 <nav class="jump-links" aria-label="Order categories"><a href="#order-pizza">Pies</a><a href="#order-dips">Dips</a><a href="#order-salads">Salads</a><a href="#order-drinks">Drinks</a><a href="merch/index.html">Merch</a></nav>
 <div class="online-list">${onlineGroups.join('')}</div>
 <div class="center-links">${btn(square,'Open Square menu')}</div></div></div>
 <section class="wrap visit-info ordering" id="ordering-faq"><div><h2>Before you order</h2>
 <p>Check your time and location before you pay. For the shortest trip from oven to table, pick up at the shop.</p>
 <a href="https://curbyourpickup.square.site/" class="inline heavy">Full ordering policies</a></div>
 <div class="questions">${orderQA.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`);
const alias=join(root,'home','index.html');
mkdirSync(dirname(alias),{recursive:true});
writeFileSync(alias,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=../index.html"><title>Pizza Supreme Being</title></head><body><main><h1><a href="../index.html">Pizza Supreme Being</a></h1></main></body></html>\n');
