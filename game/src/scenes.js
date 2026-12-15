// The four painted scenes of The Twin Windows. Every scene is drawn twice from the same code:
// side 0 is the original, side 1 is the twin, and the only places the two drawings may disagree
// are the declared differences. Each difference owns an id, a centre and a click radius; the
// drawing code asks alt(id) at exactly that spot and paints the changed version on the twin.
// All art is procedural Canvas 2D — gradients, seeded stars and hand-placed props, no images.

export const W = 560;
export const H = 420;

// ---------------------------------------------------------------- small drawing helpers

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function poly(c, pts) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
}
function line(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); }
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
/** Deterministic pseudo-random stream, so both windows (and every run) scatter identically. */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function cloud(c, x, y, s, col) {
  c.fillStyle = col;
  ell(c, x, y, 34 * s, 15 * s); c.fill();
  ell(c, x - 24 * s, y + 5 * s, 24 * s, 11 * s); c.fill();
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s); c.fill();
  ell(c, x + 2 * s, y - 10 * s, 22 * s, 13 * s); c.fill();
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.2 * s; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 11 * s, y);
  c.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  c.stroke();
}
function tree(c, x, y, s, leaf, trunk = '#5a3d26') {
  c.fillStyle = trunk;
  poly(c, [[x - 4 * s, y], [x + 4 * s, y], [x + 2 * s, y - 34 * s], [x - 2 * s, y - 34 * s]]); c.fill();
  c.fillStyle = leaf;
  circ(c, x, y - 52 * s, 26 * s); c.fill();
  circ(c, x - 20 * s, y - 38 * s, 18 * s); c.fill();
  circ(c, x + 20 * s, y - 38 * s, 18 * s); c.fill();
  circ(c, x, y - 72 * s, 17 * s); c.fill();
}
function lamp(c, x, y, s, lit = true) {
  c.strokeStyle = '#2c2438'; c.lineWidth = 4 * s; c.lineCap = 'round';
  line(c, x, y, x, y - 62 * s); c.stroke();
  line(c, x, y - 62 * s, x + 14 * s, y - 62 * s); c.stroke();
  if (lit) {
    const g = c.createRadialGradient(x + 16 * s, y - 56 * s, 2, x + 16 * s, y - 56 * s, 30 * s);
    g.addColorStop(0, 'rgba(255,214,130,.85)'); g.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = g; circ(c, x + 16 * s, y - 56 * s, 30 * s); c.fill();
  }
  c.fillStyle = lit ? '#ffe3a1' : '#8d93a8';
  circ(c, x + 16 * s, y - 56 * s, 6 * s); c.fill();
  c.fillStyle = '#2c2438';
  poly(c, [[x + 8 * s, y - 62 * s], [x + 24 * s, y - 62 * s], [x + 16 * s, y - 71 * s]]); c.fill();
}

// ---------------------------------------------------------------- scene 1: harbour at dawn

