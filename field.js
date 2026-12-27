/* The dots. One orange dot is followed from the first slide to the last.
   Each shape below fills in where every dot sits; scrolling blends one shape into the next. */
{
const canvas = document.getElementById('field'), ctx = canvas.getContext('2d');
const root = document.documentElement;
const sections = [...document.querySelectorAll('[data-shape]')];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

let W, H, N, small, box, shapes = [], seeds = [], pos = 0, first = true;
const pointer = { x: -999, y: -999 };

/* seeded random, so the picture is the same on every visit */
let s = 7;
const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd());

const blank = (r, a) => ({ x: new Float32Array(N), y: new Float32Array(N), r, a, hero: 7, drift: 0 });

const build = {
  noise(el) {
    const o = blank(small ? 1.5 : 1.9, .62); o.drift = 9;
    const t = el.querySelector('.copy'), p = el.querySelector('.pin').getBoundingClientRect(), c = t.getBoundingClientRect();
    const L = c.left - 24, R = c.right + 24, T = c.top - p.top - 34, B = c.bottom - p.top + 30;
    for (let i = 0; i < N; i++) {
      let x, y, k = 0;
      do { x = rnd() * W; y = rnd() * H; } while (x > L && x < R && y > T && y < B && k++ < 600 || y < 62);
      o.x[i] = x; o.y[i] = y;
    }
    o.x[0] = small ? W * .72 : W * .83; o.y[0] = small ? Math.min(H * .2, (T + 62) / 2) : H * .36; o.hero = small ? 7 : 9;
    return o;
  },
  stitch() {
    const o = blank(small ? 1.6 : 2.2, .7);
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, big = small ? 46 : 84, hole = big * 1.75;
    const groups = Math.floor((N - 3) / 3);
    let cols = 6, step, spots;
    const lay = n => {
      step = box.w / n; spots = [];
      const rows = Math.floor(box.h / step), y0 = cy - (rows - 1) * step / 2;
      for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
        const x = box.x + (c + .5) * step, y = y0 + r * step;
        if (Math.hypot(x - cx, y - cy) > hole) spots.push([x, y]);
      }
      return spots.length <= groups;
    };
    while (lay(cols)) cols++;
    lay(cols - 1);
    const tri = (i, x, y, r, a) => { for (let k = 0; k < 3; k++) { o.x[i + k] = x + Math.cos(a + k * TAU / 3) * r; o.y[i + k] = y + Math.sin(a + k * TAU / 3) * r; } };
    tri(0, cx, cy + big * .15, big, -Math.PI / 2);
    for (let g = 1; g * 3 + 2 < N; g++) { const n = g % spots.length, q = spots[n]; tri(g * 3, q[0], q[1], step * .27, n * 2.4); }
    for (let i = N - N % 3; i < N; i++) { o.x[i] = o.x[4]; o.y[i] = o.y[4]; }
    o.over = a => {
      ctx.lineWidth = 1; ctx.globalAlpha = a * .4; ctx.strokeStyle = ink(); ctx.beginPath();
      for (let i = 3; i + 2 < N; i += 3) { ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i + 1], Y[i + 1]); ctx.lineTo(X[i + 2], Y[i + 2]); ctx.closePath(); }
      ctx.stroke();
      ctx.globalAlpha = a; ctx.lineWidth = 2; ctx.strokeStyle = ctx.fillStyle = colors.dot; ctx.beginPath();
      ctx.moveTo(X[0], Y[0]); ctx.lineTo(X[1], Y[1]); ctx.lineTo(X[2], Y[2]); ctx.closePath(); ctx.stroke();
      for (const k of [1, 2]) dot(X[k], Y[k], 7);
      label('App', X[0], Y[0] - 20, 'center'); label('Email', X[1], Y[1] + 30, 'center'); label('Web', X[2], Y[2] + 30, 'center');
    };
    return o;
  },
  cluster() {
    const o = blank(small ? 1.6 : 2.2, .75); o.drift = 3;
    const c = [[.24, .25, .13, .24], [.7, .17, .10, .15], [.53, .52, .12, .22], [.88, .48, .08, .13], [.2, .77, .10, .15], [.74, .84, .10, .11]];
    const u = Math.min(box.w, box.h * 1.15);
    for (let i = 0; i < N; i++) {
      let v = rnd(), k = 0; while (v > c[k][3] && k < 5) v -= c[k++][3];
      const a = rnd() * TAU, d = Math.min(Math.abs(gauss()), 2.3) * c[k][2] * u * .5;
      o.x[i] = box.x + c[k][0] * box.w + Math.cos(a) * d; o.y[i] = box.y + c[k][1] * box.h + Math.sin(a) * d;
    }
    o.x[0] = box.x + c[2][0] * box.w; o.y[0] = box.y + c[2][1] * box.h;
    return o;
  },
  score() {
    const o = blank(small ? 1.5 : 2.4, .8), cols = small ? 44 : 62, n = Array(cols).fill(0), col = [], heroCol = Math.round(cols * .86);
    for (let i = 1; i < N; i++) { let v; do v = .27 + gauss() * .13 + (rnd() < .14 ? rnd() * .5 : 0); while (v < 0 || v >= 1); col[i] = Math.floor(v * cols); }
    const base = box.y + box.h * .9, cell = box.w / cols;
    const top = Math.max(...col.slice(1).reduce((m, k) => (m[k]++, m), Array(cols).fill(0)));
    const step = Math.min(cell, box.h * .84 / top); o.r = Math.min(o.r, step * .42);
    for (let i = 1; i < N; i++) { o.x[i] = box.x + (col[i] + .5) * cell; o.y[i] = base - (n[col[i]]++ + .5) * step; }
    o.x[0] = box.x + (heroCol + .5) * cell; o.y[0] = base - n[heroCol] * step - 12;
    o.over = a => {
      ctx.globalAlpha = a * .5; ctx.strokeStyle = ink(); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(box.x, base + 6); ctx.lineTo(box.x + box.w, base + 6); ctx.stroke();
      ctx.globalAlpha = a; ctx.fillStyle = ink();
      label('Unlikely', box.x, base + 30, 'left'); label('Very likely', box.x + box.w, base + 30, 'right');
    };
    return o;
  },
  act() {
    const o = blank(small ? 1.5 : 2.1, .75), ends = ['Paywall', 'Email', 'Push', 'Boardroom'];
    const room = small ? 84 : 112, x0 = box.x, x1 = box.x + box.w - room, y0 = box.y + box.h / 2;
    const endY = k => box.y + box.h * (.1 + k * .8 / 3);
    const lane = [], off = [], width = [];
    for (let i = 0; i < N; i++) { lane[i] = i % 4; off[i] = rnd(); width[i] = clamp(gauss(), -2, 2) * (small ? 5 : 9); }
    lane[0] = 0; width[0] = 0; off[0] = .45;
    o.live = time => {
      for (let i = 0; i < N; i++) {
        const t = (off[i] + time * .000055) % 1, e = t * t * (3 - 2 * t);
        o.x[i] = mix(x0, x1, t); o.y[i] = mix(y0, endY(lane[i]), e) + width[i] * (1 - Math.abs(t - .45) * .9);
      }
    };
    o.live(0);
    o.over = a => { ctx.globalAlpha = a; ctx.fillStyle = ink(); ends.forEach((w, k) => label(w, x1 + 14, endY(k) + 5, 'left')); };
    return o;
  },
  number(el) {
    const text = el.dataset.number, w = small ? W * .9 : W - 2 * gutter(), h = small ? H * .42 : H * .52;
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    const font = z => `700 ${z}px "Schibsted Grotesk", sans-serif`;
    g.font = font(100);
    const m = g.measureText(text), size = Math.min(w / m.width * 100, h / .74);
    c.width = Math.ceil(m.width * size / 100) + 4; c.height = Math.ceil(size * 1.1);
    g.font = font(size); g.textBaseline = 'alphabetic'; g.fillText(text, 0, size * .86);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    let area = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 128) area++;
    let step = Math.sqrt(area / N) * .98, pts;
    do { /* loosen the grid until every point has a dot, so no holes */
      step *= 1.01; pts = [];
      for (let y = step / 2; y < c.height; y += step) for (let x = step / 2; x < c.width; x += step)
        if (px[((y | 0) * c.width + (x | 0)) * 4 + 3] > 128) pts.push([x, y]);
    } while (pts.length > N);
    for (let i = pts.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
    const o = blank(clamp(step * .36, 1.1, 5), 1), left = small ? (W - c.width) / 2 : gutter(), top = small ? H * .32 - c.height / 2 : H * .12;
    for (let i = 0; i < N; i++) { const q = pts[i % pts.length]; o.x[i] = left + q[0]; o.y[i] = top + q[1]; }
    o.hero = Math.max(6, o.r * 1.9);
    return o;
  },
  line(el) {
    const o = blank(1.1, .5), x = small ? 20 : gutter();
    for (let i = 0; i < N; i++) { o.x[i] = x; o.y[i] = i / N * H; }
    const roles = [...el.querySelectorAll('.role h3')];
    /* the orange dot stops at whichever job is being read */
    o.live = () => {
      let best = H / 2, gap = 1e9;
      for (const r of roles) { const b = r.getBoundingClientRect(), y = b.top + b.height / 2, d = Math.abs(y - H * .4); if (d < gap) { gap = d; best = y; } }
      const y = clamp(best, 90, H - 60); o.x[0] = x; o.y[0] = o.set ? mix(o.y[0], y, still.matches ? 1 : .14) : y; o.set = true;
    };
    o.hero = 8;
    return o;
  },
  grid() {
    const o = blank(1.2, .3), step = Math.sqrt(W * H / N), cols = Math.ceil(W / step);
    for (let i = 0; i < N; i++) { o.x[i] = (i % cols + .5) * step; o.y[i] = (Math.floor(i / cols) + .5) * step; }
    o.x[0] = W - gutter() - 12; o.y[0] = H * .24;
    return o;
  },
  /* lines of writing, with the orange dot reading along them (posts page) */
  writing() {
    const o = blank(small ? 1.5 : 2.2, .72), rows = small ? 9 : 13, gap = box.h / rows, ends = [];
    for (let k = 0; k < rows; k++) ends[k] = k % 5 === 4 ? .3 + rnd() * .3 : .84 + rnd() * .16;
    const total = ends.reduce((a, b) => a + b), at = u => {
      let v = u * total, k = 0; while (k < rows - 1 && v > ends[k]) v -= ends[k++];
      return [box.x + Math.min(v, ends[k]) * box.w, box.y + (k + .5) * gap];
    };
    /* break each line into words */
    const words = [], space = small ? 7 : 13, lift = small ? 3.6 : 5;
    for (let k = 0; k < rows; k++) for (let x = 0, end = ends[k] * box.w; x < end - space;) {
      const w = Math.min((small ? 14 : 24) + rnd() * (small ? 38 : 72), end - x); words.push([box.x + x, box.y + (k + .5) * gap, w]); x += w + space;
    }
    const ink = words.reduce((a, q) => a + q[2], 0), per = ink * 3 / N;
    let i = 0;
    for (const [wx, wy, w] of words) for (let c = 0, n = Math.max(1, Math.round(w / per)); c < n; c++) for (let r = -1; r < 2; r++)
      if (i < N) { o.x[i] = wx + c * per; o.y[i++] = wy + r * lift; }
    for (; i < N; i++) { const q = i % 300 + 1; o.x[i] = o.x[q]; o.y[i] = o.y[q]; }
    o.live = time => { const q = at(.3 + time * .00002 - Math.floor(.3 + time * .00002)); o.x[0] = q[0]; o.y[0] = q[1]; };
    return o;
  },
  /* a cycle: dots travel around four stages, gathering at each one */
  loop() {
    const o = blank(small ? 1.6 : 2.2, .75), names = ['Data', 'Model', 'Action', 'Measure'];
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, R = Math.min(box.w * .5 - (small ? 58 : 80), box.h / 2 - 30);
    const off = [], out = [];
    for (let i = 0; i < N; i++) { off[i] = rnd(); out[i] = clamp(gauss(), -2.2, 2.2) * (small ? 5 : 9); }
    off[0] = .06; out[0] = 0;
    o.live = time => {
      for (let i = 0; i < N; i++) {
        const t = off[i] + time * .000035, a = TAU * (t - Math.sin(t * TAU * 4) / (TAU * 4) * .86) - Math.PI / 2;
        const near = Math.cos((a + Math.PI / 2) * 4) * .5 + .5, r = R + out[i] * (.5 + near * 1.5);
        o.x[i] = cx + Math.cos(a) * r; o.y[i] = cy + Math.sin(a) * r;
      }
    };
    o.live(0);
    o.over = a => {
      ctx.globalAlpha = a; ctx.fillStyle = ink(); const d = R - (small ? 26 : 46);
      label(names[0], cx, cy - d + 12, 'center'); label(names[1], cx + d, cy + 5, 'right');
      label(names[2], cx, cy + d, 'center'); label(names[3], cx - d, cy + 5, 'left');
    };
    return o;
  },
  /* the certification logos, read from the svgs in the first slide */
  logos() {
    const o = blank(2, 1), paths = [...document.querySelectorAll('[data-cert]')], n = paths.length;
    const L = small ? 24 : gutter(), w = (W - 2 * L) / n, size = Math.min(w * (small ? .8 : .62), H * (small ? .26 : .4)), top = small ? H * .2 : H * .15;
    const share = Math.floor(N / n), text = [];
    paths.forEach((el, k) => {
      const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = Math.ceil(size);
      g.scale(size / 24, size / 24); g.fill(new Path2D(el.getAttribute('d')));
      const px = g.getImageData(0, 0, c.width, c.height).data; let area = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 128) area++;
      let step = Math.sqrt(area / share) * .98, pts;
      do { step *= 1.01; pts = []; for (let y = step / 2; y < c.height; y += step) for (let x = step / 2; x < c.width; x += step) if (px[((y | 0) * c.width + (x | 0)) * 4 + 3] > 128) pts.push([x, y]); } while (pts.length > share);
      const left = small ? L + w * k + (w - size) / 2 : L + w * k, from = k * share, to = k === n - 1 ? N : from + share;
      for (let i = from; i < to; i++) { const q = pts[(i - from) * 7 % pts.length]; o.x[i] = left + q[0]; o.y[i] = top + q[1]; }
      for (let i = from; i < Math.min(to, from + pts.length); i++) { const q = pts[i - from]; o.x[i] = left + q[0]; o.y[i] = top + q[1]; }
      o.r = Math.min(k ? o.r : 9, step * .36); text.push([el.dataset.cert, small ? left + size / 2 : left, top + size + (small ? 28 : 36)]);
    });
    o.hero = Math.max(5, o.r * 1.8);
    o.over = a => { ctx.globalAlpha = a; ctx.fillStyle = ink(); for (const [t, x, y] of text) label(t, x, y, small ? 'center' : 'left'); };
    return o;
  },
  one() {
    const o = blank(.5, 0), x = W * .5, y = H * .5;
    o.x.fill(x); o.y.fill(y); o.hero = Math.hypot(W, H) * .52;
    return o;
  }
};

