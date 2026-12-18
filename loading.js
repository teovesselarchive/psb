// One nonblocking indicator for slow, visible work. Never wait for the animation.
(() => {
  const delay = 800;
  const pending = new Map();
  let token;
  function createToken() {
    const badge = document.createElement('span');
    badge.className = 'psb-loader';
    badge.setAttribute('role','status');
    badge.innerHTML = '<span class="sr">Loading…</span><span class="psb-perspective" aria-hidden="true"><span class="psb-token"></span></span>';
    const disc = badge.querySelector('.psb-token');
    disc.style.setProperty('--stamp', 'url("data:image/webp;base64,' + stamp + '")');
    // Extrude only the ink in the transparent Sacramento logo.
    for (let i=0; i<=12; i++) {
      const layer = document.createElement('i');
      layer.style.setProperty('--depth', i-6);
      disc.append(layer);
    }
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

  // Small texture from assets/psb-sacramento-stamp.webp, embedded so the indicator
  // itself never queues a second request on a slow connection.
  const stamp = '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';
  const logo = document.querySelector('span.menu-stamp');
  if (logo) logo.style.backgroundImage = 'url("data:image/webp;base64,' + stamp + '")';
})();