function drawHarbour(c, alt, t) {
  c.fillStyle = grad(c, 0, 0, 0, 250, [[0, '#2e3a6e'], [0.45, '#7a5a8e'], [0.78, '#e88a63'], [1, '#f7c873']]);
  c.fillRect(0, 0, W, 252);
  // the sun (difference: smaller and pinker on the twin)
  const sunR = alt('sun') ? 21 : 30;
  const glow = c.createRadialGradient(448, 168, 4, 448, 168, 110);
  glow.addColorStop(0, alt('sun') ? 'rgba(255,140,170,.9)' : 'rgba(255,205,120,.95)');
  glow.addColorStop(1, 'rgba(255,180,110,0)');
  c.fillStyle = glow; circ(c, 448, 168, 110); c.fill();
  c.fillStyle = alt('sun') ? '#ff9db4' : '#ffd98a';
  circ(c, 448, 168, sunR); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)';
  circ(c, 448 - sunR * 0.3, 168 - sunR * 0.3, sunR * 0.35); c.fill();
  // clouds (difference: the big left cloud is gone on the twin)
  if (!alt('cloud')) cloud(c, 118, 66, 1.15, 'rgba(255,214,196,.92)');
  cloud(c, 300, 44, 0.8, 'rgba(255,226,210,.75)');
  cloud(c, 492, 58, 0.65, 'rgba(255,214,196,.8)');
  cloud(c, 210, 108, 0.55, 'rgba(250,200,190,.6)');
  cloud(c, 60, 140, 0.5, 'rgba(250,200,190,.55)');
  // gulls (difference: one gull missing)
  bird(c, 196, 82, 1, '#3a2f52');
  if (!alt('gull')) bird(c, 262, 112, 0.85, '#3a2f52');
  bird(c, 330, 70, 0.7, '#3a2f52');
  bird(c, 140, 128, 0.65, '#4a3a63');
  // far headland + shore houses
  c.fillStyle = '#4a3a63';
  poly(c, [[0, 252], [0, 196], [70, 172], [150, 196], [215, 252]]); c.fill();
  c.fillStyle = '#5d4878';
  poly(c, [[150, 252], [215, 206], [300, 226], [360, 252]]); c.fill();
  const houses = [[26, 214, '#e8b4a0'], [58, 206, '#f2d5a7'], [92, 212, '#d99a8c'], [124, 204, '#eecfae']];
  for (const [hx, hy, col] of houses) {
    c.fillStyle = col; c.fillRect(hx, hy, 24, 26);
    c.fillStyle = '#7a3b4a'; poly(c, [[hx - 3, hy], [hx + 27, hy], [hx + 12, hy - 13]]); c.fill();
    c.fillStyle = '#ffe9a8'; c.fillRect(hx + 4, hy + 7, 6, 7); c.fillRect(hx + 14, hy + 7, 6, 7);
  }
  // sea
  c.fillStyle = grad(c, 0, 250, 0, H, [[0, '#e8975f'], [0.18, '#8a6a9e'], [0.55, '#3d4a7d'], [1, '#26335e']]);
  c.fillRect(0, 250, W, H - 250);
  const r = rng(41);
  for (let i = 0; i < 90; i++) {
    const y = 258 + r() * 150, x = r() * W, len = 8 + r() * 26;
    const nearSun = Math.abs(x - 448) < 70;
    c.strokeStyle = nearSun ? 'rgba(255,214,140,.75)' : 'rgba(220,225,255,.35)';
    c.lineWidth = 2;
    const wob = Math.sin(t * 1.6 + i * 1.7) * 3;
    line(c, x + wob, y, x + wob + len, y); c.stroke();
  }
  // lighthouse on its rocks (difference: the beam is dark on the twin)
  c.fillStyle = '#3a2f4e';
  poly(c, [[452, 420], [470, 322], [512, 306], [548, 330], [560, 420]]); c.fill();
  c.fillStyle = '#4a3c60';
  poly(c, [[478, 420], [492, 340], [520, 330], [540, 420]]); c.fill();
  if (!alt('beam')) {
    const beam = grad(c, 505, 196, 330, 250, [[0, 'rgba(255,240,180,.55)'], [1, 'rgba(255,240,180,0)']]);
    c.fillStyle = beam;
    poly(c, [[505, 188], [322, 228], [338, 272], [505, 206]]); c.fill();
  }
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#e8e2d4' : '#c94f5e';
    const y0 = 306 - i * 22, w0 = 30 - i * 2.4;
    poly(c, [[505 - w0 / 2, y0], [505 + w0 / 2, y0], [505 + (w0 - 2.4) / 2, y0 - 22], [505 - (w0 - 2.4) / 2, y0 - 22]]); c.fill();
  }
  c.fillStyle = '#2c2438'; c.fillRect(492, 182, 26, 16);
  c.fillStyle = alt('beam') ? '#6b7288' : '#fff3b0';
  circ(c, 505, 190, 6.5); c.fill();
  c.fillStyle = '#2c2438'; poly(c, [[488, 182], [522, 182], [505, 166]]); c.fill();
  c.fillStyle = '#ffe9a8'; c.fillRect(501, 238, 8, 10); c.fillRect(501, 282, 8, 10);
  // sailboats (difference: the near sail turns teal on the twin)
  const boat = (x, y, s, sailCol, hullCol) => {
    c.strokeStyle = '#3a2a20'; c.lineWidth = 3 * s;
    line(c, x, y, x, y - 66 * s); c.stroke();
    c.fillStyle = sailCol;
    poly(c, [[x + 3 * s, y - 64 * s], [x + 3 * s, y - 8 * s], [x + 34 * s, y - 8 * s]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.88)';
    poly(c, [[x - 3 * s, y - 58 * s], [x - 3 * s, y - 8 * s], [x - 26 * s, y - 8 * s]]); c.fill();
    c.fillStyle = hullCol;
    poly(c, [[x - 34 * s, y], [x + 40 * s, y], [x + 28 * s, y + 14 * s], [x - 22 * s, y + 14 * s]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)';
    ell(c, x, y + 19 * s, 36 * s, 4 * s); c.fill();
  };
  boat(150, 318, 1.05, alt('sail') ? '#1fa8a0' : '#f6ead2', '#8a4a3a');
  boat(356, 292, 0.62, '#f2c9d8', '#4a5a8a');
  // little fishing boat with a lantern
  c.fillStyle = '#33506e';
  poly(c, [[238, 368], [306, 368], [292, 386], [252, 386]]); c.fill();
  c.fillStyle = '#27405a'; c.fillRect(262, 348, 26, 20);
  c.fillStyle = '#ffe9a8'; c.fillRect(268, 354, 7, 7); c.fillRect(279, 354, 7, 7);
  lamp(c, 246, 368, 0.55);
  // buoy (difference: gone on the twin)
  if (!alt('buoy')) {
    c.fillStyle = '#d64550';
    poly(c, [[322, 356], [338, 356], [334, 338], [326, 338]]); c.fill();
    c.fillStyle = '#f6ead2'; c.fillRect(324, 346, 12, 5);
    c.fillStyle = 'rgba(255,255,255,.3)'; ell(c, 330, 360, 15, 3.5); c.fill();
  }
  // pier with crates, barrels, flag (difference: flag colour) and a lamp
  c.fillStyle = '#5a4230'; c.fillRect(0, 356, 196, 12);
  c.fillStyle = '#6e5138';
  for (let x = 4; x < 196; x += 18) c.fillRect(x, 356, 3, 12);
  c.fillStyle = '#46331f';
  for (const x of [18, 78, 138, 184]) c.fillRect(x, 368, 9, 52);
  c.fillStyle = '#8a6238'; rr(c, 96, 322, 34, 34, 3); c.fill();
  c.strokeStyle = '#6e4a26'; c.lineWidth = 3; rr(c, 96, 322, 34, 34, 3); c.stroke();
  line(c, 96, 322, 130, 356); c.stroke(); line(c, 130, 322, 96, 356); c.stroke();
  c.fillStyle = '#a8743f'; rr(c, 104, 296, 28, 27, 3); c.fill();
  c.strokeStyle = '#7d5527'; rr(c, 104, 296, 28, 27, 3); c.stroke();
  c.fillStyle = '#7a4a5e'; ell(c, 158, 340, 13, 17); c.fill();
  c.strokeStyle = '#5d3749'; c.lineWidth = 3;
  line(c, 146, 332, 170, 332); c.stroke(); line(c, 146, 348, 170, 348); c.stroke();
  c.strokeStyle = '#2c2438'; c.lineWidth = 3.4;
  line(c, 52, 356, 52, 262); c.stroke();
  c.fillStyle = alt('flag') ? '#1fa8a0' : '#d64550';
  const wave = Math.sin(t * 3) * 3;
  poly(c, [[52, 264], [88, 271 + wave], [52, 282]]); c.fill();
  c.fillStyle = '#f6ead2'; circ(c, 64, 272 + wave * 0.4, 4.5); c.fill();
  lamp(c, 182, 356, 0.9);
}

// ---------------------------------------------------------------- scene 2: night market

function drawMarket(c, alt, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#131a3d'], [0.5, '#2a2350'], [1, '#3d2650']]);
  c.fillRect(0, 0, W, H);
  const r = rng(7);
  for (let i = 0; i < 110; i++) {
    const x = r() * W, y = r() * 190, s = 0.6 + r() * 1.5;
    c.fillStyle = `rgba(255,246,220,${0.35 + 0.5 * Math.abs(Math.sin(t * 1.4 + i))})`;
    circ(c, x, y, s); c.fill();
  }
  // crescent moon (difference: full moon on the twin)
  const mg = c.createRadialGradient(72, 58, 4, 72, 58, 62);
  mg.addColorStop(0, 'rgba(255,240,190,.8)'); mg.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = mg; circ(c, 72, 58, 62); c.fill();
  c.fillStyle = '#f7e8b8'; circ(c, 72, 58, 21); c.fill();
  if (!alt('moon')) { c.fillStyle = '#1b1f45'; circ(c, 84, 50, 18); c.fill(); }
  else { c.fillStyle = 'rgba(210,190,140,.6)'; circ(c, 64, 52, 4); c.fill(); circ(c, 80, 66, 3); c.fill(); }
  // rooftops behind the stalls
  c.fillStyle = '#241c44';
  const roofs = [[0, 150, 96], [92, 128, 84], [172, 146, 110], [278, 120, 92], [366, 142, 104], [466, 126, 94]];
  for (const [x, y, w] of roofs) {
    c.fillRect(x, y, w, 190);
    poly(c, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - 26]]); c.fill();
  }
  const rw = rng(23);
  for (let i = 0; i < 46; i++) {
    const x = 8 + rw() * (W - 20), y = 138 + rw() * 120;
    c.fillStyle = rw() > 0.3 ? 'rgba(255,214,140,.9)' : 'rgba(140,170,255,.55)';
    c.fillRect(x, y, 7, 10);
  }
  // string lights (difference: one bulb turns blue)
  const bulbCols = ['#ffd166', '#ff8fa3', '#7bf1d3', '#ffd166', '#c39bff'];
  for (const [y0, sag] of [[86, 34], [128, 26]]) {
    c.strokeStyle = 'rgba(20,14,36,.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-6, y0);
    c.quadraticCurveTo(W / 2, y0 + sag * 2, W + 6, y0 - 8); c.stroke();
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = -6 + u * (W + 12);
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * (y0 - 8);
      let col = bulbCols[i % bulbCols.length];
      if (alt('bulb') && y0 === 86 && i === 10) col = '#4da3ff';
      const g = c.createRadialGradient(x, y + 7, 1, x, y + 7, 15);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 0.55; c.fillStyle = g; circ(c, x, y + 7, 15); c.fill(); c.globalAlpha = 1;
      c.fillStyle = col; circ(c, x, y + 7, 4.2); c.fill();
    }
  }
  // hanging lanterns (difference: the middle lantern is missing)
  const lantern = (x, y, col, s = 1) => {
    c.strokeStyle = '#171126'; c.lineWidth = 2; line(c, x, y - 34 * s, x, y - 14 * s); c.stroke();
    const g = c.createRadialGradient(x, y, 2, x, y, 34 * s);
    g.addColorStop(0, 'rgba(255,200,120,.75)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = g; circ(c, x, y, 34 * s); c.fill();
    c.fillStyle = col; ell(c, x, y, 15 * s, 18 * s); c.fill();
    c.strokeStyle = 'rgba(90,30,30,.55)'; c.lineWidth = 1.6;
    for (const dx of [-9, -4.5, 0, 4.5, 9]) {
      c.beginPath(); c.ellipse(x, y, Math.abs(dx) * s + 1, 18 * s, 0, 0, Math.PI * 2); c.stroke();
    }
    c.fillStyle = '#8a2f3a'; c.fillRect(x - 6 * s, y - 21 * s, 12 * s, 5 * s); c.fillRect(x - 6 * s, y + 16 * s, 12 * s, 5 * s);
    c.strokeStyle = '#e8b64f'; line(c, x, y + 21 * s, x, y + 32 * s); c.stroke();
  };
  lantern(150, 118, '#e8564a');
  if (!alt('lantern')) lantern(300, 104, '#f28c3c', 1.12);
  lantern(452, 120, '#e8564a');
  // ground
  c.fillStyle = grad(c, 0, 336, 0, H, [[0, '#4a3050'], [1, '#2c1c38']]);
  c.fillRect(0, 336, W, H - 336);
  c.fillStyle = 'rgba(255,214,140,.13)'; ell(c, 280, 392, 270, 26); c.fill();
  // a stall: awning, counter, goods
  const stall = (x, awnA, awnB, goods) => {
    c.fillStyle = '#5a3d26'; c.fillRect(x, 236, 7, 108); c.fillRect(x + 128, 236, 7, 108);
    c.fillStyle = '#6e4a2e'; c.fillRect(x - 6, 300, 148, 14);
    c.fillStyle = '#54382a'; c.fillRect(x - 2, 314, 140, 30);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? awnA : awnB;
      poly(c, [[x - 12 + i * 22, 238], [x + 10 + i * 22, 238], [x + 16 + i * 22, 206], [x - 4 + i * 22, 206]]); c.fill();
      circ(c, x - 1 + i * 22, 240, 11); c.fill();
    }
    goods(x);
  };
  // left stall — fruit (difference: awning stripes swap to teal)
  stall(28, alt('awning') ? '#1fa8a0' : '#d64550', '#f6ead2', (x) => {
    const piles = [[x + 26, '#f28c3c'], [x + 66, '#d64550'], [x + 106, '#a8c256']];
    for (const [px, col] of piles) {
      c.fillStyle = '#8a6238'; poly(c, [[px - 19, 300], [px + 19, 300], [px + 14, 282], [px - 14, 282]]); c.fill();
      c.fillStyle = col;
      for (const [dx, dy] of [[-11, -4], [0, -6], [11, -4], [-6, -14], [6, -14], [0, -22]]) { circ(c, px + dx, 282 + dy, 7.5); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.35)'; circ(c, px - 3, 262, 2.4); c.fill();
    }
    c.fillStyle = '#ffe9a8'; rr(c, x + 44, 252, 48, 20, 4); c.fill();
    c.fillStyle = '#8a2f3a'; c.font = 'bold 13px Georgia'; c.textAlign = 'center';
    c.fillText('FRUIT', x + 68, 266);
  });
  // middle stall — dumplings & steam (difference: one steamer basket fewer)
  stall(214, '#7a4a9e', '#f2d5a7', (x) => {
    const baskets = alt('steamer') ? 2 : 3;
    for (let i = 0; i < baskets; i++) {
      c.fillStyle = '#c9a06a'; ell(c, x + 36, 292 - i * 15, 24, 8); c.fill();
      c.fillStyle = '#a87f4c'; c.fillRect(x + 12, 292 - i * 15, 48, 7);
    }
    c.strokeStyle = 'rgba(240,240,255,.75)'; c.lineWidth = 3; c.lineCap = 'round';
    for (const dx of [-12, 2, 14]) {
      c.beginPath();
      const sway = Math.sin(t * 2 + dx) * 4;
      c.moveTo(x + 36 + dx, 292 - baskets * 15 - 6);
      c.quadraticCurveTo(x + 36 + dx + sway, 268 - baskets * 8, x + 36 + dx - sway, 252 - baskets * 6);
      c.stroke();
    }
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? '#e8564a' : '#f2b64f';
      circ(c, x + 86 + (i % 3) * 16, 288 - Math.floor(i / 3) * 15, 7); c.fill();
    }
    c.fillStyle = '#ffe9a8'; rr(c, x + 42, 258, 56, 20, 4); c.fill();
    c.fillStyle = '#4a2a6e'; c.font = 'bold 11.5px Georgia'; c.textAlign = 'center';
    c.fillText('DUMPLING', x + 70, 272);
  });
  // right stall — toys & sign (difference: the sign's star becomes a moon)
  stall(400, '#2a7a8c', '#f6ead2', (x) => {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ['#e8564a', '#f2b64f', '#7bf1d3', '#c39bff'][i];
      circ(c, x + 24 + i * 30, 284, 12); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(x + 24 + i * 30, 284, 12, 5, 0.5, 0, Math.PI * 2); c.stroke();
    }
    c.fillStyle = '#3d2650'; rr(c, x + 34, 238, 66, 34, 6); c.fill();
    c.strokeStyle = '#f2b64f'; c.lineWidth = 2.4; rr(c, x + 34, 238, 66, 34, 6); c.stroke();
    c.fillStyle = '#ffd166';
    if (alt('sign')) {
      circ(c, x + 67, 255, 11); c.fill();
      c.fillStyle = '#3d2650'; circ(c, x + 74, 250, 9.5); c.fill();
    } else {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 6 : 13;
        const px = x + 67 + Math.cos(a) * rad, py = 255 + Math.sin(a) * rad;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
    }
  });
  // shoppers as friendly silhouettes
  const person = (x, y, s, col, hat) => {
    c.fillStyle = col;
    circ(c, x, y - 52 * s, 9 * s); c.fill();
    rr(c, x - 10 * s, y - 44 * s, 20 * s, 34 * s, 8 * s); c.fill();
    c.fillRect(x - 9 * s, y - 12 * s, 7 * s, 12 * s); c.fillRect(x + 2 * s, y - 12 * s, 7 * s, 12 * s);
    if (hat) { c.fillStyle = hat; ell(c, x, y - 59 * s, 13 * s, 4 * s); c.fill(); rr(c, x - 7 * s, y - 68 * s, 14 * s, 10 * s, 3 * s); c.fill(); }
  };
  person(196, 398, 1, '#2a7a8c', '#f2b64f');
  person(372, 402, 1.06, '#8a3a5e', null);
  person(516, 396, 0.92, '#4a5a9e', '#e8564a');
  // cat on a crate (difference: gone on the twin)
  c.fillStyle = '#8a6238'; rr(c, 96, 362, 40, 34, 3); c.fill();
  c.strokeStyle = '#6e4a26'; c.lineWidth = 3; rr(c, 96, 362, 40, 34, 3); c.stroke();
  if (!alt('cat')) {
    c.fillStyle = '#2c2438';
    ell(c, 116, 354, 17, 10); c.fill();
    circ(c, 131, 346, 8.5); c.fill();
    poly(c, [[125, 341], [127, 332], [131, 340]]); c.fill();
    poly(c, [[132, 340], [137, 332], [138, 342]]); c.fill();
    c.strokeStyle = '#2c2438'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(100, 356); c.quadraticCurveTo(88, 348, 92, 334); c.stroke();
    c.fillStyle = '#ffd166'; circ(c, 134, 345, 1.8); c.fill();
  }
  // paper umbrella over a stool (difference: gone on the twin)
  if (!alt('umbrella')) {
    c.strokeStyle = '#5a3d26'; c.lineWidth = 3.4;
    line(c, 452, 398, 452, 322); c.stroke();
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#e8564a' : '#f6ead2';
      poly(c, [[452, 306], [452 - 52 + i * 17.4, 330], [452 - 52 + (i + 1) * 17.4, 330]]); c.fill();
    }
  }
  c.fillStyle = '#6e4a2e'; rr(c, 438, 386, 28, 8, 3); c.fill(); c.fillRect(443, 394, 5, 14); c.fillRect(457, 394, 5, 14);
}

