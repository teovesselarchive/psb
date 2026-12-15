// Rebuild static PSB pages with Node. No third-party packages or network access.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const root = fileURLToPath(new URL('../',import.meta.url));
const home = readFileSync(join(root,'index.html'),'utf8');
const extract = pattern => home.match(pattern)[0];
const data = id => JSON.parse(home.split('id="'+id+'">')[1].split('</script>')[0]);
const menu = data('menu-data'), images = data('image-data');
const order = 'https://curbyourpickup.square.site/';
const shop = 'https://www.pizzasupremebeing.com';
const instagram = 'https://www.instagram.com/pizzasupremebeing/';
const map = extract(/https:\/\/www.google.com\/maps\/[^"]+/);
const caesarNote = home.match(/id="allergy" hidden>(.*?)<\/p>/)[1];
const escape = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const money = n => '$'+(Number.isInteger(n)?n:n.toFixed(2));
const local = name => name+'/index.html';
const checks = '<div class="checks custom" aria-hidden="true"></div>';
const stars = '<span class="spark s1" aria-hidden="true"></span><span class="spark s2" aria-hidden="true"></span><span class="spark s3" aria-hidden="true"></span>';
const cat = '<img class="kitten" src="assets/laser-cat.webp" alt="">';
const btn = (href,label,cls='') => `<a class="btn${cls?' '+cls:''}" href="${href}">${label}</a>`;
const sign = (id,label) => `<span class="sign"><img src="assets/sign-${id}.svg" alt="${label}"></span>`;
const ink = (label,cl='') => `<h1 class="headline cooper${cl ? ' '+cl : ''}">${label}</h1>`;
const nav = extract(/<header>[\s\S]+?<\/header>/);
const foot = extract(/<footer>[\s\S]+?<\/footer>/);
const icon = extract(/<link rel="icon".*?>/);
const modal = extract(/<dialog[\s\S]+?<\/dialog>/);
const tones = extract(/<svg class="tape-tones"[\s\S]+?<\/svg>/);
const menuData = extract(/<script type="application\/json" id="menu-data">[\s\S]*?id="image-data">[\s\S]*?<\/script>/);
const ids = menu.map(([category])=>category.toLowerCase());

function page(route,title,description,content) {
 const [section] = route.split('/');
 const up = '../'.repeat(route.split('/').length);
 const here = section === route ? 'page':'location';
 const common = html => html.replaceAll('href="#top"','href="index.html"')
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
<meta property="og:image" content="assets/social.jpg">
${icon}
<link rel="stylesheet" href="${up}style.css">
<link rel="stylesheet" href="${up}pages.css">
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
<script src="${up}shop.js"></script>
<script src="${up}pages.js"></script>
</body>
</html>`;
 const dest = join(root,local(route));
 mkdirSync(dirname(dest),{recursive:true});
 const html = rendered.replace(/href="((?:(?:merch|menu|visit|catering|careers|accessibility)\/(?:p\/[^/]+\/)?)?index\.html)/g,'href="'+up+'$1')
  .replaceAll('"assets/','"'+up+'assets/');
 writeFileSync(dest,html.replace(/[ \t]+$/gm,'')+'\n');
}

function heading(title,sub,aside=''){
 return `<section class="page-top texture"><div class="wrap"><div>${ink(title)}${sub}</div>${aside}</div></section>${checks}`;
}

const menuLinks = menu.map(([name],i)=>`<a class="heavy" href="#${ids[i]}">${name}</a>`).join('');
function items(i) {
 const [title,note,labels,rows] = menu[i];
 const grid = i===0;
 const cards = rows.map(([name,info,p1,p2,key,id,slice],j)=>{
  const pic = grid ? `<span class="pizza-art"><img class="round" loading="${j<4?'eager':'lazy'}" width="500" height="500" src="${images[id]}" data-pie="${images[id]}" data-slice="${images[slice]}" alt=""><img class="name-tape" loading="lazy" src="${images['t-'+key]}" alt=""></span>`:'';
  return `<li><article class="dish">
${pic}
<h3 class="heavy">${escape(name)}${key==='al-pastor'?'<span class="special">Special</span>':''}</h3>
<div class="numbers heavy">${labels.map((l,k)=>`<span class="${k?'whole':'single'}">${l==='Price'?'':l+' '}${money(k?p2:p1)}</span>`).join('')}</div>
${info?`<p>${escape(info)}</p>`:''}
<button type="button" class="dish-expand" data-group="${i}" data-item="${j}" aria-label="View details for ${escape(name)}" aria-haspopup="dialog" hidden><span aria-hidden="true">+</span></button>
</article></li>`;
 }).join('\n');
 return `<section class="menu-section" id="${ids[i]}" aria-labelledby="${ids[i]}-title">
<div class="group-intro"><div><h2 id="${ids[i]}-title">${title}</h2><p>${escape(note)}</p></div>
${grid?'<div class="size-picker" role="group" aria-label="Pizza photos" hidden><button type="button" aria-pressed="true">Whole pies</button><button type="button" aria-pressed="false">Slices</button></div>':i===1?btn('tel:+19169175559','Call for a Pan'):''}</div>
<ul class="${grid?'pizza-grid':'food-list'}">${cards}</ul>
${i===3?`<p class="footnote" id="allergy">${caesarNote}</p>`:''}
</section>`;
}

page('menu','Pizza Menu in Sacramento','Explore our sourdough pizzas by the pie or slice, focaccia squares, wings, salads, soft serve and dips. See prices and order online.',
 heading('The Menu',`<p>Whole pies online. Slices at the counter. When the dough goes, so do we.</p>
 <div class="jump-links"><a href="accessibility/index.html#text-menu">Text menu</a><button type="button" class="print" hidden>Print menu</button></div>`,
 `<div class="menu-art" aria-hidden="true">${stars}<img class="big-pie" src="assets/heatwave.webp" alt=""><img class="menu-label" src="assets/tape-heatwave.webp" alt=""></div>`)+
 `<div class="menu-paper">
 <nav class="menu-jump" aria-label="Menu categories"><div class="wrap">${menuLinks}</div></nav>
 <div class="wrap all-food">${menu.map((g,i)=>items(i)).join('\n')}
 <div class="center-links">${btn(order,'Order Online')}${btn(local('catering'),'Catering','white')}<a href="#top" class="inline heavy">Back to top ↑</a></div>
 </div></div>`);

const txtMenu = menu.map(([name,note,labels,rows],i)=>`<section id="text-${ids[i]}"><h3 class="cooper">${name}</h3><p>${escape(note)}</p>
<dl>${rows.map(([dish,desc,a,b])=>`<dt class="heavy">${escape(dish)}</dt><dd>${labels.map((label,index)=>(label==='Price'?'':label==='Pie'?'Whole pie ':label+' ')+money(index?b:a)).join(' · ')}${desc?'<br>'+escape(desc):''}</dd>`).join('\n')}</dl>
${i===3?'<p class="footnote">'+caesarNote+'</p>':''}</section>`).join('\n');

page('accessibility','Accessibility and Text Menu','Get help with an order, contact the Sacramento shop and read the complete Pizza Supreme Being menu in plain text.',
 `<section class="access-top texture"><div class="wrap reading">
 ${ink('Accessibility')}<p>Need help reading the menu, ordering food or using our site? Call or email us. Tell us which page gave you trouble and how you’d like us to help.</p>
 <div class="jump-links"><a href="tel:+19169175559">(916) 917-5559</a><a href="mailto:info@pizzasupremebeing.com">info@pizzasupremebeing.com</a></div>
 <p>1425 14th St, Suite C, Sacramento, CA 95814<br>Daily from 11 AM to 9:30 PM, or until the dough runs out.</p>
 <div class="jump-links"><a href="#text-menu">Skip to the text menu ↓</a><a href="visit/index.html">Visit the shop</a></div>
 </div></section>
 ${checks}
 <div class="white-page"><div id="text-menu" class="wrap reading">
 <div class="heading-line"><h2>Text menu</h2><button type="button" class="btn print" hidden>Print menu</button></div>
 <nav class="jump-links" aria-label="Text menu sections">${menuLinks.replaceAll('href="#','href="#text-')}</nav>
 ${txtMenu}
 <div class="center-links">${btn(order,'Order Online')}<a class="inline heavy" href="#text-menu">Back to menu ↑</a></div>
 </div></div>`);

const cateringURL=shop+'/catering';
page('catering','Pizza Catering in Sacramento','Plan a party with 20-inch sourdough pizzas and salads. Estimate quantities for your group and request catering from Pizza Supreme Being.',
 `<section class="cover texture"><div class="wrap split">
 <div>${ink('Catering')}<p>Five pies gets the party started. Each 20″ sourdough pizza comes in eight big slices. Figure about four people to a pie.</p>
 <div class="pair">${btn('#plan','Plan Your Order')}${btn(cateringURL,'Request Catering','white')}</div></div>
 <div class="pie-pile" aria-hidden="true">${stars}<img src="assets/cheese.webp" alt=""><img src="assets/gourmet-veggie.webp" alt=""><img src="assets/pepperoni.webp" alt="">${sign('party','Pizza party?')}</div>
 </div></section>${checks}
 <div class="white-page"><section class="wrap planning" id="plan" aria-labelledby="plan-title">
 <div class="math"><h2 id="plan-title">Party math</h2>
 <p>Two slices per person is a good place to start. Got a few crust fiends on the guest list? Bump it up to three.</p>
 <div class="calculator" hidden>
 <label for="guests" class="heavy">How many people?</label>
 <div class="stepper"><button type="button" aria-label="One fewer guest" id="subtract">−</button><input inputmode="numeric" type="number" min="1" step="1" required id="guests" value="24"><button type="button" aria-label="One more guest" id="add">+</button></div>
 <fieldset><legend class="heavy">Slices per person</legend>
 <div class="switches"><label><input type="radio" name="hunger" value="2" checked>2 slices</label><label><input type="radio" name="hunger" value="3">3 slices</label></div></fieldset>
 <label class="salad"><input type="checkbox" id="salad"> Add salad for the group</label>
 </div>
 <p>Caesar, wedge or seasonal grain salad costs $78 per tray. A tray feeds about six people.</p>
 <a class="inline heavy" href="menu/index.html#pizza">Check out the pies →</a>
 </div>
 <div class="ticket">${cat}<h3 class="heavy">Your pizza plan</h3>
 <div id="estimate" aria-live="polite" aria-atomic="true"><p>20 people, 5 pies, 40 slices.</p></div>
 <button type="button" id="copy-plan" hidden>Copy plan</button><span role="status" id="copied"></span>
 <p class="request-note">Send us your guest count and the date through the catering form. Our crew will follow up about pricing and availability. Please use the form for catering questions so the phone stays free for the slice shop.</p>
 ${btn(cateringURL,'Open Catering Form')}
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
 ${framed('instagram-store','The sidewalk tables and front window at Pizza Supreme Being',sign('sacramento','Sacramento, CA'),instagram+'p/DgIsH07gdrP/')}
 </div></section>${checks}
 <div class="white-page"><section class="wrap visit-info"><div>
 <h2>At the shop</h2><p>Grab a slice and a cold beer. Split some wings. Save room for a swirl of soft serve.</p>
 <a href="menu/index.html" class="inline heavy">See the menu →</a></div>
 <div class="questions">${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}</div>
 </section>
 <div class="wrap shop-strip">
 ${[['Dgg5bmHAx1p','Al Pastor slice'],['DgnIQYespGs','Chicken wings'],['DgqHu2HvUBe','Zio Trio square']].map(([post,label])=>`<a href="${instagram}p/${post}/"><img loading="lazy" src="assets/instagram-${post}.webp" alt="${label} on Instagram"></a>`).join('')}
 </div><div class="center-links"><a class="heavy inline" href="${instagram}">@pizzasupremebeing ↗</a></div></div>`);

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
 ${framed('instagram-DgbW9CYBi0v','Gustavo working at Pizza Supreme Being',sign('crew','Join the crew'),instagram+'p/DgbW9CYBi0v/')}
 </div></section>${checks}
 <div class="white-page"><section class="wrap jobs"><h2>Inside PSB</h2>
 <p>We offer flexible schedules, a 401(k) and a chance to learn every day. And yes, there’s pizza.</p>
 <div class="role-list">${jobs.map(([name,desc])=>`<article><h3 class="heavy">${name}</h3><p>${desc}</p></article>`).join('')}</div>
 </section></div>
 <section class="apply" id="apply"><div class="wrap">
 <div><h2>Say hello</h2><p>Email your résumé and three references to <a href="${apply}">work@pizzasupremebeing.com</a>. Let us know which role you’re interested in.</p></div>
 ${btn(apply,'Apply by Email','white')}</div></section>`);

const photos = [
  "https://images.squarespace-cdn.com/content/v1/63bc5017f61d3720a9b28b52/75523a54-2515-4612-b6e3-6047328d9a82/lil%2Bsliz.png",
  "https://images.squarespace-cdn.com/content/v1/63bc5017f61d3720a9b28b52/13214df2-039f-4ebd-affe-33e247e2c51e/BIG%2BSLIZ.png",
  "https://images.squarespace-cdn.com/content/v1/63bc5017f61d3720a9b28b52/22b610a0-505d-4d24-9a66-5d30ca569aa0/front.png",
  "https://images.squarespace-cdn.com/content/v1/63bc5017f61d3720a9b28b52/521c02bf-8ab5-4e7c-91f6-34042f772484/IMG_4369.jpeg",
  "https://images.squarespace-cdn.com/content/v1/63bc5017f61d3720a9b28b52/a2a90bc1-0a68-4e04-b811-8a3ccafda370/back.png",
  "https://images.squarespace-cdn.com/content/v1/63bc5017f61d3720a9b28b52/1793401d-f800-47c0-85ab-b935c0643b07/929c893b-d553-415d-9c36-c67d2d4f0f1e.png"
];

const products = [
 {name:'SLIZ Bag Charm Plush',slug:'sliz-bag-charm-plush',price:35,photos:[[0,'SLIZ bag charm plush']],copy:'A little slice with a big attitude. Clip SLIZ to your bag and take a piece of PSB with you.'},
 {name:'SLIZ Pizza Plushie',slug:'sliz-pizza-plushie',price:45,photos:[[1,'SLIZ pizza plushie']],copy:'Meet the softest slice in the shop. SLIZ looks tough, but this one’s a big softie.'},
 {name:'City of Trees Cropped Jersey',slug:'psb-city-of-trees-jersey',price:60,photos:[[2,'Front of the City of Trees jersey'],[4,'Back of the City of Trees jersey'],[5,'City of Trees jersey detail']],copy:'A loose, boxy soccer jersey with a cropped hem, raglan sleeves and Sacramento camo. Number 14 is for the block we call home.',note:'Select your size in the shop. All jersey sales are final.'},
 {name:'PSB Dad Hat',slug:'psb-dad-hat',price:35,photos:[[3,'Black PSB dad hat with red embroidery']],copy:'Black cap, red embroidery and a relaxed fit. Dial it in with the adjustable metal buckle at the back.'}
];
const productPath = p => 'merch/p/'+p.slug;
const cart = '<a class="cart-link heavy" href="'+shop+'/cart">Merch cart ↗</a>';
const gallery = (items) => `<ul class="products">${items.map(p=>`
<li><a href="${local(productPath(p))}"><div class="product-shot"><img class="shop-img" src="${photos[p.photos[0][0]]}?format=750w" alt=""><span class="price-tag heavy">${money(p.price)}</span></div>
<div class="product-name heavy">${p.name}<span aria-hidden="true">↗</span></div></a></li>`).join('')}</ul>`;
page('merch','Merch','Shop SLIZ plushies, the City of Trees jersey and PSB hats from Pizza Supreme Being in Sacramento.',
 heading('Merch',`<div class="jump-links">${cart}</div>`, `<div class="merch-art" aria-hidden="true">${stars}${cat}${sign('shop','Pizza forever')}</div>`)+
 `<div class="white-page racks"><div class="wrap">${gallery(products)}
 <div class="center-links">${btn(shop+'/merch','Open Merch Store')}<a class="inline heavy" href="${instagram}">Follow for new drops ↗</a></div>
 </div></div>`);
for (const p of products){
 const [lead,alt]=p.photos[0];
 page(productPath(p),p.name,p.copy,
 `<div class="wrap trail"><a class="heavy inline" href="merch/index.html">← All merch</a>${cart}</div>
 <section class="wrap product-detail"><div>
 <div class="product-shot detail-shot"><img class="shop-img" id="main-img" src="${photos[lead]}?format=1000w" alt="${alt}"></div>
 ${p.photos.length>1?`<div class="angles" aria-label="Product views" role="group">${p.photos.map(([id,label],n)=>`<a href="${photos[id]}" data-label="${label}" aria-current="${n===0?'true':'false'}">${['Front','Back','Detail'][n]}</a>`).join('')}</div>`:''}
 </div><div class="product-copy">
 <h1 class="cooper">${p.name}</h1><p class="product-price heavy">${money(p.price)}</p>
 <p>${p.copy}</p>${p.note?'<p>'+p.note+'</p>':''}
 ${btn(shop+'/'+productPath(p),p.photos.length>1?'Choose Size ↗':'Shop This Item ↗')}
 <small>Check availability and finish checkout in the PSB merch store.</small></div></section>
 ${checks}
 <section class="white-page related"><div class="wrap"><h2>More merch</h2>${gallery(products.filter(item=>item!==p))}</div></section>`);
}
