// The Twin Windows — game logic. Two canvases show the same painted scene; the right one is the
// twin, quietly altered at the level's declared differences (see scenes.js). Click a difference
// in either window to ring it in both. Wrong clicks cost time, hints ring one hiding place, and
// the clock is always ticking. ?shot=play|hint|win|title stages a fixed frame for screenshots.
import { LEVELS, W, H, drawScene } from './scenes.js';

const $ = (id) => document.getElementById(id);
const canvasL = $('canvas-left');
const canvasR = $('canvas-right');
const ctxL = canvasL.getContext('2d');
const ctxR = canvasR.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const SAVE_KEY = 'twin-windows-v1';
let save = { unlocked: 1, best: {}, totalBest: 0 };
try {
  const raw = window.localStorage.getItem(SAVE_KEY);
  if (raw) save = { ...save, ...JSON.parse(raw) };
} catch { /* storage may be unavailable; progress then lasts this visit */ }
function persist() {
  try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* see above */ }
}

// ---------------------------------------------------------------- state

const S = {
  screen: 'title',        // title | playing | paused | won | lost
  levelIndex: 0,
  found: new Set(),
  score: 0,
  timeLeft: 0,
  hintsLeft: 0,
  mistakes: 0,
  streak: 0,
  bestStreak: 0,
  hintId: null,
  hintUntil: 0,
  wrong: null,            // {x, y, side, until}
  pops: [],               // floating score labels {x, y, side, text, born}
  sparks: [],             // celebration particles {x, y, side, vx, vy, born, col}
  hover: null,            // {x, y, side} mouse position in scene coordinates
  aim: { x: W / 2, y: H / 2, side: 0, visible: false },
  magnifier: false,
  startedAt: 0,
  frozenT: null,          // screenshot mode: pin the animation clock
};

const level = () => LEVELS[S.levelIndex];
const remaining = () => level().diffs.length - S.found.size;
const now = () => performance.now() / 1000;
const animT = () => (S.frozenT !== null ? S.frozenT : now() - S.startedAt);

// ---------------------------------------------------------------- sound (synth, no files)

let audio = null;
function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!audio) return;
  const t0 = audio.currentTime + at;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(audio.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function ensureAudio() {
  if (!audio) {
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; }
  }
  if (audio && audio.state === 'suspended') audio.resume();
}
const sfx = {
  found(streak) { const base = 660 + Math.min(streak, 6) * 60; tone(base, 0, 0.22); tone(base * 1.335, 0.07, 0.26); tone(base * 2, 0.14, 0.3, 'sine', 0.1); },
  wrong() { tone(160, 0, 0.22, 'sawtooth', 0.07); tone(118, 0.05, 0.26, 'sawtooth', 0.07); },
  hint() { tone(1180, 0, 0.18, 'triangle', 0.12); tone(1560, 0.09, 0.24, 'triangle', 0.1); },
  click() { tone(520, 0, 0.07, 'triangle', 0.08); },
  win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.4, 'triangle', 0.15)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.17, 0.42, 'triangle', 0.13)); },
  tick() { tone(980, 0, 0.05, 'square', 0.035); },
};

// ---------------------------------------------------------------- flow

function say(text, bad = false) {
  const el = $('message');
  el.textContent = text;
  el.classList.toggle('bad', bad);
  $('status').textContent = text;
}

function startLevel(index) {
  S.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  S.found = new Set();
  S.score = 0;
  S.timeLeft = level().time;
  S.hintsLeft = level().hints;
  S.mistakes = 0;
  S.streak = 0;
  S.bestStreak = 0;
  S.hintId = null;
  S.wrong = null;
  S.pops = [];
  S.sparks = [];
  S.screen = 'playing';
  S.startedAt = now();
  showOverlay(null);
  say(`Scene ${S.levelIndex + 1}: ${level().name}. ${level().diffs.length} differences are hiding — good hunting.`);
  syncHud();
}