// ---------------------------------------------------------------- scene 3: orbital station

function drawStation(c, alt, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#050914'], [0.6, '#0d1530'], [1, '#16204a']]);
  c.fillRect(0, 0, W, H);
  // nebula washes
  for (const [x, y, r, col] of [[120, 90, 150, 'rgba(90,60,180,.28)'], [470, 330, 170, 'rgba(30,120,160,.24)'], [330, 60, 110, 'rgba(200,80,140,.16)']]) {
    const g = c.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; circ(c, x, y, r); c.fill();
  }
  const r = rng(99);
  for (let i = 0; i < 190; i++) {
    const x = r() * W, y = r() * H, s = 0.5 + r() * 1.6;
    c.fillStyle = `rgba(255,255,255,${0.3 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 2.3))})`;
    circ(c, x, y, s); c.fill();
  }
  // comet (difference: gone on the twin)
  if (!alt('comet')) {
    const cg = grad(c, 318, 52, 238, 96, [[0, 'rgba(180,240,255,.95)'], [1, 'rgba(180,240,255,0)']]);
    c.fillStyle = cg;
    poly(c, [[322, 46], [232, 104], [250, 108], [326, 58]]); c.fill();
    c.fillStyle = '#eafcff'; circ(c, 322, 52, 5.5); c.fill();
  }
  // ringed planet (difference: the ring is missing)
  const pg = c.createRadialGradient(462, 78, 6, 478, 96, 58);
  pg.addColorStop(0, '#ffd9a8'); pg.addColorStop(0.55, '#e88a63'); pg.addColorStop(1, '#8a4a6e');
  if (!alt('ring')) {
    c.strokeStyle = 'rgba(247,220,170,.9)'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(478, 96, 74, 19, -0.32, Math.PI * 1.02, Math.PI * 2.02); c.stroke();
  }
  c.fillStyle = pg; circ(c, 478, 96, 42); c.fill();
  c.save(); circ(c, 478, 96, 42); c.clip();
  c.fillStyle = 'rgba(255,240,210,.35)';
  ell(c, 478, 82, 46, 8); c.fill(); ell(c, 478, 108, 46, 7); c.fill();
  c.fillStyle = 'rgba(120,50,80,.35)'; ell(c, 494, 96, 15, 6); c.fill();
  c.restore();
  if (!alt('ring')) {
    c.strokeStyle = 'rgba(247,220,170,.95)'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(478, 96, 74, 19, -0.32, Math.PI * 0.02, Math.PI * 1.0); c.stroke();
    c.strokeStyle = 'rgba(200,160,110,.7)'; c.lineWidth = 2.6;
    c.beginPath(); c.ellipse(478, 96, 86, 23, -0.32, Math.PI * 0.05, Math.PI * 0.98); c.stroke();
  }
  c.fillStyle = '#c9d4e8'; circ(c, 408, 150, 9); c.fill();
  c.fillStyle = 'rgba(120,135,165,.8)'; circ(c, 405, 147, 2.4); c.fill(); circ(c, 412, 154, 1.8); c.fill();
  // solar wings (difference: one panel segment turns orange)
  const wing = (x, y, flip) => {
    c.strokeStyle = '#8d99b8'; c.lineWidth = 5;
    line(c, x, y, x + flip * 118, y); c.stroke();
    for (let i = 0; i < 3; i++) {
      const px = x + flip * (16 + i * 36);
      c.fillStyle = alt('panel') && flip < 0 && i === 1 ? '#f28c3c' : '#2456a8';
      rr(c, Math.min(px, px + flip * 32), y - 30, 32, 60, 4); c.fill();
      c.strokeStyle = 'rgba(160,200,255,.75)'; c.lineWidth = 1.6;
      for (let gx = 8; gx < 32; gx += 8) line(c, Math.min(px, px + flip * 32) + gx, y - 30, Math.min(px, px + flip * 32) + gx, y + 30), c.stroke();
      for (let gy = -15; gy < 30; gy += 15) line(c, Math.min(px, px + flip * 32), y + gy, Math.min(px, px + flip * 32) + 32, y + gy), c.stroke();
      c.strokeStyle = '#b8c6e2'; c.lineWidth = 2.4;
      rr(c, Math.min(px, px + flip * 32), y - 30, 32, 60, 4); c.stroke();
    }
  };
  wing(196, 216, -1);
  wing(364, 216, 1);
  // central habitat ring + spine
  c.strokeStyle = '#aebad4'; c.lineWidth = 10;
  circ(c, 280, 216, 74); c.stroke();
  c.strokeStyle = '#7d8cab'; c.lineWidth = 3;
  circ(c, 280, 216, 84); c.stroke(); circ(c, 280, 216, 64); c.stroke();
  // ring windows (difference: two windows go dark)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    const x = 280 + Math.cos(a) * 74, y = 216 + Math.sin(a) * 74;
    const dark = alt('windows') && (i === 10 || i === 11);
    c.fillStyle = dark ? '#2a3350' : '#ffe9a8';
    circ(c, x, y, 5); c.fill();
  }
  c.fillStyle = grad(c, 252, 0, 308, 0, [[0, '#8d99b8'], [0.5, '#e6ecf8'], [1, '#7d8cab']]);
  rr(c, 254, 128, 52, 176, 16); c.fill();
  c.fillStyle = '#c94f5e'; c.fillRect(254, 176, 52, 9); c.fillRect(254, 248, 52, 9);
  c.fillStyle = '#ffe9a8';
  for (const y of [150, 204, 228, 278]) { circ(c, 280, y, 6); c.fill(); }
  c.fillStyle = '#2c3a5e'; c.font = 'bold 11px Georgia'; c.textAlign = 'center';
  c.fillText('KESTREL-9', 280, 168);
  // beacon (difference: green instead of red)
  c.strokeStyle = '#aebad4'; c.lineWidth = 4; line(c, 280, 128, 280, 106); c.stroke();
  const beaconCol = alt('beacon') ? '#3ddc84' : '#ff5252';
  const bg2 = c.createRadialGradient(280, 100, 2, 280, 100, 26);
  bg2.addColorStop(0, beaconCol); bg2.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t * 2.6));
  c.fillStyle = bg2; circ(c, 280, 100, 26); c.fill(); c.globalAlpha = 1;
  c.fillStyle = beaconCol; circ(c, 280, 100, 6); c.fill();
  // dish (difference: it points the other way)
  c.strokeStyle = '#8d99b8'; c.lineWidth = 5; line(c, 240, 150, 168, 128); c.stroke();
  c.save();
  c.translate(146, 122);
  c.rotate(alt('dish') ? 0.85 : -0.5);
  c.fillStyle = '#e6ecf8';
  c.beginPath(); c.ellipse(0, 0, 34, 13, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#b8c6e2';
  c.beginPath(); c.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2); c.fill();
  c.restore();
  c.strokeStyle = '#8d99b8'; c.lineWidth = 3;
  line(c, 146, 122, alt('dish') ? 128 : 164, alt('dish') ? 142 : 102); c.stroke();
  c.fillStyle = '#ffe9a8'; circ(c, alt('dish') ? 128 : 164, alt('dish') ? 142 : 102, 4); c.fill();
  // docked shuttle (difference: hull stripe turns teal)
  c.save(); c.translate(468, 308); c.rotate(0.5);
  c.fillStyle = '#e6ecf8';
  poly(c, [[-58, 0], [-30, -17], [34, -15], [62, 0], [34, 15], [-30, 17]]); c.fill();
  c.fillStyle = alt('shuttle') ? '#1fa8a0' : '#c94f5e';
  poly(c, [[-30, -17], [34, -15], [44, -6], [-22, -6]]); c.fill();
  c.fillStyle = '#7d8cab';
  poly(c, [[-44, 10], [-70, 30], [-38, 30], [-24, 14]]); c.fill();
  poly(c, [[-44, -10], [-70, -30], [-38, -30], [-24, -14]]); c.fill();
  c.fillStyle = '#2c3a5e';
  for (let i = 0; i < 4; i++) { circ(c, -8 + i * 15, 3, 4.4); c.fill(); }
  c.fillStyle = 'rgba(140,220,255,.85)';
  poly(c, [[-58, -6], [-82, 0], [-58, 6]]); c.fill();
  c.restore();
  c.strokeStyle = '#8d99b8'; c.lineWidth = 4; line(c, 330, 262, 420, 292); c.stroke();
  // astronaut on a tether (difference: the flag patch is missing)
  c.strokeStyle = 'rgba(230,236,248,.8)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(254, 292);
  c.quadraticCurveTo(208, 318, 182, 330); c.stroke();
  const bob = Math.sin(t * 1.3) * 4;
  c.save(); c.translate(166, 336 + bob); c.rotate(-0.25);
  c.fillStyle = '#eef2fa';
  rr(c, -13, -20, 26, 34, 10); c.fill();
  circ(c, 0, -30, 13); c.fill();
  c.fillStyle = '#f2b64f';
  c.beginPath(); c.ellipse(2, -30, 9, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#d64550'; rr(c, -20, -16, 9, 24, 4); c.fill();
  c.strokeStyle = '#eef2fa'; c.lineWidth = 8; c.lineCap = 'round';
  line(c, 12, -10, 28, -22); c.stroke();
  line(c, -6, 14, -14, 32); c.stroke();
  line(c, 7, 14, 16, 30); c.stroke();
  if (!alt('patch')) { c.fillStyle = '#2456a8'; c.fillRect(-8, -14, 11, 8); c.fillStyle = '#ffd166'; circ(c, -2.5, -10, 2.4); c.fill(); }
  c.restore();
  // little maintenance robot (difference: its eye turns red)
  c.save(); c.translate(392, 356 + Math.sin(t * 1.7) * 3);
  c.fillStyle = '#b8c6e2'; rr(c, -17, -14, 34, 26, 8); c.fill();
  c.fillStyle = '#2c3a5e'; rr(c, -12, -9, 24, 13, 6); c.fill();
  c.fillStyle = alt('robot') ? '#ff5252' : '#7bf1d3';
  circ(c, -5, -2.5, 3.4); c.fill(); circ(c, 5, -2.5, 3.4); c.fill();
  c.strokeStyle = '#8d99b8'; c.lineWidth = 3; line(c, 0, -14, 0, -24); c.stroke();
  c.fillStyle = '#ffd166'; circ(c, 0, -27, 3.6); c.fill();
  c.strokeStyle = '#b8c6e2'; c.lineWidth = 6; c.lineCap = 'round';
  line(c, -17, 0, -27, 10); c.stroke(); line(c, 17, 0, 27, -4); c.stroke();
  c.restore();
  // drifting rocks
  c.fillStyle = '#5d6a8a';
  for (const [x, y, s] of [[64, 330, 13], [96, 362, 9], [508, 196, 10], [44, 210, 8]]) {
    poly(c, [[x - s, y], [x - s * 0.3, y - s * 0.8], [x + s * 0.7, y - s * 0.5], [x + s, y + s * 0.3], [x, y + s * 0.7]]); c.fill();
    c.fillStyle = '#48536e'; circ(c, x - 2, y - 2, s * 0.28); c.fill(); c.fillStyle = '#5d6a8a';
  }
}

