// 16-bit pixel art: winter night scene, elf sprites, hero card for the email.
// Everything is drawn at low "logical" resolution and scaled with smoothing off.

const hash = s => {
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// ---------- palettes ----------
const SKY = ["#0d0b2e", "#15124a", "#1f1a63", "#2b2378", "#3a2d8c", "#4f3c9a", "#6a4fae", "#8a68c0"];
const PINE = { o: "#06201f", d: "#0f4a3a", m: "#1b7350", l: "#2fa36b", s: "#f2f6ff" };
const LIGHTS = ["#ff4d5e", "#ffd23f", "#4dd8ff", "#7cff8a"];

// ---------- elf sprite 20x24 ----------
const ELF = [
  "...........OOO......",
  "..........OWWWO.....",
  ".........OOWWwO.....",
  "........OHHOOO......",
  ".......OHHHhO.......",
  "......OHHHHhhO......",
  ".....OHHHHHHhhO.....",
  "....OWWWWWWWWWwO....",
  "....OwWWWWWWWWwO....",
  "....ORSSSSSSSSRO....",
  "....ORSESSSSESRO....",
  "....OSSSSSSSSSsO....",
  "....OSMSSSSSSMsO....",
  ".....OSSSMMSSsO.....",
  "......OOSSSSsOO.....",
  "....OOCCCWWCCcOO....",
  "...OCCCCCCCCCCccO...",
  "..OSOCCCCCCCCCcOSO..",
  "..OsOBBBBGGBBBBOsO..",
  "...OOCCCCCCCCCcOO...",
  "....OPPPPOOPPPPO....",
  "....OPPPO..OPPPO....",
  "...OKKKKO..OKKKKO...",
  "...OOOOO....OOOOO..."
];
const HATS = [["#e23b4a", "#a3202f"], ["#2fa36b", "#1c6b45"], ["#3b6fe0", "#2546a3"], ["#9b59d0", "#6a3596"], ["#f2b636", "#b8801c"]];
const COATS = [["#3b6fe0", "#2546a3"], ["#2fa36b", "#1c6b45"], ["#e23b4a", "#a3202f"], ["#f08a3c", "#b85a1c"], ["#9b59d0", "#6a3596"]];
const SKINS = [["#ffd9b8", "#eab08a"], ["#efbf98", "#cf9670"], ["#c68b65", "#9c6646"], ["#8d5a3b", "#6a3f27"]];
const HAIRS = ["#3b2416", "#7a4a24", "#e2b64b", "#1c1c1c", "#b5502c", "#c9c9d6"];

const ELF_W = 20, ELF_H = 24;

function elfPalette(name) {
  const h = hash(name);
  const [H, hh] = HATS[h % HATS.length];
  const [C, cc] = COATS[(h >>> 4) % COATS.length];
  const [S, ss] = SKINS[(h >>> 8) % SKINS.length];
  return { O: "#1b1030", W: "#ffffff", w: "#c9d4f5", H, h: hh, C, c: cc, S, s: ss,
    E: "#1b1030", M: "#e8707a", R: HAIRS[(h >>> 12) % HAIRS.length], B: "#2a1a10", G: "#ffd23f",
    P: "#2b2b4f", K: "#4a2a18" };
}

function drawElf(ctx, name, x0 = 0, y0 = 0, scale = 1) {
  const pal = elfPalette(name);
  ELF.forEach((row, y) => [...row].forEach((ch, x) => {
    if (pal[ch]) { ctx.fillStyle = pal[ch]; ctx.fillRect(x0 + x * scale, y0 + y * scale, scale, scale); }
  }));
}

/** Small avatar canvas for lists (DOM helper). */
function avatar(name, cls = "ava") {
  const c = document.createElement("canvas");
  c.width = ELF_W + 4; c.height = ELF_H + 2; c.className = cls; c.setAttribute("aria-hidden", "true");
  drawElf(c.getContext("2d"), name, 2, 1);
  return c;
}

// ---------- scene ----------
function px(ctx, x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }

function skyGradient(ctx, W, H, horizon) {
  for (let y = 0; y < horizon; y++) {
    const t = (y / horizon) * (SKY.length - 1), i = Math.floor(t), f = t - i;
    for (let x = 0; x < W; x++) px(ctx, x, y, bayer(x, y) < f ? SKY[Math.min(i + 1, SKY.length - 1)] : SKY[i]);
  }
}

function aurora(ctx, W, seed) {
  const cols = ["#2bc4b4", "#3ee08f", "#8affc1"];
  for (let x = 0; x < W; x++) {
    const base = 22 + Math.sin(x / 37 + seed) * 8 + Math.sin(x / 13) * 3;
    for (let k = 0; k < 18; k++) {
      const a = 1 - k / 18; // fades upward
      if (bayer(x, k) < a * 0.55) px(ctx, x, Math.round(base - k), cols[k < 4 ? 2 : k < 10 ? 1 : 0]);
    }
  }
}

function moon(ctx, cx, cy, r) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = x * x + y * y;
    if (d <= r * r) px(ctx, cx + x, cy + y, (x + 3) * (x + 3) + (y + 2) * (y + 2) < r * r * 0.35 ? "#fffbe6" : x > r * 0.35 ? "#d9cf9e" : "#fff1b8");
    else if (d <= (r + 3) * (r + 3) && bayer(x, y) < 0.3) px(ctx, cx + x, cy + y, "#6a4fae");
  }
  px(ctx, cx - 2, cy + 2, "#e6d9a2"); px(ctx, cx + 3, cy - 3, "#e6d9a2"); px(ctx, cx + 2, cy - 3, "#e6d9a2");
}

function mountains(ctx, W, H, base, amp, period, seed, lit, dark, snow) {
  for (let x = 0; x < W; x++) {
    const p = ((x + seed) % period) / period, tri = 1 - Math.abs(p * 2 - 1);
    const top = Math.round(base - tri * amp - (hash("m" + seed + (x >> 2)) % 3));
    const rightSide = p > 0.5;
    for (let y = top; y < H; y++) {
      const depth = y - top;
      let c = rightSide ? dark : lit;
      if (depth < 3 + (tri * 6 | 0)) c = snow;
      else if (depth < 6 + (tri * 6 | 0) && bayer(x, y) < 0.5) c = snow;
      px(ctx, x, y, c);
    }
  }
}

function pine(ctx, cx, top, h) {
  const w = (r) => Math.floor((r / h) * h * 0.42) + 1;
  for (let r = 0; r < h; r++) {
    const half = w(r) - ((r % 6) < 2 ? 2 : 0), y = top + r;
    for (let dx = -half; dx <= half; dx++) {
      let c = dx < -half * 0.3 ? PINE.l : dx < half * 0.4 ? PINE.m : PINE.d;
      if (Math.abs(dx) === half) c = PINE.o;
      if ((r % 6) === 2 && dx < half - 1 && bayer(cx + dx, y) < 0.7) c = PINE.s;
      px(ctx, cx + dx, y, c);
    }
  }
  for (let y = 0; y < 4; y++) { px(ctx, cx - 1, top + h + y, "#3b2416"); px(ctx, cx, top + h + y, "#5a3a1e"); px(ctx, cx + 1, top + h + y, "#3b2416"); }
}

function house(ctx, x, y) {
  // walls (logs)
  for (let r = 0; r < 26; r++) for (let c = 0; c < 56; c++) {
    let col = r % 4 === 3 ? "#5c2a1f" : r % 4 === 0 ? "#b5603f" : "#9c4f34";
    if (c === 0 || c === 55) col = "#2a1410";
    px(ctx, x + c, y + r, col);
  }
  // roof with snow
  for (let r = 0; r < 18; r++) {
    const l = x - 6 + r, w = 68 - r * 2;
    for (let c = 0; c < w; c++) px(ctx, l + c, y - 1 - r, r < 3 ? "#9fb2e8" : c < w / 2 ? "#ffffff" : "#d6e0ff");
  }
  // icicles
  for (let c = 0; c < 64; c += 5) for (let k = 0; k < 2 + (c % 3); k++) px(ctx, x - 4 + c, y + k, "#bfe6ff");
  // windows with warm glow
  for (const wx of [x + 7, x + 37]) {
    for (let r = -3; r < 15; r++) for (let c = -3; c < 15; c++) if (bayer(wx + c, y + 6 + r) < 0.25) px(ctx, wx + c, y + 6 + r, "#e0a050");
    for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) {
      let col = (r < 6) === (c < 6) ? "#ffe08a" : "#ffc94d";
      if (r === 0 || c === 0 || r === 11 || c === 11 || r === 6 || c === 6) col = "#3b1d12";
      px(ctx, wx + c, y + 6 + r, col);
    }
  }
  // door + wreath
  for (let r = 0; r < 16; r++) for (let c = 0; c < 10; c++) px(ctx, x + 23 + c, y + 10 + r, c === 0 || c === 9 || r === 0 ? "#2a1410" : r % 5 === 2 ? "#5a3020" : "#6e3a24");
  for (let a = 0; a < 20; a++) px(ctx, x + 28 + Math.round(Math.cos(a / 3.18) * 3), y + 15 + Math.round(Math.sin(a / 3.18) * 3), a % 4 ? "#1b7350" : "#ff4d5e");
  // chimney
  for (let r = 0; r < 12; r++) for (let c = 0; c < 7; c++) px(ctx, x + 42 + c, y - 22 + r, r < 2 ? "#ffffff" : (r + c) % 3 ? "#7a3b2a" : "#5c2a1f");
}

function snowman(ctx, x, y) {
  const ball = (cx, cy, r) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const d = dx * dx + dy * dy;
      if (d > r * r) continue;
      px(ctx, cx + dx, cy + dy, d > (r - 1) * (r - 1) ? "#8fa3dd" : dx + dy > r * 0.6 ? "#c9d6ff" : "#ffffff");
    }
  };
  ball(x, y + 14, 8); ball(x, y + 3, 6);
  px(ctx, x - 2, y + 1, "#1b1030"); px(ctx, x + 2, y + 1, "#1b1030");
  for (let k = 0; k < 4; k++) px(ctx, x + k, y + 3, "#f08a3c");
  for (let k = -6; k <= 6; k++) px(ctx, x + k, y + 8, "#e23b4a");
  for (let k = 0; k < 5; k++) px(ctx, x + 4, y + 9 + k, k % 2 ? "#a3202f" : "#e23b4a");
  for (let k = -4; k <= 4; k++) { px(ctx, x + k, y - 3, "#1b1030"); }
  for (let r = 0; r < 5; r++) for (let k = -3; k <= 3; k++) px(ctx, x + k, y - 8 + r, r === 3 ? "#e23b4a" : "#2a2440");
}

