// Rebuild static PSB pages with Node. No third-party packages or network access.
import './lettering.mjs';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

import {createSEO} from './seo.mjs';

const square = 'https://pizzasupremebeing.square.site/';
const root = fileURLToPath(new URL('../',import.meta.url));
const home = readFileSync(join(root,'index.html'),'utf8')
 // The root page is also the shared template. Normalize its public directory links before reuse.
 .replace(/href="((?:[\w-]+\/)+)(?=["#])/g,'href="$1index.html')
 .replace(/data-square href="[^"]*"/g,'data-square href="'+square+'"');
const extract = pattern => home.match(pattern)[0];
const data = id => JSON.parse(home.split('id="'+id+'">')[1].split('</script>')[0]);
const menu = data('menu-data'), images = data('image-data');
const instagram = 'https://www.instagram.com/pizzasupremebeing/';
const map = extract(/https:\/\/www.google.com\/maps\/[^"]+/);
// PSB's published menu marks the Classic Caesar. Keep this in sync with the shop.
const advisory = '<p class="food-advisory" role="note" id="food-advisory"><strong>* Some items on this menu contain raw or undercooked ingredients.</strong> Consuming raw or undercooked meats, mayonnaise or eggs may increase your risk of foodborne illness.</p>';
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
const modal = extract(/<dialog[\s\S]+?<\/dialog>/);
const tones = extract(/<svg class="tape-tones"[\s\S]+?<\/svg>/);
const menuData = extract(/<script type="application\/json" id="menu-data">[\s\S]*?id="image-data">[\s\S]*?<\/script>/);
const ids = menu.map(([name])=>name.toLowerCase().replaceAll(' ','-'));
const sections = parent => menu.map((group,i)=>i).filter(i=>menu[i][4]?.parent===parent);
const mainSections = sections();
const dishTitle = (i,name) => menu[i][4]?.item?.replace('{flavor}',name) || name;

// Match internal links to the clean URLs in the canonical tags and sitemap.
const squareTab=' target="_blank" rel="noopener noreferrer" title="Open Square in a new tab"';
const publish = html => seo.version(html)
 .replace(/<a\b[^>]*\shref="([^"]+)"[^>]*>/g,(tag,href)=>{
   if (href!==square) return tag;
   return tag.replace(/\s(?:target|rel|title)="[^"]*"/g,'').slice(0,-1)+squareTab+'>';
 })
 .replace(/href="((?:[\w.-]+\/)*)index\.html(?=["#])/g,(_,path)=>'href="'+(path||'./'));
const seo = createSEO({root,menu,images,ids,sections,dishTitle,square,instagram,map,escape});

function signup(source){
 return `<section id="newsletter" class="drop-list texture" aria-labelledby="drop-title" hidden>
 <div class="wrap">
 <div><h2 id="drop-title">Get the drop</h2><p>New merch, shop news and the occasional slice of Sacramento.</p></div>
 <div><form method="post" data-signup="${source}">
 <label class="sr" for="drop-email">Email address</label>
 <input id="drop-email" type="email" name="email" autocomplete="email" required maxlength="254" placeholder="Email address">
 <label hidden>Website<input name="website" autocomplete="off" tabindex="-1"></label>
 <label class="opt-in"><input type="checkbox" name="consent" required><span>Email me Pizza Supreme Being newsletters and merch drop announcements. <strong>(Required)</strong></span></label>
 <button class="btn" type="submit" disabled>Sign me up</button>
 </form>
 <p role="status" tabindex="-1"></p>
 <a class="inline" href="privacy/index.html">Privacy policy</a></div>
 </div></section>`;
}

function page(route,title,description,content,product) {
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
${seo.head(route,title,description,product)}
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
${section==="merch"?signup("merch"):""}
</main>
${checks}
${common(foot)}
${route==='menu'?modal+'\n'+menuData:''}
<script defer src="${up}access.js?v=2"></script>
<script defer src="${up}shop.js?v=9"></script>
<script defer src="${up}pages.js?v=5"></script>
</body>
</html>`;
 const dest = join(root,local(route));
 mkdirSync(dirname(dest),{recursive:true});
 const html = rendered.replace(/href="((?:(?:merch|menu|visit|catering|careers|accessibility|privacy|terms|order|cart|home)\/(?:(?:p\/)?[^/]+\/)?)?index\.html)/g,'href="'+up+'$1')
  .replaceAll('"assets/','"'+up+'assets/')
  .replaceAll(', assets/',', '+up+'assets/');
 writeFileSync(dest,publish(html).replace(/[ \t]+$/gm,'')+'\n');
}

function heading(title,sub,aside=''){
 return `<section class="page-top texture"><div class="wrap"><div>${ink(title)}${sub}</div>${aside}</div></section>${checks}`;
}

const menuLinks = mainSections.map(i=>`<a class="heavy" href="#${ids[i]}">${escape(menu[i][0])}</a>`).join('');
// List flavors together only while they share the same prices.
function flavorList(i,plain=false) {
 const [title,,labels,rows,options]=menu[i];
 if(!['Sweets','Drinks'].includes(options?.parent)||!rows.length||!rows.every(row=>labels.every((_,k)=>row[k+2]===rows[0][k+2]))) return '';
 const prices=labels.map((label,k)=>(label==='Price'?'':label+' ')+money(rows[0][k+2])).join(' · ');
 const flavors=rows.map(([name],j)=>`<li class="flavor" id="${plain?'text-':''}${seo.anchor(i,j)}">${escape(name)}</li>`).join('');
 const note=rows.map(([name,desc])=>desc?`<p>${escape(name)} is ${escape(desc.charAt(0).toLowerCase()+desc.slice(1))}</p>`:'').join('');
 return `<div class="flavor-list"><div class="heavy">${prices}</div>
 <ul class="dip-options" aria-label="${escape(title==='Milkshakes'?'Milkshake':title)} flavors">${flavors}</ul>${note}</div>`;
}
function dishCards(i) {
 const grouped=flavorList(i);
 if(grouped)return grouped;
 const [, ,labels,rows,options={}] = menu[i];
 if(ids[i]==='drinks'){
  return `<ul class="drink-list">${rows.map(([name,note,price],j)=>
   `<li><article class="dish" id="${seo.anchor(i,j)}"><h3 class="heavy">${escape(name)}${note==='Can.'?' <small>(can)</small>':''}</h3><span class="heavy">${money(price)}</span></article></li>`
  ).join('')}</ul>`;
 }
 const grid = ids[i]==='pizza';
 const tag = options.parent?'h4':'h3';
 const cards = rows.map(([name,info,p1,p2,key,id,slice,,credit],j)=>{
  const anchor = seo.anchor(i,j);
  const special = key==='al-pastor' || name===options.special;
  const choices = options.choices?.[key];
  const thumb = id && images[id].replace('-angled.webp','.webp').replace('.webp','-thumb.webp');
  const pan = ids[i]==='squares' && name.endsWith(' Square') ? name.slice(0,-7).toLowerCase().replaceAll(' ','-')+'-square' : '';
  const pic = pan ? `<span class="pan-photo" data-full="assets/${pan}-960.webp"><img src="assets/${pan}-540.webp" width="540" height="540" loading="lazy" decoding="async" alt="${escape(name)} whole pan"></span>` :
    ids[i]==='dips' && thumb ? `<img class="dip-thumb" loading="lazy" decoding="async" width="156" height="156" src="${thumb}" alt="">` :
    grid && id ? `<span class="pizza-art"><img class="round" loading="${j<2?'eager':'lazy'}" width="500" height="500" src="${images[id]}" srcset="${images[id].replace('.webp','-360.webp')} 360w, ${images[id].replace('.webp','-540.webp')} 540w" sizes="(max-width: 340px) 85vw, (max-width: 850px) 44vw, (max-width: 1050px) 30vw, 265px" data-name="${escape(name)}" data-pie="${images[id]}" data-slice="${images[slice]}" alt="${escape(name)} sourdough pizza"><img class="name-tape" loading="lazy" src="${images['t-'+key]}" alt=""></span>`:'';
  return `<li><article class="dish" id="${escape(anchor)}">
${pic}
<${tag} class="heavy">${escape(name)}${special?'<span class="special">Special</span>':''}</${tag}>
<div class="numbers heavy">${labels.map((l,k)=>(k?p2:p1)==null?'':`<span class="${k?'whole':'single'}">${l==='Price'?'':l+' '}${money(k?p2:p1)}</span>`).join('')}</div>
${credit?`<span class="dish-credit" id="credit-${i}-${j}">${escape(credit.label)}</span>\n`:''}${info?`<p>${escape(info)}</p>`:''}
${choices?`<ul class="dip-options" aria-label="Dipping sauces">${choices.map(dip=>`<li>${escape(dip)}</li>`).join('')}</ul>\n`:''}<button type="button" class="dish-expand" data-group="${i}" data-item="${j}" aria-label="View details for ${escape(dishTitle(i,name))}"${name.endsWith('*')?' aria-describedby="food-advisory"':credit?` aria-describedby="credit-${i}-${j}"`:''} aria-haspopup="dialog" hidden><span aria-hidden="true">+</span></button>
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
  squares:btn('tel:+19169175559','Want to order a whole pan? Give us a call.', 'pan-call'),
  drinks:'<span class="soda-cutouts" aria-hidden="true"><img loading="lazy" alt="" src="assets/grape.webp"><img loading="lazy" alt="" src="assets/gatorade.webp"><img loading="lazy" alt="" src="assets/squirt.webp"></span>'
 };
 const wingArt=`<div class="wing-art" aria-hidden="true">${stars}<img src="${images[30]}" width="660" height="660" loading="lazy" alt="">${sign('wings','Flats + Drums')}</div>`;
 return `<section class="menu-section" id="${id}" aria-labelledby="${id}-title">
<div class="group-intro"><div><h2 id="${id}-title">${escape(title)}</h2><p>${escape(note)}</p></div>
${sides[id]||''}</div>
${id==='wings'?wingArt:''}${dishCards(i)}
${id==='squares'?'<p class="pan-note"><small>* Photos show whole pans, not individual slices.</small></p>':''}
${children.length?`<div class="menu-subsections">${children.map(k=>`<section id="${ids[k]}" aria-labelledby="${ids[k]}-title">
<h3 class="cooper" id="${ids[k]}-title">${escape(menu[k][0])}</h3>
${dishCards(k)}</section>`).join('\n')}</div>`:''}
${id==='drinks'?`<div class="jump-links"><a href="${square}">See today’s beer &amp; wine selection</a></div>`:''}
</section>`;
}

