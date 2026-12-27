/* Draws the tiles from tools.js, and makes the dots take the shape of the chosen tool. */
{
const canvas = document.getElementById('logo'), ctx = canvas.getContext('2d'), stage = canvas.parentElement;
const caption = document.getElementById('caption'), list = document.getElementById('tools');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2, N = 1500, buttons = [];
const x = new Float32Array(N), y = new Float32Array(N), tx = new Float32Array(N), ty = new Float32Array(N);
const pull = Float32Array.from({ length: N }, () => .045 + Math.random() * .08), phase = Float32Array.from({ length: N }, () => Math.random() * TAU);
const dotColor = getComputedStyle(document.documentElement).getPropertyValue('--dot').trim();
const mouse = { x: -999, y: -999 };
let W, H, size = 2, goal = 2, current, timer, touched = false;

const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

for (const { group, tools } of TOOLS) {
  const ul = make('ul');
  for (const tool of tools) {
    const b = make('button', 'tool'), logo = LOGOS[tool.logo];
    b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    if (logo) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
      svg.setAttribute('viewBox', `0 0 ${logo[0]} ${logo[0]}`); svg.setAttribute('aria-hidden', 'true');
      path.setAttribute('d', logo[1]); svg.append(path); b.append(svg);
    } else { const m = make('b', '', tool.mark || tool.name.slice(0, 2)); m.setAttribute('aria-hidden', 'true'); b.append(m); }
    b.append(make('span', '', tool.name));
    let wait;
    const choose = () => { if (!touched) { touched = true; clearInterval(timer); caption.setAttribute('aria-live', 'polite'); } show(tool, b); };
    b.onclick = b.onfocus = choose;
    b.onpointerenter = e => { if (e.pointerType === 'mouse') wait = setTimeout(choose, 90); };
    b.onpointerleave = () => clearTimeout(wait);
    const li = make('li'); li.append(b); ul.append(li);
    buttons.push({ b, tool });
  }
  list.append(make('h2', '', group), ul);
}

function show(tool, b) {
  if (current && current.tool === tool) return;
  if (current) current.b.setAttribute('aria-pressed', 'false');
  b.setAttribute('aria-pressed', 'true'); current = { tool, b };
  caption.children[0].textContent = tool.name; caption.children[1].textContent = tool.note || '';
  shape(tool);
}

/* draw the logo off screen, then put one dot on every inked grid point */
function shape(tool) {
  const phone = innerWidth <= 800, left = parseFloat(getComputedStyle(caption).left);
  const areaTop = phone ? 62 : 90, areaH = H - caption.offsetHeight - areaTop - (phone ? 34 : 90), areaW = W - left * 2;
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), logo = LOGOS[tool.logo];
  if (logo) {
    const s = Math.max(60, Math.min(areaW, areaH, 520)); c.width = c.height = Math.ceil(s);
    g.scale(s / logo[0], s / logo[0]); g.fill(new Path2D(logo[1]));
    if (tool.logo === 'snowflake') g.clearRect(logo[0] * .86, 0, logo[0], logo[0] * .25); /* the ® is too small for dots */
  } else {
    const font = z => `700 ${z}px "Schibsted Grotesk", sans-serif`; g.font = font(100);
    const text = tool.mark || tool.name.slice(0, 2), w = g.measureText(text).width, z = Math.min(areaW / w * 100, areaH, 380);
    c.width = Math.ceil(w * z / 100) + 4; c.height = Math.ceil(z * 1.25); g.font = font(z); g.fillText(text, 0, z * .95);
  }
  const px = g.getImageData(0, 0, c.width, c.height).data, on = (a, b) => px[((b | 0) * c.width + (a | 0)) * 4 + 3] > 128;
  let ink = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 128) ink++;
  if (!ink) return;
  let step = Math.max(2.6, Math.sqrt(ink / N) * .98), pts;
  do { step *= 1.01; pts = []; for (let b = step / 2; b < c.height; b += step) for (let a = step / 2; a < c.width; a += step) if (on(a, b)) pts.push([a, b]); } while (pts.length > N);
  if (!pts.length) return;
  for (let i = pts.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
  const ox = (W - c.width) / 2, oy = areaTop + (areaH - c.height) / 2;
  for (let i = 0; i < N; i++) { const p = pts[i % pts.length]; tx[i] = ox + p[0]; ty[i] = oy + p[1]; }
  goal = step * .37;
  if (still.matches) { x.set(tx); y.set(ty); size = goal; draw(0); }
}

function draw(t) {
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#f1f0f7'; ctx.beginPath();
  size += (goal - size) * .08; const sway = Math.min(.5, goal * .12);
  for (let i = 0; i < N; i++) {
    let gx = tx[i], gy = ty[i];
    if (!still.matches) {
      gx += Math.cos(t * .0012 + phase[i]) * sway; gy += Math.sin(t * .0014 + phase[i]) * sway;
      const dx = x[i] - mouse.x, dy = y[i] - mouse.y, d = Math.hypot(dx, dy);
      if (d < 90 && d > 0) { const f = (1 - d / 90) * 60; gx += dx / d * f; gy += dy / d * f; }
      x[i] += (gx - x[i]) * pull[i]; y[i] += (gy - y[i]) * pull[i];
    }
    if (i) { ctx.moveTo(x[i] + size, y[i]); ctx.arc(x[i], y[i], size, 0, TAU); }
  }
  ctx.fill(); ctx.fillStyle = dotColor; ctx.beginPath(); ctx.arc(x[0], y[0], Math.max(5, size * 2), 0, TAU); ctx.fill();
}
const loop = t => { if (still.matches) return; draw(t); requestAnimationFrame(loop); };

function fit() {
  const w = stage.clientWidth, h = stage.clientHeight; if (w === W && Math.abs(h - H) < 60) return;
  const d = Math.min(devicePixelRatio || 1, 2), fresh = !W; W = w; H = h;
  canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  if (fresh) for (let i = 0; i < N; i++) { x[i] = Math.random() * W; y[i] = Math.random() * H; }
  if (current) shape(current.tool);
}
stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
stage.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
still.addEventListener('change', () => { clearInterval(timer); if (!still.matches) requestAnimationFrame(loop); });

/* until someone picks a tool, tour the ones on screen */
const tour = () => {
  if (document.hidden) return;
  const top = innerWidth <= 800 ? H : 60;
  const seen = buttons.filter(({ b }) => { const r = b.getBoundingClientRect(); return r.top >= top && r.bottom <= innerHeight; });
  if (!seen.length) return;
  const n = seen[(seen.findIndex(s => current && s.tool === current.tool) + 1) % seen.length]; show(n.tool, n.b);
};
const start = () => {
  fit(); show(buttons[0].tool, buttons[0].b); addEventListener('resize', fit);
  if (!still.matches) { requestAnimationFrame(loop); if (!touched) timer = setInterval(tour, 2800); }
};
document.fonts.load('700 100px "Schibsted Grotesk"', 'SQL').then(start, start);
}