function gift(ctx, x, y, w, h, c, shade) {
  for (let r = 0; r < h; r++) for (let k = 0; k < w; k++) px(ctx, x + k, y + r, k > w * 0.6 ? shade : c);
  for (let r = 0; r < h; r++) px(ctx, x + (w >> 1), y + r, "#ffd23f");
  for (let k = 0; k < w; k++) px(ctx, x + k, y + (h >> 1), "#ffd23f");
  px(ctx, x + (w >> 1) - 1, y - 1, "#ffd23f"); px(ctx, x + (w >> 1) + 1, y - 1, "#ffd23f");
}

/** Static scene layer (expensive, render once). */
function renderBackground(W = 400, H = 150) {
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  const ground = Math.round(H * 0.74);
  skyGradient(ctx, W, H, H);
  aurora(ctx, W, 1.7);
  moon(ctx, W - 48, 22, 9);
  for (let i = 0; i < 90; i++) { const s = hash("st" + i); px(ctx, s % W, (s >>> 9) % (ground - 40), i % 7 ? "#c9d4f5" : "#ffd23f"); }
  mountains(ctx, W, H, ground - 18, 34, 140, 0, "#4a52a8", "#323a85", "#c8d4ff");
  mountains(ctx, W, H, ground - 4, 20, 90, 47, "#5a74c0", "#3e559e", "#e2eaff");
  // snow field with soft drifts
  for (let y = ground; y < H; y++) for (let x = 0; x < W; x++) {
    const drift = Math.sin(x / 23) * 2 + Math.sin(x / 7) * 0.8;
    const c = y < ground + 2 + drift ? "#c9d6ff" : bayer(x, y) < 0.08 ? "#c9d6ff" : "#eef3ff";
    px(ctx, x, y, c);
  }
  [[22, ground - 44, 44], [52, ground - 32, 32], [W - 30, ground - 48, 48], [W - 62, ground - 34, 34], [W - 92, ground - 26, 26], [96, ground - 22, 22]]
    .forEach(([x, y, h]) => pine(ctx, x, y, h));
  const hx = Math.round(W / 2) - 28;
  house(ctx, hx, ground - 26);
  snowman(ctx, hx - 26, ground - 18);
  gift(ctx, hx + 62, ground - 6, 8, 7, "#e23b4a", "#a3202f");
  gift(ctx, hx + 71, ground - 4, 6, 5, "#3b6fe0", "#2546a3");
  gift(ctx, hx + 78, ground - 8, 9, 9, "#2fa36b", "#1c6b45");
  return { canvas: cv, house: { x: hx, y: ground - 26 }, ground };
}

/** Animated overlays: twinkle, garland, chimney smoke, two snow layers. */
function createScene(target, { W = 400, H = 150, animate = true } = {}) {
  const bg = renderBackground(W, H);
  target.width = W; target.height = H;
  const ctx = target.getContext("2d");
  const flakes = Array.from({ length: 110 }, (_, i) => ({
    x: hash("fx" + i) % W, y: hash("fy" + i) % H, big: i % 4 === 0, v: i % 4 === 0 ? 0.45 : 0.22 + (i % 3) * 0.06 }));
  let t = 0;
  const frame = () => {
    ctx.drawImage(bg.canvas, 0, 0);
    const { x: hx, y: hy } = bg.house;
    for (let i = 0; i < 12; i++) { // garland on roof edge
      const on = ((i + (t >> 4)) % 4);
      px(ctx, hx - 4 + i * 5, hy + 1, LIGHTS[on]);
    }
    for (let k = 0; k < 4; k++) { // smoke puffs
      const age = (t / 2 + k * 10) % 40, sx = hx + 45 + Math.round(Math.sin(age / 6) * 3 + age / 5), sy = hy - 24 - age;
      const r = 1 + (age / 14 | 0);
      ctx.fillStyle = age > 28 ? "#6a6f9e" : "#9aa3c7"; ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
    for (let i = 0; i < 6; i++) { // twinkle
      const s = hash("tw" + i + (t >> 5)); if (s % 3 === 0) px(ctx, s % W, (s >>> 9) % 60, "#ffffff");
    }
    for (const f of flakes) {
      ctx.fillStyle = f.big ? "#ffffff" : "#dfe7ff";
      ctx.fillRect(f.x | 0, f.y | 0, f.big ? 2 : 1, f.big ? 2 : 1);
      if (animate) { f.y += f.v; f.x += Math.sin((f.y + f.x) / 10) * 0.2; if (f.y > H) { f.y = -2; f.x = Math.random() * W; } }
    }
    t++;
  };
  frame();
  if (animate) { const loop = () => { frame(); setTimeout(() => requestAnimationFrame(loop), 50); }; loop(); }
  return { frame, background: bg };
}

// =====================================================================
// PANORAMA — full-screen layered winter world (480x240 logical pixels)
// =====================================================================
const PANO_W = 480, PANO_H = 240;
const PS = ["#070a24", "#0a0f30", "#0d143b", "#111a47", "#152053", "#1a2760", "#202f6e", "#27387c"];

function ditherV(ctx, x0, y0, w, h, cols) {
  for (let y = 0; y < h; y++) {
    const t = (y / h) * (cols.length - 1), i = Math.floor(t), f = t - i;
    for (let x = 0; x < w; x++) px(ctx, x0 + x, y0 + y, bayer(x0 + x, y0 + y) < f ? cols[Math.min(i + 1, cols.length - 1)] : cols[i]);
  }
}

function bigMoon(ctx, cx, cy, r) {
  for (let y = -r - 6; y <= r + 6; y++) for (let x = -r - 6; x <= r + 6; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d <= r) {
      let c = "#f4f1df";
      if (x + y > r * 0.55) c = "#dcd7bd";
      if (x + y > r * 1.05) c = "#c8c2a3";
      px(ctx, cx + x, cy + y, c);
    } else if (d <= r + 6 && bayer(cx + x, cy + y) < (1 - (d - r) / 6) * 0.35) px(ctx, cx + x, cy + y, "#33448f");
  }
  for (const [x, y, s] of [[-6, -4, 3], [4, 3, 4], [-2, 7, 2], [7, -7, 2], [-9, 4, 2]])
    for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) if (dx * dx + dy * dy <= s * s * 0.7) px(ctx, cx + x + dx, cy + y + dy, "#cfc9aa");
}

/** Cloud sprite: stacked rounded blobs, lit top. */
function cloudSprite(w, seed) {
  const c = document.createElement("canvas"); c.width = w; c.height = 18;
  const x = c.getContext("2d");
  const blobs = Array.from({ length: 5 }, (_, i) => ({ cx: 6 + (i * (w - 12)) / 4, r: 4 + (hash(seed + "b" + i) % 5) }));
  for (let yy = 0; yy < 18; yy++) for (let xx = 0; xx < w; xx++) {
    const inside = blobs.some(b => (xx - b.cx) ** 2 + (yy - (17 - b.r)) ** 2 <= b.r * b.r) && yy < 17;
    if (!inside) continue;
    const top = !blobs.some(b => (xx - b.cx) ** 2 + (yy - 2 - (17 - b.r)) ** 2 <= b.r * b.r);
    px(x, xx, yy, top ? "#3e519c" : yy > 13 ? "#1f2c68" : "#2a3a80");
  }
  return c;
}

function ridge(ctx, base, peaks, lit, dark, snow, snowDeep) {
  for (let x = 0; x < PANO_W; x++) {
    let top = base;
    for (const [px0, h, w] of peaks) { const d = Math.abs(x - px0); if (d < w) top = Math.min(top, base - Math.round(h * (1 - d / w)) - (hash("r" + px0 + (x >> 1)) % 2)); }
    for (let y = top; y < PANO_H; y++) {
      const depth = y - top, peak = peaks.find(([p0, , w]) => Math.abs(x - p0) < w);
      const right = peak ? x > peak[0] : false;
      let c = right ? dark : lit;
      if (depth < snowDeep) c = right ? snow[1] : snow[0];
      else if (depth < snowDeep + 4 && bayer(x, y) < 0.45) c = right ? snow[1] : snow[0];
      px(ctx, x, y, c);
    }
  }
}

function forestBand(ctx, y0, n, seed, cols) {
  for (let i = 0; i < n; i++) {
    const s = hash(seed + i), x = s % PANO_W, h = 10 + (s >>> 8) % 12;
    for (let r = 0; r < h; r++) {
      const half = Math.floor((r / h) * h * 0.38) + ((r % 4) === 3 ? 1 : 0);
      for (let dx = -half; dx <= half; dx++) px(ctx, x + dx, y0 - h + r, dx < 0 ? cols[0] : cols[1]);
      if (r % 4 === 1 && half > 0) px(ctx, x - half, y0 - h + r, cols[2]);
    }
  }
}

function lake(ctx, x0, y0, w, h, lights) {
  for (let y = 0; y < h; y++) {
    const inset = Math.round(Math.max(0, 14 - y * 1.2));
    for (let x = inset; x < w - inset; x++) {
      const t = y / h;
      let c = bayer(x0 + x, y0 + y) < t ? "#2a4594" : "#36559f";
      if ((y % 5 === 2) && hash("ice" + x + "-" + y) % 7 === 0) c = "#7f9de6";
      px(ctx, x0 + x, y0 + y, c);
    }
  }
  for (const [lx, ly] of lights) for (let k = 0; k < 10; k += 2) px(ctx, lx, y0 + (ly - y0) + 4 + k, k % 4 ? "#b58a3a" : "#ffd66b");
}

function cliff(ctx, x0, w, top, side) {
  for (let x = 0; x < w; x++) {
    const edge = side === "left" ? w - x : x;
    const drop = edge < 10 ? Math.round((10 - edge) * 1.6) : 0;
    const t = top + drop + (hash("c" + side + (x >> 2)) % 2);
    for (let y = t; y < PANO_H; y++) {
      const d = y - t;
      let c = d < 3 ? "#f4f7ff" : d < 5 ? (bayer(x, y) < 0.5 ? "#f4f7ff" : "#c9d6ff") : (x + y) % 9 === 0 ? "#463c7e" : d % 7 < 2 ? "#2e2759" : "#3a3270";
      if (d > 5 && hash("snowdab" + x + y) % 23 === 0) c = "#c9d6ff";
      px(ctx, x0 + x, y, c);
    }
  }
}

