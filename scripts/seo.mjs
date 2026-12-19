// Shared by every static page. All URLs follow the deployment root, including subpaths.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';

const brand = 'Pizza Supreme Being';
const base = new URL(process.env.PSB_SITE_URL || 'https://teovesselarchive.github.io/psb/');
if (base.protocol !== 'https:' || base.search || base.hash || base.username || base.password)
  throw new Error('PSB_SITE_URL must be a public HTTPS site root');
if (!base.pathname.endsWith('/')) base.pathname+='/';
const abs = path => new URL(path,base).href;
const menuURL = abs('menu/');
const business = {'@id':abs('#restaurant')};
const website = {'@id':abs('#website')};
const menuRef = {'@id':menuURL+'#food-menu'};
const photo = path => abs('assets/'+path+'.webp');
const crumb = (name,item) => ({name,item});

export function createSEO({root,menu,images,ids,sections,dishTitle,square,instagram,map,escape}) {
  const pages = new Map();
  const versions = new Map();
  const version = html => html.replace(/([\w-]+\.(?:js|css))\?v=[\w.-]+/g,(_,file)=>{
    if (!versions.has(file)) versions.set(file,createHash('sha256').update(readFileSync(join(root,file))).digest('hex').slice(0,10));
    return file+'?v='+versions.get(file);
  });

  const piePrices = menu[0][3].map(row=>row[3]).filter(Number.isFinite);
  const restaurant = {
    '@type':'Restaurant',...business,name:brand,alternateName:'PSB',url:base.href,
    logo:abs('assets/psb-icon.png'),image:[photo('pepperoni'),photo('pepperoni-at-psb'),photo('instagram-DgqHu2HvUBe')],
    telephone:'+19169175559',email:'info@pizzasupremebeing.com',
    address:{'@type':'PostalAddress',streetAddress:'1425 14th St, Suite C',addressLocality:'Sacramento',addressRegion:'CA',postalCode:'95814',addressCountry:'US'},
    hasMap:map.replaceAll('&amp;','&'),sameAs:[instagram],servesCuisine:'Pizza',
    openingHoursSpecification:{
      '@type':'OpeningHoursSpecification',
      dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
      opens:'11:00',closes:'21:30'
    },
    priceRange:'$'+Math.min(...piePrices)+'–$'+Math.max(...piePrices)+' per whole pie',
    hasMenu:menuRef,menu:menuURL,
    currenciesAccepted:'USD',
    potentialAction:{'@type':'OrderAction',target:square,name:'Order on Square'}
  };
  const site = {'@type':'WebSite',...website,name:brand,url:base.href,publisher:business,inLanguage:'en-US'};

  // Use the same anchors, item names, serving labels and prices that are printed on the menu.
  function anchor(i,j) {
    const row = menu[i][3][j];
    return row[8]?.id || row[4] || dishTitle(i,row[0]).toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  }
  const menuImages = new Set();
  function menuSection(i) {
    const [name,note,labels,rows,options={}] = menu[i];
    const block = {'@type':'MenuSection','@id':menuURL+'#'+ids[i],name,url:menuURL+'#'+ids[i],description:note||undefined};
    if (rows.length) block.hasMenuItem = rows.map((row,j)=>{
      const [dish,desc,,,key,whole,slice] = row;
      const title = dishTitle(i,dish).replace(/\*$/,'');
      const url = menuURL+'#'+anchor(i,j);
      const photos = [whole,slice].filter(Boolean).map(id=>abs(images[id]));
      photos.forEach(src=>menuImages.add(src));
      const item = {
        '@type':'MenuItem','@id':url,name:title,url,
        description:[desc,options.choices?.[key]?.join(' or '),options.special===dish?'Special':'',row[8]?.label].filter(Boolean).join(' ')||undefined,
        image:photos.length ? photos : undefined
      };
      const offers = [];
      labels.forEach((label,k)=>{
        const price = row[k+2];
        if (typeof price !== 'number') return; // AQ and unavailable sizes have no fixed price.
        const size = label==='Pie'?'Whole pie':label;
        const offerName = size==='Price' ? title : title+' · '+size;
        offers.push({'@type':'Offer',name:offerName,price,priceCurrency:'USD',url});
      });
      const online = desc?.match(/\$(\d+(?:\.\d+)?) online\b/i);
      if (online) offers.push({'@type':'Offer',name:title+' · Whole pie online',price:Number(online[1]),priceCurrency:'USD',url:square});
      if (offers.length) item.offers=offers;
      return item;
    });
    const children = sections(name);
    if (children.length) block.hasMenuSection=children.map(menuSection);
    return block;
  }
  const foodMenu = {'@type':'Menu',...menuRef,name:brand+' Menu',url:menuURL,provider:business,inLanguage:'en-US',hasMenuSection:sections().map(menuSection)};
  const art = {
    menu:['heatwave','Heatwave sourdough pizza with hot coppa and fresh jalapeños'],
    visit:['pepperoni-at-psb','Pepperoni slice on a blue tray at Pizza Supreme Being in Sacramento'],
    careers:['pizza-at-the-oven','A freshly baked pizza coming out of the oven at Pizza Supreme Being'],
    catering:['pepperoni','A whole pepperoni pizza from Pizza Supreme Being'],
    merch:['sliz','SLIZ pizza plushie'],
    'merch/plushie':['sliz-charm','SLIZ bag charm'],
    'merch/hats':['dad-hat','Black PSB dad hat'],
    'merch/jersey':['jersey','City of Trees jersey']
  };
  const extraPhotos = {
    '':['pepperoni','hawaiian','pepperoni-at-psb','instagram-DgqHu2HvUBe','instagram-DgnIQYespGs','instagram-Dgg5bmHAx1p'],
    catering:['cheese','gourmet-veggie'],
    visit:['instagram-Dgg5bmHAx1p','instagram-DgnIQYespGs','instagram-DgqHu2HvUBe'],
    merch:['jersey','dad-hat','sliz-charm'],
    'merch/plushie':['sliz'],
    'merch/p/psb-city-of-trees-jersey':['jersey-back','jersey-detail']
  };
  function head(route,label,description,product) {
    const url=abs(route?route+'/':'');
    const title=route ? label+' | '+brand : label;
    const image=product?abs(product.photo):art[route]?photo(art[route][0]):abs('assets/social.jpg');
    const alt=product?.alt || art[route]?.[1] || 'Pizza Supreme Being, pepperoni pizza and Big Sliz';
    const file=image.split('/').pop();
    const [width,height]=({
      'social.jpg':[1200,630], 'pizza-at-the-oven.webp':[840,1260],
      'pepperoni-at-psb.webp':[720,1080], 'dad-hat.webp':[800,1066],
      'heatwave.webp':[1190,1190], 'pepperoni.webp':[1190,1190],
      'sliz.webp':[800,800], 'sliz-charm.webp':[800,800], 'jersey.webp':[800,800]
    })[file];
    const srcs = new Set([image,...(extraPhotos[route]||[]).map(photo)]);
    if (route==='menu') for (const src of menuImages) srcs.add(src);
    pages.set(url,srcs);
    const page = {
      '@type':product?'ItemPage':route==='menu'||route.startsWith('merch')?'CollectionPage':route==='visit'?'ContactPage':'WebPage',
      '@id':url+'#webpage',url,name:title,description,inLanguage:'en-US',
      isPartOf:website,about:business,primaryImageOfPage:{'@type':'ImageObject',url:image,caption:alt}
    };
    const graph=[site,restaurant,page];
    if (!route) page.significantLink=[menuURL,abs('visit/'),abs('catering/')];
    if (route==='careers') page.potentialAction={'@type':'ApplyAction',name:'Apply to PSB',target:url+'#apply'};
    if(route!=='menu') graph.push({'@type':'Menu',...menuRef,name:brand+' Menu',url:menuURL});
    if(route==='careers') {
      page.hasPart=[['roles','Pizza shop jobs in Sacramento'],['apply','Apply to PSB']].map(([id,name])=>({
        '@type':'WebPageElement',name,url:url+'#'+id
      }));
    }
    if (route) {
      const crumbs=[crumb(brand,base.href)];
      if (route.startsWith('merch/')) crumbs.push(crumb('Merch',abs('merch/')));
      if(product) crumbs.push(crumb(({plushie:'Plushies',jersey:'Jersey',hats:'Hats'})[product.type],abs('merch/'+product.type+'/')));
      crumbs.push(crumb(label,url));
      page.breadcrumb={'@type':'BreadcrumbList',itemListElement:crumbs.map((data,i)=>({'@type':'ListItem',position:i+1,...data}))};
    }
    if (!route || route==='visit') page.mainEntity=business;
    if (route==='menu') {
      page.mainEntity=menuRef;
      graph.push(foodMenu);
    }
    if (route==='catering') page.mainEntity={
      '@type':'Service',serviceType:'Pizza catering',name:label,description,provider:business,url,
      areaServed:{'@type':'City',name:'Sacramento'},
      potentialAction:{'@type':'AskAction',name:'Request a catering quote',target:url+'#inquiry'}
    };
    if (product) page.mainEntity={
      '@type':'Product',name:product.name,description:product.copy,image:product.gallery.map(abs),url,
      brand:{'@type':'Brand',name:brand},
      offers:{'@type':'Offer',price:product.price,priceCurrency:'USD',seller:business,url:square}
    };
    const ld=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
    return `<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta http-equiv="Content-Security-Policy" content="base-uri 'none'; object-src 'none'; form-action 'self'">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${escape(url)}">
<link rel="sitemap" type="application/xml" href="${abs('sitemap.xml')}">
<link rel="icon" type="image/png" sizes="192x192" href="assets/psb-icon.png">
<link rel="apple-touch-icon" href="assets/psb-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${brand}">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="${escape(url)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="${width}">
<meta property="og:image:height" content="${height}">
<meta property="og:image:type" content="${image.endsWith('.jpg')?'image/jpeg':'image/webp'}">
<meta property="og:image:alt" content="${escape(alt)}">
<meta name="twitter:card" content="${width>height?'summary_large_image':'summary'}">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${escape(alt)}">
<script type="application/ld+json">${ld}</script>`;
  }

  function writeFiles() {
    const entries = Array.from(pages, ([url,srcs])=>{
      const assets = Array.from(srcs,src=>{
        if (!src.startsWith(base.href) || !existsSync(join(root,src.slice(base.href.length)))) throw new Error('Missing sitemap image '+src);
        return `    <image:image><image:loc>${escape(src)}</image:loc></image:image>`;
      });
      return `  <url>
    <loc>${escape(url)}</loc>
${assets.join('\n')}
  </url>`;
    });
    writeFileSync(join(root,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`);
    writeFileSync(join(root,'robots.txt'),`User-agent: *
Allow: /
Sitemap: ${abs('sitemap.xml')}
`);
    writeFileSync(join(root,'404.html'),version(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow">
<title>Page Not Found | ${brand}</title>
<link rel="icon" href="${abs('assets/psb-icon.png')}">
<link rel="stylesheet" href="${abs('style.css')}?v=1">
<link rel="stylesheet" href="${abs('pages.css')}?v=1">
</head>
<body class="inside"><main class="cover texture"><div class="wrap split">
<div><h1 class="headline cooper">404</h1><p>We can’t find that page. We can find you a slice.</p>
<div class="pair"><a class="btn" href="${menuURL}">See the menu</a><a class="btn white" href="${base.href}">Back to PSB</a></div></div>
<a href="${base.href}"><img src="${abs('assets/psb-stacked.webp')}" alt="Pizza Supreme Being"></a>
</div></main></body></html>
`));
  }
  return {anchor,head,version,writeFiles};
}
