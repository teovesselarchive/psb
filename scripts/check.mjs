// Check the generated HTML without a browser, dependencies or network access.
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFileSync(join(root,path),'utf8');
const matches=(str,re)=>Array.from(str.matchAll(re),m=>m[1]);
const xml=read('sitemap.xml');
const entries=matches(xml,/<loc>([^<]+)<\/loc>/g);
const base=entries[0];
if(process.env.PSB_SITE_URL) assert.equal(base,process.env.PSB_SITE_URL.replace(/\/?$/, '/'));
assert.match(read('index.html'), /<h1 id="shopname">.*Sourdough pizza in Sacramento.*<\/h1>/i);

const order=read('index.html').match(/data-square href="([^"]+)"/)[1];
assert.equal(order,'https://pizzasupremebeing.square.site/');
assert.ok(read('robots.txt').includes('Sitemap: '+base+'sitemap.xml'));
const titles=new Set(),descriptions=new Set(),links=[],seen=new Set();
const localFile=url=>url.pathname.slice(new URL(base).pathname.length)+(url.pathname.endsWith('/')?'index.html':'');
let orderLinks=0,menuItems=0;
for (const path of readdirSync(root,{recursive:true}).filter(p=>p.endsWith('.html')&&!p.startsWith('.git/'))) {
  const html=read(path);
  if (['404.html','cart/index.html','order/index.html','home/index.html'].includes(path)) {
    assert.match(html,/noindex,follow/);
    if (/^(order|cart)\//.test(path)) assert.ok(html.includes('content="0;url='+order+'"'));
    continue;
  }
  assert.equal(html.split('class="design-credit" target="_blank" rel="noopener noreferrer"').length,2,path);
  if (path==='index.html'||path.startsWith('merch/')) {
    assert.match(html,/<input type="checkbox" name="consent" required>/);
    assert.match(html,/<button class="btn" type="submit" disabled>Sign me up/);
  }
  if (path==='catering/index.html') assert.doesNotMatch(html,/Prefer email|catering@pizzasupremebeing/i);
  if (path==='careers/index.html') {
    assert.match(html, /<fieldset class="wide references"><legend>References \(required\)<\/legend>/);
    assert.doesNotMatch(html.split('id="job-application"')[1].split('</form>')[0], /<details/);
    assert.match(html, /type="file" id="resume" name="resume" accept=".pdf,application\/pdf"[^>]* required/);
    assert.equal(matches(html,/<input [^>]*name="reference[123]"[^>]* required/g).length,3);
    assert.doesNotMatch(html,/(?:Résumé|References) \(optional\)|Résumé link|Have a résumé file/i);
    assert.match(html,/Questions\? <a href="mailto:work@pizzasupremebeing\.com/);
  }
  const url=base+path.replace(/index\.html$/,'');
  seen.add(url);
  assert.deepEqual(matches(html,/<link rel="canonical" href="([^"]+)"/g),[url],path);
  assert.ok(html.includes('property="og:url" content="'+url+'"'));
  assert.equal(matches(html,/<h1\b/g).length,1,path);
  assert.doesNotMatch(html,/&(?:amp;)?item=|(?:cart|order)\/index\.html|id="cart-data"|id="copy-plan"/,path);
  assert.equal((html.match(/<form\b/g)||[]).length,["index.html","careers/index.html","catering/index.html"].includes(path)||path.startsWith("merch/")?1:0,path);
  assert.equal((html.match(/target="_blank"/g)||[]).length,(path==="index.html"?4:1)+html.split('href="'+order+'"').length-1,path);
  assert.doesNotMatch(html,/shop on square/i,path);
  for (const a of matches(html,/<a\b([^>]*>[\s\S]*?)<\/a>/g)) {
    const article = /href="https:\/\/(?:www\.foodnetwork\.com|pizzatoday\.com|www\.esquire\.com)\//.test(a);
    const newTab=article || a.includes('href="https://vessel-archive.com/"') || a.includes('href="'+order+'"');
    assert.equal(a.includes('target="_blank"'),newTab,path+' '+a.slice(0,100));
    if (newTab) assert.ok(a.includes('rel="noopener noreferrer"'),path);
    else assert.ok(!a.includes('new tab'),path);
    const label=a.split('>').slice(1).join('>').replace(/<[^>]*>/g,'').trim();
    if (/^(?:order\b|shop now)/i.test(label)) assert.ok(a.includes('href="'+order+'"'),path+' '+label);
  }
  const title=html.match(/<title>([^<]+)</)[1],desc=html.match(/name="description" content="([^"]+)"/)[1];
  assert.ok(!titles.has(title)&&!descriptions.has(desc),path);
  assert.ok(html.includes('name="twitter:image" content="'+base+'assets/'),path);
  assert.match(html,/property="og:image:width" content="[1-9]\d+"/);
  assert.ok(html.includes('http-equiv="Content-Security-Policy"'),path);
  titles.add(title); descriptions.add(desc);
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
  const page=graph.find(node=>node['@id']===url+'#webpage');
  assert.equal(page.url,url);
  assert.ok(html.includes('property="og:image" content="'+page.primaryImageOfPage.url+'"'));
  for(const part of page.hasPart||[]) assert.ok(html.includes('id="'+new URL(part.url).hash.slice(1)+'"'),path);
  for(const crumb of page.breadcrumb?.itemListElement||[]) assert.ok(entries.includes(crumb.item),crumb.item);
  for(const img of matches(html,/<img\b([^>]*)>/g)) {
    assert.match(img,/\balt="/,path);
    assert.ok(!(img.includes('loading="lazy"') && img.includes('fetchpriority="high"')),path);
    if(img.includes('class="round"')) assert.match(img,/-360.webp 360w, [^"]+-540.webp 540w"/,path);
  }
  if(path==='index.html'){
    const hero=html.match(/<img [^>]*id="pie"[^>]*>/)[0];
    for (const attr of ['srcset','sizes']) assert.ok(html.includes('image'+hero.match(new RegExp(attr+'="[^"]+"'))[0]));
    assert.ok(!html.includes('src="arcade.js?v=') || html.includes('data-src="arcade.js?v='));
    assert.doesNotMatch(html,/<script[^>]+src="arcade[.]js/);
  }
  const restaurant=graph.find(e=>e['@type']==='Restaurant');
  assert.equal(restaurant.potentialAction.target,order);
  assert.equal(restaurant.menu,base+'menu/');
  assert.equal(restaurant.address.addressLocality,'Sacramento');
  const ids=matches(html,/\sid="([^"]+)"/g);
  assert.equal(new Set(ids).size,ids.length,'Duplicate ID in '+path);
  const refs=matches(html,/\s(?:href|src|data-src|data-pie|data-slice)="([^"]+)"/g);
  for (const set of matches(html,/srcset="([^"]+)"/g)) refs.push(...set.split(',').map(s=>s.trim().split(' ')[0]));
  for (const ref of refs) {
    const target=new URL(ref,url);
    if (target.hostname.endsWith('.square.site')) {
      assert.equal(target.href,order,path);
      orderLinks++;
    }
    if (target.origin===new URL(base).origin) {
      assert.ok(target.href.startsWith(base),'Link outside deployment '+target);
      const dest=localFile(target);
      assert.ok(existsSync(join(root,dest)),path+' -> '+dest);
      if (target.hash) assert.ok(read(dest).includes('id="'+target.hash.slice(1)+'"'),path+' -> '+target.hash);
      if (dest.endsWith('.html')) links.push([url,target.href.split('#')[0]]);
    }
  }
  assert.ok(html.includes('data-square href="'+order+'"'));
  if (['index.html','menu/index.html','accessibility/index.html','catering/index.html'].includes(path)) {
    const warning=html.indexOf('id="food-advisory"');
    assert.ok(warning>0 && html.includes('Caesar*'),path);
    assert.ok(html.includes('Consuming raw or undercooked meats, mayonnaise or eggs may increase your risk of foodborne illness.'),path);
    if(path!=='catering/index.html'){
      assert.ok(warning>html.indexOf('>Drinks</h3>') && warning>html.indexOf('id="drinks"'),path);
      assert.ok(html.includes('aria-describedby="food-advisory"'),path);
    }
  }
  if (path==='index.html' || path==='menu/index.html') {
    const pans=matches(html, /class="pan-photo" data-full="([^"]+)-960.webp"><img src="\1-540.webp"/g);
    assert.equal(new Set(pans).size,4,path+' square photos');
    for(const pan of pans) assert.ok(existsSync(join(root,path,'..',pan+'-960.webp')));
  }
  if (path==='menu/index.html') {
    const raw=JSON.parse(html.match(/id="menu-data">(.+?)<\/script>/)[1]);
    const rows=raw.flatMap(([,,labels,rows])=>rows.map(row=>({row,labels})));
    const flatten=section=>[...(section.hasMenuItem||[]),...(section.hasMenuSection||[]).flatMap(flatten)];
    const items=flatten(graph.find(e=>e['@type']==='Menu'));
    assert.equal(items.length,rows.length);
    assert.equal(items.length,matches(read('index.html'),/<(?:article class="dish"|li class="flavor")/g).length);
    assert.equal(items.length,matches(read('accessibility/index.html'),/<(?:dt class="heavy"|li class="flavor")/g).length);
    items.forEach((item,i)=>{
      const {row,labels}=rows[i];
      const prices=row.slice(2,2+labels.length).filter(Number.isFinite);
      const offers=item.offers||[];
      assert.deepEqual(offers.filter(o=>o.url!==order).map(o=>o.price),prices,item.name);
      assert.ok(offers.every(o=>o.price>0 && o.priceCurrency==='USD'));
      const anchor=new URL(item.url).hash.slice(1);
      for(const doc of [html,read('index.html')]){
        assert.ok(['<article class="dish"','<li class="flavor"'].some(tag=>doc.includes(tag+' id="'+anchor+'"')),item.name);
      }
    });
    menuItems=items.length;
  }
}
assert.deepEqual([...seen].sort(),entries.slice().sort());
const reachable=new Set([base]);
for (let n=0;n<entries.length;n++) for (const [from,to] of links) if (reachable.has(from)) reachable.add(to);
assert.deepEqual(reachable,seen);
const images=new Set(matches(xml,/<image:loc>([^<]+)<\/image:loc>/g));
for (const src of images) assert.ok(src.startsWith(base)&&existsSync(join(root,localFile(new URL(src)))),src);
console.log('Verified',seen.size,'public pages,',menuItems,'menu items,',images.size,'sitemap images and',orderLinks,'direct Square links.');