function endLevel(won) {
  S.screen = won ? 'won' : 'lost';
  const bonus = won ? Math.round(S.timeLeft) * 10 : 0;
  if (won) {
    S.score += bonus;
    save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, S.levelIndex + 2));
    save.best[level().id] = Math.max(save.best[level().id] || 0, S.score);
    save.totalBest = Object.values(save.best).reduce((a, b) => a + b, 0);
    persist();
    sfx.win();
    burst(W / 2, H / 2, 0); burst(W / 2, H / 2, 1);
  } else {
    sfx.lose();
  }
  $('end-title').innerHTML = won
    ? (S.levelIndex === LEVELS.length - 1 ? 'Every window <span class="accent">tells the truth!</span>' : 'Scene clear! <span class="accent">No lies left.</span>')
    : 'Time up — <span class="accent">the twin keeps its secrets.</span>';
  $('end-text').textContent = won
    ? `You found all ${level().diffs.length} differences in ${level().name} with ${fmtTime(S.timeLeft)} to spare.`
    : `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${level().name}. The rings show what you caught.`;
  $('end-score').textContent = S.score.toLocaleString('en-US');
  $('end-found').textContent = `${S.found.size}/${level().diffs.length}`;
  $('end-bonus').textContent = bonus.toLocaleString('en-US');
  $('end-mistakes').textContent = S.mistakes;
  $('end-streak').textContent = S.bestStreak;
  $('btn-next').style.display = won && S.levelIndex < LEVELS.length - 1 ? '' : 'none';
  showOverlay('overlay-end');
  say(won ? `Scene clear! Score ${S.score}.` : 'Time up.', !won);
  syncHud();
  buildLevelCards();
}

function toTitle() {
  S.screen = 'title';
  showOverlay('overlay-title');
  buildLevelCards();
  say('Pick a scene — or press Enter to start.');
  syncHud();
}

function showOverlay(id) {
  for (const el of document.querySelectorAll('.overlay')) el.classList.toggle('show', el.id === id);
}

function guess(x, y, side) {
  if (S.screen !== 'playing') return;
  ensureAudio();
  const hit = level().diffs.find(
    (d) => !S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) {
    S.found.add(hit.id);
    S.streak += 1;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    const points = 100 + (S.streak - 1) * 25;
    S.score += points;
    if (S.hintId === hit.id) S.hintId = null;
    S.pops.push({ x: hit.x, y: hit.y - hit.r - 6, side, text: `+${points}`, born: now() });
    burst(hit.x, hit.y, 0); burst(hit.x, hit.y, 1);
    sfx.found(S.streak);
    say(remaining() === 0
      ? `That was the last one — ${hit.label}!`
      : `Found it: ${hit.label}. ${remaining()} to go${S.streak >= 3 ? ` — streak of ${S.streak}!` : '.'}`);
    if (remaining() === 0) { syncHud(); endLevel(true); return; }
  } else {
    const already = level().diffs.some((d) => S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { say('That one is already ringed — keep looking.'); return; }
    S.mistakes += 1;
    S.streak = 0;
    S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.score = Math.max(0, S.score - 25);
    S.wrong = { x, y, side, until: now() + 0.8 };
    sfx.wrong();
    say('No difference there — 5 seconds gone.', true);
    if (S.timeLeft <= 0) { syncHud(); endLevel(false); return; }
  }
  syncHud();
}

function useHint() {
  if (S.screen !== 'playing' || S.hintsLeft <= 0) return;
  ensureAudio();
  const hidden = level().diffs.filter((d) => !S.found.has(d.id));
  if (!hidden.length) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  S.hintsLeft -= 1;
  S.hintId = pick.id;
  S.hintUntil = now() + 3.2;
  S.score = Math.max(0, S.score - 50);
  sfx.hint();
  say('A hint rings one hiding place — look at both windows!');
  syncHud();
}

function burst(x, y, side) {
  const cols = ['#39d0c4', '#ffd98a', '#ff8fa3', '#c39bff'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 40 + Math.random() * 110;
    S.sparks.push({ x, y, side, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, born: now(), col: cols[i % 4] });
  }
}

// ---------------------------------------------------------------- HUD

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function syncHud() {
  $('hud-level').textContent = `${S.levelIndex + 1} · ${level().name}`;
  $('hud-left').textContent = `${remaining()} left`;
  $('hud-score').textContent = S.score.toLocaleString('en-US');
  $('hud-hints').textContent = '✦'.repeat(S.hintsLeft) || '0';
  $('hud-streak').textContent = S.streak >= 2 ? `×${S.streak}` : '–';
  $('hud-streak').style.color = S.streak >= 3 ? 'var(--gold-2)' : '';
  $('btn-hint').disabled = S.screen !== 'playing' || S.hintsLeft <= 0;
  const dots = $('dots');
  dots.innerHTML = '';
  for (const d of level().diffs) {
    const i = document.createElement('i');
    if (S.found.has(d.id)) i.className = 'found';
    dots.appendChild(i);
  }
  $('cap-left').textContent = `${S.found.size} of ${level().diffs.length} found`;
  $('cap-right').textContent = remaining() === 0 ? 'identical at last' : `${remaining()} still hiding…`;
  syncClock();
}

function syncClock() {
  const el = $('hud-time');
  el.textContent = fmtTime(S.timeLeft);
  el.classList.toggle('low', S.timeLeft <= 15 && S.screen === 'playing');
  const bar = $('timebar');
  bar.style.width = `${Math.max(0, Math.min(100, (S.timeLeft / level().time) * 100))}%`;
  bar.classList.toggle('low', S.timeLeft <= 15);
}

function buildLevelCards() {
  const wrap = $('level-cards');
  wrap.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const locked = i >= save.unlocked && !shot;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-card';
    btn.disabled = locked;
    const best = save.best[lv.id];
    btn.innerHTML =
      `<span class="num">Scene ${i + 1}${locked ? ' · locked' : ''}</span>` +
      `<span class="name">${lv.name}</span>` +
      `<span class="meta">${lv.blurb}</span>` +
      `<span class="meta">${lv.diffs.length} differences · ${fmtTime(lv.time)} · ${lv.hints} hints</span>` +
      (best ? `<span class="stars">★ best ${best.toLocaleString('en-US')}</span>` : '');
    btn.addEventListener('click', () => { ensureAudio(); sfx.click(); startLevel(i); });
    wrap.appendChild(btn);
  });
  $('best-line').textContent = save.totalBest
    ? `Your best total across scenes: ${save.totalBest.toLocaleString('en-US')} points.`
    : 'Four scenes, thirty-four small lies. How sharp are your eyes?';
}

