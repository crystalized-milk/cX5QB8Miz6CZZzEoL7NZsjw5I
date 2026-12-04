/* All advertising code lives here.
   The game only calls: Ads.initBanner() and Ads.prepareReward(handlers). */
window.Ads = (() => {
  const cfg = window.GAME_CONFIG.ads;
  const $ = (id) => document.getElementById(id);
  const real = cfg.provider === 'adsense' && !!cfg.adsenseClient;
  let requestId = 0;

  if (real) {
    window.adsbygoogle = window.adsbygoogle || [];
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + cfg.adsenseClient;
    if (cfg.testMode) s.setAttribute('data-adbreak-test', 'on');
    document.head.appendChild(s);
    window.adsbygoogle.push({ preloadAdBreaks: 'on', sound: 'on' }); // adConfig()
  }

  function initBanner() {
    if (!real || !cfg.bannerSlot) return;   // keeps the placeholder
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.cssText = 'display:inline-block;width:320px;height:50px';
    ins.dataset.adClient = cfg.adsenseClient;
    ins.dataset.adSlot = cfg.bannerSlot;
    if (cfg.testMode) ins.dataset.adtest = 'on';
    $('ad-top').replaceChildren(ins);
    window.adsbygoogle.push({});
  }

  // Desktop only. game.js calls this once the side ads are actually visible.
  let sidesDone = false;
  function initSides() {
    if (sidesDone) return;
    sidesDone = true;
    if (!real) return;                       // keeps the placeholders
    [['ad-left', cfg.sideLeftSlot], ['ad-right', cfg.sideRightSlot]].forEach(([id, slot]) => {
      if (!slot) return;
      const ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.style.cssText = 'display:inline-block;width:300px;height:600px';
      ins.dataset.adClient = cfg.adsenseClient;
      ins.dataset.adSlot = slot;
      if (cfg.testMode) ins.dataset.adtest = 'on';
      $(id).replaceChildren(ins);
      window.adsbygoogle.push({});
    });
  }

  function demoAd(h) {
    const box = $('demo-ad'), count = $('demo-count'), claim = $('demo-claim');
    let left = 5;
    h.onStart();
    box.hidden = false;
    claim.hidden = true;
    count.textContent = left;
    const timer = setInterval(() => {
      left -= 1;
      count.textContent = left > 0 ? left : 'Done!';
      if (left <= 0) { clearInterval(timer); claim.hidden = false; }
    }, 1000);
    const close = (rewarded) => {
      clearInterval(timer);
      box.hidden = true;
      rewarded ? h.onReward() : h.onDismiss();
    };
    claim.onclick = () => close(true);
    $('demo-close').onclick = () => close(false);
  }

  /* handlers: onReady(showFn), onUnavailable(), onStart(), onReward(), onDismiss()
     Hearts are given ONLY through onReward(). */
  function prepareReward(h) {
    if (cfg.provider === 'demo') { h.onReady(() => demoAd(h)); return; }
    if (!real) { h.onUnavailable(); return; }   // misconfigured: never give free hearts

    const id = ++requestId;
    const current = () => id === requestId;
    let offered = false;
    const timeout = setTimeout(() => { if (current() && !offered) h.onUnavailable(); }, 8000);

    window.adsbygoogle.push({                    // adBreak()
      type: 'reward',
      name: 'refill_hearts',
      beforeReward: (showAdFn) => {
        if (!current()) return;
        offered = true;
        clearTimeout(timeout);
        h.onReady(showAdFn);                     // runs when the player taps the button
      },
      beforeAd: () => h.onStart(),
      adViewed: () => { if (current()) h.onReward(); },
      adDismissed: () => { if (current()) h.onDismiss(); },
      adBreakDone: () => {
        clearTimeout(timeout);
        if (current() && !offered) h.onUnavailable(); // no ad to show
      },
    });
  }

  return { initBanner, initSides, prepareReward };
})();