// ---------------------------------------------------------------- scene 4: botanical garden

function drawGarden(c, alt, t) {
  c.fillStyle = grad(c, 0, 0, 0, 250, [[0, '#8ec9e8'], [0.6, '#c4e6f2'], [1, '#eaf6e2']]);
  c.fillRect(0, 0, W, 252);
  const sg = c.createRadialGradient(66, 56, 4, 66, 56, 84);
  sg.addColorStop(0, 'rgba(255,236,170,.95)'); sg.addColorStop(1, 'rgba(255,236,170,0)');
  c.fillStyle = sg; circ(c, 66, 56, 84); c.fill();
  c.fillStyle = '#ffdf7e'; circ(c, 66, 56, 24); c.fill();
  cloud(c, 210, 56, 0.95, 'rgba(255,255,255,.95)');
  cloud(c, 430, 42, 0.7, 'rgba(255,255,255,.9)');
  cloud(c, 330, 104, 0.5, 'rgba(255,255,255,.75)');
  bird(c, 150, 110, 0.8, '#4a6a8a');
  bird(c, 196, 92, 0.62, '#4a6a8a');
  // kite (difference: gone on the twin)
  if (!alt('kite')) {
    const kx = 498 + Math.sin(t * 1.2) * 5, ky = 74 + Math.cos(t * 1.5) * 4;
    c.strokeStyle = 'rgba(90,70,60,.7)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(kx, ky + 22);
    c.quadraticCurveTo(kx - 26, ky + 74, kx - 58, ky + 118); c.stroke();
    c.fillStyle = '#e8564a'; poly(c, [[kx, ky - 24], [kx + 19, ky], [kx, ky + 24], [kx - 19, ky]]); c.fill();
    c.fillStyle = '#f2b64f'; poly(c, [[kx, ky - 24], [kx + 19, ky], [kx, ky]]); c.fill();
    c.fillStyle = '#1fa8a0'; poly(c, [[kx, ky], [kx - 19, ky], [kx, ky + 24]]); c.fill();
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#e8564a', '#f2b64f', '#1fa8a0'][i];
      const tx = kx - 8 - i * 13, ty = ky + 40 + i * 24;
      poly(c, [[tx, ty], [tx + 11, ty + 4], [tx + 2, ty + 11]]); c.fill();
    }
  }
  // rolling hills + glasshouse dome
  c.fillStyle = '#9ed08a';
  ell(c, 60, 300, 240, 92); c.fill();
  c.fillStyle = '#86c274';
  ell(c, 520, 310, 250, 98); c.fill();
  c.save();
  c.beginPath(); c.arc(280, 252, 108, Math.PI, 0); c.closePath(); c.clip();
  c.fillStyle = 'rgba(190,230,240,.5)'; c.fillRect(160, 140, 240, 116);
  tree(c, 232, 252, 0.95, '#3f8a4e');
  tree(c, 322, 252, 1.1, '#357a44');
  tree(c, 280, 254, 0.7, '#4a9a58');
  c.restore();
  c.strokeStyle = 'rgba(240,250,255,.95)'; c.lineWidth = 3.4;
  c.beginPath(); c.arc(280, 252, 108, Math.PI, 0); c.stroke();
  c.lineWidth = 2;
  for (const a of [0.25, 0.5, 0.75]) {
    c.beginPath();
    c.ellipse(280, 252, 108 * Math.cos((a - 0.5) * Math.PI) + 4, 108, 0, Math.PI, 0);
    c.stroke();
  }
  for (const y of [196, 224]) {
    const half = Math.sqrt(Math.max(0, 108 * 108 - (252 - y) * (252 - y)));
    line(c, 280 - half, y, 280 + half, y); c.stroke();
  }
  c.fillStyle = '#e8e2d4'; c.fillRect(164, 250, 232, 12);
  // lawn
  c.fillStyle = grad(c, 0, 258, 0, H, [[0, '#7ab864'], [1, '#4a8a44']]);
  c.fillRect(0, 262, W, H - 262);
  const rg = rng(5);
  c.strokeStyle = 'rgba(40,110,50,.5)'; c.lineWidth = 2;
  for (let i = 0; i < 130; i++) {
    const x = rg() * W, y = 272 + rg() * 140;
    line(c, x, y, x + 2, y - 6 - rg() * 5); c.stroke();
  }
  // winding path
  c.fillStyle = '#e6d3a8';
  poly(c, [[252, 420], [268, 330], [274, 286], [286, 286], [296, 330], [322, 420]]); c.fill();
  c.fillStyle = 'rgba(190,165,115,.7)';
  for (const [x, y, w] of [[272, 404, 44], [276, 368, 36], [279, 336, 28], [281, 308, 22]]) ell(c, x + w / 2, y, w / 2, 5), c.fill();
  // big blossom tree (difference: blossom turns white)
  tree(c, 88, 318, 1.5, alt('blossom') ? '#f4f0e6' : '#f2a8c0');
  const rb = rng(31);
  c.fillStyle = alt('blossom') ? 'rgba(255,255,255,.9)' : 'rgba(255,205,225,.95)';
  for (let i = 0; i < 26; i++) {
    const a = rb() * Math.PI * 2, d = rb() * 52;
    circ(c, 88 + Math.cos(a) * d, 238 + Math.sin(a) * d * 0.72, 4.6); c.fill();
  }
  tree(c, 478, 306, 1.25, '#3f8a4e');
  tree(c, 30, 286, 0.9, '#357a44');
  tree(c, 532, 282, 0.85, '#4a9a58');
  // birdhouse on a pole (difference: roof colour)
  c.fillStyle = '#7a5a38'; c.fillRect(356, 206, 6, 74);
  c.fillStyle = '#c98a4b'; rr(c, 342, 172, 34, 36, 4); c.fill();
  c.fillStyle = alt('birdhouse') ? '#1fa8a0' : '#c94f5e';
  poly(c, [[338, 174], [380, 174], [359, 154]]); c.fill();
  c.fillStyle = '#3a2a20'; circ(c, 359, 188, 7); c.fill();
  c.fillStyle = '#7a5a38'; c.fillRect(352, 198, 14, 4);
  bird(c, 398, 168, 0.7, '#4a6a8a');
  // fountain (difference: the water jet is much shorter)
  const jetH = alt('fountain') ? 26 : 58;
  c.strokeStyle = 'rgba(140,210,245,.9)'; c.lineWidth = 3.4; c.lineCap = 'round';
  for (const dx of [-30, -16, 0, 16, 30]) {
    c.beginPath();
    c.moveTo(280, 318 - jetH);
    c.quadraticCurveTo(280 + dx * 0.7, 318 - jetH - 12, 280 + dx * 1.7, 330);
    c.stroke();
  }
  c.fillStyle = '#b8d4e2'; ell(c, 280, 340, 74, 17); c.fill();
  c.fillStyle = '#8ec9e8'; ell(c, 280, 336, 66, 13); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.2;
  for (const [rx, ry] of [[34, 6], [50, 9]]) { c.beginPath(); c.ellipse(280, 336, rx, ry, 0, 0.15, Math.PI - 0.15); c.stroke(); }
  c.fillStyle = '#d8e4ea'; rr(c, 272, 300, 16, 34, 5); c.fill();
  ell(c, 280, 302, 26, 7); c.fill();
  c.fillStyle = '#8ec9e8'; ell(c, 280, 300, 21, 5); c.fill();
  circ(c, 280, 318 - jetH - 4, 4.5); c.fill();
  // statue with a hat (difference: hat gone)
  c.fillStyle = '#cfd6da'; rr(c, 118, 336, 40, 16, 3); c.fill();
  c.fillStyle = '#aebac0';
  rr(c, 130, 292, 16, 46, 7); c.fill();
  circ(c, 138, 280, 11); c.fill();
  c.strokeStyle = '#aebac0'; c.lineWidth = 7; c.lineCap = 'round';
  line(c, 144, 302, 162, 288); c.stroke();
  if (!alt('hat')) {
    c.fillStyle = '#e8564a';
    ell(c, 138, 272, 17, 4.5); c.fill();
    rr(c, 128, 258, 20, 15, 5); c.fill();
    c.fillStyle = '#f2b64f'; c.fillRect(128, 268, 20, 4);
  }
  // bench with a book (difference: book colour)
  c.fillStyle = '#7a4a2e';
  for (const dy of [0, 11, 22]) c.fillRect(404, 344 + dy, 96, 8);
  c.fillStyle = '#5d3822'; c.fillRect(412, 374, 8, 26); c.fillRect(484, 374, 8, 26);
  c.fillRect(404, 332, 96, 7);
  c.fillStyle = alt('book') ? '#7a4a9e' : '#1fa8a0';
  rr(c, 438, 330, 26, 13, 2); c.fill();
  c.fillStyle = '#f6ead2'; c.fillRect(441, 333, 20, 7);
  // pond with ducks (difference: one duck missing)
  c.fillStyle = '#8ec9e8'; ell(c, 96, 392, 72, 21); c.fill();
  c.fillStyle = '#a8dcf2'; ell(c, 88, 388, 52, 13); c.fill();
  const duck = (x, y, s) => {
    c.fillStyle = '#f6ead2'; ell(c, x, y, 15 * s, 9 * s); c.fill();
    circ(c, x + 13 * s, y - 8 * s, 7 * s); c.fill();
    c.fillStyle = '#f28c3c'; poly(c, [[x + 19 * s, y - 8 * s], [x + 27 * s, y - 5 * s], [x + 19 * s, y - 3 * s]]); c.fill();
    c.fillStyle = '#2c2438'; circ(c, x + 15 * s, y - 10 * s, 1.7 * s); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y + 7 * s, 20 * s, 4.5 * s, 0, 0.2, Math.PI - 0.2); c.stroke();
  };
  duck(76, 388, 1);
  if (!alt('duck')) duck(124, 398, 0.78);
  // flower beds (difference: the right bed changes colour)
  const bed = (x, y, cols) => {
    c.fillStyle = '#5d7a3a'; ell(c, x, y, 62, 17); c.fill();
    const rf = rng(x);
    for (let i = 0; i < 30; i++) {
      const fx = x - 54 + rf() * 108, fy = y - 10 + rf() * 18;
      c.fillStyle = cols[i % cols.length];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circ(c, fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 3.1); c.fill();
      }
      c.fillStyle = '#ffd166'; circ(c, fx, fy, 2.2); c.fill();
    }
  };
  bed(196, 396, ['#e8564a', '#f28c3c', '#f2a8c0']);
  bed(452, 404, alt('flowers') ? ['#7a4a9e', '#c39bff', '#4da3ff'] : ['#e8564a', '#ffd166', '#f28c3c']);
  // mushrooms (difference: one extra cluster on the twin)
  const shroom = (x, y, s) => {
    c.fillStyle = '#f6ead2'; rr(c, x - 3.4 * s, y - 10 * s, 6.8 * s, 11 * s, 3 * s); c.fill();
    c.fillStyle = '#d64550';
    c.beginPath(); c.ellipse(x, y - 10 * s, 11 * s, 7.5 * s, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#fff'; circ(c, x - 4 * s, y - 14 * s, 1.9 * s); c.fill(); circ(c, x + 4 * s, y - 12 * s, 1.5 * s); c.fill();
  };
  shroom(36, 356, 1); shroom(56, 362, 0.72);
  if (alt('mushrooms')) { shroom(516, 352, 0.95); shroom(534, 360, 0.68); }
  // butterflies (difference: the orange one is missing)
  const butterfly = (x, y, col, flap) => {
    const w = 9 + Math.sin(flap) * 4;
    c.fillStyle = col;
    ell(c, x - w * 0.62, y - 4, w * 0.62, 6.5); c.fill();
    ell(c, x + w * 0.62, y - 4, w * 0.62, 6.5); c.fill();
    ell(c, x - w * 0.5, y + 4, w * 0.5, 5); c.fill();
    ell(c, x + w * 0.5, y + 4, w * 0.5, 5); c.fill();
    c.fillStyle = '#3a2a3a'; ell(c, x, y, 2.4, 8); c.fill();
  };
  if (!alt('butterfly')) butterfly(416, 128 + Math.sin(t * 2.2) * 5, '#f28c3c', t * 9);
  butterfly(168, 168 + Math.cos(t * 1.9) * 5, '#7a4a9e', t * 8 + 2);
  lamp(c, 352, 392, 0.85, false);
}