// ---------------------------------------------------------------- drawing overlays on the scenes

function ring(ctx, x, y, r, col, width, dash) {
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = width;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawMarks(ctx, side, t) {
  const pulse = 1 + Math.sin(t * 4) * 0.05;
  for (const d of level().diffs) {
    if (!S.found.has(d.id)) continue;
    ring(ctx, d.x, d.y, d.r * 0.82 * pulse, 'rgba(10,40,38,.65)', 7);
    ring(ctx, d.x, d.y, d.r * 0.82 * pulse, '#39d0c4', 3.6);
    ring(ctx, d.x, d.y, d.r * 0.82 * pulse + 5, 'rgba(255,217,138,.85)', 1.8, [5, 6]);
    ctx.fillStyle = '#39d0c4';
    ctx.beginPath(); ctx.arc(d.x + d.r * 0.58, d.y - d.r * 0.58, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0b2e2a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x + d.r * 0.58 - 4.5, d.y - d.r * 0.58);
    ctx.lineTo(d.x + d.r * 0.58 - 1, d.y - d.r * 0.58 + 3.6);
    ctx.lineTo(d.x + d.r * 0.58 + 5, d.y - d.r * 0.58 - 3.8);
    ctx.stroke();
  }
  if (S.hintId && now() < S.hintUntil) {
    const d = level().diffs.find((k) => k.id === S.hintId);
    if (d && !S.found.has(d.id)) {
      const grow = 1 + Math.sin(t * 6) * 0.16;
      ring(ctx, d.x, d.y, d.r * 1.25 * grow, 'rgba(80,52,8,.6)', 8);
      ring(ctx, d.x, d.y, d.r * 1.25 * grow, '#ffd166', 4, [10, 7]);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 22px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('✦', d.x, d.y - d.r * 1.25 * grow - 8);
    }
  }
  if (S.wrong && S.wrong.side === side && now() < S.wrong.until) {
    const { x, y } = S.wrong;
    ctx.strokeStyle = 'rgba(60,8,16,.7)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13); ctx.stroke();
    ctx.strokeStyle = '#ff6b81'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13); ctx.stroke();
  }
  // sparks + floating score labels
  const tNow = now();
  S.sparks = S.sparks.filter((p) => tNow - p.born < 0.85);
  for (const p of S.sparks) {
    if (p.side !== side) continue;
    const age = tNow - p.born;
    ctx.globalAlpha = 1 - age / 0.85;
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 90 * age * age, 3.4 - age * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  S.pops = S.pops.filter((p) => tNow - p.born < 1.25);
  for (const p of S.pops) {
    if (p.side !== side) continue;
    const age = tNow - p.born;
    ctx.globalAlpha = 1 - age / 1.25;
    ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,20,18,.75)';
    ctx.fillText(p.text, p.x + 1.5, p.y - age * 34 + 1.5);
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(p.text, p.x, p.y - age * 34);
  }
  ctx.globalAlpha = 1;
  // hover crosshair / keyboard aim ring / magnifier lens
  const focus = S.aim.visible ? { ...S.aim } : (S.hover && S.hover.side === side ? S.hover : null);
  if (focus && focus.side === side && S.screen === 'playing' && !shot) {
    const { x, y } = focus;
    if (S.magnifier) {
      const R = 62, zoom = 2.1, src = side === 0 ? canvasL : canvasR;
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(src, x - R / zoom, y - R / zoom, (2 * R) / zoom, (2 * R) / zoom, x - R, y - R, 2 * R, 2 * R);
      ctx.restore();
      ring(ctx, x, y, R, '#f2b64f', 3.4);
      ring(ctx, x, y, R + 4, 'rgba(36,19,53,.8)', 2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(36,19,53,.85)';
    for (const [dx, dy] of [[-22, 0], [22, 0], [0, -22], [0, 22]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 0.72, y + dy * 0.72);
      ctx.lineTo(x + dx, y + dy);
      ctx.stroke();
    }
  }
  if (S.screen === 'paused') {
    ctx.fillStyle = 'rgba(16,11,30,.88)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c9b995';
    ctx.font = 'italic 21px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('— covered while paused —', W / 2, H / 2);
  }
}

function render() {
  const t = animT();
  drawScene(ctxL, level(), 0, t);
  drawScene(ctxR, level(), 1, t);
  drawMarks(ctxL, 0, t);
  drawMarks(ctxR, 1, t);
}

// ---------------------------------------------------------------- loop

let lastFrame = now();
let lastTickSecond = -1;
function frame() {
  const tNow = now();
  const dt = Math.min(0.1, tNow - lastFrame);
  lastFrame = tNow;
  if (S.screen === 'playing' && !shot) {
    S.timeLeft -= dt;
    if (S.timeLeft <= 10.5 && S.timeLeft > 0) {
      const sec = Math.ceil(S.timeLeft);
      if (sec !== lastTickSecond) { lastTickSecond = sec; sfx.tick(); }
    }
    if (S.timeLeft <= 0) { S.timeLeft = 0; syncClock(); endLevel(false); }
    else syncClock();
  }
  render();
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- input

function scenePos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
for (const [canvas, side] of [[canvasL, 0], [canvasR, 1]]) {
  canvas.addEventListener('pointermove', (e) => {
    S.hover = { ...scenePos(canvas, e), side };
    S.aim.visible = false;
  });
  canvas.addEventListener('pointerleave', () => { if (S.hover && S.hover.side === side) S.hover = null; });
  canvas.addEventListener('pointerdown', (e) => {
    const p = scenePos(canvas, e);
    guess(p.x, p.y, side);
  });
}

function togglePause() {
  if (S.screen === 'playing') {
    S.screen = 'paused';
    showOverlay('overlay-pause');
    say('Paused. Press P to resume.');
  } else if (S.screen === 'paused') {
    S.screen = 'playing';
    showOverlay(null);
    say('Back to the hunt!');
  }
  syncHud();
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  ensureAudio();
  if (key >= '1' && key <= '4') {
    const i = Number(key) - 1;
    if (i < save.unlocked || shot) startLevel(i);
    else say(`Scene ${i + 1} is locked — clear scene ${save.unlocked} first.`, true);
    return;
  }
  switch (key) {
    case 'h': useHint(); break;
    case 'p': togglePause(); break;
    case 'escape':
      if (S.screen === 'paused') toTitle();
      else if (S.screen === 'playing') togglePause();
      break;
    case 'r':
      if (S.screen !== 'title') startLevel(S.levelIndex);
      break;
    case 'm':
      S.magnifier = !S.magnifier;
      say(S.magnifier ? 'Magnifier on — hover a window to zoom in.' : 'Magnifier off.');
      break;
    case 'enter':
    case ' ':
      if (S.screen === 'title') startLevel(Math.min(save.unlocked, LEVELS.length) - 1);
      else if (S.screen === 'won' && S.levelIndex < LEVELS.length - 1) startLevel(S.levelIndex + 1);
      else if (S.screen === 'lost') startLevel(S.levelIndex);
      else if (S.screen === 'playing' && S.aim.visible) guess(S.aim.x, S.aim.y, S.aim.side);
      break;
    case 'arrowleft': case 'arrowright': case 'arrowup': case 'arrowdown': {
      if (S.screen !== 'playing') break;
      S.aim.visible = true;
      const step = e.shiftKey ? 42 : 14;
      if (key === 'arrowleft') { S.aim.x -= step; if (S.aim.x < 0 && S.aim.side === 1) { S.aim.side = 0; S.aim.x = W - 8; } }
      if (key === 'arrowright') { S.aim.x += step; if (S.aim.x > W && S.aim.side === 0) { S.aim.side = 1; S.aim.x = 8; } }
      if (key === 'arrowup') S.aim.y -= step;
      if (key === 'arrowdown') S.aim.y += step;
      S.aim.x = Math.max(4, Math.min(W - 4, S.aim.x));
      S.aim.y = Math.max(4, Math.min(H - 4, S.aim.y));
      break;
    }
    default: break;
  }
});

$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', () => { ensureAudio(); togglePause(); });
$('btn-restart').addEventListener('click', () => { ensureAudio(); if (S.screen !== 'title') startLevel(S.levelIndex); });
$('btn-start').addEventListener('click', () => { ensureAudio(); sfx.click(); startLevel(Math.min(save.unlocked, LEVELS.length) - 1); });
$('btn-resume').addEventListener('click', togglePause);
$('btn-quit').addEventListener('click', toTitle);
$('btn-next').addEventListener('click', () => startLevel(S.levelIndex + 1));
$('btn-replay').addEventListener('click', () => startLevel(S.levelIndex));
$('btn-scenes').addEventListener('click', toTitle);

// ---------------------------------------------------------------- screenshot staging

function stageShot(name) {
  S.frozenT = 2.35;
  const find = (...ids) => ids.forEach((id) => S.found.add(id));
  if (name === 'hint') {
    startLevel(1);
    find('moon', 'cat');
    S.score = 225; S.hintsLeft = 2; S.timeLeft = 96; S.streak = 2; S.bestStreak = 2;
    S.hintId = 'lantern'; S.hintUntil = now() + 9999;
    say('A hint rings one hiding place — look at both windows!');
  } else if (name === 'win') {
    startLevel(2);
    find(...level().diffs.map((d) => d.id));
    S.score = 1125; S.timeLeft = 47; S.hintsLeft = 1; S.mistakes = 1; S.bestStreak = 5;
    endLevel(true);
  } else if (name === 'title') {
    S.levelIndex = 3;
    S.timeLeft = level().time; S.hintsLeft = level().hints;
    toTitle();
  } else { // play — the cover: mid-hunt in scene 1, rings on, plenty still hiding
    startLevel(0);
    find('cloud', 'flag', 'buoy');
    S.score = 350; S.hintsLeft = 3; S.timeLeft = 104; S.streak = 3; S.bestStreak = 3;
    say('Found it: the red buoy. 4 to go — streak of 3!');
  }
  syncHud();
  render();
  requestAnimationFrame(() => { render(); window.__shotReady = true; });
}

if (shot) {
  stageShot(shot);
} else {
  S.levelIndex = 0;
  S.timeLeft = level().time;
  S.hintsLeft = level().hints;
  toTitle();
  requestAnimationFrame(frame);
}
