// PSB's free-play cabinet. All coordinates are in the 480 × 360 glass viewBox.
(() => {
  'use strict';
  const game = document.querySelector('#psb-arcade');
  if (!game || typeof game.showModal !== 'function') return;

  const find = selector => game.querySelector(selector);
  const machine = find('.sliz-machine');
  const glass = find('#sliz-glass');
  const hook = find('#sliz-grip');
  const carriage = find('#sliz-carriage');
  const coils = [find('#sliz-coils'), find('#sliz-cable')];
  const jaws = [find('#sliz-left'), find('#sliz-right')];
  const sight = find('#sliz-sight');
  const toy = find('#sliz-toy');
  const readout = find('#sliz-message');
  const tally = find('#sliz-wins');
  const drop = find('#sliz-drop');
  const controls = [...game.querySelectorAll('.sliz-controls button')];
  const drives = controls.filter(button => button.dataset.drive);
  const result = find('.sliz-result');
  const prize = find('.sliz-jump');
  const replay = find('#sliz-replay');
  const speaker = find('.arcade-sound');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motionOff = () => reduced.matches || document.documentElement?.classList.contains('reduce-motion');
  const inks = ['#ff6a69', '#74bcf6', '#cdee00', '#ffe455', '#fc9fcd', '#b391ff', '#fff'];
  const clamp = x => Math.max(65, Math.min(415, x));
  const translate = (node, x, y) => node.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  const ease = t => t * t * (3 - 2 * t);
  const mix = (from, to, t) => from + (to - from) * t;

  // Decorative capsules stay behind the toy except for a row at the front lip.
  function fillPit() {
    const pit = find('#sliz-pit'), front = find('#sliz-front');
    for (let row = 0; row < 4; row++) {
      for (let col = -1; col < 12; col++) {
        const orb = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        const x = col * 46 + (row % 2) * 21;
        const y = 268 + row * 32 + Math.sin(col * 4.17 + row) * 7;
        orb.setAttribute('href', '#sliz-orb');
        orb.setAttribute('color', inks[(col + row * 3 + 8) % inks.length]);
        orb.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + Math.sin(col * 6.7 + row) * 54 + ')');
        (row === 3 ? front : pit).append(orb);
      }
    }
    const confetti = find('.sliz-confetti');
    for (let i = 0; i < 50; i++) {
      const flake = document.createElement('i');
      flake.style.background = inks[i % inks.length];
      flake.style.setProperty('--dx', (Math.random() - .5) * 99 + 'vw');
      flake.style.setProperty('--dy', (Math.random() * 53 - 57) + 'vh');
      flake.style.setProperty('--duration', (1.05 + Math.random() * 1.4) + 's');
      confetti.append(flake);
    }
  }

  // Sound starts muted. No downloads or autoplay.
  let audio, sound = false;
  function notes(...pitches) {
    if (!sound || !audio || document.hidden) return;
    pitches.forEach((pitch, i) => {
      const note = audio.createOscillator(), gain = audio.createGain();
      const start = audio.currentTime + i * .092;
      note.type = 'triangle';
      note.frequency.value = pitch;
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(.087, start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .19);
      note.connect(gain).connect(audio.destination);
      note.start(start);
      note.stop(start + .2);
    });
  }
  speaker.addEventListener('click', () => {
    audio ??= new AudioContext();
    sound = !sound;
    speaker.setAttribute('aria-pressed', String(sound));
    if (sound) { audio.resume(); notes(523, 784); }
    else audio.suspend();
  });
  if (!window.AudioContext) speaker.hidden = true;

  let wins = 0, frame, lastTick, turn = 0;
  let phase, elapsed, angle, x, toyX, direction = 0, held = 0, drag = null;
  let caught = false, guided, grabX;
  const tolerance = 34, restY = 53, reachY = 211, pitY = 266;

  function guide() {
    const offset = toyX - x;
    const label = Math.abs(offset) <= tolerance ? 'ready' : offset > 0 ? 'right' : 'left';
    if (label === guided) return;
    guided = label;
    const ready = label === 'ready';
    machine.classList.toggle('locked', ready);
    readout.textContent = ready ? 'On target! Drop now' : label === 'right' ? 'Move right →' : '← Move left';
    if (ready) notes(880);
  }
  function pose(height, grip, tx, ty, tilt) {
    translate(carriage, x, 0);
    translate(hook, 0, height);
    for (const line of coils) line.setAttribute('d', 'M0 29V' + height);
    for (const jaw of jaws) jaw.setAttribute('transform', 'rotate(' + (-23 * grip) + ' -14 10)');
    translate(sight, x, 0);
    toy.setAttribute('transform', 'translate(' + tx + ' ' + ty + ') rotate(' + tilt + ')');
  }
  function aim(dt) {
    if (direction) {
      held += dt;
      if (held > .16) x = clamp(x + direction * dt * 208);
    }
    if (!motionOff()) angle += dt * Math.min(.9, .44 + wins * .045);
    toyX = 240 + 145 * Math.sin(angle);
    guide();
    const bounce = motionOff() ? 0 : Math.sin(angle * 6);
    pose(restY, 0, toyX, pitY + 4 * bounce, bounce * 5);
  }
  function release() {
    direction = 0;
    drag = null;
    for (const button of drives) button.classList.remove('driving');
  }
  function beginRound() {
    release();
    phase = 'aim';
    elapsed = 0;
    guided = null;
    angle = turn++ % 2 ? -1.05 : 1.05;
    x = angle > 0 ? 121 : 359;
    sight.removeAttribute('visibility');
    toy.removeAttribute('visibility');
    result.hidden = true;
    machine.inert = false;
    for (const button of controls) button.setAttribute('aria-disabled', 'false');
    aim(0);
  }
  function grab() {
    if (phase !== 'aim') return;
    release();
    // Judge the instant Drop is pressed. The toy stops moving during the descent.
    grabX = toyX;
    caught = Math.abs(grabX - x) <= tolerance;
    phase = 'down';
    elapsed = 0;
    sight.setAttribute('visibility', 'hidden');
    machine.classList.remove('locked');
    for (const button of controls) button.setAttribute('aria-disabled', 'true');
    readout.textContent = 'Claw dropping…';
    notes(523, 392, 330);
  }
  function celebrate() {
    phase = 'won';
    wins++;
    tally.textContent = String(wins).padStart(2, '0');
    readout.textContent = 'You got him! Wins ' + wins;
    const from = toy.getBoundingClientRect();
    toy.setAttribute('visibility', 'hidden');
    result.hidden = false;
    machine.inert = true;
    // Offset the launch to match the claw even on small or rotated screens.
    const room = result.getBoundingClientRect();
    const cx = room.left + prize.offsetLeft + prize.offsetWidth / 2;
    const cy = room.top + prize.offsetTop + prize.offsetHeight / 2;
    prize.style.setProperty('--start-x', from.left + from.width / 2 - cx + 'px');
    prize.style.setProperty('--start-y', from.top + from.height / 2 - cy + 'px');
    prize.style.setProperty('--start-scale', String(from.width / (prize.offsetWidth || 1)));
    notes(523, 659, 784, 1047, 1319, 1568);
    replay.focus({preventScroll:true});
  }
  function advance(dt) {
    if (phase === 'aim') { aim(dt); return; }
    elapsed += dt;
    const duration = motionOff() ? .07 : {down:.49, grab:.28, lift:.63, miss:.59}[phase];
    const t = ease(Math.min(1, elapsed / duration));
    const tilt = motionOff() ? 0 : 7 * Math.sin(t * Math.PI * 2) * (1 - t);
    if (phase === 'down') pose(mix(restY, reachY, t), 0, grabX, pitY, 0);
    if (phase === 'grab') pose(reachY, t, caught ? mix(grabX, x, t) : grabX, pitY, 0);
    if (phase === 'lift') {
      const y = mix(reachY, restY, t);
      pose(y, 1, caught ? x : grabX, caught ? y + pitY - reachY : pitY, caught ? tilt : 0);
    }
    if (phase === 'miss') pose(restY, 1 - t, grabX, pitY, 0);
    if (t < 1) return;
    elapsed = 0;
    switch (phase) {
      case 'down': phase = 'grab'; notes(210); break;
      case 'grab':
        phase = 'lift';
        readout.textContent = caught ? 'Hang tight, Sliz!' : 'Just missed!';
        if (caught) notes(440, 659);
        else notes(294, 220, 165);
        break;
      case 'lift':
        if (caught) celebrate();
        else { phase = 'miss'; readout.textContent = 'Try again!'; }
        break;
      case 'miss':
        phase = 'aim';
        sight.removeAttribute('visibility');
        for (const button of controls) button.setAttribute('aria-disabled', 'false');
        guided = null;
        aim(0);
        break;
    }
  }
  function tick(now) {
    frame = null;
    if (!game.open || document.hidden || phase === 'won') return;
    const dt = Math.min(.05, (now - lastTick) / 1000);
    lastTick = now;
    advance(dt);
    if (phase !== 'won' && (phase !== 'aim' || !motionOff() || direction)) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (frame != null || !game.open || document.hidden) return;
    lastTick = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function drive(value) {
    if (phase !== 'aim') return;
    release();
    direction = value;
    held = 0;
    x = clamp(x + direction * 22);
    drives.find(b => Number(b.dataset.drive) === direction).classList.add('driving');
    aim(0);
    wake();
  }
  for (const button of drives) {
    const step = Number(button.dataset.drive);
    button.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary || phase !== 'aim') return;
      button.setPointerCapture(e.pointerId);
      drive(step);
    });
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('click', e => {
      if (!e.detail) { drive(step); release(); } // Native keyboard / assistive activation.
    });
  }
  function aimAt(e) {
    const box = glass.getBoundingClientRect();
    x = clamp((e.clientX - box.left) * 480 / box.width);
    aim(0);
  }
  glass.addEventListener('pointerdown', e => {
    if (phase !== 'aim' || e.button !== 0 || !e.isPrimary) return;
    release();
    drag = e.pointerId;
    glass.setPointerCapture(drag);
    aimAt(e);
  });
  glass.addEventListener('pointermove', e => {
    if (phase === 'aim' && e.pointerId === drag) aimAt(e);
  });
  glass.addEventListener('lostpointercapture', () => { drag = null; });
  drop.addEventListener('click', () => { grab(); wake(); });
  game.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || phase === 'won') return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (!e.repeat) drive(e.key === 'ArrowLeft' ? -1 : 1);
    } else if (e.code === 'Space' && e.target === drop) {
      e.preventDefault();
      if (!e.repeat) { grab(); wake(); }
    }
  });
  game.addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') release();
  });
  replay.addEventListener('click', () => {
    beginRound();
    drop.focus({preventScroll:true});
    wake();
  });
  function openGame() {
    if (game.open) return;
    beginRound();
    game.showModal();
    game.scrollTop = 0;
    if (sound) audio.resume();
    wake();
  }
  function closeGame() {
    if (!game.open) return;
    game.close();
    if (location.hash === '#arcade') history.replaceState(null, '', location.pathname + location.search);
  }
  find('.arcade-exit').addEventListener('click', closeGame);
  find('.sliz-done').addEventListener('click', closeGame);
  game.addEventListener('cancel', e => { e.preventDefault(); closeGame(); });
  game.addEventListener('close', () => {
    if (game.open) return;
    cancelAnimationFrame(frame);
    frame = null;
    release();
    if (audio) audio.suspend();
  });
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => {
    if (!game.open) return;
    if (document.hidden) { release(); if (audio) audio.suspend(); }
    else { if (sound) audio.resume(); wake(); }
  });
  reduced.addEventListener('change', wake);
  document.addEventListener('psb-motion', () => { if (game.open) wake(); });
  fillPit();
  for (const entry of document.querySelectorAll('[data-arcade]')) {
    entry.hidden = false;
    entry.addEventListener('click', openGame);
  }
  document.querySelector('.arcade-strip').hidden = false;
  if (location.hash === '#arcade') openGame();
  window.addEventListener('hashchange', () => {
    if (location.hash === '#arcade') openGame();
    else if (game.open) closeGame();
  });
})();