function cottage(ctx, x, y, w, h, lights, smoke) {
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++)
    px(ctx, x + c, y + r, c === 0 || c === w - 1 ? "#2a1410" : r % 3 === 2 ? "#5c2a1f" : "#8a4630");
  for (let r = 0; r < Math.ceil(w / 2) + 2; r++) for (let c = -3 + r; c < w + 3 - r; c++)
    px(ctx, x + c, y - 1 - r, r < 2 ? "#9fb2e8" : c < w / 2 ? "#ffffff" : "#d6e0ff");
  const win = (wx, wy) => {
    for (let r = -2; r < 8; r++) for (let c = -2; c < 8; c++) if (bayer(wx + c, wy + r) < 0.22) px(ctx, wx + c, wy + r, "#c98a3c");
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) px(ctx, wx + c, wy + r, r === 3 || c === 3 ? "#3b1d12" : "#ffd66b");
    lights.push({ x: wx + 2, y: wy + 2, kind: "window" });
  };
  win(x + 3, y + 3); if (w > 18) win(x + w - 9, y + 3);
  const chx = x + w - 6;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) px(ctx, chx + c, y - Math.ceil(w / 2) - 2 + r, r < 1 ? "#fff" : "#6e3526");
  smoke.push({ x: chx + 2, y: y - Math.ceil(w / 2) - 3 });
}

function fence(ctx, x0, x1, y) {
  for (let x = x0; x <= x1; x++) {
    px(ctx, x, y - 4, "#6b4426"); px(ctx, x, y - 2, "#5a3a1e"); px(ctx, x, y - 5, "#eef3ff");
    if ((x - x0) % 6 === 0) for (let k = 0; k < 7; k++) px(ctx, x, y - 7 + k, k === 0 ? "#ffffff" : "#4a2c16");
  }
}

function lampPost(ctx, x, y, lights) {
  for (let k = 0; k < 16; k++) px(ctx, x, y - k, "#22203a");
  for (let dy = -3; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) px(ctx, x + dx, y - 18 + dy, Math.abs(dx) === 2 || dy === -3 ? "#22203a" : "#ffd66b");
  px(ctx, x, y - 22, "#ffffff");
  lights.push({ x, y: y - 19, kind: "lamp" });
}

function bigTree(ctx, cx, top, h, lights) {
  for (let r = 0; r < h; r++) {
    const tier = r % 14, half = Math.floor((r / h) * h * 0.36) + Math.floor(tier / 3) - 2;
    for (let dx = -half; dx <= half; dx++) {
      let c = dx < -half * 0.35 ? "#2fa36b" : dx < half * 0.35 ? "#1b7350" : "#0f4a3a";
      if (Math.abs(dx) >= half - 0) c = "#06201f";
      if (tier < 2 && Math.abs(dx) < half - 1 && bayer(cx + dx, top + r) < 0.75) c = "#f2f6ff";
      px(ctx, cx + dx, top + r, c);
    }
    if (r > 6 && r % 7 === 3) { const half2 = Math.floor((r / h) * h * 0.36); for (let k = -half2 + 2; k < half2 - 1; k += 4) lights.push({ x: cx + k + ((r >> 3) % 2) * 2, y: top + r, kind: "garland", i: lights.length }); }
  }
  for (let r = 0; r < 6; r++) for (let c = -2; c <= 2; c++) px(ctx, cx + c, top + h + r, Math.abs(c) === 2 ? "#3b2416" : "#5a3a1e");
  // star
  const star = [[0, -5], [0, -4], [-1, -3], [0, -3], [1, -3], [-3, -2], [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2], [3, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [2, 0]];
  star.forEach(([dx, dy]) => px(ctx, cx + dx, top + dy, "#ffd23f"));
  lights.push({ x: cx, y: top - 2, kind: "star" });
}

function bush(ctx, x, y, r) {
  for (let dy = -r; dy <= 0; dy++) for (let dx = -r - 2; dx <= r + 2; dx++) {
    if ((dx * dx) / ((r + 2) * (r + 2)) + (dy * dy) / (r * r) > 1) continue;
    px(ctx, x + dx, y + dy, dy < -r + 2 ? "#f4f7ff" : dx > 1 ? "#123b33" : "#1b5a44");
  }
}

/** Render all static layers once. Returns canvases + animation anchors. */
function renderPanorama() {
  const W = PANO_W, H = PANO_H;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  const lights = [], smoke = [];
  ditherV(ctx, 0, 0, W, 175, PS);
  for (let i = 0; i < 160; i++) {
    const s = hash("ps" + i), x = s % W, y = (s >>> 9) % 150, big = i % 17 === 0;
    px(ctx, x, y, i % 9 ? "#c9d4f5" : "#ffe9a8");
    if (big) { px(ctx, x - 1, y, "#8b9bd6"); px(ctx, x + 1, y, "#8b9bd6"); px(ctx, x, y - 1, "#8b9bd6"); px(ctx, x, y + 1, "#8b9bd6"); }
  }
  bigMoon(ctx, 418, 34, 15);
  ridge(ctx, 168, [[70, 62, 60], [180, 48, 50], [300, 74, 66], [420, 52, 56]], "#3f51a3", "#2d3c8c", ["#e3ebff", "#b4c3f0"], 4);
  ridge(ctx, 172, [[20, 30, 40], [130, 40, 46], [250, 34, 44], [370, 44, 50], [470, 30, 36]], "#33458f", "#26357a", ["#d3defb", "#a5b6e8"], 3);
  forestBand(ctx, 178, 70, "fa", ["#1a2c66", "#14235a", "#7c93d6"]);
  forestBand(ctx, 182, 50, "fb", ["#16285c", "#101d4c", "#9fb2e8"]);
  // lake
  const lakeX = 128, lakeY = 182, lakeW = 224, lakeH = 34;
  lake(ctx, lakeX, lakeY, lakeW, lakeH, []);
  // cliffs + settlement
  cliff(ctx, 0, 150, 176, "left");
  cliff(ctx, 330, 150, 172, "right");
  cottage(ctx, 34, 164, 22, 12, lights, smoke);
  cottage(ctx, 74, 168, 16, 9, lights, smoke);
  house(ctx, 380, 146);
  lights.push({ x: 389, y: 154, kind: "window" }, { x: 419, y: 154, kind: "window" });
  smoke.push({ x: 425, y: 122 });
  fence(ctx, 96, 142, 178); fence(ctx, 338, 372, 174);
  lampPost(ctx, 140, 178, lights); lampPost(ctx, 342, 174, lights); lampPost(ctx, 18, 178, lights);
  // tree on the ice + gifts
  bigTree(ctx, 240, 122, 78, lights);
  gift(ctx, 226, 203, 8, 7, "#e23b4a", "#a3202f"); gift(ctx, 247, 204, 7, 6, "#3b6fe0", "#2546a3");
  gift(ctx, 234, 206, 9, 6, "#2fa36b", "#1c6b45"); gift(ctx, 255, 202, 6, 8, "#9b59d0", "#6a3596");
  // ice reflections of lamps & tree
  for (const l of lights.filter(l => l.kind === "lamp")) for (let k = 0; k < 10; k += 2) if (l.x > lakeX && l.x < lakeX + lakeW) px(ctx, l.x, lakeY + 4 + k, k % 4 ? "#b58a3a" : "#ffd66b");
  for (let k = 0; k < 8; k++) px(ctx, 240 + (k % 3) - 1, 214 + k, k % 2 ? "#2fa36b" : "#ffd23f");
  // foreground snow
  for (let y = 216; y < H; y++) for (let x = 0; x < W; x++) {
    const drift = 216 + Math.round(Math.sin(x / 19) * 3 + Math.sin(x / 7) * 1.5);
    if (y >= drift) px(ctx, x, y, y < drift + 2 ? "#c9d6ff" : bayer(x, y) < 0.07 ? "#c9d6ff" : "#eef3ff");
  }
  [[20, 222, 5], [60, 224, 4], [118, 223, 6], [300, 224, 5], [355, 222, 6], [455, 223, 5]].forEach(([x, y, r]) => bush(ctx, x, y, r));
  snowman(ctx, 410, 206);
  const clouds = [cloudSprite(70, "c1"), cloudSprite(52, "c2"), cloudSprite(84, "c3")];
  return { canvas: cv, lights, smoke, clouds };
}

/** Animated full-screen panorama into `target` canvas (CSS: object-fit:cover). */
function createPanorama(target, { animate = true } = {}) {
  const P = renderPanorama();
  target.width = PANO_W; target.height = PANO_H;
  const ctx = target.getContext("2d");
  const flakes = Array.from({ length: 160 }, (_, i) => ({ x: hash("pf" + i) % PANO_W, y: hash("py" + i) % PANO_H, big: i % 5 === 0, v: i % 5 === 0 ? 0.5 : 0.2 + (i % 4) * 0.06 }));
  const cloudPos = [[40, 52], [210, 76], [330, 40]];
  let t = 0, shoot = null;
  const frame = () => {
    ctx.drawImage(P.canvas, 0, 0);
    P.clouds.forEach((c, i) => { const x = ((cloudPos[i][0] + t * (0.05 + i * 0.02)) % (PANO_W + 100)) - 90; ctx.drawImage(c, Math.round(x), cloudPos[i][1]); });
    for (const l of P.lights) {
      if (l.kind === "garland") { const on = (l.i + (t >> 4)) % 4; px(ctx, l.x, l.y, LIGHTS[on]); }
      else if (l.kind === "lamp") {
        const flick = hash("fl" + l.x + (t >> 3)) % 10 === 0;
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
          const d = dx * dx + dy * dy; if (d > 36 || d < 6) continue;
          if (bayer(l.x + dx, l.y + dy) < (flick ? 0.08 : 0.16) * (1 - d / 36) * 2) px(ctx, l.x + dx, l.y + dy, "#ffd66b");
        }
      } else if (l.kind === "star" && (t >> 5) % 2) { px(ctx, l.x - 5, l.y, "#fff6c2"); px(ctx, l.x + 5, l.y, "#fff6c2"); px(ctx, l.x, l.y - 6, "#fff6c2"); }
    }
    for (const s of P.smoke) for (let k = 0; k < 5; k++) {
      const age = (t / 2 + k * 7) % 34, r = age < 12 ? 1 : 2;
      ctx.globalAlpha = Math.max(0, 0.75 - age / 40);
      ctx.fillStyle = "#aab4dd";
      ctx.fillRect(Math.round(s.x + Math.sin(age / 5 + k) * 1.5 + age / 7) - (r >> 1), Math.round(s.y - age * 0.8) - (r >> 1), r, r);
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 8; i++) { const s = hash("tw" + i + (t >> 5)); if (s % 3 === 0) px(ctx, s % PANO_W, (s >>> 9) % 140, "#ffffff"); }
    if (!shoot && animate && Math.random() < 0.004) shoot = { x: 60 + Math.random() * 300, y: 10 + Math.random() * 40, k: 0 };
    if (shoot) { for (let j = 0; j < 6; j++) px(ctx, Math.round(shoot.x + shoot.k * 2 - j * 2), Math.round(shoot.y + shoot.k - j), j ? "#9fb2e8" : "#ffffff"); if (++shoot.k > 30) shoot = null; }
    for (const f of flakes) {
      ctx.fillStyle = f.big ? "#ffffff" : "#dfe7ff"; ctx.fillRect(f.x | 0, f.y | 0, f.big ? 2 : 1, f.big ? 2 : 1);
      if (animate) { f.y += f.v; f.x += Math.sin((f.y + f.x) / 11) * 0.22; if (f.y > PANO_H) { f.y = -2; f.x = Math.random() * PANO_W; } }
    }
    ambient(ctx, t);
    for (let i = effects.length - 1; i >= 0; i--) if (effects[i](ctx, t) === false) effects.splice(i, 1);
    t++;
  };
  const effects = [];
  frame();
  if (animate) { const loop = () => { if (!document.hidden) frame(); setTimeout(() => requestAnimationFrame(loop), 50); }; loop(); }
  /** Map a pointer position on the (object-fit: cover, bottom-aligned) canvas to logical pixels. */
  const toLogical = (clientX, clientY) => {
    const r = target.getBoundingClientRect(), s = Math.max(r.width / PANO_W, r.height / PANO_H);
    const ox = (r.width - PANO_W * s) / 2, oy = r.height - PANO_H * s;
    return { x: (clientX - r.left - ox) / s, y: (clientY - r.top - oy) / s };
  };
  const visibleTop = () => Math.max(0, toLogical(0, target.getBoundingClientRect().top).y);
  return { frame, panorama: P, effects, toLogical, visibleTop, state: {} };
}

