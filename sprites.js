/* Flat vector drawings in art/: <id>-s.svg from the side (cards and battles), -t.svg from straight above (map, and jets on cards), -b.svg a squad of soldiers, -p.svg the technical line drawing. */
const Sprites = (() => {
  const im = {}, wait = document.createElement('canvas'), left = {}; wait.width = 5; wait.height = 2; let onload = () => { };
  const real = id => (typeof UNIT !== 'undefined' && UNIT[id]?.art) || id, src = (id, v) => `art/${real(id)}-${v}.svg`, WIDE = { s: 460, t: 420 }, HELI = ['ah64', 'tiger', 'ka52', 'z10'];
  const best = i0 => { const id = real(i0), u = typeof UNIT !== 'undefined' && UNIT[id]; if (!u) return id === 'solar' ? 't' : 's'; if (u.s) return ['lucas', 'geran', 'sunflower'].includes(id) ? 't' : 's'; if (['ftr', 'bmb', 'car'].includes(u.c) && !HELI.includes(id)) return 't'; return SQUAD.has(id) ? 'b' : 's'; }, SQUAD = new Set(['usrifle', 'javelin', 'ussof', 'eurifle', 'nlaw', 'eusof', 'rurifle', 'kornet', 'rusof', 'cnrifle', 'hj12', 'cnsof']);
  /* drawings are painted once into a canvas, so moving them around stays cheap */
  const paint = (i, w) => { const h = Math.max(1, Math.round(w * i.naturalHeight / i.naturalWidth)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return c; };
  function load(id, v, px = 0) { id = real(id); const k = id + v; if (!im[k]) { const o = im[k] = { ok: 0, at: {} }, i = o.i = new Image(); i.onload = () => { o.c = o.at[WIDE[v] || 460] = paint(i, WIDE[v] || 460); o.ok = 1; onload(); }; i.src = src(id, v); } const o = im[k]; if (o.ok && px > (WIDE[v] || 460)) { const b = Math.min(2048, 2 ** Math.ceil(Math.log2(px))); o.c = o.at[b] ||= paint(o.i, b); } return o; }
  const flip = (k, i) => { if (left[k]) return left[k]; const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.scale(-1, 1); g.drawImage(i, -c.width, 0); return left[k] = c; };
  /* returns {c, w, h}; an empty picture until the file has arrived */
  function get(id, view = 'right', css = 0) { const o = load(id, view === 'map' ? 't' : 's', css * Math.min(2, devicePixelRatio || 1)); if (!o.ok) return { c: wait, w: 5, h: 2 }; return { c: view === 'left' ? flip(id + o.c.width, o.c) : o.c, w: o.c.width, h: o.c.height }; }
  /* soft smoke and fire puffs, made once from layered noise */
  const puffs = {}; function puff(kind, n) {
    const key = kind + (n & 3); if (puffs[key]) return puffs[key]; const S = 96, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), d = g.createImageData(S, S), s = (n & 3) * 7.3 + 1;
    const h = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); }, N = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(X, Y) * (1 - a) + h(X + 1, Y) * a) * (1 - b) + (h(X, Y + 1) * (1 - a) + h(X + 1, Y + 1) * a) * b; }, F = (x, y) => N(x, y) * .5 + N(x * 2, y * 2) * .27 + N(x * 4, y * 4) * .15 + N(x * 8, y * 8) * .08;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = x / S * 2 - 1, b = y / S * 2 - 1, r = Math.hypot(a, b), f = F(a * 2.4 + 9, b * 2.4 + 9), m = Math.max(0, Math.min(1, (1 - r * 1.05 + (f - .5) * 1.3) * 1.7)) * Math.max(0, Math.min(1, (1 - r) * 5)), lit = .62 + (f - .5) * 1.1 - b * .22 - a * .12, i = (y * S + x) * 4; let R, G, B, A = m;
      if (kind === 'fire') { const t = Math.min(1, m * (.55 + f)); R = 255; G = 70 + 185 * t * t; B = 14 + 190 * t ** 5; } else { const k = (kind === 'dark' ? 52 : kind === 'dust' ? 172 : 226) * lit * 1.25; R = k; G = k * (kind === 'dust' ? .88 : .98); B = k * (kind === 'dust' ? .68 : .95); }
      d.data[i] = R; d.data[i + 1] = G; d.data[i + 2] = B; d.data[i + 3] = A * 255; }
    g.putImageData(d, 0, 0); return puffs[key] = c;
  }
  const blob = (g, kind, n, x, y, r, a, rot = 0) => { if (a <= .01) return; g.save(); g.globalAlpha = Math.min(1, a); if (kind === 'fire') g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(rot); g.drawImage(puff(kind, n), -r, -r, r * 2, r * 2); g.restore(); };
  /* one explosion at time p (0 to 1): flash, fireball, then rising smoke */
  function boom(g, x, y, r, p, s = 0) {
    const k = Math.sqrt(p); for (let i = 0; i < 4; i++) { const a = i * 1.7 + s * 3; blob(g, 'dark', i + (s | 0), x + Math.cos(a) * r * .45 * k, y + Math.sin(a) * r * .3 * k - p * r * .9, r * (.5 + k * .75), p < .12 ? 0 : .75 * (1 - p) * Math.min(1, p * 5), a); }
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + s; blob(g, 'fire', i, x + Math.cos(a) * r * .34 * k, y + Math.sin(a) * r * .26 * k - p * r * .3, r * (.55 + k * .5), Math.max(0, 1 - p * 1.9), a); }
    if (p < .16) { const q = g.createRadialGradient(x, y, 0, x, y, r * 1.6); q.addColorStop(0, '#fffbe8'); q.addColorStop(.3, '#ffdf9a88'); q.addColorStop(1, '#ffb04000'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - p / .16; g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 1.6, 0, 7); g.fill(); g.restore(); }
  }
  return { get, load, boom, blob, src, css: id => `url(${src(id, best(id))})`, card: id => src(id, best(id)), map: id => `url(${src(id, 't')})`, plan: id => `url(${src(id, 'p')})`, set onload(f) { onload = f; } };
})();