const gutter = () => parseFloat(getComputedStyle(document.querySelector('.pin')).paddingLeft);
let X, Y, colors = {}, night = 0;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const DAY = rgb('#17143a'), NIGHT = rgb('#f1f0f7');
const ink = () => `rgb(${DAY.map((v, i) => Math.round(mix(v, NIGHT[i], night))).join()})`;
const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const label = (t, x, y, align) => { ctx.textAlign = align; ctx.fillText(t, x, y); };

function setup() {
  /* phones resize when the address bar hides; ignore that */
  if (innerWidth === W && Math.abs(innerHeight - H) < 130) return;
  W = innerWidth; H = innerHeight; small = W <= 800; N = small ? 780 : 1700; s = 7;
  const d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = W * d; canvas.height = H * d; canvas.style.height = H + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0);
  box = small ? { x: 24, y: 84, w: W - 48, h: H * .38 } : { x: W * .5, y: H * .14, w: W * .5 - gutter(), h: H * .72 };
  X = new Float32Array(N); Y = new Float32Array(N);
  seeds = Array.from({ length: N }, () => [rnd() * .38, rnd() * TAU, .4 + rnd() * .8]); seeds[0][0] = .12;
  colors.dot = getComputedStyle(root).getPropertyValue('--dot').trim();
  shapes = sections.map(el => build[el.dataset.shape](el));
}