const fullMenu = `<div id="food-menu" class="menu-paper">
 <nav class="menu-jump" aria-label="Menu categories"><div class="wrap">${menuLinks}</div></nav>
 <div class="wrap all-food">${mainSections.map(items).join('\n')}
 ${advisory}
 <div class="center-links">${btn(square,'Order Now')}${btn(local('catering'),'Catering','white')}<a href="#top" class="inline heavy">Back to top</a></div>
 </div></div>`;

// Rebuild both views from the same dish rows. Keep the hero images first in the load queue.
const menuRegion = /<!-- full-menu -->[\s\S]*?<!-- \/full-menu -->/;
if(!menuRegion.test(home)) throw new Error('Missing homepage full-menu markers');
const homeMenu = `<!-- full-menu -->
<section id="menu" tabindex="-1" class="inside home-menu" aria-labelledby="menuheading">
<div class="wrap menu-top">
  <h2 id="menuheading">The Menu</h2>
  <span class="menu-stamp" aria-hidden="true"></span><noscript><img class="menu-stamp" src="assets/psb-sacramento-stamp.webp" alt="" loading="lazy"></noscript>
</div>
${fullMenu.replaceAll('loading="eager"','loading="lazy"')}
</section>
<!-- /full-menu -->`;
const heroImage = extract(/<img [^>]*id="pie"[^>]*>/);
const responsive = heroImage.match(/srcset="([^"]+)" sizes="([^"]+)"/);
const front = home.replace(/(?:<section id="newsletter"[\s\S]*?<\/section>\s*)?<\/main>/,()=>signup('home')+'\n</main>').replace(menuRegion,()=>homeMenu).replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/,()=>
 `<!-- seo -->
<link rel="preload" as="image" imagesrcset="${responsive[1]}" imagesizes="${responsive[2]}" fetchpriority="high">
${seo.head('', 'Pizza Supreme Being | Sourdough Pizza in Sacramento, CA', 'Grab a slice at 14th & O in downtown Sacramento or order a 20-inch sourdough pizza for pickup. See focaccia squares, wings, catering, prices and shop hours.')}
<!-- /seo -->`);
writeFileSync(join(root,'index.html'),publish(front));