// ---------------------------------------------------------------- level table

export const LEVELS = [
  {
    id: 'harbour', name: 'Harbour at Dawn', time: 150, hints: 3, draw: drawHarbour,
    blurb: 'Gulls, sails and a lighthouse that may not be shining.',
    diffs: [
      { id: 'cloud', x: 118, y: 66, r: 44, label: 'the big dawn cloud' },
      { id: 'gull', x: 262, y: 112, r: 26, label: 'a gull' },
      { id: 'sun', x: 448, y: 168, r: 42, label: 'the sun itself' },
      { id: 'beam', x: 505, y: 196, r: 36, label: 'the lighthouse beam' },
      { id: 'flag', x: 70, y: 272, r: 30, label: 'the pier flag' },
      { id: 'sail', x: 166, y: 282, r: 40, label: 'the near sail' },
      { id: 'buoy', x: 330, y: 348, r: 28, label: 'the red buoy' },
    ],
  },
  {
    id: 'market', name: 'The Night Market', time: 140, hints: 3, draw: drawMarket,
    blurb: 'Lanterns, dumplings and one very smug cat.',
    diffs: [
      { id: 'moon', x: 72, y: 58, r: 34, label: 'the moon' },
      { id: 'bulb', x: 400, y: 118, r: 28, label: 'one string-light bulb' },
      { id: 'lantern', x: 300, y: 104, r: 38, label: 'the middle lantern' },
      { id: 'awning', x: 96, y: 222, r: 46, label: 'the fruit-stall awning' },
      { id: 'sign', x: 467, y: 255, r: 36, label: 'the toy-stall sign' },
      { id: 'steamer', x: 250, y: 262, r: 38, label: 'a steamer basket' },
      { id: 'cat', x: 116, y: 348, r: 32, label: 'the cat on the crate' },
      { id: 'umbrella', x: 452, y: 320, r: 46, label: 'the paper umbrella' },
    ],
  },
  {
    id: 'station', name: 'Kestrel-9 Station', time: 130, hints: 3, draw: drawStation,
    blurb: 'A ringed planet, a drifting astronaut, a robot with opinions.',
    diffs: [
      { id: 'comet', x: 322, y: 54, r: 36, label: 'the comet' },
      { id: 'ring', x: 478, y: 96, r: 52, label: "the planet's ring" },
      { id: 'beacon', x: 280, y: 100, r: 28, label: 'the beacon light' },
      { id: 'dish', x: 146, y: 122, r: 42, label: 'the dish direction' },
      { id: 'panel', x: 128, y: 216, r: 40, label: 'a solar panel' },
      { id: 'windows', x: 342, y: 180, r: 40, label: 'two ring windows' },
      { id: 'shuttle', x: 468, y: 308, r: 48, label: 'the shuttle stripe' },
      { id: 'patch', x: 166, y: 326, r: 36, label: "the astronaut's patch" },
      { id: 'robot', x: 392, y: 352, r: 34, label: "the robot's eyes" },
    ],
  },
  {
    id: 'garden', name: 'The Botanical Garden', time: 120, hints: 2, draw: drawGarden,
    blurb: 'Blossom, ducks and a statue who dresses for the weather.',
    diffs: [
      { id: 'kite', x: 498, y: 74, r: 38, label: 'the kite' },
      { id: 'butterfly', x: 416, y: 128, r: 30, label: 'the orange butterfly' },
      { id: 'birdhouse', x: 359, y: 168, r: 34, label: 'the birdhouse roof' },
      { id: 'blossom', x: 88, y: 222, r: 54, label: 'the blossom tree' },
      { id: 'hat', x: 138, y: 268, r: 32, label: "the statue's hat" },
      { id: 'fountain', x: 280, y: 282, r: 42, label: 'the fountain jet' },
      { id: 'book', x: 451, y: 336, r: 30, label: 'the book on the bench' },
      { id: 'mushrooms', x: 524, y: 350, r: 32, label: 'a mushroom cluster' },
      { id: 'duck', x: 124, y: 396, r: 32, label: 'the second duck' },
      { id: 'flowers', x: 452, y: 404, r: 48, label: 'the flower bed' },
    ],
  },
];

/** Paint one window of a level: side 0 = original, side 1 = twin. t animates gentle life. */
export function drawScene(ctx, level, side, t) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  level.draw(ctx, (id) => side === 1, t);
  ctx.restore();
}
