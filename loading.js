// One nonblocking indicator for slow, visible work. Never wait for the animation.
(() => {
  const delay = 800;
  const pending = new Map();
  let token;
  // Outlines follow the three glyphs of the 600 × 213 PSB mark.
  const outlines = [
    [101,'M6 27Q6 9 30 10Q76 11 114 7C222 -1 227 149 99 134C96 183 117 165 119 185Q121 207 65 207Q7 207 11 185C14 161 31 185 31 146L31 54C31 38 6 47 6 27Z M99 46L99 97C138 107 137 37 99 46Z'],
    [294,'M330 14C343 16 346 1 365 21C394 57 370 98 340 69C326 56 316 47 302 48C286 48 284 66 303 71C327 78 382 83 382 138C382 195 322 222 241 201C219 195 210 183 206 145C204 121 224 118 236 135C248 153 253 167 284 167C302 167 310 155 293 148C274 140 246 139 224 110C182 54 248 -16 330 14Z'],
    [491,'M392 27C394 -4 438 15 489 10C586 -3 591 68 558 94Q554 97 562 99C619 124 591 210 516 205C477 202 447 205 415 205C388 206 385 182 402 175C415 170 409 145 414 63C415 30 392 50 392 27Z M484 48L484 85Q484 91 493 89C510 88 508 41 490 44Q484 43 484 48Z M484 130Q483 168 489 170Q514 174 510 143Q509 121 490 122Q484 122 484 130Z']
  ];
  let glyphs;
  function drawLogo(ctx,width,height,phase){
    glyphs ??= outlines.map(([cx,path])=>[cx,new Path2D(path)]);
    const scale=width/680;
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.translate(width/2,height/2);ctx.scale(scale,scale);ctx.rotate(-.079);
    ctx.lineJoin='round';ctx.lineCap='round';
    glyphs.forEach(([cx,path],i)=>{
      // Rotate each extrusion about its own horizontal axis, staggered left to right.
      const t=Math.max(0,Math.min(1,(phase-.065-i*.115)/.56));
      const lift=Math.sin(Math.PI*t)**2;
      const angle=.34+.58*lift*Math.sin(2*Math.PI*t), yaw=-.22+.88*lift;
      const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(yaw),v=Math.sin(yaw);
      const ink='#0a0914', x=cx-300, y=-39*lift;
      ctx.save();
      ctx.translate(x,y);
      // Parallel cross sections of a 54-unit solid. Project the rotated local
      // axes into the canvas, painting the far cap first, including counters.
      function plane(z){
        ctx.translate(v*c*z,-s*z);
        ctx.transform(u,0,v*s,c,0,0);
        ctx.translate(-cx,-106);
      }
      function coat(z,fill,stroke,weight){
        ctx.save();plane(z);
        ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke(path);
        ctx.fillStyle=fill;ctx.fill(path,'evenodd');ctx.restore();
      }
      // Increase sampling as more of the side wall becomes visible.
      const levels=Math.ceil(8+14*Math.abs(s)+9*Math.abs(v));
      for(let j=0;j<=levels;j++){
        const z=54*j/levels-27;
        coat(z,ink,ink,11);
      }
      const edge=ctx.createLinearGradient(-90,-80,65,90);
      edge.addColorStop(0,'#c5f4ff');edge.addColorStop(.38,'#74bcf6');edge.addColorStop(1,'#2559c4');
      for(let j=1;j<levels;j++){
        const z=54*j/levels-27;
        coat(z,edge,edge,1.5);
      }
      const face=ctx.createLinearGradient(0,-105,0,108);
      face.addColorStop(0,'#f5ff92');face.addColorStop(.32,'#cdee00');face.addColorStop(1,'#afd100');
      coat(27,face,ink,10);
      ctx.save();plane(27);
      ctx.clip(path,'evenodd');ctx.translate(0,4);
      ctx.lineWidth=5;ctx.strokeStyle='#ffffff96';ctx.stroke(path);ctx.restore();
      ctx.restore();
    });
    ctx.restore();
  }
  function createToken() {
    const badge=document.createElement('span');
    badge.className='psb-loader';
    badge.setAttribute('role','status');
    badge.innerHTML='<span class="sr">Loading…</span><canvas aria-hidden="true"></canvas>';
    const canvas=badge.querySelector('canvas');
    const ctx=canvas.getContext?.('2d');
    if(!ctx || typeof Path2D==='undefined'){
      badge.textContent='PSB';
      return badge;
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let start;
    function paint(now){
      if(!badge.isConnected)return;
      start ??= now;
      const intro=!!badge.closest('#roll-coin');
      const still=reduced.matches||document.documentElement.classList.contains('reduce-motion');
      const elapsed=now-start;
      const phase=still?0:intro?Math.min(1,elapsed/1450):(elapsed%2400)/2400;
      const width=Math.min(1100,Math.max(250,Math.round(canvas.clientWidth*Math.min(3,devicePixelRatio||1))));
      if(canvas.width!==width || canvas.height!==Math.round(width*.56)){canvas.width=width;canvas.height=Math.round(width*.56)}
      drawLogo(ctx,width,canvas.height,phase);
      if(!still&&(!intro||phase<1))requestAnimationFrame(paint);
    }
    requestAnimationFrame(paint);
    return badge;
  }
  function render() {
    const dialog = document.querySelector('dialog[open]');
    for (const host of pending.keys()) {
      if (!host.isConnected || (dialog && !dialog.contains(host)) || !host.getClientRects().length) continue;
      token ??= createToken();
      if (token.parentElement !== host) host.append(token);
      return;
    }
    token?.remove();
    token=null;
  }
  function wait(host) {
    let started = false;
    const timer = setTimeout(() => {
      started = true;
      pending.set(host,(pending.get(host) || 0) + 1);
      render();
    },delay);
    let done = false;
    return () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (!started) return;
      const count = pending.get(host);
      if (count === undefined) return;
      if (count > 1) pending.set(host,count-1);
      else pending.delete(host);
      render();
    };
  }
  // Detached carousel photos only count when the visitor requests that slide.
  globalThis.psbWait = wait;
  wait.createToken = createToken;

  // Ignore offscreen lazy images and completed requests, including broken images.
  const frames = '.feature,.ident,.pizza-art,.product-shot,.dishshot,.portrait-photo,.photo,.post-grid a,.menu-art,.wing-art,.merch-art,.order-art,.pie-pile,.soda-cutouts,.tv-screen';
  const visible = new Set();
  const images = new Map();
  function check(img) {
    if (img.matches('.round')) {
      img.parentElement.classList.toggle('photo-failed',img.complete && !img.naturalWidth);
    }
    if (img.complete || !visible.has(img)) {
      images.get(img)?.();
      images.delete(img);
    } else if (!images.has(img)) {
      images.set(img,wait(img.closest(frames)));
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
        check(target);
      }
    });
    const sources = new MutationObserver(changes => {
      for (const {target} of changes) check(target);
    });
    for (const img of document.images) {
      if (!img.closest(frames)) continue;
      observer.observe(img);
      sources.observe(img,{attributes:true,attributeFilter:['src','srcset']});
      img.addEventListener('load',() => check(img));
      img.addEventListener('error',() => check(img));
    }
  }
  // Let the browser handle all routing. Stop on abort, page cache restore or timeout.
  let stopNavigation;
  function navigating(signal) {
    stopNavigation?.();
    const end = wait(document.querySelector('dialog[open]') || document.body);
    const timeout = setTimeout(end,15000);
    stopNavigation = () => { clearTimeout(timeout); end(); };
    signal?.addEventListener('abort',stopNavigation,{once:true});
  }
  if (window.navigation) {
    window.navigation.addEventListener('navigate', event => {
      stopNavigation?.();
      if (!event.destination.sameDocument && event.downloadRequest == null && /^https?:/.test(event.destination.url)) navigating(event.signal);
    });
    window.navigation.addEventListener('navigateerror',() => stopNavigation?.());
  } else {
    window.addEventListener('click',event => {
      const a = event.target.closest('a[href]');
      if (!a || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download') || !/^https?:$/.test(a.protocol)) return;
      if (a.href.split('#')[0] !== location.href.split('#')[0]) navigating();
    });
  }
  window.addEventListener('pagehide',() => stopNavigation?.());
  window.addEventListener('pageshow',() => stopNavigation?.());
  document.addEventListener('keydown',event => { if (event.key === 'Escape') stopNavigation?.(); });
})();