// =====================================================================
// AMBIENT LIFE: aurora, Santa's sleigh, skater on the ice, ice glints, bunny
// =====================================================================
function aurora2(ctx, t) {
  // Slow, calm aurora: static dither pattern, slow drift, gentle "breathing" brightness.
  const cols = ["#3ee08f", "#2bc4b4", "#8affc1"];
  ctx.globalAlpha = 0.32 + Math.sin(t / 220) * 0.08;
  for (let x = 0; x < PANO_W; x += 2) {
    if (x > 392 && x < 446) continue; // keep the moon clean
    const wave = Math.sin(x / 41 + t / 170) * 9 + Math.sin(x / 17 - t / 120) * 3;
    const base = 36 + wave, len = 12 + Math.sin(x / 23 + t / 150) * 5;
    for (let k = 0; k < len; k += 2) {
      if (bayer(x, k) > 0.6) continue;
      ctx.fillStyle = cols[k < 4 ? 2 : k < 9 ? 0 : 1];
      ctx.fillRect(x, Math.round(base - k), 2, 2);
    }
  }
  ctx.globalAlpha = 1;
}

function sleigh(ctx, x, y, t) {
  const R = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, h); };
  const leg = (t >> 2) % 2;
  for (let d = 0; d < 2; d++) { // two reindeer
    const ox = 22 + d * 11;
    R(ox, 0, 7, 3, "#8a5a33"); R(ox + 6, -2, 3, 3, "#8a5a33"); R(ox + 7, -4, 1, 2, "#e8d9b0"); R(ox + 9, -4, 1, 2, "#e8d9b0"); R(ox + 8, -5, 2, 1, "#e8d9b0");
    R(ox + (leg ? 0 : 1), 3, 1, 2, "#5a3a1e"); R(ox + (leg ? 5 : 4), 3, 1, 2, "#5a3a1e");
    if (d === 1) R(ox + 9, -1, 1, 1, (t >> 3) % 2 ? "#ff4d5e" : "#ff9aa5");
  }
  for (let i = 0; i < 20; i++) R(12 + i, 1 + (i % 2), 1, 1, "#c9b27a"); // reins
  R(0, 2, 13, 5, "#e23b4a"); R(0, 2, 13, 1, "#ff8a95"); R(-1, 7, 15, 1, "#ffd23f"); R(-2, 6, 1, 1, "#ffd23f");
  R(4, -3, 5, 5, "#e23b4a"); R(5, -6, 3, 3, "#f7d1b5"); R(4, -7, 5, 2, "#e23b4a"); R(8, -8, 1, 1, "#ffffff"); R(5, -4, 3, 2, "#ffffff");
  R(9, -1, 4, 3, "#2fa36b"); // sack
}

function skater(ctx, x, y, t, dir) {
  const R = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx * dir), Math.round(y + dy), w, h); };
  const s = (t >> 3) % 2;
  R(0, -11, 3, 2, "#e23b4a"); R(dir > 0 ? 2 : 0, -12, 1, 1, "#ffffff");
  R(0, -9, 3, 2, "#f7d1b5"); R(0, -7, 3, 4, "#2fa36b"); R(-1, -6, 1, 2, "#2fa36b"); R(3, -6, 1, 2, "#2fa36b");
  R(s ? -1 : 0, -3, 1, 3, "#2b2b4f"); R(s ? 3 : 2, -3, 1, 3, "#2b2b4f");
  R(s ? -2 : -1, 0, 3, 1, "#c9d6ff"); R(s ? 2 : 1, 0, 3, 1, "#c9d6ff");
}

function bunny(ctx, x, y, hop) {
  const R = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx), Math.round(y + dy - hop), w, h); };
  ctx.fillStyle = "#8fa3dd"; ctx.fillRect(Math.round(x - 1), Math.round(y) + 1, 8, 1); // shadow on snow
  R(-1, -4, 7, 5, "#5a6cc4"); R(3, -9, 4, 6, "#5a6cc4"); // outline
  R(0, -3, 5, 3, "#ffffff"); R(4, -5, 2, 3, "#ffffff"); R(4, -8, 1, 3, "#ffffff"); R(5, -8, 1, 3, "#e8e8f5"); R(5, -4, 1, 1, "#1b1030"); R(-1, -3, 1, 1, "#ffffff");
}

function ambient(ctx, t) {
  aurora2(ctx, t);
  // sleigh: every ~36 s, crosses the sky past the moon
  const cyc = t % 720;
  if (cyc < 260) {
    const p = cyc / 260, x = -60 + p * (PANO_W + 120), y = 62 - Math.sin(p * Math.PI) * 34;
    for (let k = 1; k < 18; k++) if ((k + (t >> 1)) % 3 === 0) px(ctx, Math.round(x - k * 3), Math.round(y + 6 + Math.sin(k + t / 4)), k < 8 ? "#ffe88a" : "#9fb2e8");
    sleigh(ctx, x, y, t);
  }
  // skater on the lake: ellipse around the tree
  const a = t / 70, sx = 240 + Math.cos(a) * 86, sy = 206 + Math.sin(a) * 5;
  skater(ctx, sx, sy, t, Math.sin(a) > 0 ? -1 : 1);
  if (t % 3 === 0) px(ctx, Math.round(sx - Math.sin(a) * 4), Math.round(sy + 1), "#e6edff");
  // ice glints
  for (let i = 0; i < 3; i++) { const s = hash("ice" + i + (t >> 3)); if (s % 4 === 0) { const gx = 140 + s % 200, gy = 186 + (s >>> 8) % 26; px(ctx, gx, gy, "#ffffff"); px(ctx, gx - 1, gy, "#9fb2e8"); px(ctx, gx + 1, gy, "#9fb2e8"); } }
  // bunny: every ~28 s hops across the foreground
  const bc = t % 560;
  if (bc < 220) {
    const bx = -10 + bc * 2.4, ph = (bc % 22) / 22;
    bunny(ctx, bx, 232, Math.round(Math.sin(ph * Math.PI) * 5));
  }
}

// =====================================================================
// INTERACTIVE EFFECTS: snowballs, snowman hat, fireworks with "MR"
// =====================================================================
function splash(x, y, cols = ["#ffffff", "#c9d6ff"]) {
  const parts = Array.from({ length: 14 }, (_, i) => ({ x, y, vx: Math.cos(i / 14 * 6.283) * (0.5 + Math.random()), vy: Math.sin(i / 14 * 6.283) * (0.5 + Math.random()) - 0.8 }));
  let life = 22;
  return ctx => {
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.09; ctx.fillStyle = life > 10 ? cols[0] : cols[1]; ctx.fillRect(p.x | 0, p.y | 0, 1, 1); }
    return --life > 0;
  };
}

const SNOWMAN_BOX = { x0: 400, x1: 420, y0: 195, y1: 229 };

/** Throw a snowball from the bottom centre to (tx, ty) in logical pixels. Knocks the snowman's hat off on hit. */
function throwSnowball(scene, tx, ty) {
  const sx = PANO_W / 2 + (Math.random() * 40 - 20), sy = PANO_H + 4, dur = 24;
  let k = 0;
  scene.effects.push(ctx => {
    const p = ++k / dur, x = sx + (tx - sx) * p, y = sy + (ty - sy) * p - Math.sin(p * Math.PI) * 46, r = 2.6 - p * 1.4;
    ctx.fillStyle = "#8fa3dd"; ctx.fillRect(Math.round(x - r) + 1, Math.round(y - r) + 1, Math.ceil(r * 2), Math.ceil(r * 2));
    ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(x - r), Math.round(y - r), Math.ceil(r * 2), Math.ceil(r * 2));
    if (k < dur) return true;
    scene.effects.push(splash(tx, ty));
    const b = SNOWMAN_BOX;
    if (tx >= b.x0 && tx <= b.x1 && ty >= b.y0 && ty <= b.y1) knockHat(scene);
    return false;
  });
}

