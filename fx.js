/* Effects over the map: jet engines, contrails, flares, bomb runs, the targeting camera, order arrows and cyber attacks.
   Only drawing. The war never waits for it: app.js calls in here when the world reports something. Times are real seconds, places are map units (X, Y turn them into pixels). */
const Fx = (() => {
  const hyp = Math.hypot, calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches, rand = n => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };
  let X = x => x, Y = y => y, S = () => 1;

  /* ---------- engines. Only jets that have an afterburner in real life get one: [nozzle behind the centre, half the gap between nozzles, nozzle radius], all as a share of the length, read off the top drawings */
  const AB = { f16: [.47, 0, .036], f22: [.41, .042, .026], f35: [.37, 0, .042], f15ex: [.39, .055, .03], mirage: [.49, 0, .034], m2000d: [.49, 0, .034], typhoon: [.43, .03, .026], rafale: [.43, .045, .026], gripen: [.49, 0, .03], mig29: [.39, .05, .028], su30: [.385, .06, .03], su35: [.385, .06, .03], j16: [.385, .06, .03], su34: [.385, .06, .03], su57: [.37, .065, .03], j20: [.49, .045, .03], j35: [.49, .045, .028], j10c: [.49, 0, .036], tornado: [.38, .03, .026], jaguar: [.46, .03, .022], jh7: [.48, .03, .026], b1b: [.3, .085, .022], tu160: [.36, .075, .022] };
  /* these fly low by design, so they leave no contrail; propellers and helicopters neither */
  const LOW = new Set(['a10', 'su25', 'jaguar', 'tornado', 'jh7']), jet = u => ['ftr', 'bmb', 'car', 'aew'].includes(u.c) && u.m.k !== 'heli' && !/^(c130|c130h|a400m|cn235|c295|c160|an12|an26|y8|y9|e2c|e2d|kj600|kj200|kj500|kj500a|s340|s2000|tu126)$/.test(u.id);
  /* full burner: take-off and climb, a scramble or dogfight, a missile on the tail, and the run out after the bombs */
  const burner = (f, now) => !AB[f.u.id] ? 0 : f.hot > now || f.up < 25 || f.foe && f.foe.n > 0 || f.k === 'cap' && f.st === 'go' ? 1 : 0;
  /* flame seen from above: blue-white core, violet to orange sleeve, and the bright knots (shock diamonds) a supersonic exhaust makes */
  function flame(g, u, L, T, on) {
    const a = AB[u.id]; if (!a) return; const w = a[2] * L * 1.25, len = on ? L * (.46 + .05 * Math.sin(T * 41) + .04 * Math.sin(T * 67)) : 0;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const e of a[1] ? [-1, 1] : [0]) {
      const x = -a[0] * L, y = e * a[1] * L; if (!on) { const q = g.createRadialGradient(x, y, 0, x, y, w * 1.6); q.addColorStop(0, '#ff9a4a90'); q.addColorStop(1, '#ff6a2000'); g.fillStyle = q; g.fillRect(x - w * 2, y - w * 2, w * 4, w * 4); continue; }
      const halo = g.createRadialGradient(x - len * .2, y, 0, x - len * .2, y, len * .75); halo.addColorStop(0, '#ff8c3a66'); halo.addColorStop(1, '#ff5a1000'); g.fillStyle = halo; g.beginPath(); g.arc(x - len * .2, y, len * .75, 0, 7); g.fill();
      const tongue = (l, h, c) => { const q = g.createLinearGradient(x, y, x - l, y); c.forEach(([p, k]) => q.addColorStop(p, k)); g.fillStyle = q; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x - l * .45, y - h * 1.15, x - l, y); g.quadraticCurveTo(x - l * .45, y + h * 1.15, x, y + h); g.closePath(); g.fill(); };
      tongue(len, w, [[0, '#ffd9a8e0'], [.25, '#ff9a4ac0'], [.65, '#d85a5a70'], [1, '#7a4ae000']]); tongue(len * .6, w * .55, [[0, '#ffffff'], [.4, '#bfd4ffd0'], [1, '#6a8cff00']]);
      if (L > 16) for (let k = 0; k < 4; k++) { const d = len * (.1 + k * .16); g.globalAlpha = (1 - k * .22) * (.8 + .2 * Math.sin(T * 53 + k)); g.fillStyle = '#fff4dc'; g.beginPath(); g.ellipse(x - d, y, w * .5, w * .34 * (1 - k * .15), 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    }
    g.restore();
  }
  /* contrail: two thin lines behind the engines that run together, spread and thin out. pts are map points, newest last */
  function contrail(g, pts, x, y, u, z) {
    if (!jet(u) || LOW.has(u.id) || pts.length < 1) return; const P = pts.map(p => [X(p[0]), Y(p[1])]); P.push([x, y]); const n = P.length, big = u.c === 'car' || u.c === 'aew'; g.save(); g.lineCap = 'butt';
    for (let i = 1; i < n; i++) { const [a, b] = P[i - 1], [c, d] = P[i], age = 1 - i / n, l = hyp(c - a, d - b) || 1; if (l > 900) continue; const nx = -(d - b) / l, ny = (c - a) / l, gap = age < .45 ? (big ? 3.4 : 1.7) * z : 0;
      g.globalAlpha = .1 * (1 - age); g.strokeStyle = '#dfe8ee'; g.lineWidth = (2 + age * 11) * z; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
      g.globalAlpha = .55 * (1 - age) ** 1.4; g.strokeStyle = '#f4f8fb'; g.lineWidth = (big ? 1.7 : 1.2) * z * (1 + age); for (const e of gap ? [-1, 1] : [0]) { g.beginPath(); g.moveTo(a + nx * gap * e, b + ny * gap * e); g.lineTo(c + nx * gap * e, d + ny * gap * e); g.stroke(); } }
    g.restore();
  }
  /* decoy flares: burning magnesium thrown to both sides, falling behind the aircraft with a little smoke. t runs 0 to 1 */
  function flares(g, x, y, h, L, t) {
    for (let i = 0; i < 10; i++) { const q = (t - i * .055) / .42; if (q <= 0 || q >= 1) continue; const e = i % 2 ? 1 : -1, back = L * (.3 + q * 1.5), side = e * L * (.15 + q * (.55 + rand(i) * .4)), a = x - Math.cos(h) * back - Math.sin(h) * side, b = y - Math.sin(h) * back + Math.cos(h) * side + q * q * 9;
      Sprites.blob(g, 'light', i, a + 2, b - 2, 3 + q * 7, .4 * (1 - q)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q * q; const G = g.createRadialGradient(a, b, 0, a, b, 7); G.addColorStop(0, '#fffdf0'); G.addColorStop(.3, '#ffe9a0'); G.addColorStop(1, '#ff9a3000'); g.fillStyle = G; g.fillRect(a - 7, b - 7, 14, 14); g.restore(); }
  }

  /* ---------- bomb runs: what falls depends on the aircraft. at = second it lands */
  const runs = [], marks = [], STICK = new Set(['b1b', 'b2', 'tu160', 'h6k', 'h6n']), GUN = new Set(['a10', 'su25']);
  const style = u => GUN.has(u.id) ? 'gun' : u.m.k === 'heli' ? 'rocket' : STICK.has(u.id) ? 'stick' : 'smart';
  function strike(f, x, y, r) {
    const k = style(f.u), d = hyp(x - f.x, y - f.y), h = d > .5 ? Math.atan2(y - f.y, x - f.x) : f.h, n = k === 'stick' ? 16 : k === 'gun' ? 14 : k === 'rocket' ? 6 : Math.min(4, f.n * 2), L = [];
    for (let i = 0; i < n; i++) L.push({ at: k === 'stick' ? 1.5 + i * .11 : k === 'gun' ? .25 + i * .07 : k === 'rocket' ? .7 + i * .16 : 1.6 + i * .28, u: k === 'stick' ? (i - n / 2) * 7.5 : k === 'gun' ? (i - n / 2) * 4.2 : (rand(i + x) - .5) * 9, v: (rand(i * 3 + y) - .5) * (k === 'stick' ? 9 : k === 'smart' ? 5 : 8), hit: 0 });
    f.hot = performance.now() / 1000 + 14; if (runs.length > 14) runs.shift(); runs.push({ k, h, x, y, x0: f.x, y0: f.y, r, L, t: 0, s: f.s }); return L[k === 'smart' ? 0 : n >> 1].at;
  }
  function boom(g, b, q, r) { const x = b[0], y = b[1]; Sprites.boom(g, x, y, r, q, x % 9); if (q < .45) { g.save(); g.globalAlpha = (1 - q / .45) * .55; g.strokeStyle = '#fff6e4'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, r * (.4 + q * 6), r * (.3 + q * 4.6), 0, 0, 7); g.stroke(); g.restore(); } }
  function bombs(g, dt) {
    for (const m of marks) { m.t += dt; const x = X(m.x), y = Y(m.y), z = Math.min(1.3, S() / 3), a = Math.min(1, (m.life - m.t) / 8); m.L.forEach(([u, v], i) => { Sprites.blob(g, 'dark', i, x + u * z, y + v * z, 9 * z, .5 * a, i); Sprites.blob(g, 'dark', i + 3, x + u * z, y + v * z, 5 * z, .6 * a, i * 2); });
      for (let k = 0; k < 7; k++) { const q = ((calm ? .4 : m.t * .16) + k / 7) % 1; Sprites.blob(g, 'dark', k, x + q * 26 * z + Math.sin(k * 7) * 4, y - 3 - q * 40 * z, (5 + q * 17) * z, .55 * (1 - q) * a, k + q); if (q < .18) Sprites.blob(g, 'fire', k, x + Math.sin(k * 5) * 6 * z, y - 2, 7 * z, (.7 - q * 3) * a, k); } }
    for (let i = marks.length; i--;) if (marks[i].t > marks[i].life) marks.splice(i, 1);
    for (const R of runs) { R.t += dt; const z = Math.max(.55, Math.min(1.25, S() / 3)), tx = X(R.x), ty = Y(R.y), c = Math.cos(R.h), s = Math.sin(R.h), px = X(R.x0), py = Y(R.y0), big = Math.min(26, 10 + R.r * .1) * z;
      for (const b of R.L) { const gx = tx + (b.u * c - b.v * s) * z, gy = ty + (b.u * s + b.v * c) * z, q = R.t / b.at;
        if (q < 1) { /* still in the air */
          if (R.k === 'gun') { const st = b.at - .22, p = (R.t - st) / .22; if (p > 0) { const at = p => [px + (gx - px) * p, py + (gy - py) * p], A = at(Math.max(0, p - .3)), B = at(p); g.strokeStyle = '#ffdf9a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); } continue; }
          if (R.k === 'rocket') { const st = b.at - .6, p = (R.t - st) / .6; if (p > 0) { const e = p * p, at = p => [px + (gx - px) * p, py + (gy - py) * p - Math.sin(p * 3.14) * 8]; for (let k = 0; k < 6; k++) { const o = at(Math.max(0, e - k * .07)); Sprites.blob(g, 'light', k, o[0], o[1], 2 + k * .9, .55 - k * .08); } const [a, d] = at(e); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(a, d, 2, 0, 7); g.fill(); } continue; }
          /* bombs keep the speed of the aircraft and fall away from you: they shrink while their shadow comes up to meet them */
          const st = R.k === 'stick' ? b.at - 1.35 : b.at - 1.5, p = (R.t - st) / (b.at - st); if (p < 0) continue; const e = 1 - (1 - p) ** 1.25, sx0 = gx - c * 52 * z, sy0 = gy - s * 52 * z, a = sx0 + (gx - sx0) * e, d = sy0 + (gy - sy0) * e, fall = 1 - p * p, w = (6 + 7 * fall) * z;
          g.save(); g.globalAlpha = .4; g.fillStyle = '#000'; g.translate(a + 15 * fall * z, d + 20 * fall * z); g.rotate(R.h); g.fillRect(-w / 2, -w * .14, w, w * .28); g.restore();
          g.save(); g.translate(a, d); g.rotate(R.h); g.fillStyle = '#d5dade'; g.beginPath(); g.ellipse(0, 0, w * .5, w * .15, 0, 0, 7); g.fill(); g.fillRect(-w * .62, -w * .24, w * .2, w * .48); g.restore(); continue; }
        if (!b.hit) b.hit = R.t; const p = (R.t - b.hit) / (R.k === 'gun' ? .5 : 1.25); if (p >= 1) continue;
        if (R.k === 'gun') { Sprites.blob(g, 'dust', b.u | 0, gx, gy - p * 5, (3 + p * 7) * z, .9 * (1 - p)); if (p < .2) Sprites.blob(g, 'fire', 1, gx, gy, 5 * z, 1); } else boom(g, [gx, gy], p, big * (R.k === 'stick' ? .62 : R.k === 'rocket' ? .5 : 1)); }
    }
    for (let i = runs.length; i--;) { const R = runs[i]; if (R.t < R.L.at(-1).at + 1.4) continue; runs.splice(i, 1); if (marks.length > 18) marks.shift(); marks.push({ x: R.x, y: R.y, t: 0, life: 70, L: (R.k === 'gun' ? R.L.filter((_, i) => i % 4 === 0) : R.L).map(b => [b.u * Math.cos(R.h) - b.v * Math.sin(R.h), b.u * Math.sin(R.h) + b.v * Math.cos(R.h)]) }); }
  }

  /* ---------- targeting camera: what the pod under the wing sees. Heat is white, so the bomb blooms the picture out */
  let cam = null; const box = () => document.querySelector('#pod');
  function pod(o) { const e = box(); if (!e) return; cam = { ...o, t: 0, seed: Math.random() * 99 }; e.hidden = false; e.querySelector('b').textContent = o.title; e.querySelector('span').textContent = o.sub; }
  function podOff() { cam = null; const e = box(); if (e) e.hidden = true; }
  let grain = null; function noise() { if (grain) return grain; grain = document.createElement('canvas'); grain.width = grain.height = 160; const g = grain.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); return grain; }
  function podDraw(dt) {
    if (!cam) return; cam.t += dt; if (cam.t > cam.at + 4.2) return podOff(); const c = box().querySelector('canvas'), g = c.getContext('2d'), w = c.width, h = c.height, t = cam.t, hit = t - cam.at, turn = -.25 + t * .05, zoom_ = 1 + Math.min(1, t / cam.at) * .28, shake = hit > 0 && hit < .5 && !calm ? (1 - hit * 2) * 7 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#4b4e4d'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2 + Math.sin(t * 60) * shake, h / 2 + Math.cos(t * 47) * shake); g.scale(zoom_, zoom_); g.rotate(turn);
    /* streets and blocks that hold the day's heat */
    for (let i = -7; i < 8; i++) for (let j = -6; j < 7; j++) { const q = rand(i * 13 + j * 7 + cam.seed); if (cam.sea) { g.fillStyle = q > .5 ? '#424544' : '#474a49'; g.fillRect(i * 44, j * 38 + Math.sin(t + i) * 2, 40, 1.5); continue; } if (Math.abs(i) < 2 && Math.abs(j) < 2) continue; if (q > .72) continue; const v = 62 + q * 70 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 44 + q * 6, j * 38 + q * 5, 20 + q * 22, 16 + q * 18); }
    if (!cam.sea) { g.fillStyle = '#7f8281'; g.fillRect(-400, 52, 800, 7); g.fillRect(-64, -300, 6, 600); }
    const im = Sprites.get(cam.id, cam.view, 200); if (im.w > 5) { const W = 118, H = W * im.h / im.w; g.filter = 'grayscale(1) contrast(1.35) brightness(1.5)'; g.globalAlpha = hit > .12 ? Math.max(.25, 1 - hit * 2) : 1; g.drawImage(im.c, -W / 2, -H / 2, W, H); g.filter = 'none'; g.globalAlpha = 1; }
    if (hit < 0 && hit > -.55 && cam.k !== 'gun') { const q = -hit / .55; g.fillStyle = '#fff'; g.fillRect(-1.5 + q * 90, -4 - q * 120, 3, 9); }
    if (hit > 0) { const R = 34 + Math.min(1, hit * 3) * 62; for (let k = 0; k < 9; k++) { const a = k * 2.4, q = Math.min(1, hit * 2.2), r = R * (.35 + rand(k) * .5) * (1 + hit * .25); const v = Math.max(120, 255 - hit * 42) | 0, G = g.createRadialGradient(Math.cos(a) * R * .5 * q, Math.sin(a) * R * .4 * q, 0, Math.cos(a) * R * .5 * q, Math.sin(a) * R * .4 * q, r); G.addColorStop(0, `rgba(${v},${v},${v},${Math.max(0, 1 - hit / 4)})`); G.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = G; g.fillRect(-300, -260, 600, 520); } }
    g.restore(); if (hit > 0 && hit < .3) { g.fillStyle = `rgba(255,255,255,${1 - hit / .3})`; g.fillRect(0, 0, w, h); }
    g.drawImage(noise(), calm ? 0 : -Math.random() * 40, calm ? 0 : -Math.random() * 40, w * 1.4, h * 1.4);
    g.strokeStyle = '#f2f5f2'; g.fillStyle = '#f2f5f2'; g.lineWidth = 2; g.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(w / 2 + a * 16, h / 2 + b * 16); g.lineTo(w / 2 + a * 54, h / 2 + b * 54); } for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = w / 2 + a * 40, y = h / 2 + b * 32; g.moveTo(x - a * 12, y); g.lineTo(x, y); g.lineTo(x, y - b * 12); } g.stroke();
    g.font = '600 26px "Saira Semi Condensed",Arial,sans-serif'; g.textAlign = 'left'; g.fillText(hit < 0 ? `Impact ${Math.max(0, -hit).toFixed(1)} s` : 'Hit', 16, 34); g.textAlign = 'right'; g.fillText('Infrared', w - 16, 34);
  }

  /* ---------- order arrows, drawn the way staffs draw them on a map: a wide axis of advance with an open tail, a big head, and a bar across it for every stretch of time */
  function axis(g, pts, col, T, o = {}) {
    if (pts.length < 2) return; let R = pts.map(([x, y]) => [X(x), Y(y)]), len = 0; const seg = [0]; for (let i = 1; i < R.length; i++) seg.push(len += hyp(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1])); if (len < 8) return;
    const at = d => { let i = 1; while (i < seg.length - 1 && seg[i] < d) i++; const t = (d - seg[i - 1]) / ((seg[i] - seg[i - 1]) || 1), [a, b] = R[i - 1], [c, e] = R[i]; return [a + (c - a) * t, b + (e - b) * t]; };
    const w = (o.thin ? .55 : 1) * Math.min(1, .55 + S() * .16), head = Math.min(len * .55, 30 * w), end = len - head, grow = calm ? 1 : Math.min(1, o.age ?? 1), G = 1 - (1 - grow) ** 3, tip = head + end * G - head, n = Math.max(2, Math.min(160, Math.ceil(tip / 7))), A = [], B = [], half = d => (3.2 + 5.2 * d / (end || 1)) * w;
    let a0 = null; const M = []; for (let i = 0; i <= n; i++) M.push(at(tip * i / n)); for (let i = 0; i <= n; i++) { const p = M[Math.max(0, i - 2)], q = M[Math.min(n, i + 2)]; const a = Math.atan2(q[1] - p[1], q[0] - p[0]), h = half(tip * i / n), [x, y] = M[i]; A.push([x + Math.sin(a) * h, y - Math.cos(a) * h]); B.push([x - Math.sin(a) * h, y + Math.cos(a) * h]); a0 = a; }
    const [hx, hy] = M[n], E = at(Math.min(len, tip + head)), ha = G > .98 ? Math.atan2(E[1] - hy, E[0] - hx) : a0, hw = half(tip) * 2.35, c = Math.cos(ha), s = Math.sin(ha), P = (f, r) => [hx + c * f - s * r, hy + s * f + c * r];
    const body = () => { g.beginPath(); A.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineTo(...P(-3 * w, -hw)); g.lineTo(...P(head, 0)); g.lineTo(...P(-3 * w, hw)); for (let i = n; i >= 0; i--) g.lineTo(...B[i]); };
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; if (o.plan) g.setLineDash([9, 6]);
    body(); const F = g.createLinearGradient(R[0][0], R[0][1], ...R.at(-1)); F.addColorStop(0, col + '14'); F.addColorStop(1, col + (o.thin ? '55' : '8c')); g.fillStyle = F; g.fill(); g.strokeStyle = '#05080ad0'; g.lineWidth = o.thin ? 3.4 : 5; g.stroke(); g.strokeStyle = col; g.lineWidth = o.thin ? 1.3 : 2; g.stroke(); g.setLineDash([]);
    /* light runs up the arrow while the order is being carried out */
    if (!o.plan && !calm) { const Lp = 130, off = (T * 46) % Lp; g.save(); body(); g.clip(); for (let d = off - 40; d < tip + head; d += Lp) { const u = Math.max(0, d), v = Math.min(tip, d + 34); if (v <= u) continue; const p = at(u), q = at(v), K = g.createLinearGradient(...p, ...q); K.addColorStop(0, '#ffffff00'); K.addColorStop(1, '#ffffff66'); g.strokeStyle = K; g.lineWidth = 22 * w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...p); g.lineTo(...at((u + v) / 2)); g.lineTo(...q); g.stroke(); } g.restore(); }
    if (o.secs && !o.thin && G === 1) { const step = [300, 600, 900, 1800, 3600, 7200, 14400, 28800].find(q => q / o.secs * len > 78); if (step) { g.font = '600 13px "Saira Semi Condensed",Arial,sans-serif'; g.textAlign = 'center'; for (let k = 1; k * step < o.secs * .93; k++) { const d = k * step / o.secs * len; if (d > end - 14) break; const p = at(d - 3), q = at(d + 3), a = Math.atan2(q[1] - p[1], q[0] - p[0]), m = at(d), h = half(d) + 3, dx = Math.sin(a), dy = -Math.cos(a), t = k * step; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(m[0] + dx * h, m[1] + dy * h); g.lineTo(m[0] - dx * h, m[1] - dy * h); g.stroke(); const e = dy > 0 ? -1 : 1, tx = m[0] + dx * e * (h + 13), ty = m[1] + dy * e * (h + 11) + 4, L = t < 3600 ? t / 60 + ' min' : (t / 3600 + ' h').replace('.5', '½'); g.lineWidth = 3; g.strokeStyle = '#05080ae0'; g.strokeText(L, tx, ty); g.fillStyle = '#fff'; g.fillText(L, tx, ty); } } }
    if (!o.thin) { const [x, y] = R.at(-1), p = calm ? .4 : (T * .7) % 1; g.strokeStyle = col; g.lineWidth = 2; if (o.attack) { const r = 21; for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.arc(x, y, r, q - .38, q + .38); g.stroke(); } } g.globalAlpha = 1 - p; g.beginPath(); g.ellipse(x, y, 10 + p * 20, 7 + p * 14, 0, 0, 7); g.stroke(); }
    g.restore();
  }
  /* dust behind vehicles, a wake behind ships. h is the heading */
  function track(g, kind, x, y, h, z, T) {
    if (calm) return; const c = Math.cos(h), s = Math.sin(h); if (kind === 'sea') { g.save(); g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const q = ((T * .35 + k / 4) % 1), d = (10 + q * 44) * z, w = (3 + q * 15) * z; g.globalAlpha = .5 * (1 - q); g.strokeStyle = '#e4f1f6'; g.lineWidth = 1.3; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(x - c * d - s * w * e, y - s * d + c * w * e); g.lineTo(x - c * (d + 9 * z) - s * (w + 3 * z) * e, y - s * (d + 9 * z) + c * (w + 3 * z) * e); g.stroke(); } } g.restore(); return; }
    for (let k = 0; k < 8; k++) { const q = (T * .45 + k / 8) % 1, d = (12 + q * 40) * z, w = Math.sin(k * 5) * (3 + q * 6) * z; Sprites.blob(g, 'dust', k, x - c * d - s * w, y - s * d + c * w - q * 5, (3 + q * 10) * z, (kind === 'foot' ? .22 : .5) * (1 - q), k); }
  }

  /* ---------- cyber attack on the map: it hops from city to city over the network, lands, and either takes effect or is traced back */
  const links = []; const HOP = 1.5;
  function hack(o) { if (links.length > 5) links.shift(); links.push({ ...o, t: 0 }); }
  function cyber(g, dt, T) {
    for (const l of links) { l.t += dt; const P = l.via.map(([x, y]) => [X(x), Y(y)]), n = P.length - 1, q = Math.min(1, l.t / HOP), out = Math.max(0, 1 - Math.max(0, l.t - 4.2) / 1.2), c = l.mine ? '#7df0c8' : '#ff5a47'; g.save(); g.globalAlpha = out; g.lineCap = 'butt';
      const at = d => { const i = Math.min(n - 1, Math.floor(d * n)), t = d * n - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; }, line = (a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...at(a)); for (let i = 1; i < n; i++) if (i / n > a && i / n < b) g.lineTo(...P[i]); g.lineTo(...at(b)); g.stroke(); };
      line(0, q, '#04100cc0', 5); line(0, q, c + '80', 1.6); if (!calm) for (let k = 0; k < 16; k++) { const d = (T * .55 + k / 16) % 1; if (d > q || l.t > HOP && !l.ok && d < (l.t - HOP) / 1.2) continue; const [x, y] = at(d), [a, b] = at(Math.min(1, d + .01)); g.save(); g.translate(x, y); g.rotate(Math.atan2(b - y, a - x)); g.fillStyle = c; g.fillRect(-4 - (k % 3) * 2, -1.6, 7 + (k % 3) * 3, 3.2); g.restore(); }
      P.forEach(([x, y], i) => { const w = l.t - i / n * HOP; if (w < 0) return; g.fillStyle = '#04100c'; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.rect(x - 4, y - 4, 8, 8); g.fill(); g.stroke(); if (w < .6) { g.globalAlpha = out * (1 - w / .6); g.beginPath(); g.rect(x - 4 - w * 26, y - 4 - w * 26, 8 + w * 52, 8 + w * 52); g.stroke(); g.globalAlpha = out; } });
      const [ex, ey] = P[n], w = l.t - HOP; if (w > 0) { if (!l.ok) line(Math.max(0, 1 - w / 1.2), 1, '#ff5a47', 3.2); if (l.ok) for (let k = 0; k < 3; k++) { const p = (w * .8 - k * .25); if (p < 0 || p > 1) continue; g.globalAlpha = out * (1 - p); g.strokeStyle = c; g.lineWidth = 2; const r = 12 + p * 90; g.strokeRect(ex - r, ey - r * .7, r * 2, r * 1.4); }
        g.globalAlpha = out; const t = l.ok ? l.yes : l.no; g.font = '600 15px "Saira Semi Condensed",Arial,sans-serif'; const W = g.measureText(t).width + 22; g.fillStyle = '#0b0d0ff0'; g.fillRect(ex - W / 2, ey + 30, W, 28); g.fillStyle = l.ok === l.mine ? '#7df0c8' : '#ff5a47'; g.fillRect(ex - W / 2, ey + 30, 3, 28); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(t, ex + 1, ey + 49); }
      g.restore(); }
    for (let i = links.length; i--;) if (links[i].t > 5.4) links.splice(i, 1);
  }
  return { AB, burner, flame, contrail, flares, strike, style, bombs, pod, podOff, podDraw, axis, track, hack, cyber, HOP, rand, set(x, y, s) { X = x; Y = y; S = s; } };
})();