/* 3.4 means: 40% of the way from slide 3 to slide 4 */
function target() {
  let at = 0;
  for (let i = 1; i < sections.length; i++) {
    const last = sections[i].dataset.shape === 'one', top = sections[i].getBoundingClientRect().top;
    const p = last ? clamp((H * .85 - top) / (H * .85)) : clamp((H * .85 - top) / (H * .6));
    if (p <= 0) break; at = i - 1 + p;
  }
  return at;
}

function frame(time) {
  const goal = target();
  pos = first || still.matches ? (still.matches ? Math.round(goal) : goal) : mix(pos, goal, Math.abs(goal - pos) < .0005 ? 1 : .13);
  first = false;
  const i = Math.min(Math.floor(pos), shapes.length - 1), j = Math.min(i + 1, shapes.length - 1), p = pos - i;
  const a = shapes[i], b = shapes[j], now = still.matches ? 0 : time;
  if (a.live) a.live(now); if (b.live && b !== a && p > 0) b.live(now);

  const near = sections[Math.round(pos)], tone = near.dataset.shape === 'one' && p !== 0 && p < .8 ? '' : near.dataset.shape === 'one' ? 'dot' : near.dataset.tone || '';
  if ((root.dataset.tone || '') !== tone) tone ? root.dataset.tone = tone : delete root.dataset.tone;
  night = still.matches ? +(tone === 'night') : mix(night, +(tone === 'night'), .09);

  ctx.clearRect(0, 0, W, H);
  const drift = still.matches ? 0 : mix(a.drift, b.drift, p), e = ease(p);
  ctx.globalAlpha = mix(a.a, b.a, e); ctx.fillStyle = ink(); ctx.beginPath();
  const r = mix(a.r, b.r, e);
  for (let k = 0; k < N; k++) {
    const [wait, ph, sp] = seeds[k], q = p ? ease(clamp((p - wait) / .62)) : 0;
    let x = mix(a.x[k], b.x[k], q), y = mix(a.y[k], b.y[k], q);
    if (drift) {
      x += Math.cos(time * .0004 * sp + ph) * drift; y += Math.sin(time * .0005 * sp + ph) * drift;
      const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy);
      if (d < 110 && d > 0 && k) { const f = (1 - d / 110) * drift * 4; x += dx / d * f; y += dy / d * f; }
    }
    X[k] = x; Y[k] = y;
    if (k) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
  }
  ctx.fill();
  ctx.font = `500 ${small ? 14 : 16}px "Schibsted Grotesk", sans-serif`;
  if (a.over) { const v = clamp(1 - p * 5); if (v) a.over(v); }
  if (b.over && b !== a) { const v = clamp((p - .82) / .18); if (v) b.over(v); }
  ctx.globalAlpha = 1; ctx.fillStyle = colors.dot;
  dot(X[0], Y[0], b.hero > 100 ? mix(a.hero, b.hero, e * e) : mix(a.hero, b.hero, e));
  if (!still.matches) requestAnimationFrame(frame);
}