function knockHat(scene) {
  if (scene.state.hatGone) return;
  scene.state.hatGone = true;
  const bg = scene.panorama.canvas.getContext("2d");
  const hat = bg.getImageData(406, 198, 9, 5);
  for (let y = 198; y < 203; y++) { const c = bg.getImageData(403, y, 1, 1).data; bg.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; bg.fillRect(405, y, 11, 1); }
  const spr = document.createElement("canvas"); spr.width = 9; spr.height = 5; spr.getContext("2d").putImageData(hat, 0, 0);
  let x = 406, y = 198, vx = 1.3, vy = -2.6;
  scene.effects.push(ctx => {
    x += vx; y += vy; vy += 0.18;
    if (y >= 222) { bg.drawImage(spr, Math.round(x), 222); scene.effects.push(splash(x + 4, 226)); return false; }
    ctx.drawImage(spr, Math.round(x), Math.round(y));
    return true;
  });
}

const GLYPH = {
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"]
};

/** Easter egg: fireworks + glowing "MR" in the sky. */
function fireworksMR(scene) {
  const cols = ["#ff4d5e", "#ffd23f", "#4dd8ff", "#7cff8a", "#ff9af0"];
  const top = Math.min(120, scene.visibleTop ? Math.round(scene.visibleTop()) : 0);
  let t = 0;
  scene.effects.push(ctx => {
    t++;
    if (t % 14 === 1 && t < 120) {
      const cx = 60 + Math.random() * 360, cy = top + 14 + Math.random() * 40, c = cols[(Math.random() * cols.length) | 0];
      const parts = Array.from({ length: 36 }, (_, i) => ({ x: cx, y: cy, vx: Math.cos(i / 36 * 6.283) * (1 + Math.random() * 1.4), vy: Math.sin(i / 36 * 6.283) * (1 + Math.random() * 1.4) }));
      let life = 30;
      scene.effects.push(c2 => { for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.97; c2.fillStyle = life > 12 ? c : "#ffffff"; c2.fillRect(p.x | 0, p.y | 0, 1, 1); } return --life > 0; });
    }
    if (t > 20 && t < 150) {
      const s = 4, x0 = 92, y0 = top + 40;
      const glow = (t >> 2) % 2 ? "#ffd23f" : "#ffe88a";
      ["M", "R"].forEach((ch, li) => GLYPH[ch].forEach((row, ry) => [...row].forEach((v, rx) => {
        if (v !== "1") return;
        ctx.fillStyle = "#e23b4a"; ctx.fillRect(x0 + li * (6 * s + 4) + rx * s + 1, y0 + ry * s + 1, s, s);
        ctx.fillStyle = glow; ctx.fillRect(x0 + li * (6 * s + 4) + rx * s, y0 + ry * s, s - 1, s - 1);
      })));
    }
    return t < 160;
  });
}

/** Konami code listener → callback. */
function onKonami(cb) {
  const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let i = 0;
  addEventListener("keydown", e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const want = seq[i];
    i = (k === want || (want === "b" && k === "и") || (want === "a" && k === "ф")) ? i + 1 : (k === seq[0] ? 1 : 0);
    if (i === seq.length) { i = 0; cb(); }
  });
}

// =====================================================================
// FINALE: the organizer himself — little guy in a Santa hat (secret ending)
// =====================================================================
const BUILDER = [
  "........OOOOOO........",
  "......OOHHHHHHOO......",
  ".....OHHHHHHHHHHO.....",
  "....OHHHHHHHHHHHhO....",
  "....OHHHHHHHHHHHhO....",
  "..OWWWWWWWWWWWWWWWWO..",
  "..OWWWWWWWWWWWWWWwwO..",
  "...OAASSSSSSSSSSAAO...",
  "...OASSSSSSSSSSSSAO...",
  "...OSSSSSSSSSSSSSsO...",
  "...OSSSSSSSSSSSSSsO...",
  "...OSSSSSSSSSSSSSsO...",
  "...OSSSSSSSSSSSSSsO...",
  "....OSSSSSSSSSSSsO....",
  ".....OOSSSSSSSSOO.....",
  "....OJJJJJJJJJJJJO....",
  "...OJJWJJJJJJWJJJjO...",
  "...OJJJJJWJJJJJJWjO...",
  "...OWWWWWWWWWWWWWWO...",
  "...OJJJWJJJJJJWJJjO...",
  "...OJWJJJJJWJJJJJjO...",
  "...OPPPPPPPPPPPPPPO...",
  "....OPPPPPPPPPPPPO...."
];
const BPAL = { O: "#1b1030", H: "#e23b4a", h: "#a3202f", W: "#ffffff", w: "#c9d4f5", A: "#4a2a18", S: "#ffd9b8", s: "#eab08a", J: "#2fa36b", j: "#1c6b45",
  G: "#ffd23f", P: "#3a4f8e", K: "#5a341c", E: "#1b1030", M: "#8e1426", C: "#ff9aa5", T: "#7fd8ff", R: "#ff4d5e", L: "#ffc2ca" };
const HEART = [".OO.OO.", "ORLORRO", "ORRRRRO", ".ORRRO.", "..ORO..", "...O..."];
const BUILDER_W = 30, BUILDER_H = 40;

/**
 * Draws the builder into a BUILDER_W x BUILDER_H canvas.
 * pose: walk 0|1|2, mouth "closed"|"open"|"smile", eyes "open"|"blink"|"happy",
 *       arm "down"|"wave"|"wipe", wave 0|1 (hand swing), tear -1 or 0..6 (drop position), heart -1 or float offset.
 */
function drawBuilder(ctx, pose = {}) {
  const { walk = 0, mouth = "closed", eyes = "open", arm = "down", wave = 0, tear = -1, heart = -1 } = pose;
  const ox = 4, oy = 10 - (walk ? 1 : 0);
  const P = (x, y, w, h, c) => { ctx.fillStyle = BPAL[c] || c; ctx.fillRect(ox + x, oy + y, w, h); };
  ctx.clearRect(0, 0, BUILDER_W, BUILDER_H);
  // legs (boots) under the body
  const leg = (x, y) => { P(x - 1, y, 6, 5, "O"); P(x, y, 4, 2, "P"); P(x, y + 2, 4, 2, "K"); };
  if (walk === 1) { leg(5, 22); leg(12, 24); } else if (walk === 2) { leg(6, 24); leg(13, 22); } else { leg(6, 23); leg(12, 23); }
  BUILDER.forEach((row, y) => [...row].forEach((ch, x) => { if (BPAL[ch]) P(x, y, 1, 1, ch); }));
  P(15, 0, 5, 5, "O"); P(16, 1, 3, 3, "W"); // hat pom-pom
  // arms
  const armDown = x => { P(x - 1, 15, 4, 7, "O"); P(x, 16, 2, 3, "J"); P(x, 19, 2, 2, "S"); };
  if (arm === "wipe") { P(1, 13, 4, 6, "O"); P(2, 14, 2, 4, "J"); P(3, 10, 5, 4, "O"); P(4, 11, 3, 2, "S"); }
  else armDown(1);
  if (arm === "wave") { const x = 19 + wave; P(x - 1, 7, 4, 9, "O"); P(x, 10, 2, 5, "J"); P(x, 8, 2, 2, "S"); }
  else armDown(19);
  // face
  if (eyes === "blink") { P(7, 10, 2, 1, "E"); P(13, 10, 2, 1, "E"); }
  else if (eyes === "happy") { for (const x of [7, 13]) { P(x, 10, 1, 1, "E"); P(x + 1, 9, 1, 1, "E"); P(x + 2, 10, 1, 1, "E"); } }
  else { P(7, 9, 2, 2, "E"); P(13, 9, 2, 2, "E"); P(7, 9, 1, 1, "W"); P(13, 9, 1, 1, "W"); }
  if (arm !== "wipe") P(5, 11, 2, 1, "C");
  P(15, 11, 2, 1, "C");
  if (mouth === "open") { P(10, 12, 2, 2, "M"); }
  else if (mouth === "smile") { P(9, 12, 4, 1, "M"); P(8, 11, 1, 1, "M"); P(13, 11, 1, 1, "M"); }
  else P(10, 12, 2, 1, "M");
  if (tear >= 0 && tear < 7) { P(15, 11 + tear, 1, 2, "T"); }
  if (heart >= 0) HEART.forEach((row, y) => [...row].forEach((ch, x) => { if (BPAL[ch]) P(8 + x, -9 + y - Math.round(heart), 1, 1, ch); }));
}

// =====================================================================
// GIFT: mystery hero for the email and the interactive unwrap on the page
// =====================================================================
const Q_MARK = ["01110", "10001", "00001", "00110", "00100", "00000", "00100"];

/** Big wrapped gift. (cx, bottom) in pixels, s = pixel size. lidLift moves the lid up. */
function drawBigGift(ctx, cx, bottom, s, { lidLift = 0, question = true, open = false } = {}) {
  const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(cx + x * s), Math.round(bottom + y * s), Math.ceil(w * s), Math.ceil(h * s)); };
  if (!open) {
    P(-21, -32, 42, 32, "#1b1030");
    P(-20, -31, 40, 30, "#e23b4a"); P(8, -31, 12, 30, "#a3202f"); P(-20, -31, 4, 30, "#ff6b78");
    P(-3, -31, 6, 30, "#ffd23f"); P(1, -31, 2, 30, "#b8801c");
    if (question) Q_MARK.forEach((row, y) => [...row].forEach((v, x) => { if (v === "1") { P(-15 + x * 2, -24 + y * 2, 2, 2, "#ffffff"); } }));
  }
  const ly = -40 - lidLift;
  P(-24, ly, 48, 10, "#1b1030"); P(-23, ly + 1, 46, 8, "#e23b4a"); P(10, ly + 1, 13, 8, "#a3202f"); P(-23, ly + 1, 46, 2, "#ff8a95");
  P(-3, ly + 1, 6, 8, "#ffd23f");
  // bow
  P(-12, ly - 8, 10, 8, "#1b1030"); P(-11, ly - 7, 8, 6, "#ffd23f"); P(-9, ly - 5, 4, 2, "#b8801c");
  P(2, ly - 8, 10, 8, "#1b1030"); P(3, ly - 7, 8, 6, "#ffd23f"); P(5, ly - 5, 4, 2, "#b8801c");
  P(-3, ly - 5, 6, 5, "#1b1030"); P(-2, ly - 4, 4, 3, "#ffe88a");
}

