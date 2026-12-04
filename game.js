(() => {
  const C = window.GAME_CONFIG, R = C.rules;
  const $ = (id) => document.getElementById(id);
  const el = {
    game: $('game'), wrap: $('wrap'), scene: $('scene'), doll: $('doll'), clip: $('doll-clip'), student: $('student'),
    smoke: $('smoke'), score: $('score'), best: $('best'), hearts: $('hearts'),
    tap: $('tap'), mute: $('mute'), overlay: $('overlay'), title: $('ov-title'),
    text: $('ov-text'), btn: $('ov-btn'),
  };

  /* ---------- saved progress (so refreshing the page can't refill hearts) ---------- */
  const KEY = 'studyOrScroll.v1';
  const save = { hearts: R.hearts, score: 0, best: 0 };
  try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {};
    for (const k in save) if (Number.isFinite(d[k]) && d[k] >= 0) save[k] = d[k];
    save.hearts = Math.min(save.hearts, R.hearts);
  } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

  /* ---------- 2:3 sizing ---------- */
  const layout = $('layout'), center = $('center');
  const desktopQuery = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
  function resize() {
    if (desktopQuery.matches) {
      // desktop: the game (2:3) takes the full height, ads use the space on both sides
      const cw = Math.floor(Math.min(el.wrap.clientHeight * 2 / 3, layout.clientWidth));
      center.style.width = cw + 'px';
      const room = (layout.clientWidth - cw) / 2;
      const sides = room >= 320 && layout.clientHeight >= 620;   // 300×600 ads need this much room
      layout.classList.toggle('no-side', !sides);
      if (sides) window.Ads.initSides();
    } else {
      center.style.width = '';
      layout.classList.add('no-side');
    }
    const w = Math.floor(Math.min(el.wrap.clientWidth, el.wrap.clientHeight * 2 / 3));
    el.game.style.width = w + 'px';
    el.game.style.height = Math.floor(w * 1.5) + 'px';
    el.game.style.fontSize = (w / 360 * 16) + 'px';
  }
  const ro = new ResizeObserver(resize);
  ro.observe(el.wrap); ro.observe(layout);
  addEventListener('resize', resize);

  /* ---------- placeholder art (shown only when your image is missing) ---------- */
  const svg = (vb, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const label = (x, y, t) => `<text x="${x}" y="${y}" font-size="14" font-weight="bold" text-anchor="middle" fill="#fff">${t}</text>`;
  const kid = (mode) => svg('0 0 200 200',
    `<rect x="38" y="70" width="14" height="115" rx="5" fill="#6b4a2f"/>
     <rect x="62" y="82" width="52" height="75" rx="18" fill="#2f80c0"/>
     <circle cx="92" cy="58" r="27" fill="#d9a679"/>
     <rect x="45" y="150" width="75" height="15" fill="#6b4a2f"/>
     <rect x="95" y="128" width="100" height="12" fill="#a9744a"/>
     <rect x="178" y="140" width="10" height="55" fill="#8a5c38"/>
     ${mode === 'scrolling' ? '<rect x="130" y="70" width="28" height="48" rx="5" fill="#111"/><path d="M139 84l13 10-13 10z" fill="#ff2e74"/>'
       : mode === 'caught' ? '<text x="92" y="66" font-size="22" text-anchor="middle">😱</text>'
       : '<path d="M118 126l25-8 25 8-25 4z" fill="#fff"/>'}` + label(100, 190, 'STUDENT'));
  const watcher = (looking, angry) => svg('0 0 120 220',
    `<path d="M60 85L105 200H15Z" fill="#6d3fb5"/><circle cx="60" cy="55" r="42" fill="#8b5cd6"/>
     ${looking ? `<circle cx="43" cy="52" r="10" fill="#fff"/><circle cx="77" cy="52" r="10" fill="#fff"/>
        <circle cx="43" cy="52" r="4" fill="#d00"/><circle cx="77" cy="52" r="4" fill="#d00"/>`
       : '<text x="60" y="68" font-size="36" text-anchor="middle">🎵</text>'}
     ${angry ? '<path d="M28 30l24 10M92 30l-24 10" stroke="#200" stroke-width="6"/>' : ''}` + label(60, 190, 'DOLL'));
  const room = svg('0 0 1080 1900', `<rect width="1080" height="1900" fill="#b9d7cf"/><rect y="1320" width="1080" height="580" fill="#9b7653"/>
     <rect x="127" y="530" width="348" height="359" fill="#e8f6ff" stroke="#fff" stroke-width="24"/>`);

  function loadImage(src, fallback, holder) {
    const box = document.createElement('div');
    box.className = holder.classList.contains('actor') ? 'frame' : 'fill';
    box.innerHTML = fallback;
    holder.appendChild(box);
    const img = new Image();
    img.alt = ''; img.draggable = false;
    img.onload = () => box.replaceChildren(img);
    img.src = src;
    return box;
  }
  loadImage(C.images.background, room.replace('<svg ', '<svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" '), $('background'));
  const frames = {
    student: {
      studying:  loadImage(C.images.studentStudying, kid('studying'), el.student),
      scrolling: loadImage(C.images.studentScrolling, kid('scrolling'), el.student),
      caught:    loadImage(C.images.studentCaught, kid('caught'), el.student),
    },
    doll: {
      away:    C.images.dollLookAway ? loadImage(C.images.dollLookAway, watcher(false), el.doll) : null,  // empty path = not used
      looking: loadImage(C.images.dollLooking, watcher(true), el.doll),
      caught:  loadImage(C.images.dollCaught, watcher(true, true), el.doll),
    },
  };

  /* ---------- smoke ---------- */
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      const p = document.createElement('i');
      p.className = 'puff';
      p.style.left = (col * 33 + Math.random() * 18 - 9) + '%';
      p.style.top = (row * 25 + Math.random() * 12 - 6) + '%';
      p.style.width = (65 + Math.random() * 35) + '%';
      // puffs near the bottom middle (where the doll arrives) appear first
      p.style.animationDelay = (Math.hypot(col - 1.5, row - 3) * .16) + 's';
      el.smoke.appendChild(p);
    }
  }
  if (C.images.smoke) {
    const img = new Image();
    img.alt = '';
    img.onload = () => { el.smoke.classList.add('custom'); el.smoke.appendChild(img); };
    img.src = C.images.smoke;
  }
  const W = C.layout.window;
  el.clip.style.clipPath = `inset(${W.top}% ${100 - W.right}% ${100 - W.bottom}% ${W.left}%)`;
  const show = (who, name) => {
    if (!frames[who][name]) name = 'looking';        // no image for this stage: keep the looking one
    for (const k in frames[who]) if (frames[who][k]) frames[who][k].classList.toggle('on', k === name);
  };
  const place = (node, p) => Object.assign(node.style, { left: p.x + '%', top: p.y + '%', width: p.size + '%' });

  /* ---------- sound (your files, or simple beeps if a file is missing) ---------- */
  let muted = false, actx = null, beepTimer = null;
  const audio = {};
  for (const [name, src] of Object.entries(C.sounds)) {
    const a = new Audio();
    a.preload = 'auto';
    a.onerror = () => { a.failed = true; };
    a.src = src;
    audio[name] = a;
  }
  audio.scrolling.loop = true;
  const BEEPS = { caught: [140, 90, 70, 140, 90, 60], reward: [523, 659, 784] };

  function beep(freq, delay = 0, dur = .14) {
    if (!actx || muted) return;
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + delay;
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(.15, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(actx.destination);
    o.start(t); o.stop(t + dur);
  }
  function fallbackSound(name) {
    (BEEPS[name] || []).forEach((f, i) => beep(f, i * .13));
  }
  // test tune: 8 notes spread over the look-away time, so you can hear it ending
  function testTune(ms) {
    stopBeeps();
    const notes = [392, 440, 523, 440, 494, 587, 523, 392];
    let i = 0;
    const next = () => { if (i < notes.length) beep(notes[i++], 0, .2); };
    next();
    beepTimer = setInterval(next, ms / notes.length);
  }
  function stopBeeps() { clearInterval(beepTimer); beepTimer = null; }

  function play(name, rate = 1, startAt = 0) {
    const a = audio[name];
    if (a.failed) return fallbackSound(name);
    a.unlocking = false;
    a.muted = muted;
    a.currentTime = startAt;
    a.preservesPitch = a.webkitPreservesPitch = R.keepPitch;
    a.playbackRate = rate;
    a.play().catch(() => {});
  }
  function stop(name) {
    audio[name].pause();
    if (name === 'lookAway') stopBeeps();
  }
  const stopAll = () => Object.keys(audio).forEach(stop);

  // Phones only allow sound after a tap, so unlock everything on the first one.
  let unlocked = false;
  function unlockAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!actx && AC) actx = new AC();
    if (actx && actx.state === 'suspended') actx.resume();
    if (unlocked) return;
    unlocked = true;
    for (const a of Object.values(audio)) {
      if (a.failed) continue;
      a.muted = true; a.unlocking = true;
      a.play().then(() => {
        if (a.unlocking) { a.pause(); a.currentTime = 0; a.muted = muted; a.unlocking = false; }
      }).catch(() => {});
    }
  }
  el.mute.onclick = () => {
    muted = !muted;
    el.mute.textContent = muted ? '🔇' : '🔊';
    Object.values(audio).forEach((a) => { a.muted = muted; });
  };

  /* ---------- game state ---------- */
  let state = 'menu';            // menu | playing | caught | locked | paused
  let phase = 'looking';         // looking | away
  let timeLeft = 0, lookedFor = 0, songDriven = false;
  let onReels = false, last = 0, caughtTimer = null;

  const between = ([a, b]) => a + Math.random() * (b - a);

  // score -> "45 min" or "1h 05m"
  function screenTime(score) {
    const total = Math.floor(score / R.scorePerMinute);
    if (total < 60) return total + ' min';
    return Math.floor(total / 60) + 'h ' + String(total % 60).padStart(2, '0') + 'm';
  }

  function renderHud() {
    el.score.textContent = screenTime(save.score);
    el.best.textContent = screenTime(save.best);
    el.hearts.innerHTML = Array.from({ length: R.hearts }, (_, i) =>
      `<i class="${i < save.hearts ? '' : 'lost'}">♥</i>`).join('');
  }

  function setButton(active) {
    el.tap.classList.toggle('active', active);
    el.tap.textContent = active ? 'RELEASE TO STUDY' : 'HOLD TO SCROLL';
  }
  function setReels(on) {
    if (on === onReels) return;
    onReels = on;
    show('student', on ? 'scrolling' : 'studying');
    setButton(on);
    if (on && !audio.scrolling.failed) play('scrolling'); else stop('scrolling');
  }

  function lookingSeconds() {
    const [min, max] = R.looking;
    const long = Math.random() < R.longLookChance;
    const seconds = long ? between([R.longLookMinSeconds, R.lookingLimitSeconds]) : between([min, max]);
    return Math.min(seconds, R.lookingLimitSeconds);
  }

  function startLooking() {
    phase = 'looking';
    lookedFor = 0;
    timeLeft = lookingSeconds() * 1000;
    stop('lookAway');
    el.doll.style.setProperty('--slide', R.dollRiseMs + 'ms');
    el.doll.classList.remove('hidden');       // rises up into the window
    show('doll', 'looking');
  }

  function startLookAway() {
    phase = 'away';
    el.doll.style.setProperty('--slide', R.dollSinkMs + 'ms');
    el.doll.classList.add('hidden');          // sinks below the window
    show('doll', 'away');
    const song = audio.lookAway, maxS = R.lookAwayMaxSeconds;
    const length = song.duration;
    songDriven = !song.failed && Number.isFinite(length) && length > 0;
    let rate = between(R.songSpeed);

    if (songDriven) {
      // speed up (within your limit) if needed to fit the maximum time
      rate = Math.min(R.songSpeed[1], Math.max(rate, length / maxS));
      const startAt = Math.max(0, length - maxS * rate);
      timeLeft = (length - startAt) / rate * 1000;
      song.loop = false;
      play('lookAway', rate, startAt);
    } else {
      timeLeft = Math.min(maxS, between(R.testSongSeconds) / rate) * 1000;
      if (song.failed) testTune(timeLeft);
      else { song.loop = true; play('lookAway', rate); }  // length not known yet
    }
  }

  function loop(now) {
    const dt = Math.min(now - last, 100);
    last = now;
    if (state === 'playing') {
      timeLeft -= dt;
      if (phase === 'away') {
        if (onReels) {
          save.score += R.pointsPerSecond * dt / 1000;
          if (save.score > save.best) save.best = save.score;
          renderHud();
        }
        // With real music, the doll looks when the audio actually ends.
        // The extra 1.5 s is only a backup if the browser stalls the audio.
        if (songDriven ? (audio.lookAway.ended || timeLeft <= -1500) : timeLeft <= 0) startLooking();
      } else {
        lookedFor += dt;
        if (onReels && lookedFor >= R.reactionTimeMs) caught();
        else if (timeLeft <= 0) startLookAway();
      }
    }
    requestAnimationFrame(loop);
  }

  function resetScene() {
    clearTimeout(caughtTimer);
    el.doll.classList.remove('attacking', 'hidden');
    el.clip.classList.remove('free');
    el.doll.style.setProperty('--approach', '0ms');   // snap back, no animation
    el.smoke.classList.remove('on', 'clearing');
    place(el.doll, C.layout.doll);
    place(el.student, C.layout.student);
    show('doll', 'looking');
    onReels = false;
    show('student', 'studying');
    setButton(false);
  }

  function startRound() {
    if (save.hearts <= 0) return showLocked();
    stopAll();
    resetScene();
    el.overlay.hidden = true;
    state = 'playing';
    startLooking();
    renderHud();
    persist();
  }

  function caught() {
    if (state !== 'playing') return;
    state = 'caught';
    save.hearts -= 1;      // saved immediately, so a refresh can't dodge it
    persist(); renderHud();
    stopAll();
    setButton(false);
    show('student', 'caught');        // both images swap the moment he is caught
    show('doll', 'caught');
    play('caught');
    el.doll.classList.remove('hidden');
    el.clip.classList.add('free');                       // no longer cut off by the window
    el.doll.classList.add('attacking');
    el.doll.style.setProperty('--approach', R.dollApproachMs + 'ms');
    place(el.doll, C.layout.dollCaught);                 // doll comes out of the window toward you...
    caughtTimer = setTimeout(() => {                     // ...then smoke covers the screen
      el.smoke.classList.add('on');
      if (navigator.vibrate) navigator.vibrate([100, 80, 100, 80, 200]);
      caughtTimer = setTimeout(afterCaught, R.caughtSceneSeconds * 1000);
    }, R.dollApproachMs);
  }

  function afterCaught() {
    // the caught music keeps playing until the player taps a button
    if (save.hearts <= 0) return showLocked();
    if (R.resetScoreOnCatch) { save.score = 0; persist(); }
    const n = save.hearts;
    showOverlay('Caught!', `You lost a heart.\n${n} heart${n > 1 ? 's' : ''} left.`, 'Continue', startRound);
  }

  function showOverlay(title, text, button, action) {
    el.title.textContent = title;
    el.text.textContent = text;
    el.btn.textContent = button;
    el.btn.disabled = !action;
    el.btn.onclick = action ? () => { unlockAudio(); action(); } : null;
    el.overlay.hidden = false;
  }

  /* ---------- out of hearts: rewarded ad ---------- */
  function showLocked(note = '') {
    state = 'locked';
    const text = () => `Watch an ad to play again.\n\nScreen time: ${screenTime(save.score)}\nBest: ${screenTime(save.best)}` + (note ? `\n\n${note}` : '');
    showOverlay('Game Over', text(), 'Loading ad…', null);
    window.Ads.prepareReward({
      onReady: (showAd) => showOverlay('Game Over', text(), '▶ Watch Ad', () => {
        el.btn.disabled = true;
        showAd();
      }),
      onUnavailable: () => showOverlay('Game Over',
        'Watch an ad to play again.\n\nNo ad is available right now. Please try again shortly.',
        'Try again', () => showLocked()),
      onStart: stopAll,
      onDismiss: () => setTimeout(() => showLocked('Watch the whole ad to get your hearts.'), 300),
      onReward: () => {
        if (state !== 'locked') return;          // reward only once
        save.hearts = R.hearts;
        save.score = 0;
        state = 'menu';
        persist(); renderHud(); stopAll(); resetScene(); play('reward');
        showOverlay('Hearts refilled!', `You have ${R.hearts} new hearts.`, 'Play again', startRound);
      },
    });
  }

  /* ---------- input ---------- */
  // hold = scroll, release = study
  function press() {
    if (state !== 'playing') return;
    setReels(true);
    if (phase === 'looking' && lookedFor >= R.reactionTimeMs) caught();
  }
  function release() {
    if (state === 'playing') setReels(false);
  }
  el.tap.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (e.button > 0) return;
    try { el.tap.setPointerCapture(e.pointerId); } catch (err) {}
    press();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.tap.addEventListener(t, release));
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' && state === 'playing') { e.preventDefault(); if (!e.repeat) press(); }
  });
  addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });
  addEventListener('contextmenu', (e) => { if (el.game.contains(e.target)) e.preventDefault(); });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    persist();
    if (state === 'playing') {
      state = 'paused';
      stopAll(); resetScene();
      showOverlay('Paused', 'Ready to continue?', 'Resume', startRound);
    }
  });
  addEventListener('pagehide', persist);

  /* ---------- start ---------- */
  resize(); resetScene(); renderHud();
  window.Ads.initBanner();
  if (save.hearts <= 0) showLocked();
  else showOverlay('Study or Scroll',
    'Hold the button to scroll. Let go to study.\n\nOnly scroll while the music plays.\nWhen it ends, the doll looks!\n\n🔊 Turn your sound on.',
    'Start', startRound);
  requestAnimationFrame((t) => { last = t; loop(t); });
})();