/* menu, pager and arrow keys */
const links = [...document.querySelectorAll('nav a[href^="#"]')], prev = document.getElementById('prev'), next = document.getElementById('next');
const stops = [...sections];
const here = () => { let n = 0; stops.forEach((el, k) => { if (el.getBoundingClientRect().top < innerHeight * .4) n = k; }); return n; };
const go = d => { const el = stops[clamp(here() + d, 0, stops.length - 1)]; el.scrollIntoView({ block: 'start' }); };
function sync() {
  const n = here(), kind = sections[n].dataset.shape;
  if (prev) { prev.disabled = n === 0; next.disabled = n === stops.length - 1; }
  root.toggleAttribute('data-solid', kind === 'line' || kind === 'grid');
  let current = null;
  for (const l of links) if (document.querySelector(l.hash).offsetTop <= sections[n].offsetTop) current = l;
  if (/^(skills|expertise|certifications)$/.test(sections[n].id)) current = null;
  for (const l of links) l === current ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current');
  if (still.matches && shapes.length) frame(0);
}
if (prev) { prev.onclick = () => go(-1); next.onclick = () => go(1); }
addEventListener('keydown', ev => {
  if (!prev || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if (ev.key === 'ArrowRight') go(1); else if (ev.key === 'ArrowLeft') go(-1);
});
addEventListener('scroll', sync, { passive: true });
addEventListener('pointermove', ev => { pointer.x = ev.clientX; pointer.y = ev.clientY; }, { passive: true });
document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });
const seen = new IntersectionObserver(es => es.forEach(x => x.target.classList.toggle('on', x.isIntersecting)), { rootMargin: '-35% 0px -35% 0px' });
document.querySelectorAll('.slide').forEach(el => seen.observe(el));

const start = () => { setup(); addEventListener('resize', () => { setup(); sync(); }); sync(); if (!still.matches) requestAnimationFrame(frame); };
still.addEventListener('change', () => still.matches ? sync() : requestAnimationFrame(frame));
document.fonts.load('700 100px "Schibsted Grotesk"', '100%+x').then(start, start);
}