function sparkle(ctx, x, y, s, c = "#ffffff") { ctx.fillStyle = c; ctx.fillRect(x, y - s, 1 * (s > 2 ? 2 : 1), s * 2 + 1); ctx.fillRect(x - s, y, s * 2 + 1, 1 * (s > 2 ? 2 : 1)); }

/** Email hero without the name: scene + big mystery gift + dialog "твой подопечный внутри". 1200x600. */
async function renderMysteryHero() {
  const W = 400, H = 200, S = 3;
  await pixelFont();
  const lg = document.createElement("canvas"); lg.width = W; lg.height = H;
  const l = lg.getContext("2d");
  l.drawImage(renderPanorama().canvas, 40, 40, W, H, 0, 0, W, H);
  for (let y = -6; y < 8; y++) for (let x = -50; x < 50; x++) if ((x * x) / 2500 + (y * y) / 49 < 1 && bayer(x, y) < 0.55) { l.fillStyle = "#b7c6f0"; l.fillRect(86 + x, 182 + y, 1, 1); }
  drawBigGift(l, 86, 182, 2);
  [[40, 90, 3], [140, 70, 2], [130, 120, 2], [30, 140, 2], [150, 160, 1]].forEach(([x, y, s]) => sparkle(l, x, y, s, "#ffe88a"));
  const out = document.createElement("canvas"); out.width = W * S; out.height = H * S;
  const ctx = out.getContext("2d"); ctx.imageSmoothingEnabled = false; ctx.drawImage(lg, 0, 0, W * S, H * S);
  const bx = 176 * S, by = 120 * S, bw = 214 * S, bh = 66 * S;
  ctx.fillStyle = "#1b1030"; ctx.fillRect(bx - 2 * S, by - 2 * S, bw + 4 * S, bh + 4 * S);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(bx - S, by - S, bw + 2 * S, bh + 2 * S);
  for (let i = 0; i < 8; i++) { const k = i / 7; ctx.fillStyle = `rgb(${Math.round(40 - 20 * k)},${Math.round(56 - 30 * k)},${Math.round(168 - 70 * k)})`; ctx.fillRect(bx, by + Math.floor(bh * i / 8), bw, Math.ceil(bh / 8) + 1); }
  ctx.textBaseline = "top";
  ctx.fillStyle = "#ffd23f"; ctx.font = "600 30px 'Pixelify Sans', Verdana, sans-serif"; ctx.fillText("ТВОЙ ПОДОПЕЧНЫЙ", bx + 9 * S, by + 7 * S);
  ctx.font = "700 60px 'Pixelify Sans', Verdana, sans-serif";
  ctx.fillStyle = "#1b1030"; ctx.fillText("уже в подарке!", bx + 9 * S + S, by + 21 * S + S);
  ctx.fillStyle = "#ffffff"; ctx.fillText("уже в подарке!", bx + 9 * S, by + 21 * S);
  ctx.fillStyle = "#c9d4f5"; ctx.font = "600 28px 'Pixelify Sans', Verdana, sans-serif"; ctx.fillText("открой его на своей странице ▶", bx + 9 * S, by + 47 * S);
  return out;
}

/**
 * Interactive unwrap on the participant page.
 * Logical 200x130 canvas: idle bobbing gift → open(): shake, lid flies, confetti, elf pops out → onDone().
 */
function createGiftReveal(canvas, kidName) {
  const W = 200, H = 130; canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const bgPano = renderPanorama().canvas;
  let t = 0, phase = "idle", pt = 0, done = null;
  const conf = [];
  const cols = ["#ff4d5e", "#ffd23f", "#4dd8ff", "#7cff8a", "#ff9af0", "#ffffff"];
  const draw = () => {
    ctx.drawImage(bgPano, 140, 110, W, H, 0, 0, W, H);
    const cx = 100, bottom = 118;
    if (phase === "idle") {
      const bob = Math.round(Math.sin(t / 8) * 1.5);
      drawBigGift(ctx, cx, bottom + bob, 1.5);
      if ((t >> 3) % 3 === 0) sparkle(ctx, 60 + (t * 7) % 80, 50 + (t * 3) % 40, 2, "#ffe88a");
    } else if (phase === "shake") {
      const dx = (pt % 4 < 2 ? -1 : 1) * Math.min(3, 1 + pt / 6);
      drawBigGift(ctx, cx + dx, bottom, 1.5);
      if (++pt > 22) { phase = "burst"; pt = 0; for (let i = 0; i < 90; i++) conf.push({ x: cx, y: bottom - 50, vx: (Math.random() - 0.5) * 5, vy: -2 - Math.random() * 4, c: cols[i % cols.length] }); }
    } else {
      const lift = Math.min(pt * 4, 160);
      const elfS = 3, ey = Math.max(bottom - 40 - ELF_H * elfS, bottom - 10 - pt * 5);
      drawElf(ctx, kidName, cx - (ELF_W * elfS) / 2, ey, elfS);
      drawBigGift(ctx, cx, bottom, 1.5, { open: true, lidLift: lift });
      ctx.fillStyle = "#1b1030"; ctx.fillRect(cx - 32, bottom - 47, 64, 47); // open box front
      ctx.fillStyle = "#e23b4a"; ctx.fillRect(cx - 30, bottom - 45, 60, 44); ctx.fillStyle = "#ffd23f"; ctx.fillRect(cx - 4, bottom - 45, 8, 44);
      for (const p of conf) { p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.99; ctx.fillStyle = p.c; ctx.fillRect(p.x | 0, p.y | 0, 2, 2); }
      pt++;
      if (pt === 30 && done) { const d = done; done = null; d(); }
    }
    t++;
  };
  const loop = () => { draw(); timer = setTimeout(() => requestAnimationFrame(loop), 40); };
  let timer; loop();
  return {
    open: () => new Promise(res => { if (phase !== "idle") return res(); phase = "shake"; pt = 0; done = res; }),
    skip: () => { phase = "burst"; pt = 40; },
    stop: () => clearTimeout(timer)
  };
}

/** Mystery Santa avatar: elf silhouette with glowing eyes. */
function santaSilhouette(cls = "ava") {
  const c = document.createElement("canvas"); c.width = ELF_W + 4; c.height = ELF_H + 2; c.className = cls; c.setAttribute("aria-hidden", "true");
  const ctx = c.getContext("2d");
  ELF.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ".") return;
    ctx.fillStyle = ch === "E" ? "#ffd23f" : ch === "W" || ch === "w" ? "#3a3270" : "#14102e";
    ctx.fillRect(x + 2, y + 1, 1, 1);
  }));
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 9px monospace"; ctx.fillText("?", 15, 9);
  return c;
}

/** Wait (up to ~4 s) until the pixel font is really usable for canvas text. */
async function pixelFont() {
  const spec = "700 40px 'Pixelify Sans'";
  for (let i = 0; i < 40; i++) {
    try { await document.fonts.load(spec, "Аа"); await document.fonts.load("600 30px 'Pixelify Sans'", "Аа"); } catch (e) { /* not declared yet */ }
    if (document.fonts.check(spec, "Аа")) return true;
    await new Promise(r => setTimeout(r, 100));
  }
  return false;
}

// =====================================================================
// ICONS (16x16) and notification BANNERS for emails
// =====================================================================
const ICONS = {
  gift: { pal: { O: "#1b1030", Y: "#ffd23f", R: "#e23b4a", r: "#a3202f", G: "#2fa36b", g: "#1c6b45" }, rows: [
    "................", "....OO....OO....", "...OYYO..OYYO...", "...OYOYOOYOYO...", "....OYYYYYYO....",
    ".OOOOOOYYOOOOOO.", ".ORRRRRYYRRRRRO.", ".OrrrrrYYrrrrrO.", ".OOOOOOYYOOOOOO.", "..OGGGGYYGGGgO..",
    "..OGGGGYYGGGgO..", "..OGGGGYYGGGgO..", "..OGGGGYYGGGgO..", "..OgggggYYgggO..", "..OOOOOOOOOOOO..", "................"] },
  calendar: { pal: { O: "#1b1030", R: "#e23b4a", W: "#ffffff", K: "#8f96c9", Y: "#ffd23f" }, rows: [
    "................", "...O..O..O..O...", ".OOOOOOOOOOOOOO.", ".ORRRRRRRRRRRRO.", ".ORRRRRRRRRRRRO.",
    ".OOOOOOOOOOOOOO.", ".OWWWWWWWWWWWWO.", ".OWKWKWKWKWKWWO.", ".OWWWWWWWWWWWWO.", ".OWKWKWKWYYWWWO.",
    ".OWWWWWWWYYWWWO.", ".OWKWKWKWKWKWWO.", ".OWWWWWWWWWWWWO.", ".OOOOOOOOOOOOOO.", "................", "................"] },
  house: { pal: { O: "#1b1030", W: "#ffffff", w: "#c9d6ff", B: "#9c4f34", Y: "#ffd66b", D: "#5a3020" }, rows: [
    "................", ".......OO.......", "......OWWO......", ".....OWWWwO.....", "....OWWWWwwO....",
    "...OWWWWWwwwO...", "..OWWWWWWwwwwO..", ".OOOOOOOOOOOOOO.", "..OBBBBBBBBBBO..", "..OBYYBBBBYYBO..",
    "..OBYYBBBBYYBO..", "..OBBBBDDBBBBO..", "..OBBBBDDBBBBO..", "..OBBBBDDBBBBO..", "..OOOOOOOOOOOO..", "................"] },
  envelope: { pal: { O: "#1b1030", W: "#ffffff", w: "#c9d6ff", R: "#e23b4a" }, rows: [
    "................", "................", "................", ".OOOOOOOOOOOOOO.", ".OOWWWWWWWWWWOO.",
    ".OwOWWWWWWWWOwO.", ".OwwOWWWWWWOwwO.", ".OwwwOWRRWOwwwO.", ".OwwwwORROwwwwO.", ".OwwwwwOOwwwwwO.",
    ".OwwwwwwwwwwwwO.", ".OwwwwwwwwwwwwO.", ".OOOOOOOOOOOOOO.", "................", "................", "................"] },
  scroll: { pal: { O: "#1b1030", P: "#f6e7b8", p: "#d9c48a", K: "#8a6a3a", R: "#e23b4a" }, rows: [
    "................", "...OOOOOOOOOO...", "..OPPPPPPPPPPO..", "..OPKKKKKKKPpO..", "..OPPPPPPPPPpO..",
    "..OPKKKKKKKKpO..", "..OPPPPPPPPPpO..", "..OPKKKKKKPPpO..", "..OPPPPPPPPPpO..", "..OPKKKKKKKKpO..",
    "..OPPPPPPPPPpO..", "..OPKKKKPPRRpO..", "..OPPPPPPPRRpO..", "...OOOOOOOOOO...", "................", "................"] },
  key: { pal: { O: "#1b1030", Y: "#ffd23f", y: "#b8801c" }, rows: [
    "................", "................", "................", "................", "..OOOO..........",
    ".OYYYYO.........", "OYYOOYYOOOOOOOO.", "OYO..OYYYYYYYYYO", "OYYOOYYyyyyyyyyO", ".OYYYYOOOOOYOYO.",
    "..OOOO.....OYOYO", "...........OOOO.", "................", "................", "................", "................"] }
};