page('menu','Sacramento Pizza Menu & Prices','See prices for sourdough pizza by the slice or whole pie at Pizza Supreme Being in Sacramento. Browse focaccia squares, wings, salads and shakes.',
 heading('The Menu',`<p>Whole pies online. Slices at 14th &amp; O in Sacramento. When the dough goes, so do we.</p>`,
 `<div class="menu-art" aria-hidden="true">${stars}<img class="big-pie" fetchpriority="high" src="assets/heatwave-540.webp" alt=""><img class="menu-label" src="assets/tape-heatwave.webp" alt=""></div>`)+fullMenu);

function textItems(i) {
 const grouped=flavorList(i,true);
 if(grouped)return grouped;
 const [, ,labels,rows,options={}] = menu[i];
 if (!rows.length) return '';
 return `<dl>${rows.map(([dish,desc,a,b,key,,,,credit])=>{
  const prices=labels.map((label,index)=>(index?b:a)==null?'':(label==='Price'?'':label==='Pie'?'Whole pie ':label+' ')+money(index?b:a)).filter(Boolean).join(' · ');
  const details=[desc,options.special===dish?'Special':'',credit?.label,...(options.choices?.[key]||[])].filter(Boolean);
  return `<dt class="heavy">${escape(dish)}</dt><dd${dish.endsWith('*')?' aria-describedby="food-advisory"':''}>${prices}${details.map(x=>'<br>'+escape(x)).join('')}</dd>`;
 }).join('\n')}</dl>`;
}
const txtMenu = mainSections.map(i=>{
 const [name,note]=menu[i];
 return `<section id="text-${ids[i]}"><h3 class="cooper">${escape(name)}</h3><p>${escape(note)}</p>
${textItems(i)}
${sections(name).map(k=>`<h4 class="cooper" id="text-${ids[k]}">${escape(menu[k][0])}</h4>${textItems(k)}`).join('\n')}
</section>`;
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
  <p id="motion-info">Reduce motion turns off decorative animations. In River City Roll, the scenery stops scrolling and the course moves more slowly. Jumps and obstacles still move. You can also turn on Reduce motion before starting a run.</p>
 </div>
 <h2>Need a hand?</h2>
 <p>Call the shop for help reading the menu or placing an order. We’re at 1425 14th St, Suite C, Sacramento, open daily from 11 AM to 9:30 PM or until we sell out of dough.</p>
 <div class="jump-links"><a href="tel:+19169175559">(916) 917-5559</a><a href="mailto:info@pizzasupremebeing.com">info@pizzasupremebeing.com</a></div>
 <h2>Accessibility statement</h2>
 <p>We want everyone to be able to browse the menu, plan a visit and order pizza. Our goal for this site is to meet the <a class="inline" href="https://www.w3.org/TR/WCAG22/">Web Content Accessibility Guidelines (WCAG) 2.2, Level AA</a>.</p>
 <p>Use Tab to move between controls and Escape to close a dialog. You can print the menu using your browser’s Print command.</p>
 <p>Online ordering and checkout take place on <a class="inline" href="${square}">Square</a>. If you get stuck anywhere, <a class="inline" href="mailto:info@pizzasupremebeing.com?subject=Website%20accessibility">email us about an accessibility issue</a> or call the shop. Please tell us which page you were on, what you were trying to do and how we can help.</p>
 </div></section>
 ${checks}
 <div class="white-page"><div id="text-menu" tabindex="-1" class="wrap reading">
 <div class="heading-line"><h2>Text menu</h2></div>
 <nav class="jump-links" aria-label="Text menu sections">${menuLinks.replaceAll('href="#','href="#text-')}</nav>
 ${txtMenu}
 ${advisory}
 <div class="center-links">${btn(square,'Order Now')}<a class="inline heavy" href="#text-menu">Back to menu</a></div>
 </div></div>`);

const inquiry = '#inquiry';
const trayPrice=78;
const contactFields = `
 <label>Your name<input required name="name" autocomplete="name" maxlength="90"></label>
 <label>Phone<input required type="tel" name="phone" autocomplete="tel" maxlength="32"></label>
 <label>Email<input required type="email" name="email" autocomplete="email" maxlength="180"></label>
 <label hidden>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label>`;
const submitFields = label => `<div class="wide submit-row"><button class="btn white" type="submit">${label}</button>
 <a class="inline" href="privacy/index.html">Privacy policy</a></div></form>
 <p class="form-response" role="status" tabindex="-1"></p>`;
page('catering','Pizza Catering in Sacramento','For pizza catering in Sacramento, calculate how many 20-inch sourdough pies to order and choose your salad trays, then request a pickup or delivery quote.',
 `<section class="cover texture"><div class="wrap split">
 <div>${ink('Catering')}<p>Each 20″ sourdough pizza comes in eight big slices. Figure about four people to a pie.</p>
 <div class="pair">${btn(inquiry,'Request catering')}${btn('#plan','Pizza Math','white')}</div></div>
 <div class="pie-pile" aria-hidden="true">${stars}<img src="assets/cheese-540.webp" alt=""><img src="assets/gourmet-veggie-540.webp" alt=""><img src="assets/pepperoni-540.webp" alt="">${sign('party','Pizza party?')}</div>
 </div></section>${checks}
 <div class="white-page"><section class="wrap planning" id="plan" aria-labelledby="plan-title">
 <div class="math"><h2 id="plan-title">Pizza Math</h2>
 <div class="calculator" data-tray="${trayPrice}" hidden>
 <div class="math-row">
 <div><label for="guests" class="heavy">How many people?</label><small>8 slices per pie</small></div>
 <div class="stepper"><button type="button" aria-label="One fewer guest" id="subtract">−</button><input type="number" id="guests" value="24" inputmode="numeric" min="1" required><button type="button" aria-label="One more guest" id="add">+</button></div>
 </div>
 <div class="math-row">
 <span id="portion-label" class="heavy">Slices per person</span>
 <div class="portions" role="radiogroup" aria-labelledby="portion-label"><label><input type="radio" name="hunger" value="2" checked>2 slices</label><label><input type="radio" name="hunger" value="3">3 slices</label></div>
 </div>
 <div class="math-row tray-row">
 <div><label for="trays" class="heavy">Salad trays</label><small id="tray-price">Serves about 6 per tray</small></div>
 <div class="stepper"><button type="button" aria-label="One fewer salad tray" id="tray-minus">−</button><input type="number" id="trays" value="0" inputmode="numeric" min="0" aria-describedby="tray-price" required><button type="button" aria-label="One more salad tray" id="tray-plus">+</button></div>
 </div>
 <div class="tray-tools"><button type="button" id="feed-all" class="inline">Add enough for everyone</button></div>
 </div>
 <p class="salad-options" aria-describedby="food-advisory">Choose from Caesar*, wedge or seasonal grain salad.</p>
 ${advisory}
 </div>
 <div class="ticket">${slizSticker}<h3 class="heavy">Your pizza plan</h3>
 <div id="estimate" role="status" aria-atomic="true">Price varies by pizza. Salad trays are $${trayPrice} each.</div>
 <p class="price-help"><a class="inline" href="menu/index.html#pizza">See the pizza menu</a></p>
 <p class="pickup-note">Pickup available. Delivery requires a $500 order.</p>
 ${btn(inquiry,'Request a quote')}
 </div></section></div>
 <section class="apply" id="inquiry"><div class="wrap">
 <div><h2>Request a quote</h2><p>Tell us what you’re planning. We’ll get back to you within 48 hours. Your request doesn’t reserve a date.</p></div>
 <form id="catering-inquiry" data-kind="catering" class="psb-form" method="post" hidden>
 ${contactFields}
 <label>Company (optional)<input name="company" autocomplete="organization" maxlength="140"></label>
 <label>Event date<input type="date" name="date" required></label>
 <label>Time in Sacramento<input type="time" name="time" required></label>
 <label>Pickup or delivery<select name="fulfillment" required><option value="">Choose one</option><option value="pickup">Pickup</option><option value="delivery">Delivery ($500 minimum)</option></select></label>
 <label>Event address<input name="address" required autocomplete="street-address" maxlength="300" placeholder="Street, city, state and ZIP"></label>
 <label class="wide">What would you like to order?<textarea rows="5" name="message" required maxlength="3000" placeholder="List each pizza and quantity, salad trays and any special requests."></textarea></label>
 ${submitFields('Send request')}</div></section>`);

function framed(src,alt,label,link) {
 return `<figure class="portrait-photo">${link?'<a href="'+link+'">':''}<img class="picture" fetchpriority="high" ${src==='pizza-at-the-oven'?'width="840" height="1260" srcset="assets/pizza-at-the-oven-600.webp 600w, assets/pizza-at-the-oven.webp 840w" sizes="(max-width: 450px) 82vw, (max-width:850px) 355px, 405px"':src==='pepperoni-at-psb'?'width="720" height="1080" style="object-position:50% 66%"':'width="480" height="640"'} src="assets/${src}.webp" alt="${alt}">${link?'</a>':''}${label}</figure>`;
}
const contact = '<a class="heavy inline" href="tel:+19169175559">(916) 917-5559</a>';
const questions = [
 ['Can I order a slice ahead?',`Slices are first come, first served at the counter. Want to order ahead? <a href="${square}">Order a whole pie online</a>.`],
 ['How do I get a whole square pie?',`Call ${contact} at least 24 hours in advance for a whole focaccia pan. For a single square, come by the shop.`],
 ['What happens if you sell out?',`When the dough runs out, we close up for the day. If you’re coming from across town late, give the shop a call before heading over.`],
 ['Feeding a group?',`Each pie feeds about four people. <a href="catering/index.html#inquiry">Request a catering quote</a> for your group.`]
];
page('visit','Sacramento Hours & Directions','Visit Pizza Supreme Being at 1425 14th St, Suite C, Sacramento. Open daily 11 AM to 9:30 PM or until sold out. Get directions or call (916) 917-5559.',
 `<section class="cover texture"><div class="wrap split">
 <div>${ink('14th &amp; O')}
 <address>1425 14th St, Suite C<br>Sacramento, CA 95814</address>
 <p><strong>Daily, 11 AM – 9:30 PM</strong><br>We close early if we sell out of dough.</p>
 <div class="pair">${btn(map,'Get Directions')}${btn('tel:+19169175559','(916) 917-5559','white')}</div>
 </div>
 ${framed('pepperoni-at-psb','Pepperoni slice on a blue tray at Pizza Supreme Being in Sacramento',sign('sacramento','Sacramento, CA'))}
 </div></section>${checks}
 <div class="white-page"><section class="wrap visit-info"><div>
 <h2>At the shop</h2><p>Grab a slice and a cold beer. Split some wings. Save room for a swirl of soft serve.</p>
 <a href="menu/index.html" class="inline heavy">See the menu</a></div>
 <div class="questions">${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}</div>
 </section>
 <div class="wrap shop-strip">
 ${[['Dgg5bmHAx1p','Al Pastor slice'],['DgnIQYespGs','Chicken wings']].map(([post,label])=>`<a href="${instagram}p/${post}/"><img loading="lazy" src="assets/instagram-${post}.webp" alt="${label} on Instagram"></a>`).join('')}
 <a href="${instagram}"><img loading="lazy" src="assets/pizza-at-the-oven.webp" alt="Pizza fresh from the oven · Follow PSB on Instagram"></a>
 </div><div class="center-links"><a class="heavy inline" href="${instagram}">@pizzasupremebeing</a></div></div>`);

const jobs = [
 ['Baker & pizza maker','Mix and portion the dough, bake the bread and stretch the pies. During service, you’ll run the oven and keep an eye on every crust.'],
 ['Dishwasher & prep','Prep ingredients, wash dishes and keep the kitchen clean. Make sure the crew has clean pans and equipment ready for the next order.'],
 ['Cashier & food runner','Welcome people in, walk them through the slices at the counter and take orders. Get each pie to the right table while it’s hot.']
];
const apply = 'mailto:work@pizzasupremebeing.com?subject='+encodeURIComponent('Question about working at Pizza Supreme Being');
page('careers','Pizza Shop Jobs in Sacramento','Explore pizza maker, prep and cashier roles at Pizza Supreme Being in downtown Sacramento. Apply online with a PDF résumé and three references.',
 `<section class="cover texture"><div class="wrap split"><div>
 ${ink('Careers')}<p>We built this independent pizza shop from scratch at 14th &amp; O in Sacramento. If you share our DIY spirit and like working with your hands, we’d love to meet you.</p>
 ${btn('#apply','Apply now')}</div>
 ${framed('pizza-at-the-oven','A freshly baked pizza coming out of the oven at Pizza Supreme Being',sign('crew','Join the crew'))}
 </div></section>${checks}
 <div class="white-page"><section id="roles" class="wrap jobs"><h2>Pizza shop jobs in Sacramento</h2>
 <div class="role-list">${jobs.map(([name,desc])=>`<article><h3 class="heavy">${name}</h3><p>${desc}</p></article>`).join('')}</div>
 </section></div>
 <section class="texture access-top"><div class="wrap jobs">
 <h2>Why work with us?</h2>
 <p>Whether you’re stretching your first pie or you’ve spent years at the oven, you’ll learn hands-on with a small crew that looks out for each other.</p>
 <p>We offer flexible schedules, a 401(k) and, of course, pizza.</p>
 </div></section>
 <section class="apply" id="apply"><div class="wrap">
 <div><h2>Apply to PSB</h2><p>Questions? <a href="${apply}">work@pizzasupremebeing.com</a>.</p></div>
 <form id="job-application" enctype="multipart/form-data" data-kind="careers" class="psb-form" method="post" hidden>
 ${contactFields}
 <label>Role<select name="role" required><option value="">Choose a role</option>${jobs.map(([title])=>'<option>'+escape(title)+'</option>').join('')}</select></label>
 <div class="wide resume-upload">
 <label for="resume">Résumé (required)</label>
 <small id="resume-help">PDF up to 5 MB</small>
 <input type="file" id="resume" name="resume" accept=".pdf,application/pdf" aria-describedby="resume-help" required>
 <button type="button" class="remove-resume" hidden>Remove résumé</button>
 </div>
 <fieldset class="wide references"><legend>References (required)</legend><p>List three people who’ve agreed to be contacted. Include a name and phone number or email for each.</p>
 ${[1,2,3].map(i=>'<label>Reference '+i+'<input name="reference'+i+'" maxlength="140" required></label>').join('')}</fieldset>
 ${submitFields('Submit application')}</div></section>
 <section class="white-page"><div class="wrap jobs">
 <h2>Shop hours</h2>
 <p>Open daily from 11 AM to 9:30 PM. We close early if we run out of dough.</p>
 <div class="jump-links">${contact}<a href="visit/index.html">Visit us at 14th &amp; O</a></div>
 </div></section>`);

const photos = ['sliz-charm','sliz','jersey','dad-hat','jersey-back','jersey-detail'].map(key=>'assets/'+key+'.webp');
const products = [
 {name:'SLIZ Bag Charm Plush',slug:'sliz-bag-charm-plush',price:35,photos:[[0,'SLIZ bag charm plush']],copy:'A little slice with a big attitude. Clip SLIZ to your bag and take a piece of PSB with you.'},
 {name:'SLIZ Pizza Plushie',slug:'sliz-pizza-plushie',price:45,photos:[[1,'SLIZ pizza plushie']],copy:'Meet the softest slice in the shop. SLIZ looks tough, but this one’s a big softie.'},
 {name:'City of Trees Cropped Jersey',slug:'psb-city-of-trees-jersey',price:60,photos:[[2,'Front of the City of Trees jersey'],[4,'Back of the City of Trees jersey'],[5,'City of Trees jersey size chart']],copy:'A loose, boxy soccer jersey with a cropped hem, raglan sleeves and Sacramento camo. Number 14 is for the block we call home.',note:'Select your size in the shop. All jersey sales are final.'},
 {name:'PSB Dad Hat',slug:'psb-dad-hat',price:35,photos:[[3,'Black PSB dad hat with red embroidery']],copy:'Black cap, red embroidery and a relaxed fit. Dial it in with the adjustable metal buckle at the back.'}
];
products.forEach((p,i)=>{
 p.type=['plushie','plushie','jersey','hats'][i];
 p.photo=photos[p.photos[0][0]];
 p.gallery=p.photos.filter(([id])=>id!==5).map(([id])=>photos[id]);
 p.alt=p.photos[0][1];
});
const productPath = p => 'merch/p/'+p.slug;
const shelfCopy = {
 merch:'Browse Pizza Supreme Being merch from Sacramento, including the City of Trees jersey, PSB dad hat and SLIZ pizza plushies. Check availability on Square.',
 'merch/plushie':'Meet the SLIZ pizza plushie and bag charm from Pizza Supreme Being in Sacramento. See photos and prices for both sizes.',
 'merch/jersey':'See the Sacramento City of Trees jersey from Pizza Supreme Being, with a boxy cropped fit, camo print and number 14 on the back.',
 'merch/hats':'See the black Pizza Supreme Being dad hat with red embroidery, a relaxed fit and an adjustable buckle. Check availability on Square.'
};
const gallery = (items) => `<ul class="products">${items.map(p=>`
<li><a href="${local(productPath(p))}"><div class="product-shot"><img class="shop-img" loading="lazy" decoding="async" src="${p.photo}" alt="${escape(p.alt)}"><span class="price-tag" data-price="${p.price}">${money(p.price)}</span></div>
<div class="product-name heavy">${p.name}</div></a></li>`).join('')}</ul>`;
const shelves = [['merch','All merch'],['merch/plushie','Plushies'],['merch/jersey','Jersey'],['merch/hats','Hats']];
for (const [route,label] of shelves){
 const visible = route==='merch'?products:products.filter(p=>route==='merch/'+p.type);
 const bar = shelves.map(([slug,text])=>`<a class="heavy" ${route===slug?'aria-current="page" ':''}href="${local(slug)}">${text}</a>`).join('');
 page(route,({'merch':'Sacramento Pizza Merch, Hats & Plushies','merch/hats':'Adjustable PSB Dad Hats','merch/jersey':'Sacramento City of Trees Jersey','merch/plushie':'SLIZ Pizza Plushies'})[route],shelfCopy[route],
 heading(route==='merch'?'Merch':label,`<div class="jump-links"><a href="${square}">Shop Now</a></div>`, `<div class="merch-art" aria-hidden="true">${stars}${slizSticker}${sign('shop','Pizza forever')}</div>`)+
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
 page(productPath(p),p.name,`Shop the ${p.name} from Pizza Supreme Being. ${p.copy}`,
 `<div class="wrap trail"><a class="heavy inline" href="merch/index.html">All merch</a></div>
 <section class="wrap product-detail"><div>
 <div class="product-shot detail-shot"><img class="shop-img" id="main-img" fetchpriority="high" src="${photos[lead]}" alt="${alt}"></div>
 ${p.photos.length>1?`<div class="angles" aria-label="Product views" role="group">${p.photos.map(([id,label],n)=>`<a href="${photos[id]}" data-label="${label}" aria-current="${n===0?'true':'false'}">${['Front','Back','Size chart'][n]}</a>`).join('')}</div>`:''}
 </div><div class="product-copy">
 <h1 class="cooper">${p.name}</h1><p class="product-price" data-price="${p.price}">${money(p.price)}</p>
 <p>${p.copy}</p>${p.note?'<p>'+p.note+'</p>':''}
 ${p.type==='jersey'?`<a class="inline heavy" href="${photos[5]}">Open full size chart</a>${jerseyGuide}`:''}
 <div class="buy-options">${btn(square,'Shop Now')}</div>
 </div></section>
 ${checks}
 <section class="white-page related"><div class="wrap"><h2>More merch</h2>${gallery(products.filter(item=>item!==p))}</div></section>`,p);
}

function policy(route,title,description,body) {
 page(route,title,description,`<article class="policy">
 <div class="texture"><div class="wrap reading">${ink(escape(title))}
 <p>Effective <time datetime="2026-12-16">December 16, 2026</time></p></div></div>
 ${checks}
 <div class="white-page"><div class="wrap reading">
 ${body}
 <h2>Changes and questions</h2>
 <p>We’ll post updates here and change the effective date. For material changes, we’ll also post a notice on this site.</p>
 <p>Contact Pizza Supreme Being at <a href="mailto:info@pizzasupremebeing.com">info@pizzasupremebeing.com</a> or ${contact}. You can also write to us at 1425 14th St, Suite C, Sacramento, CA 95814.</p>
 </div></div></article>`);
}

policy('privacy','Privacy Policy','How Pizza Supreme Being handles website visits, Square orders, messages, display settings and River City Roll scores, and how to contact us about privacy.',`
 <p>This policy covers Pizza Supreme Being’s website, including the menu and River City Roll, and explains what happens when you contact our Sacramento shop or follow a link to order.</p>
 <h2>Browsing the site</h2>
 <p>You can browse and play without an account. Our host, GitHub Pages, logs visitors’ IP addresses for security. See the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a> for details.</p>
 <p>Our site code doesn’t set advertising cookies, load analytics or track you across websites. We don’t sell or share browsing data from this site for targeted advertising. The site behaves the same when your browser sends a Do Not Track signal.</p>
 <h2>What stays on your device</h2>
 <p>We use browser storage to remember your contrast, link and motion settings and your best River City Roll score. The game doesn’t send your score to us or publish a leaderboard. These entries can remain until you clear site data in your browser. Clearing it also resets your preferences and high score.</p>
 <h2>Merch drops and newsletters</h2>
 <p>If you sign up, we store your email address, signup source, consent and subscription status in Lovable Cloud. We use this list for Pizza Supreme Being newsletters and merch announcements. To leave the list, email <a href="mailto:info@pizzasupremebeing.com?subject=Unsubscribe">info@pizzasupremebeing.com</a> with the subject “Unsubscribe.”</p>
 <h2>Messages and applications</h2>
 <p>When you submit a form, we store your contact details and event or application information in Lovable Cloud for the shop to review. If you email or call, we use the contact details and information you give us to answer your question or help with an order. If you choose to include a résumé or references, we use them to review your application. We store uploaded résumés privately and send the hiring team a temporary download link. Please get permission before sending someone’s contact details.</p>
 <h2>Ordering through Square</h2>
 <p>Order buttons open Square. You enter your selections and payment information there. Square processes your payment and may provide us with your name, contact information, order details, pickup time, delivery address and payment status so we can fulfill your order and help with issues.</p>
 <p>Square and delivery providers handle information under their own policies. Read <a href="https://squareup.com/us/en/legal/general/privacy-no-account">Square’s customer privacy notice</a>. Other links, such as Instagram and Google Maps, also take you to sites with their own privacy practices.</p>
 <h2>Access, retention and your choices</h2>
 <p>Shop personnel and providers that support hosting, communications, payments or delivery may handle information for those purposes. We may also disclose information when required by law. How long we need records depends on the request, order, hiring process and applicable recordkeeping obligations.</p>
 <p>To ask about information we hold, or request access, correction or deletion, contact us below. We may need to verify your identity. Some records may need to be kept by law. Please leave full card numbers and passwords out of your message.</p>`);

policy('terms','Terms & Conditions','Website terms for Pizza Supreme Being in Sacramento, including menu availability, Square checkout, order support and the optional River City Roll arcade game.',`
 <p>These terms cover your use of Pizza Supreme Being’s website and our optional arcade game. Please use the site lawfully and leave it available for everyone else.</p>
 <h2>Menu and availability</h2>
 <p>Our menu, prices, specials and hours can change. We may close early when the dough runs out. Counter prices can differ from online prices. “AQ” means we quote the price based on your selections. Catering portions are estimates.</p>
 <p>Tell the shop about any food allergies before ordering. Menu descriptions may omit ingredients, and items prepared in a shared kitchen can come into contact with allergens. Call ${contact} if you have questions.</p>
 <h2>Orders and payment</h2>
 <p>Browsing our menu or catering page doesn’t place an order, reserve a pickup time or book an event. Online orders go through <a href="${square}">Square</a>. Check the items, total, applicable taxes and fees, location and timing there before paying. Look for your order confirmation.</p>
 <p>For help with an order, contact the shop promptly with your order number. Changes, cancellation and refund options depend on the order, the terms shown at checkout and applicable law. For delivery issues, also check the support information on your receipt.</p>
 <h2>River City Roll</h2>
 <p>The game is free and optional. Scores are for bragging rights only. There’s no prize, discount or cash value.</p>
 <p>The game includes fast scrolling and jumping. Choose Reduce motion before playing to slow the course and stop the scenery scrolling. Obstacles and jumps still move. Pause or close the game if you feel uncomfortable. You can use the entire menu and order without playing.</p>
 <h2>Content and outside services</h2>
 <p>The site’s artwork, photos, logos and game belong to Pizza Supreme Being or their respective owners. Please ask before using them commercially unless the law already permits your use. Don’t interfere with the website or attempt to access anyone else’s information.</p>
 <p>External services have their own terms and policies. See our <a href="privacy/index.html">Privacy Policy</a> for details about site data and <a href="accessibility/index.html">Accessibility</a> for display settings and help. These terms don’t limit rights you have under applicable law.</p>`);

// Old bookmarks go directly to the same storefront the buttons use.
for (const [path,target,label] of [
 ['order',square,'Order Now'],['cart',square,'Shop Now'],['home','../','Pizza Supreme Being']
]){
 const dest=join(root,local(path));
 mkdirSync(dirname(dest),{recursive:true});
 writeFileSync(dest,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow">
<meta http-equiv="refresh" content="0;url=${target}">
<title>${label}</title></head>
<body><main><h1><a href="${target}"${target===square?squareTab:''}>${label}</a></h1></main></body></html>
`);
}
seo.writeFiles();