function drawIcon(ctx, name, x0, y0, s) {
  const ic = ICONS[name];
  ic.rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const c = ic.pal[ch]; if (c) { ctx.fillStyle = c; ctx.fillRect(x0 + x * s, y0 + y * s, s, s); }
  }));
}

/** 16x16 icon at scale 6 → 96x96 PNG canvas (shown at 48px in email). */
function renderIcon(name, scale = 6) {
  const c = document.createElement("canvas"); c.width = c.height = 16 * scale;
  const ctx = c.getContext("2d"); drawIcon(ctx, name, 0, 0, scale); return c;
}

const BANNERS = {
  chat: { icon: "envelope", label: "НОВОЕ СООБЩЕНИЕ", elf: "Почтальон" },
  wish: { icon: "scroll", label: "НОВОЕ ПОЖЕЛАНИЕ", elf: "Писарь" },
  login: { icon: "key", label: "ТВОЯ ЛИЧНАЯ ССЫЛКА", elf: "Привратник" }
};
const BANNER_KINDS = Object.keys(BANNERS);

/** Banner for notification letters: scene crop + elf + speech bubble with a big icon. 1200x330 PNG. */
async function renderBanner(kind) {
  const b = BANNERS[kind], W = 400, H = 110, S = 3;
  await pixelFont();
  const lg = document.createElement("canvas"); lg.width = W; lg.height = H;
  const l = lg.getContext("2d");
  l.drawImage(renderPanorama().canvas, 40, 106, W, H, 0, 0, W, H);
  drawElf(l, b.elf, 26, 70 - ELF_H * 3 + 6 + 0, 3);
  // speech bubble
  const bx = 106, by = 14, bw = 92, bh = 64;
  l.fillStyle = "#1b1030"; l.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
  l.fillStyle = "#ffffff"; l.fillRect(bx, by, bw, bh);
  for (let i = 0; i < 8; i++) { l.fillStyle = "#1b1030"; l.fillRect(bx - 2 - i, by + bh - 14 + i, 2, 2); l.fillStyle = "#ffffff"; if (i < 6) l.fillRect(bx - i, by + bh - 14 + i, 2, 1); }
  drawIcon(l, b.icon, bx + 22, by + 8, 3);
  const out = document.createElement("canvas"); out.width = W * S; out.height = H * S;
  const ctx = out.getContext("2d"); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(lg, 0, 0, W * S, H * S);
  // label plate on the right
  const px0 = 214 * S, py0 = 30 * S, pw = 176 * S, ph = 40 * S;
  ctx.fillStyle = "#1b1030"; ctx.fillRect(px0 - 2 * S, py0 - 2 * S, pw + 4 * S, ph + 4 * S);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(px0 - S, py0 - S, pw + 2 * S, ph + 2 * S);
  ctx.fillStyle = "#26389e"; ctx.fillRect(px0, py0, pw, ph);
  ctx.fillStyle = "#ffd23f"; ctx.textBaseline = "middle";
  let size = 54; ctx.font = `700 ${size}px 'Pixelify Sans', Verdana, sans-serif`;
  while (ctx.measureText(b.label).width > pw - 16 * S && size > 28) { size -= 2; ctx.font = `700 ${size}px 'Pixelify Sans', Verdana, sans-serif`; }
  ctx.fillText(b.label, px0 + 8 * S, py0 + ph / 2 + S);
  return out;
}

/**
 * Hero image for the email: scene + big elf + RPG dialog box with the name.
 * Returns a canvas of 1200x600 (logical 400x200, scale 3).
 */
async function renderHero({ kidName, label = "ТВОЙ ПОДОПЕЧНЫЙ" }) {
  const W = 400, H = 200, S = 3;
  await pixelFont();
  const logical = document.createElement("canvas"); logical.width = W; logical.height = H;
  const lctx = logical.getContext("2d");
  lctx.drawImage(renderPanorama().canvas, 40, 40, W, H, 0, 0, W, H); // crop of the panorama: cliff, lake, tree
  // spotlight dither under elf
  const ex = 36, ey = 136 - ELF_H * 3;
  for (let y = -4; y < 6; y++) for (let x = -34; x < 34; x++) {
    if ((x * x) / 1100 + (y * y) / 30 < 1 && bayer(x, y) < 0.5) { lctx.fillStyle = "#b7c6f0"; lctx.fillRect(ex + 30 + x, 136 + y, 1, 1); }
  }
  drawElf(lctx, kidName, ex, ey, 3);

  const out = document.createElement("canvas"); out.width = W * S; out.height = H * S;
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(logical, 0, 0, W * S, H * S);

  // RPG dialog box (drawn at output resolution, pixel-aligned)
  const bx = 132 * S, by = 132 * S, bw = 258 * S, bh = 58 * S;
  const steps = 8;
  for (let i = 0; i < steps; i++) { // vertical gradient in bands (16-bit menu look)
    const k = i / (steps - 1);
    ctx.fillStyle = `rgb(${Math.round(40 - 20 * k)},${Math.round(56 - 30 * k)},${Math.round(168 - 70 * k)})`;
    ctx.fillRect(bx, by + Math.floor((bh * i) / steps), bw, Math.ceil(bh / steps) + 1);
  }
  ctx.fillStyle = "#1b1030"; ctx.fillRect(bx - 2 * S, by - 2 * S, bw + 4 * S, S); ctx.fillRect(bx - 2 * S, by + bh + S, bw + 4 * S, S);
  ctx.fillRect(bx - 2 * S, by - 2 * S, S, bh + 4 * S); ctx.fillRect(bx + bw + S, by - 2 * S, S, bh + 4 * S);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(bx - S, by - S, bw + 2 * S, S); ctx.fillRect(bx - S, by + bh, bw + 2 * S, S);
  ctx.fillRect(bx - S, by - S, S, bh + 2 * S); ctx.fillRect(bx + bw, by - S, S, bh + 2 * S);
  ctx.fillStyle = "#c9d4f5"; ctx.fillRect(bx, by, bw, S); ctx.fillRect(bx, by, S, bh);

  ctx.textBaseline = "top";
  ctx.fillStyle = "#ffd23f";
  ctx.font = "600 30px 'Pixelify Sans', Verdana, sans-serif";
  ctx.fillText(label, bx + 9 * S, by + 7 * S);
  let size = 72;
  ctx.font = `700 ${size}px 'Pixelify Sans', Verdana, sans-serif`;
  while (ctx.measureText(kidName).width > bw - 22 * S && size > 36) { size -= 4; ctx.font = `700 ${size}px 'Pixelify Sans', Verdana, sans-serif`; }
  ctx.fillStyle = "#1b1030"; ctx.fillText(kidName, bx + 9 * S + S, by + 22 * S + S);
  ctx.fillStyle = "#ffffff"; ctx.fillText(kidName, bx + 9 * S, by + 22 * S);
  // blinking-cursor triangle
  ctx.fillStyle = "#ffd23f";
  for (let r = 0; r < 4; r++) ctx.fillRect(bx + bw - 14 * S + r * S, by + bh - 10 * S + r * S, (8 - r * 2) * S, S);
  return out;
}

// Pure Secret Santa logic (no DOM). All functions return new objects.

const shuffle = (arr, rnd = Math.random) => {
  const r = [...arr];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

/** Split people ids into up to n groups (each >= 3 when possible), round-robin. */
function autoGroups(ids, n, rnd = Math.random) {
  const k = Math.max(1, Math.min(n, Math.floor(ids.length / 3) || 1));
  const order = shuffle(ids, rnd);
  return Array.from({ length: k }, (_, i) => ({
    id: i + 1, name: `Группа ${i + 1}`, members: order.filter((_, j) => j % k === i)
  }));
}

/** Single cycle: nobody gifts themself, no mutual pairs when size >= 3. */
function drawGroup(members, rnd = Math.random) {
  if (members.length < 2) return {};
  const s = shuffle(members, rnd);
  return Object.fromEntries(s.map((id, i) => [id, s[(i + 1) % s.length]]));
}

const drawAll = (groups, rnd) =>
  groups.reduce((acc, g) => ({ ...acc, ...drawGroup(g.members, rnd) }), {});

/** Human-readable list of issues that block sending. */
function problems(people, groups, pairs) {
  const name = id => people.find(p => p.id === id)?.name ?? "?";
  const out = [];
  for (const g of groups) {
    if (g.members.length === 1) out.push(`«${g.name}»: один человек — некому дарить`);
    for (const id of g.members) {
      const r = pairs[id];
      if (r == null) out.push(`${name(id)} без подопечного`);
      else if (r === id) out.push(`${name(id)} дарит сам себе`);
      else if (!g.members.includes(r)) out.push(`${name(id)} дарит человеку из другой группы`);
    }
    const got = g.members.map(id => pairs[id]).filter(r => r != null);
    for (const r of new Set(got)) if (got.filter(x => x === r).length > 1) out.push(`${name(r)} получает несколько подарков`);
  }
  const grouped = new Set(groups.flatMap(g => g.members));
  for (const p of people) if (!grouped.has(p.id)) out.push(`${p.name} не в группе`);
  return [...new Set(out)];
}

// ---------- import from form export (CSV / pasted spreadsheet) ----------

/** Parse CSV/TSV text (quotes, escaped quotes, newlines in quotes). Delimiter auto: tab > ; > , */
function parseTable(text) {
  const src = String(text ?? "").replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const first = src.split("\n", 1)[0];
  const delim = first.includes("\t") ? "\t" : (first.split(";").length > first.split(",").length ? ";" : ",");
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") q = true;
    else if (ch === delim) { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
}

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;
const COLS = {
  name: /(^|\s)(имя|фио|как тебя|name)/i,
  email: /(почт|e-?mail|email|mail)/i,
  wish: /(пожелан|хочу|wish|подар|идеи)/i,
  avoid: /(не дар|не хочу|аллерг|нельзя)/i
};

/**
 * Map table rows (first row = headers from the form) to people.
 * Returns { people:[{name,email,wish}], skipped:[string] }. Later answers win for the same email.
 */
function rowsToPeople(rows) {
  if (rows.length < 2) return { people: [], skipped: ["Нет строк с ответами"] };
  const head = rows[0];
  const find = re => head.findIndex(h => re.test(h));
  let iEmail = find(COLS.email);
  const iName = head.findIndex((h, i) => COLS.name.test(h) && !COLS.email.test(h) && i !== iEmail);
  const iAvoid = find(COLS.avoid);
  const iWish = head.findIndex((h, i) => COLS.wish.test(h) && i !== iAvoid);
  if (iEmail < 0) iEmail = rows[1].findIndex(c => EMAIL.test(c));
  if (iEmail < 0 || iName < 0) return { people: [], skipped: ["Не нашёл колонки «Имя» и «Почта» в первой строке"] };
  const byEmail = new Map(), skipped = [];
  rows.slice(1).forEach((r, k) => {
    const email = (r[iEmail] || "").toLowerCase(), name = (r[iName] || "").slice(0, 80);
    if (!name || !EMAIL.test(email)) { skipped.push(`Строка ${k + 2}: нет имени или почты`); return; }
    const wish = [r[iWish] || "", r[iAvoid] ? `не дарить: ${r[iAvoid]}` : ""].filter(Boolean).join("; ").slice(0, 300);
    byEmail.set(email, { name, email, wish });
  });
  return { people: [...byEmail.values()], skipped };
}

/** Merge imported people into existing list: update by email, append new. */
function mergePeople(existing, incoming, nextId) {
  let id = nextId; const added = [];
  const people = existing.map(p => {
    const m = incoming.find(x => x.email === p.email);
    return m ? { ...p, name: m.name, wish: m.wish || p.wish } : p;
  });
  for (const m of incoming) if (!existing.some(p => p.email === m.email)) { const p = { id: id++, ...m }; people.push(p); added.push(p.id); }
  return { people, nextId: id, added, updated: incoming.length - added.length };
}

/** Soft warnings (do not block sending). */
function warnings(groups) {
  return groups.filter(g => g.members.length === 2).map(g => `«${g.name}»: двое — подарят друг другу`);
}

// Email templates shared by browser preview and the Apps Script sender.
// Table layout + inline styles so Outlook / mobile clients render it. Images are inline (cid:) PNGs.

const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const C = {
  night: "#15124a", deep: "#0d0b2e", box: "#26389e", boxDark: "#1a2470", line: "#ffffff",
  ink: "#1b1030", gold: "#ffd23f", snow: "#eef3ff", text: "#ffffff", soft: "#c9d4f5"
};
const FONT = "'Pixelify Sans', Verdana, Geneva, sans-serif";

/** Nested-table "16-bit menu" frame: dark outline + white line + blue fill. */
function frame(inner, { bg = C.box, pad = 18 } = {}) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;background:${C.ink};">
  <tr><td style="padding:3px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.line};">
  <tr><td style="padding:3px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${bg};">
  <tr><td style="padding:${pad}px;color:${C.text};font-family:${FONT};">${inner}</td></tr>
  </table></td></tr></table></td></tr></table>`;
}

function img(src, w, alt, extra = "") {
  return `<img src="${esc(src)}" width="${w}" alt="${esc(alt)}" style="display:block;width:${w}px;max-width:100%;height:auto;border:0;image-rendering:pixelated;${extra}">`;
}

function stat(label, value, icon) {
  return `<td valign="top" width="33%" style="padding:6px;">
    ${frame(`${icon ? `<div style="margin:0 0 8px;">${img(icon, 48, "")}</div>` : ""}
    <div style="font-size:12px;letter-spacing:1px;color:${C.gold};font-weight:bold;">${esc(label)}</div>
    <div style="font-size:16px;line-height:1.35;margin-top:6px;">${esc(value)}</div>`, { bg: C.boxDark, pad: 12 })}
  </td>`;
}

/** Bulletproof gold button (table-based, works in Outlook) + a hint for multi-account Google browsers. */
function button(text, url, big) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 0;"><tr>
  <td style="background:${C.ink};padding:3px;border-radius:6px;"><a href="${esc(url)}" target="_blank"
   style="display:inline-block;background:${C.gold};color:${C.ink};font-family:${FONT};font-size:${big ? 22 : 17}px;font-weight:bold;text-decoration:none;padding:${big ? "16px 30px" : "12px 22px"};border-radius:4px;">${esc(text)}</a></td>
  </tr></table>
  <div style="font-size:12px;line-height:1.5;margin-top:8px;color:${C.soft};">Если страница пишет «Не удалось открыть файл» — скопируй ссылку и открой её в окне инкогнито (Ctrl+Shift+N).</div>`;
}

function header(title) {
  return `<tr><td align="center" style="padding:0 0 14px;font-family:${FONT};color:${C.gold};font-size:14px;letter-spacing:3px;font-weight:bold;">★ ${esc(title.toUpperCase())} ★</td></tr>`;
}

function shell(subject, preheader, inner) {
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${C.deep};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.deep};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
${inner}
<tr><td align="center" style="padding:18px 12px 0;font-family:${FONT};font-size:12px;line-height:1.5;color:#8f96c9;">
  Письмо отправлено автоматически, отвечать на него не нужно.<br>С наступающим 2027!<br>
  <span style="color:${C.gold};font-weight:bold;letter-spacing:1px;">Тайный Санта by MR</span>
</td></tr>
</table></td></tr></table></body></html>`;
}

/**
 * Short notification letter (new chat message, wish updated, personal link).
 * bannerSrc — optional picture on top (cid:banner when sending).
 */
function buildNotice({ title, subject, hello, lines, quote, link, linkText = "Открыть мою страницу", eventTitle = "Тайный Санта", bannerSrc }) {
  const body = `${header(eventTitle)}
${bannerSrc ? `<tr><td style="background:${C.ink};padding:3px;">${img(bannerSrc, 594, title)}</td></tr><tr><td style="height:14px;line-height:14px;font-size:0;">&nbsp;</td></tr>` : ""}
<tr><td>${frame(`<div style="font-size:13px;letter-spacing:2px;color:${C.gold};font-weight:bold;">${esc(title.toUpperCase())}</div>
  <div style="font-size:20px;line-height:1.4;margin-top:8px;">${esc(hello)}</div>
  ${lines.map(l => `<div style="font-size:16px;line-height:1.5;margin-top:8px;color:${C.soft};">${esc(l)}</div>`).join("")}
  ${quote ? `<div style="font-size:17px;line-height:1.5;margin-top:12px;padding:10px 14px;background:${C.boxDark};border-left:4px solid ${C.gold};color:${C.text};white-space:pre-wrap;">${esc(quote)}</div>` : ""}
  ${link ? button(linkText, link) : ""}`)}</td></tr>`;
  const text = [hello, ...lines, quote ? `«${quote}»` : "", link ? `${linkText}: ${link}` : ""].filter(Boolean).join("\n\n");
  return { subject, html: shell(subject, lines[0] || title, body), text };
}

/**
 * Draw letter — intrigue mode: the kid's name is NOT in the email; it is revealed on the personal page.
 * @param {{santa:{name:string}, event:{title?:string,budget:string,date:string,place:string},
 *          heroSrc:string, link?:string, icons?:{budget?:string,date?:string,place?:string}}} p
 */
function buildEmail({ santa, event, heroSrc, link, icons = {} }) {
  const title = event.title || "Тайный Санта";
  const subject = `${title}: ${santa.name}, тебе подарок с секретом`;
  const html = shell(subject, "Жребий брошен. Твой подопечный спрятан в подарке — открой его.", `${header(title)}
<tr><td style="background:${C.ink};padding:3px;">${img(heroSrc, 594, "Подарок с секретом: внутри твой подопечный")}</td></tr>

<tr><td style="padding:18px 0 0;">
${frame(`<div style="font-size:22px;line-height:1.4;">Хо-хо-хо, <b>${esc(santa.name)}</b>!</div>
  <div style="font-size:17px;line-height:1.5;margin-top:10px;color:${C.soft};">Жребий брошен. Ты — Тайный Санта, а твой подопечный спрятан в подарке.
  Открой его на своей странице: там же пожелания подопечного и анонимный чат.</div>
  ${link ? button("Открыть подарок ▶", link, true) : ""}
  <div style="font-size:15px;line-height:1.5;margin-top:14px;color:${C.soft};">И напиши <b style="color:${C.text};">своё</b> пожелание — его увидит только твой Санта.</div>`)}
</td></tr>

<tr><td style="padding:12px 0 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  ${stat("БЮДЖЕТ", event.budget, icons.budget)}${stat("КОГДА", event.date, icons.date)}${stat("ГДЕ", event.place, icons.place)}
</tr></table>
</td></tr>

<tr><td style="padding:12px 0 0;">
${frame(`<div style="font-size:13px;letter-spacing:2px;color:${C.gold};font-weight:bold;">КВЕСТ</div>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;font-size:16px;line-height:1.5;color:${C.text};font-family:${FONT};">
    <tr><td valign="top" style="color:${C.gold};padding-right:10px;">1.</td><td>Открой подарок и узнай, кому даришь.</td></tr>
    <tr><td valign="top" style="color:${C.gold};padding-right:10px;">2.</td><td>Держи имя в секрете — даже от подопечного.</td></tr>
    <tr><td valign="top" style="color:${C.gold};padding-right:10px;">3.</td><td>Подпиши подарок именем получателя и принеси ${esc(event.date)} — ${esc(event.place)}.</td></tr>
  </table>`, { bg: C.boxDark })}
</td></tr>`);

  const text = [
    `Хо-хо-хо, ${santa.name}!`,
    "Жребий брошен. Ты — Тайный Санта, а твой подопечный спрятан в подарке.",
    link ? `Открыть подарок: ${link}` : "",
    "", `Бюджет: ${event.budget}`, `Когда: ${event.date}`, `Где: ${event.place}`,
    "", "Напиши и своё пожелание — его увидит только твой Санта. Имя подопечного держи в секрете."
  ].join("\n");
  return { subject, html, text };
}