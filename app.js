{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], el = (t, c, h = '') => { const e = document.createElement(t); if (c) e.className = c; e.innerHTML = h; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), W = World, testMode = new URLSearchParams(location.search).get('mode') === 'test', hyp = Math.hypot, num = n => Math.round(n).toLocaleString('en');
  const flagCodes = {U:'US', E:'FR', K:'GB', J:'JP', R:'RU', C:'CN', P:'IR', I:'IN', T:'TR'};
  const pip = n => LAND[n] ? `<img class="countryFlag" src="flags/${flagCodes[n] || n}.${SVG_FLAG.has(n) ? 'svg' : 'png'}" alt="${esc(LAND[n].name)}">` : '' , X = '<button class="x" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
  const SIDE = { ...LAND, N: { name: 'Neutral', col: '#8b969c' } };
  /* one solid picture per branch. Friends sit on a blue square, enemies on a red diamond */
  const GL = {
    inf: '<g transform="translate(-0.30 2.05) scale(.1)" fill-rule="evenodd"><path d="M240 68l-45 1-2-2 0-5-1-1-7 0-1-1-4 1 0 3-1 1-30 0-1-1-6 0-1-1 0-4 2-2 0-4-5-3-24 0-1 6-1 1-5 0-1-1 0-29 1-1 0-6 2-1 1-2 0-5-1-2-9 0-9-5-20 0-2 2-2 0-8 7-5 0-4 2 0 6 1 1 3 0 2 2 1 5 2 3 6 5 3 5-1 10-2 2-5 0-1-1-27-2-1 1-7 0-7 2-1 3-1 27-5 3-5 0 0 28 6 0 1 1 0 4 3 4 0 3 4 5 2 1 15 0 1 1 0 7 4 3 0 15 1 1 0 3 7 15-1 14 38 0 0-3-3-8 0-10 1-1 5-23 4-2-1-16 3-4 5 0 3-5 11-1 2-1 0-3 1-1 5 0 1 1 6-1 29-24 6-1 1-3 9-7 0-3 2-2 15 1 2-1 2-3 18 0 1 1 12 0 1 1 13 0zM136 80l2-2 4 0 1 1 0 4-2 2-4 0-1-1zM115 79l1-1 7 0 2 2 0 7-1 1-4 0-5-5zM99 47l4 0 1 1 0 8-3 4-4 0-3-3 0-5 2-1z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M73 153l1 3 4 5 2 10 1 1 0 3 0-4-1-1 0-4 1-1-2-1-3-8zM91 138l-1-2-1 1-10 0-1 1zM135 87l2 18 2-2 0-4-1-1 0-7-1-1 0-2zM107 87l2 4 0 3-4 4 2 2 0 5-1 1 0 12 1 0 1-18 2-2 2 2 0 8-1 1 0 9 1 0 0-6 1-1 0-12 3-3 1 1 0 13 0-10 1-1 0-4-4-2 2-5-1 3-4 3-2-2 0-2zM172 76l-6 0-1-1-1 1 0 8 2-2-1-1 0-4 1-1zM191 73l1-2-1-2 0-5-1 1-8 0 0 2 7 0 1 1 0 5zM143 53l-4 0 0 4-2 1 0 4 0-1 2-1 0-2 4-2zM139 64l-1 1-1-1-1 1-14 0-1-1-8 0-3-2 0-2 2-1 1 2 0-2-3 0 0 3-1 1-14-1-4-4 0-2-4-2-5-1-3-2-5-5 1-1-5 0 1 0 8 7 8 3-2 2-8 0-1-1-5 0-2-1 0 2-1 1-5 0-1-1-4 0-1-1-9 0-1-1-10 0-1-1-15 2 20 1 2 3 4 0 1 1 4 0 1 1-3 6 0 8 2 4 3 3 0 6 4 2 2 8 2 3 1 5 3 6 0 3 5 6 9 0 1 1 0 4-1 1-10 0-1-1-8 0-1-1-7 0-1-1-12 0-1-1-3 1-2-2 0-4-2-3-3-2-5-1 0 1 2 0 3 2 4 5 0 7-3 4 3-3 0-3 1-1 4 0 2 2 0 4-1 1-2 0 3 4 0 6 0-6 1-1 0-4-1-2 2-2 14 0 1 1 0 20-2 2-12 0-1-1 0 2 1-1 16 0 2-3 4 0-2 0-2-2 0-6 2-2 2 0-4-2 0-6 2-2 5 0 1 1 17 0-4 0-1-1 0-6 3-3-5 4-6 0-5-4-2-4 0-3-2-3-2-8-2-3 0-2-2-4 0-12 3-3 5-2 7 0 2 2 1 5 2 4 2 11 1 1 0 6 0-5 16-13 0-1-2 2-1-1 0-11 2-2 2 1-1 5 3 2-1 2 3-2 6 0 4 2-3-4-3 0-1 2-4 0-3-3 0-6-3 0-1-1 0-4 1-1 15 0 1-1 5 0 1 1 21 0zM61 127l1 1 0 18-2 3-2-2 0-18zM94 72l1 1 0 12-1 1 0 2-6 4-1-1 0-14 1-1 0-3 1-1zM87 72l1 1 0 3-2 1-1-1 0-2zM94 63l1 1 0 3-1 1-2 0-1 2-4 1-1-1 0-5 4-2zM76 63l4 0 1 1 4 0 1 1 0 8-1 1 0 15-1 1 0 5-1 1-2-2 0-3-1-1-1-6-3-8 1-1 0-6-2-5zM75 65l2 5 0 3-1 1-9 0-6 3-4 0-3 2-2-1-2-4 0-6 1-1 0-2 7-6 8-1 4 2zM80 59l3-2 1 1 4 0 3 2-3 2-6 0zM106 32l-2 0-1 2-3 0-2-3-1-4-1 0 0 2-2 4-3 2-3 4-6 0-1-1 0-5-1-2-1 0 2 3-1 6 1-1 17-1 3-3 4 0 1-1z"/></g>',
    at: '<g transform="translate(1.15 -0.30) scale(.1)" fill-rule="evenodd"><path d="M7 41l-2 2 0 20 3 5 0 2 5 4 2-1 6 0 1-1 8 0 1 1 0 10-3 3-5 0-2 1 0 26 7 2 0 4 2 2 1 5 4 5 2 1 14-1 1 1 0 8 4 3 0 14 3 6 3 3 6 2 3 3 1 11 1 1 2 16 1 1 0 7-1 1-34 0-1-1 0-14-2-1-17 0-2 1 1 23-2 2-2 0-6 3-1 2 0 5-2 2-2 0 0 5 9 0 1 1 33 0 3-1 0-5 1-1 26 1 1 1 9 0 1 1 6 0 1 1 5-1 5-7 0-11-3-6 0-11-1-1 0-26 2-2 15 0 2 2-1 25-3 3 2 30-1 1 0 4-3 2 0 5 46 0 0-5-3-2 0-4-2-3-5-3-8-1-5-2 0-10 1-1 0-6 1-1 0-7 1-1 0-6 1-1 1-14 1-1 0-4 2-2 3-7 0-8-1-3-5-6-14 1-1-1-19-2-2-2-1-12 2-2 5 0 3-5 10-1 6-3 2-2 14-25 8-8 0-5-4-4-2-1-9 0-4-2 0-4 7-2 26-3 1-1 0-11 4-2 10 0 5 4 1-1 6 0 1-1 9-1 2-3 0-2 2-2 0-16-7-9-5-1-1 1-12 1-2 1-2 4-3 2-11 1-2-2-6 0-1 1-6 0-1 1-6 0-1 1-6 0-1 1-6 0-1 1-10 0-1-1 0-4 3-3 0-7-1-1-9 0-8-5-20 0-2 2-5 2-5 5-8 1 0 7 1 1 3 0 2 2 0 3 2 3 0 4-2 2-10 1-1 1-6 0-1 1-6 0-1 1-6 0-1 1-9 0-5-4z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M35 225l7 2 2 2-1 1-5 0 0 1 7 0 1 1 3-2-4-2-5-1-3-2zM42 111l-1 1 3 1 5 5 1 6 1-1 4 0 2 2 2-1 1 1 12 0 1 1 0 21 1-1 1-5 2-2 3 0-3 0-1-1 0-2 2-2 5 1 0-1-4 0-2-2 0-6 1-1 9 0-9 0-1-1-5 0-1-1-13 0-5-2-1 1-2-3-1-4-2-2zM76 124l1 1 0 8-1 1 0 6-2 3-1-1 0-16zM121 100l-2 2 1 2 0 2-1 1 0 9 1 0zM128 93l-4 4 1 1 0 12-1 1 0 5 1-1 0-4 1-1 0-13 1-1 1 1 0-2 1-1zM65 67l0 7 5 8 0 6 2 0-1-1 0-9 2-1 1 1 1 9 4 4 6 10 7 9 1 3 3 3 0 9-1 1-5 0 9 0-2 0-1-1 0-7 1-1 8 1 0-1-2 0-1 1-4-1-5-5-19-29 0-7-3 0-2 2-3-2-1-2zM21 45l0 11 1 1 0 4 4 9 1 0-3-4 1-2 2 2 4 0 1 2 0-1 2-1-6 0-2-2-3-7 0-9 0 7-1 1-1-1zM80 32l0 1-3 2 0 4-1 1 0 7 1 1 0 5 2 3 0 2-1 1-6 0 12 0 4 3 3 6-1 1-6 0 5 0 5 9 2 2 3 7 2 2 2 4 0 2 1-2-3-4 0-16 0 11-1 1-1-1 0-12 0 9-1 1-4-5-3-6 0-3-2-5 1-1 6 0 1 1 2 0 1 1 0 2 0-2 3-2 12-1 1 1 0 4-2 2-5 0-1 1-5 0-1 1 0 1 6 0 1 1 0 6 0-6 1-1 2 0 1-1 6 0 1-1 2 2-1 1 0 4 1 2 1-1 0-10 1-1-2-2 0-3 1 7-1 1-5-1-1-1 0-7-1-1-9-1-1-2-7 0-1 1-5 0-1 1-6 0-2 1-3-3-2-4 0-3-1-1 0-9 2-3 2 0 1-1 5 0-6 0-1-1zM94 60l0-2 1-1 7 0 3 2-3 2-7 0zM90 60l2-3 2 1-2 3zM104 32l19-2-5 0-1-1 1-1-1 0-2 3-3 0-1-1 0-3-1 0-1 1 0 2-2 2zM158 25l-2-1-1 1-7 0 1 1 0 3-1 1 0 8 1 1 0 4 3 6-1 1-3 0-1-1-5 1 13 0 2-2 1 0 1 2 1-2 7 0 2-1 0-1-1 1-6 0-1 1-7 0-2-2-3-8 0-9 1-2 3-2zM204 19l-2 4 0 7 1 1 0 4 4 6 0-3-3-5 0-5-1-1z"/></g>',
    tank: '<g transform="translate(-3.00 4.55) scale(.1)" fill-rule="evenodd"><path d="M5 127l5 0 6 7 7 1 2 2 9 2 3 2 2 0 2 2 187 0 3-3 7-1 3-2 3 0 2-2 7-1 6-7 0-9 1-2-6-2-3-3-2-5-3 0-3 2-10 0-8-3-3 0-8-3-14-3-4-2-7-1-1-1 0-5 3-2 5 0 4-2 8 0 2-2 52 0 1 1 31-1 0-6-14 0-3-2-14 0-2 2-50 0-4-3-40-2-4-2 0-15 1-1 9 0 0-1-40-2-3-4-11 0-2-5-5-1-3 2 0 9-1 1-15 0 0 1 14 0 1 1 0 5-4 2-9 0-3 2-4 0-2-2 0-3-1-1-10 0-1-1-4 0-2-2-1 2-5 0-1 1 0 6-2 2-7 0-2 2-15 0-1 1-4 0-2 2-5 0-2 6 2 6 2 0 2 2 0 8-2 2-11 0-1 10-1 1 0 6-2 2 0 4-1 1-4 0zM207 130l7 0 2 2 1 7-1 1-10 0-1-1 0-6zM175 132l2-2 7 0 2 3 0 6-1 1-10 0-1-1zM147 130l7 0 2 4 0 5-1 1-10 0-1-1 0-5zM116 130l7 0 2 2 1 7-1 1-10 0-1-1 0-6zM84 132l2-2 7 0 2 3 0 6-1 1-10 0-1-1zM54 131l1-1 7 0 3 4 0 5-1 1-10 0-1-1zM138 55l4 0 1 1 0 12-1 1-6 0-4-2 0-8z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M252 116l2 3-1 2 2 1 2-3-1 0-1-2zM87 116l0 8-2 2-1-1 0 3 1-2 9 0 1 1-1 1 1-2-5 0-2-2 0-8zM65 127l0-1-8 0-2-2 0-8 0 8-1 1-3-3-4-2-5 0-4 2 4-2 4 0 2 1 6 7 1-2 8 0 1 2zM27 128l1 1 0-2 1-1-1-6-1-1 1-2 1 1 2 0 1-1 4 0 1-1 2 0 1 1 2-1 5 0-2-1-2 0-1 1-4-1-3 2-3-2-1 2-2 0-1-2-2 0-1 4 2 2 0 2 1 1zM23 115l-5 0-5 3 0 3 1 0-1-2 2-2 2 1 3-2 2 2 1-1zM114 128l1 0 1-2 3 0 1-1 1 1 2 0 2 2 2-2 16 0 2 2 2-2 7 0 1 2 2-2 16 0 2 2 1 0 1-2 7 0 2 2 1-2 17 0 2 2 1-2 8 0 1 2 2-2 16 0 2 3 0-1 3-2 2 3 1 0 0-2 1-1 3 0 0-12-1 2-11 0-1-1 0-5-1 0 0 4-2 2-8 0-2-2 0-5 1-1 5 0-89 0-1 1-1-1-12 0 0 7-1 1-2 0 0 8-2 2-4-1zM233 118l1-1 11 0 1 1 0 6-1 1-11 0-1-1zM220 119l2-2 9 0 1 1 0 5-2 2-8 0-2-2zM206 118l1-1 10 0 1 1 0 6-1 1-9 0-2-2zM192 118l1-1 11 0 1 1 0 5-2 2-9 0-2-2zM178 118l1-1 11 0 1 1 0 5-2 2-9 0-2-2zM164 118l1-1 11 0 1 1 0 5-2 2-9 0-2-2zM150 119l2-2 10 0 1 1 0 5-2 2-9 0-2-2zM137 118l1-1 10 0 1 1 0 5-2 2-8 0-2-2zM123 118l1-1 10 0 1 1 0 6-1 1-9 0-2-2zM206 109l1-1 10 0 2 3-1 1 0 3-1 1-9 0-2-2zM192 109l1-1 10 0 2 2 0 4-2 2-9 0-2-2zM178 109l1-1 11 0 1 1 0 5-2 2-10 0-1-1zM164 110l2-2 10 0 1 1 0 6-1 1-10 0-2-2zM150 110l2-2 10 0 1 1 0 5-2 2-9 0-2-2zM137 109l1-1 10 0 1 1 0 5-2 2-8 0-2-2zM123 109l1-1 10 0 1 1 0 6-1 1-10 0-1-1zM50 86l-8 0 0 8-1 1 4 0-2-2 0-2 3-3 3 0zM198 81l1 1 10 0 2-1 0-1-12 0zM177 75l9 10 0 1 2 1-5-7-5-5zM186 96l-5 0-2-2 1-2-2 0-3-2-2 1-10 0-2-2 0-2-5-9 0-2-2-4-1 0 0 1 8 16-3 4-46 0-1-1-1 1-39 0-2-2 1-1 6 0-8 0 0 5-1 1-4 0-1-1-2 0-1 1-1-1-2 0-1 1-3-3 1-2-1-3-1 2 1 4-1 1-2 0 0 1zM76 95l1-1 4 0 1 1-1 1-4 0zM33 80l0-5-1-1 0-2-2 2-5 1-1 1 0 1 6-1 2 2 0 3zM146 70l-2 1-6 0-1 2-2-1 1-1-2 0-3 3-2-1 1-2-2 2 1 2-1 3 2 2 1-1 1 1 7 1 6-5-1-1 0-2zM142 76l1 1-4 4-1 0-1-1 0-2zM137 75l1 2-4 3-1-2zM133 74l1 2-4 3-1-2zM130 53l-2-2-7 1 2 3-2 1 0 4-1 1-7-6 0 1 4 4 1 0 1 2-2 2-2 0-1-1-7 1 4 1 1 1-1 1-5 0-2-3-3 0-2 3-3-1 0 3-2 2-16 0-2-2 0-6-1-1 0 7-2 2-11 0-1-2 0 2 5 0 2 2 0 8 13 0 2 2 7 0-5 0-2-2-14 0-1-1 0-7 1-1 28 0 1-1 2 0 3 3 0 3 0-5-1-1-5 0-1-1 2-3 6 0 1 1 11 0 0-1-2-1 1-2 2 0 2 2 2-1 9 1 0-8-2-1 0-2zM126 58l2 1 0 3-1 1-2-1 0-3z"/></g>',
    art: '<g transform="translate(-3.00 4.40) scale(.1)" fill-rule="evenodd"><path d="M294 41l-1-1-8 1-15 5-4 0-5 2-4 0-5 2-18 3-1 1-8 1-10 3-12 0-1 1-4 0-1 1-3 0-6 4-13 2-14 4-4 0-2-2-3 0-1 1-5 0-6 2-8 0-2-2-7 2-9 0-5-7-20 0-1-1 0-5 2-2 2 0 5-3 28 0-42-1-1 3-4 0-2-2 0-11-1-1-6 0-1 1 0 8-1 1-13 0-1 1 1 1 12 0 1 1 0 4-9 3-1 3-27 0-1-1 0-9-7-2-3 2 0 11 1 1-1 7-1 1-13 0 0 16 11 0 2 2 0 4-5 2-1 10-2 2-5 0 0 29 16 0 2 2 3 0 2 2 3 0 5 3 152 0 1-2 3 0 3-2 6-1 2-2 8-2 3-4 0-7-2-2-1-4-6-6-3-6-2-19-3-1 1 12 1 1 0 10-1 1-4 0-3-2-11-3-3-2-24-8-3 0-2-3-12 0-1-1 0-6 2-2 21-6 2-3 3 0 1-1 4 0 18-5 13 0 5-2 4 0 5-4 4 0 9-3 4 0 5-2 4 0 5-2 13-2 18-5 7 0 1-1 11-2zM146 137l1-1 5 0 1 1 0 5-1 1-5 0-1-1zM121 137l1-1 5 0 1 1 0 5-1 1-5 0-1-1zM171 136l1-1 4 0 2 2 0 5-1 1-5 0-1-1zM98 135l4 0 1 1 0 6-1 1-5 0-1-1 0-5zM73 135l4 0 1 1 0 6-1 1-5 0-1-1 0-5zM48 135l4 0 1 1 0 6-1 1-5 0-1-1 0-4z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M21 119l-1 1-5 0-4 2 0 2-3 4 1 1 0 5 4 3 1 0-2-3-3-2 2-3-1 0-1-2 3-2-1-2 2-2 2 1 3-2 1 2 1 0 0-2zM23 123l0 1 2 1 0 3 1 1-1 1 0 3 1-1-1-1 1-1 0-3-1-1 2-3 6 0 1 1-1 1 2-1 4 0 4 2 3 3 1 4-1-5-4-3 1-2 15 0 1 1-1 1 2-1 4 0 6 4 2 3 0 2 0-3-2-3-4-3 1-1 15 0 1 2 2-1 4 0 6 4 2 3 0 2 0-2-2-4-4-3 1-1 16 0 1 1-1 1 2-1 4 0 8 7 0 2 0-2-2-4-4-3 1-1 16 0 1 1-1 1 2-1 4 0 6 4 2 5 0-2-2-4-4-3 1-1 16 0 1 1-1 1 2-1 4 0 7 6 1 3-1-4-5-5 1-1 16 0 1 1-1 1 5-1 1 1 2 0 5 5 1 3 1-1 1 1 0-2-1-1-1 1-6-7 1-1 7 0 1 2 2-1 0-1-27 0-1-1 0-3-1 0 0 3-1 1-27 0-1-1 0-2-1 0 0 2-1 1-28 0-1-1 0-3-1 0 0 3-1 1-27 0-2-5 0 4-1 1-28 0-1-1 0-3-1 0 0 3-1 1zM21 112l2 1 28 1 1 1-1 1 1 0 1-2 37 0 1-1 11 0 0-1-5 0-1 1-4 0-2-1-1 1-14 0-1 1-5 0-1-1-1 1-13 0-1-1zM20 97l6 0 1 1 26 0 1-1 10 0 1 1 4 0 1-1zM133 95l-1-1-2 0-3 3-7 0 1 1 10 0 2-1-1-1zM115 73l8 12 1 3 3 3-2-3 2-2 6 0 1-5-1-1-1-7 0 3 2 5 0 2-2 2-7 0-2-1-6-8-1-3zM95 66l1 2-2 3-2 0-1-1 1 6 3 0 5 2-1-2 4-3 1 0 1 2 1-1 2 2 10 20-11-22-1-6-2-2-4 0-1 1-1-1zM99 72l1 2-3 2-1-2zM92 75l0-2 1-1 2 0 1 1-3 3zM21 73l0 2 35 0 0-9-9 0-1 1-10 0-1-1-1 2 0 6-1 1-11 0zM35 69l2-2 7 0 2 2 0 5-1 1-8 0-2-2zM47 67l1-1 6 0 2 2 0 5-2 2-6 0-1-1zM59 61l1 3 22 0-3 0-1-1 4-2 1 1 0-1zM72 62l1-1 2 0 2 2-1 1-3 0zM63 63l3-2 5 2-1 1-6 0zM22 55l-1 1 3 4 0 2-2 3 5 0 0-1-3-2 0-2-1-1 2-3 2 0-1-1z"/></g>',
    aa: '<g transform="translate(-3.00 2.90) scale(.1)" fill-rule="evenodd"><path d="M290 110l-1-1-6 0-7-9-3 1-9 0-2-3-3-1-13 0-3 1-2 3-4 0-1-1-1 1-4 0-2-3-3 0-1 1 0 33 4 2 0 5-2 2-16 0-1-1 0-5 1-1 0-22-2-3-6 0-1-1-13 0-2-2 0-74-1-1 0-8-1 1 0 82-2 2-7 0-1 1-6 0-2 1 0 26-1 1-67 0-2-3 0-2-2-2-13 0-1-1 0-4 14-12 3-4 17-12 8-7 5-2 3-4 24-18 3-1 13-11 2 0 3-4 0-6-14-14-5-2 0-7 1-1-14-15-6 0-5 6-8 6-2 0-11 10-16 12-5 2-3 4-13 9-12 10-3 1-5 5-17 12-7 6-2 0-2 3-2 1 1 4 4 4 6 9 5 5 3 1 0 4 5 6 0 4-1 1-5 0-2 1-1 4-2 2-28 0-2 1 0 5-3 2 0 5 4 2 0 21-1 1-3 0 0 2 14 0 0-2-3 0-1-1 0-8 1-1 4 0 2 4 0 3 2 0 5 3 1 2 12 0 0-1 4-2 5-6 1-3 0-10 1-1 8 0 1 1 0 10 2 5 4 4 3 1 1 2 12 0 0-1 4-2 5-6 1-3 0-10 5-3 22 0 2 2 0 6 23 0 1-1 4 0 1 3 2 1 16 0 1 1 0 9-3 2-1 2 14 0-1-2-3-1 0-10 7-2 0-8 2-2 6 0 1 1 0 5-1 1 1 9 1 2 8 7 25 0 5-3 5-6 1-3 0-10 1-1 7 0 1 1 0 8 2 6 9 8 11 0 5-3 5-6 1-3 0-10 1-1 6 0 2 2 5-1 0-10-3 0-2-2 0-16-1-1 0-4 2-2zM14 157l1-1 4 0 1 1 0 5-1 1-4 0-1-1zM199 138l1-1 4 0 1 1 0 5-1 1-4 0-1-1z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M206 155l-1 1 0 2 1 1-1 4 2 2 0 3 4 5 2 0-1 0-5-6 0-2-1-1zM205 146l-1 0 0 2-2 3-5 0 4 0 1 1 0 3 3-4 1 0 1 2 1-2-3 0-1-1 1-1zM152 149l0-2 1-1 3 2 2-2 7 0 1 2 3-2 6 0 1 1 0 5 1 1 0 7 1 0-2-10 3-4 4 0 1 1 0-1-32 0zM52 144l2 7 1 0-1-6zM230 109l0 22 1 1 0 7 0-30zM251 109l0 13 1 1-1 1 19 0-1-1 1-1 0-13-2-2-15 0zM243 99l1 2 16 0-1-1 1-1 2 0-4-1-2 1-1 2-1 0-1-2-2 0-1-1-1 1 1 1-1 1-2 0-3-3z"/></g>',
    ftr: '<g transform="translate(3.45 -0.30) scale(.1)" fill-rule="evenodd"><path d="M84 5l-3 6 0 3-3 8 0 5-1 1-1 19-1 1 0 16-1 2-12 11-2 34-4 5-51 48 0 16 11 9 30 9 3 3 0 4-16 15 0 13 2 2 11 3 3 2 5 0 17-16 0-8 1-1 10 0 1 1 0 6 1 1 3-1 0-6 1-1 10 0 1 1 0 8 17 16 5 0 3-2 11-3 2-2 0-13-16-15 0-4 3-3 32-10 9-8 0-16-55-52-2-34-1-2-12-11-1-28-1-1-1-13-6-18z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M67 168l-1 0-17 17-1 0 0 1 18-17 1 1 0 3zM85 37l-2 1-2 3 0 6-1 1 0 21 1 2 4 2 0 2-1 1 1 1 0 2 0-6 4-3 0-2 1-1 0-17-1-1 0-6-1-1 0-3z"/></g>',
    bmb: '<g transform="translate(-3.00 5.65) scale(.1)" fill-rule="evenodd"><path d="M5 105l0 2 9 5 3 3 7 4 1 2 5 0 0-1 40-28 6 0 32 22 4 0 12-9 6 0 11 7 7 6 3 0 19-14 4 0 13 10 4 0 32-22 6 0 35 24 4 3 1 2 5 0 1-2 16-11 3-1 0-2-11-7-36-27-96-66-3 0-49 33-3 3-20 13-60 44z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M166 87l-1 0 0 3-1 1-1 11 2-5zM134 87l-1 1 1 1 0 5 1 1 0 5 1 1 0 2 0-7-1-1 0-6zM157 23l-2-2 0-2-5-4-5 3 0 2-3 4 0 3 2-2 1-4 3-2 5 1 3 6z"/></g>',
    heli: '<g transform="translate(-3.00 7.40) scale(.1)" fill-rule="evenodd"><path d="M288 13l-13 0-1 1-23-1-1 1-23 1-1 1-24 0-1-1 1-7-2-3-16 0-3 4 1 2 0 4-1 1-24 0-1-1-12 0-1-1-10 0-1-1-14 0-1 1-22-1 19 1 1 1 11 0 1 1 22 0 1 1 7 0 1-1 26 0 5 4 1 13-1 1-10-1-5 4-10 1-8 3-10 0-6 2 0 2-2 2-6 2-9 5-24 2-1 1-7 0-1 1-8 0-1 1-24 2-1 1-8 0-3-3-13-21 0-6-1-2-5-3-5-5-16 1 0 5 2 2 0 2 5 11 10 15 0 4-2 2-6 1 0 1 12 0 1 1 0 4-4 2-3 3-3 0-1 1-1 9 4 0 1-6 7-3 4 0 1 1 14 0 1-1 61-1 3 3 1-2 18 1 1-1 18-1 1 3 2 1 4-6 25-1 1-1 11 0 2 2 6 0 1-1 10 0 4-3 3 0 1-1 7 0 1 1 0 4-1 1-5 0-2 1-3 5 2 5 8 0 2-3 0-4 1-1 6 1 1-1 4 0 5-3 6 0 0-1-7 0-1-1 0-4 1-1 13-1 1-1 5 0 1-1 19-3 3-3 0-2-3-5 0-5-2 0-4 3-14-1-8-7-21-7-15-1-3-2-22 1-1-1 0-12 6-4 26 0 1 1 6 0 1-1 22 0 1-1 14 0 1-1z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M227 77l-3 0-4 3 1 4 4 0 2-3zM223 78l3 2 0 2-2 2-3-2 0-2zM230 76l2-1 4 0 0-2 3-3 3-1 0-1-12 0zM24 63l0 1 4 0 1 2 3-2-3-2zM177 59l1 1 4 0 4 3 0 5 7 0 1 2 3 2 2 0 1-2 2 1 2-1 1 1 5 0 4-3 2 0-4-3 1-2-10-2-3-4 0-3-2-1-7 0-1 1-5 1-3 2-2 0zM186 63l2-2 2 1 21 0 1 1 0 5-1 1-8 0-1-1-3 0-1 1-1-1-10 0-1-1zM201 61l-1 1-10 0-5-2 1-1 6 0 1-1 5-1zM187 57l4-2 3 0 1 1-4 2-3 0zM282 51l-5 1 2 0 2 2-3 4 1 1 0 2 1 0 0-2-1-1 4-3-1-1zM185 52l-7-1-1 1-10 0-1 1-9 0-1 1-8 0-1 1-1 0-2-3-2 2 2 1 9 0 1-1 12 0 1-1 11 0 1-1zM162 41l5 0 1-1 13 0 1-1 3 0 2 2 0 9 1-2 3 0-2 0-2-2 0-3 1-1 4 0 2 2 0 2 0-3-1-1-5 0-2-3-14 0-1 1zM237 39l0 10 5 1 3 2 2 0 13 5-1 1-3 0-1-1-21 0 15 0 1 1 4 0 1 1 4 0 1 1 7 1 0-1-6-1-1-1 3-2-1-5-7-7-16-5-1-1zM214 36l1 2-1 3 1-2 7 9 2 1 4 0 1 1 4 0 0-9 1-1 0-2-1-1-4 0-1-1z"/></g>',
    drn: '<g transform="translate(-3.00 3.25) scale(.1)" fill-rule="evenodd"><path d="M5 94l0 9 2 1 1-1 32 0 1 1 21 0 1 1 9-1 1 1 33 0 1 1 31 0 3 2 0 20-4 3-4 0-5 2-4 0-5 2-13 2-2 2 0 8 1 1 36 0 2 2 1 10-1 1-9 0-1 1 3 0 1 1 2-1 5 0 2 2 0 2 2 3 3 0 2-3 0-2 2-2 11 0-1-1-9 0-1-1 1-10 2-2 36 0 1-1 0-8-2-2-4 0-5-2-4 0-5-2-13-2-4-3 0-20 3-2 65-1 1-1 9 1 1-1 21 0 1-1 32 0 1 1 2-1 0-9-4-3-11 0-1-1-10 0-1-1-11 0-1-1-10 0-1-1-11 0-1-1-11 0-1-1-33-2-5-4-2 2-10 0-1-3-2 2-6 0-3-4 0-51-3-9-4-4-3 0-4 4-3 9 0 51-3 4-6 0-2-2-1 3-10 0-2-2-5 4-33 2-1 1-11 0-1 1-11 0-1 1-22 1-1 1-10 0-1 1-11 0z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M146 122l-1 7-1 1-1-1 0 17 1-1 1 1-1-2 0-14 1-1 0-4 2-3 5 0 2 2 0 3 1 1 0 18 0-9 1-1 1 1 0 9-1-17-2-2 0-3-1-2zM126 95l-1 1 0 5 2 0 0-5zM148 56l0 3 0-2 1-1 2 1 0 3-2 1 0 11 1 1 0-3 1-1 0-2-1-1 1-10z"/></g>',
    owa: '<g transform="translate(3.45 -0.25) scale(.1)" fill-rule="evenodd"><path d="M84 5l-7 13-3 9 0 3-2 5 0 6-1 1 0 7-1 1 0 13-5 10 0 2-5 9 0 2-5 9 0 2-5 9 0 2-5 9 0 2-5 9 0 2-10 20 0 2-4 7 0 2-5 9 0 2-5 9-2 6-1 1-4 0-1-1-1-7-2 0 0 45 2 0 2-2 58 0 2 2 0 11-4 3 40 0 0-1-2 0-2-2 0-10 2-3 58 0 4 3 0-47-2 1-1 7-1 1-4 0-57-125 0-15-1-1 0-7-1-1 0-5-1-1-1-7-7-16-3-5z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d=""/></g>',
    mis: '<g transform="translate(9.70 -0.30) scale(.1)" fill-rule="evenodd"><path d="M22 7l-2 7 0 4-2 5 0 5-1 1 0 3-2 2 0 6-1 1 0 19-2 2 0 78-3 6 0 2-4 6 0 20 3 0 4 3 0 21 2 3-1 10-6 6 0 8 6 3 1 5 2 1 0 6 13 0 0-5 2-2 1-5 6-3 0-8-6-6 0-34 2-2 6-1 0-20-2-2-6-14 0-76-1-1 0-21-1-1 0-5-3-7-3-18-1-2z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d=""/></g>',
    car: '<g transform="translate(-0.10 -0.30) scale(.1)" fill-rule="evenodd"><path d="M118 5l-6 12-4 14-1 10-1 1-1 25-6 3-5 0-1-1 0-13 1-1-1-4-1-1-9 0-3 5 1 1 0 8 1 1 0 3 3 4 0 4-16 8-4 0-1-1 0-11 1-1-1-6-2-1-7 0-2 1-2 4 1 1 1 12 2 3 0 5-46 21-1 5-3 4 0 5 7-2 5 0 1-1 12-1 6-2 9 0 2 2 3-4 4 0 1-1 8 0 2 2 3-4 10-1 1 2 1 0 2-3 3 0 1-1 8 0 2 2 1-2 5 0 3 7 1 58 1 1 0 6 1 1 2 12 3 7 0 7-2 2-28 14-2 2 0 8 22-3 1-1 5 0 1-1 8 0 2 3 0 4 2-7 8 0 1 1 5 0 1 1 22 3 1-1 0-7-33-18 0-5 3-7 0-3 3-9 0-5 1-1 0-9 1-1 0-50 3-9 1-1 4 0 2 3 1-2 9 0 3 1 2 3 3-2 10 1 3 4 1-2 14 1 2 4 1 0 1-2 10 0 1 1 23 3 7 2 0-6-2-2-2-6-19-9-2 0-11-6-2 0-13-7 0-4 3-4 0-10 1-1-1-5-2-1-7 0-3 2-1 2 1 2 0 7 1 1 0 5-1 1-4 0-16-8 0-5 3-4 0-10 1-1 0-4-2-2-9 0-2 2 0 10 1 1 0 6-1 1-5 0-7-4 0-20-1-1 0-6-1-1 0-5-1-1-2-11-8-16z"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="M120 174l-1 1 0 32-3 2 1-1 2 1 0 18 2 2 1-1 0-19 1-1-1-1 0-31-1-2z"/></g>',
    base: '<path d="M3 21V11l6 3.500V11l6 3.500V4h3l1 10.500h2V21z"/>'
  }; GL.msl = GL.mis; GL.infantryMark='<path d="M7 9h18v14H7zM8 10l16 12m0-12L8 22" fill="none" stroke="#fff" stroke-width="2"/>'; GL.fleet = '<path d="M4 17h24l-4 5H8zM9 15h13v-4h-5V7h-3v4H9z"/>'; const nato = (c, bad) => `<svg class="nt${bad ? ' ho' : ''}" viewBox="0 0 32 32" aria-hidden="true">${bad ? '<path class="fr" d="M16 .8L31.200 16 16 31.200.8 16z"/>' : '<rect class="fr" x="1" y="1" width="30" height="30" rx="8"/>'}<g class="gl" transform="${bad ? 'translate(5.800 5.800) scale(.85)' : 'translate(4 4)'}">${GL[c] || GL.inf}</g></svg>`, glyph = c => `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true">${GL[c] || GL.inf}</svg>`;
  const arm1 = u => u.c === 'bmb' && u.m.k === 'heli' ? 'heli' : u.c, KIND = { inf: 'Infantry', at: 'Missile teams', tank: 'Armour', art: 'Artillery', aa: 'Air defence', ftr: 'Fighters', bmb: 'Strike aircraft', drn: 'Drones', car: 'Cargo planes', owa: 'One-way drones', msl: 'Missiles', base: 'Buildings' };
  /* the three kinds of country: a symbol, never a name */
  const MARKS = { a: '<path d="M16 4.500l10.500 19-6-1.800L16 26l-4.500-4.300-6 1.800z"/><path class="ct" d="M16 9.500v11"/>', b: '<path fill-rule="evenodd" d="M14.200 2.500h3.600l.6 3 2.300 1 2.600-1.700 2.600 2.600-1.700 2.600 1 2.300 3 .6v3.600l-3 .6-1 2.300 1.700 2.600-2.600 2.600-2.600-1.700-2.300 1-.6 3h-3.600l-.6-3-2.300-1-2.600 1.700-2.600-2.600 1.700-2.600-1-2.300-3-.6v-3.600l3-.6 1-2.300-1.700-2.600 2.600-2.600 2.600 1.700 2.300-1zM16 8.200l1.900 4.500 4.900.4-3.700 3.200 1.100 4.800-4.200-2.600-4.200 2.600 1.100-4.800-3.700-3.200 4.900-.4z"/>', c: '<path fill-rule="evenodd" d="M11.500 7.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zm0 3a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z"/><path fill-rule="evenodd" d="M20.500 7.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zm0 3a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z"/>' };
  const mark_ = k => `<svg class="mk_" viewBox="0 0 32 32" role="img" aria-label="Country symbol ${{ a: 'dart', b: 'star in a gear', c: 'two linked rings' }[k]}">${MARKS[k]}</svg>`, kindOf = s => mark_(LAND[s].k);
  const PI = { radar: '<path d="M12 21a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3z"/><path class="ln" d="M7.800 15.500a6 6 0 0 1 8.400 0M4.800 12.300a10.300 10.300 0 0 1 14.400 0M1.800 9a14.700 14.700 0 0 1 20.400 0"/>', plane: GL.ftr, lab: '<path d="M9 2h6v2h-1v5l6 10.500c.6 1.200-.2 2.500-1.500 2.500h-13C4.200 22 3.400 20.700 4 19.500L10 9V4H9z"/>', missile: GL.mis, tank: GL.tank, power: '<path d="M13 1L4 14h6l-1 9 10-14h-7z"/>', coin: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 4h2v1.500c1.800.3 3 1.400 3 3h-2c0-.8-.8-1.200-2-1.200s-1.900.4-1.900 1.100c0 2 6 .5 6 4.300 0 1.500-1.200 2.600-3.100 2.900V19h-2v-1.400c-2-.3-3.200-1.500-3.200-3.200h2c.1.900.9 1.400 2.200 1.400 1.300 0 2-.4 2-1.100 0-2.100-6-.5-6-4.300 0-1.500 1.100-2.600 3-2.900z"/>', swap: '<path d="M7 4l1.500 1.500L6 8h13v2.200H6l2.500 2.500L7 14.200 1.800 9.100zM17 9.800l5.200 5.100L17 20l-1.500-1.500L18 16H5v-2.200h13l-2.500-2.500z"/>', shield: GL.aa };
  const perks = k => `<ul class="pk">${TYPE[k].perk.map(([i, t]) => `<li><svg class="gi" viewBox="0 0 24 24" aria-hidden="true">${PI[i]}</svg>${t}</li>`).join('')}</ul>`;
  const IC = { food:'M11 22v-6a8 8 0 0 1-7-8l1-1c4 0 7 3 7 7 0-5 2-9 7-11l1 1c0 6-3 10-7 12v6z', m: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 4v1.200c1.700.3 2.800 1.300 3 2.800h-2c-.2-.7-.9-1.200-2-1.200s-1.900.5-1.900 1.200c0 .8.9 1 2.400 1.300 2 .4 3.700 1 3.700 3 0 1.600-1.200 2.700-3.200 3V18.500h-2v-1.200c-1.900-.3-3.200-1.400-3.300-3.100h2.100c.1.900.9 1.400 2.200 1.400 1.200 0 2-.4 2-1.200 0-.9-1-1.100-2.500-1.400-1.900-.4-3.600-1-3.600-3 0-1.500 1.200-2.500 3.100-2.800V6z', p: 'M13 2L4 14h6l-1 8 10-13h-7z', o: 'M12 2C8 8 5.500 11.500 5.500 15a6.500 6.500 0 0 0 13 0C18.500 11.500 16 8 12 2z', c: 'M7 7h10v10H7zM9 2h2v3H9zM13 2h2v3h-2zM9 19h2v3H9zM13 19h2v3h-2zM2 9h3v2H2zM2 13h3v2H2zM19 9h3v2h-3zM19 13h3v2h-3z' }, ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${IC[k]}"/></svg>`, NM = { m: 'money', o: 'oil', c: 'chips' };
  const cost = c => `<span class="cost">${Object.entries(c).map(([k, v]) => `<em title="${NM[k]}">${ico(k)}${v}</em>`).join('')}</span>`, img = id => `style='background-image:${Sprites.css(BUILD[id]?.art || id)}'`;
  const pct = p => p > .95 ? 'over 95%' : p < .05 ? 'under 5%' : Math.round(p * 100) + '%';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, EDGE = 120; let moved = 0, seen = { x: 0, y: 0, s: 1 }, D, base, P, Z, me = 'U', speed = 1, sel = null, dirty = true, geo = true, watching = null, acted = false, mode = null, place = -1, times = 1, down = false;
  const plan = { T: null, mix: {}, ring: null }, view = { x: 0, y: 0, s: 1 }, cv = $('#map'), g = cv.getContext('2d'), ov = $('#over'), og = ov.getContext('2d'), tok = new Map(), wb = new Map(), flips = [], bursts = [], shells = []; let vw = 0, vh = 0, dpr = 1, minS = .3, zp, landP, arcP, fillP, districtLines, F1, F2, F3, F4, cutP, stripes;
  const sx = x => (x - view.x) * view.s + vw / 2, sy = y => (y - view.y) * view.s + vh / 2, wx = x => (x - vw / 2) / view.s + view.x, wy = y => (y - vh / 2) / view.s + view.y, name = i => P[i].n;
  const notices = [];
  let unread = 0;
  function notice(message, tone = '', asset = '', title = '') {
    notices.unshift({message,tone,asset,title,day:Math.floor(W.t/DAY)+1});
    if (notices.length > 50) notices.pop();
    if (mode !== 'info') unread++;
    const badge = $('#infoCount');
    badge.textContent = Math.min(99,unread);
    badge.hidden = !unread;
  }
  function infoH() {
    return `<div class="sh"><div><h3>Campaign info</h3><p>Attacks, losses and completed production</p></div>${X}</div>
      <div class="sb infoList">${notices.length ? notices.map(n=>`<article class="${n.tone==='bad'?'alert':n.tone==='good'?'complete':''}">${n.asset ? `<i class="reportAsset" ${img(n.asset)}></i>` : ''}<time>${n.title ? esc(n.title)+' · ' : ''}Day ${n.day}</time><p>${esc(n.message)}</p></article>`).join('') : '<p class="note">No campaign updates yet.</p>'}</div>`;
  }
  function toast(t, c = '', ms = 4200, asset = '') { const p = el('p', c); p.textContent = t; if (asset) p.prepend(el('i','reportAsset')); if (asset) p.firstChild.style.backgroundImage=Sprites.css(BUILD[asset]?.art || asset); const T = $('#toast'); T.append(p); while (T.children.length > 3) T.firstChild.remove(); setTimeout(() => p.remove(), ms); }
  /* change only what differs, so buttons, focus and scroll survive the live updates */
  function morph(a, b) { const A = a.childNodes, B = [...b.childNodes]; B.forEach((n, i) => { const o = A[i]; if (!o) return a.append(n); if (o.nodeName !== n.nodeName || o.nodeType === 1 && o.dataset.go !== n.dataset.go) return o.replaceWith(n); if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; } if (o.isEqualNode(n)) return; for (const t of [...o.attributes]) if (!n.hasAttribute(t.name)) o.removeAttribute(t.name); for (const t of n.attributes) if (o.getAttribute(t.name) !== t.value) o.setAttribute(t.name, t.value); morph(o, n); }); while (A.length > B.length) a.lastChild.remove(); }
  const put = (e, h) => { if (e._h === h) return false; e._h = h; const t = document.createElement('div'); t.innerHTML = h; morph(e, t); return true; };

  /* ---------- map */
  const path = a => { let s = ''; for (let i = 0; i < a.length; i += 2) s += (i ? 'L' : 'M') + a[i] + ' ' + a[i + 1]; return s; };
  function fit() { vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio); ov.width = vw * dpr; ov.height = vh * dpr; cv.width = (vw + EDGE * 2) * dpr; cv.height = (vh + EDGE * 2) * dpr; cv.style.cssText = `inset:${-EDGE}px auto auto ${-EDGE}px;width:${vw + EDGE * 2}px;height:${vh + EDGE * 2}px`; dirty = true; minS = Math.max(vw / D.w, vh / D.h); lim(); }
  function lim() { view.s = Math.max(minS, Math.min(6, view.s)); const a = vw / 2 / view.s, b = vh / 2 / view.s, t = 70 / view.s; view.x = Math.max(a, Math.min(D.w - a, view.x)); view.y = Math.max(b - t, Math.min(D.h - b + 80 / view.s, view.y)); moved = performance.now(); }
  /* the map is painted a little larger than the screen. While you move, that picture slides and scales; it is painted anew when it runs out or you stop. */
  function paint() {
    const q = view.s / seen.s, dx = (seen.x - view.x) * view.s, dy = (seen.y - view.y) * view.s, room = Math.abs(dx) <= (vw / 2 + EDGE) * q - vw / 2 && Math.abs(dy) <= (vh / 2 + EDGE) * q - vh / 2, rest = moved && performance.now() - moved > 110;
    if (dirty || !room || q > 1.5 || q < .72 || rest && Math.abs(q - 1) > .001) { drawMap(); seen = { ...view }; cv.style.transform = ''; } else if (moved) cv.style.transform = `translate(${dx}px,${dy}px) scale(${q})`; if (rest) { moved = 0; spot(); }
  }

  function borders() { geo = false; fillP = {}; for (const z of Z) (fillP[z.o] ||= new Path2D()).addPath(zp[z.i]); districtLines = new Path2D(); F1 = new Path2D(); F2 = new Path2D(); F3 = new Path2D(); F4 = new Path2D(); for (const [l, r, p, q] of arcP) { const a = Z[l], b = Z[r]; if (a.o === b.o) { if (a.p !== b.p) F1.addPath(p); else districtLines.addPath(p); } else if (foe(a.o, b.o)) { F3.addPath(p); teeth(q, F4); } else F2.addPath(p); } cutP = new Path2D(); for (const i of W.cut) cutP.addPath(zp[i]); }
  /* split long straight border pieces into small natural bends; the same piece always bends the same way */
  const SEG = new Set(), segKey = (a, b, c, d) => a < c || a === c && b < d ? `${a},${b},${c},${d}` : `${c},${d},${a},${b}`;
  const bend = (a, b, c, d, n, out) => { const L = hyp(c - a, d - b); if (L < 3.2 || !n) return out.push(c, d); const f = a < c || a === c && b < d, h = Math.sin((a + c) * 12.9898 + (b + d) * 78.233) * 43758.5453, q = (h - Math.floor(h) - .5) * .34 * (f ? 1 : -1), x = (a + c) / 2 - (d - b) * q, y = (b + d) / 2 + (c - a) * q; bend(a, b, x, y, n - 1, out); bend(x, y, c, d, n - 1, out); };
  const fine = (p, shut_) => { const o = [p[0], p[1]], n = p.length; for (let i = 2; i < n + (shut_ ? 2 : 0); i += 2) { const a = p[i - 2], b = p[i - 1], c = p[i % n], d = p[i % n + 1]; SEG.has(segKey(a, b, c, d)) ? bend(a, b, c, d, 5, o) : o.push(c, d); } return o; };
  const teeth = (p, P2) => { let run = 0; for (let i = 2; i < p.length; i += 2) { const dx = p[i] - p[i - 2], dy = p[i + 1] - p[i - 1], L = hyp(dx, dy); if (!L) continue; for (let t = 5 - run; t < L; t += 5) { const x = p[i - 2] + dx * t / L, y = p[i - 1] + dy * t / L; P2.moveTo(x - dy / L * 2.6, y + dx / L * 2.6); P2.lineTo(x + dy / L * 2.6, y - dx / L * 2.6); } run = (run + L) % 5; } };
  /* sharp satellite tiles, fetched only for the part you zoom into */
  const tiles = new Map(); function sharp() {
    if (view.s * dpr * D.w < 5200) return; const w = D.w / 10, h = D.h * 1587 / 4761, x0 = Math.max(0, Math.floor(wx(-EDGE) / w)), x1 = Math.min(9, Math.floor(wx(vw + EDGE) / w)), y0 = Math.max(0, Math.floor(wy(-EDGE) / h)), y1 = Math.min(2, Math.floor(wy(vh + EDGE) / h));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = `${x}-${y}`; let t = tiles.get(k); if (!t) { t = new Image(); t.onload = () => { t.ok = 1; dirty = true; }; t.src = `map/${k}.webp`; } tiles.delete(k); tiles.set(k, t); if (t.ok) g.drawImage(t, x * w, y * h, w, h * t.naturalHeight / (t.naturalWidth * 1587 / 1500)); }
    while (tiles.size > 12) tiles.delete(tiles.keys().next().value);
  }
  function highlightProvince(scale) {
    const province = P[place];
    if (mode !== 'place' || !province) return;
    const area = new Path2D(), boundary = new Path2D();
    for (const zone of province.z) area.addPath(zp[zone]);
    for (const [left,right,arc] of arcP) {
      if ((Z[left].p === place) !== (Z[right].p === place)) boundary.addPath(arc);
    }
    g.save();
    g.clip(landP, 'evenodd');
    g.fillStyle = '#6fddff47';
    g.fill(area,'evenodd');
    g.lineJoin = g.lineCap = 'round';
    g.lineWidth = 4 * scale;
    g.strokeStyle = '#082a40';
    g.stroke(boundary);
    g.strokeStyle = '#b7f4ff';
    g.lineWidth = 2 * scale;
    g.stroke(boundary);
    g.clip(area,'evenodd');
    g.lineWidth = 4 * scale;
    g.stroke(landP);
    g.restore();
  }
  function drawMap() {
    if (geo) borders(); dirty = false; const s = view.s * dpr, k = 1 / view.s; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b151c'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(s, 0, 0, s, (vw / 2 + EDGE) * dpr - view.x * s, (vh / 2 + EDGE) * dpr - view.y * s); g.imageSmoothingQuality = 'high'; g.drawImage(base, 0, 0, D.w, D.h); sharp();
    g.strokeStyle = '#ffffff14'; g.lineWidth = k; g.beginPath(); for (let l = -130; l <= 150; l += 10) { const x = W.xy(l, 30)[0]; g.moveTo(x, 0); g.lineTo(x, D.h); } for (let l = 10; l <= 60; l += 10) { const y = W.xy(0, l)[1]; g.moveTo(0, y); g.lineTo(D.w, y); } g.stroke();
    g.save(); g.clip(landP, 'evenodd'); g.lineJoin = g.lineCap = 'round';
    for (const o in fillP) { if (o === 'N') { g.fillStyle = '#0d1417'; g.globalAlpha = .46; g.fill(fillP[o], 'evenodd'); continue; } g.fillStyle = g.strokeStyle = SIDE[o].col; g.globalAlpha = .07; g.fill(fillP[o], 'evenodd'); if (o !== me && !foe(o, me)) continue; g.save(); g.clip(fillP[o], 'evenodd'); for (const [w, a] of [[46, .07], [30, .09], [17, .13], [8, .2]]) { g.globalAlpha = a; g.lineWidth = w * k; g.stroke(F2); g.stroke(F3); } g.globalAlpha = 1; g.lineWidth = 5 * k; g.stroke(F3); g.lineWidth = 3.4 * k; g.stroke(F2); g.restore(); } g.globalAlpha = 1;
    if (W.cut.size) { stripes ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 12; const q = c.getContext('2d'); q.strokeStyle = '#0a0c0da0'; q.lineWidth = 3; for (const d of [-12, 0, 12]) { q.beginPath(); q.moveTo(d, 12); q.lineTo(d + 12, 0); q.stroke(); } return g.createPattern(c, 'repeat'); })(); stripes.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0])); g.fillStyle = stripes; g.fill(cutP, 'evenodd'); }
    if (view.s > .9) { g.strokeStyle = '#ffffff40'; g.lineWidth = 1.2 * k; g.setLineDash([.1 * k, 4.500 * k]); g.stroke(districtLines); }
    g.setLineDash([]); g.strokeStyle = '#0a0c0d59'; g.lineWidth = 2.600 * k; g.stroke(F1); g.setLineDash([9 * k, 3.500 * k, .1 * k, 3.500 * k]); g.strokeStyle = '#ffffffa0'; g.lineWidth = 1.1 * k; g.stroke(F1); g.setLineDash([]);
    g.strokeStyle = '#0a0c0dd0'; g.lineWidth = 1.800 * k; g.stroke(F2); g.lineWidth = 3 * k; g.stroke(F3); if (view.s > .75) { g.lineCap = 'butt'; g.lineWidth = 2.200 * k; g.stroke(F4); g.strokeStyle = '#ffffffb8'; g.lineWidth = .9 * k; g.stroke(F4); } g.strokeStyle = '#ffffffe6'; g.lineWidth = 1.1 * k; g.stroke(F3); g.restore(); g.lineJoin = 'round'; g.strokeStyle = '#0a141a66'; g.lineWidth = 3 * k; g.stroke(landP); g.strokeStyle = '#dfe9ec59'; g.lineWidth = .8 * k; g.stroke(landP);
    highlightProvince(k);
    if (mode === 'strike' || mode === 'air') { g.fillStyle = mode === 'air' ? '#080a0b4d' : '#080a0b73'; g.fillRect(0, 0, D.w, D.h); }
    g.setTransform(dpr, 0, 0, dpr, EDGE * dpr, EDGE * dpr); const far = view.s < .95; g.textAlign = 'center'; g.lineJoin = 'round';
    // Keep the urban texture on the coast and the name above the garrison.
    g.save(); g.setTransform(s, 0, 0, s, (vw/2+EDGE)*dpr-view.x*s, (vh/2+EDGE)*dpr-view.y*s);
    g.clip(landP, 'evenodd'); g.setTransform(dpr, 0, 0, dpr, EDGE*dpr, EDGE*dpr);
    const near = view.s >= NEAR, lay = view.s >= 1.05 ? P.map((p, i) => i).filter(i => { const p = P[i], x = sx(p.x), y = sy(p.y); return x > -320 && x < vw + 320 && y > -320 && y < vh + 320; }) : []; for (const i of lay) { const p = P[i], big = p.t === 'city', im = Sprites.get('city' + (big ? i % 2 : 2), 'map', (big ? 54 : 31) * view.s), S = (big ? 54 : 31) * view.s, h = S * im.h / im.w; g.globalAlpha = p.o === me ? .85 : .65; g.drawImage(im.c, sx(p.x) - S / 2, sy(p.y) - h / 2, S, h); } g.restore();
    P.forEach((p, i) => { const x = sx(p.x), y = sy(p.y); if (x < -90 - EDGE || x > vw + 90 + EDGE || y < -160 - EDGE || y > vh + 60 + EDGE) return; const big = p.t === 'city', dn = near ? -(big ? 27 : 17) * view.s - 6 : 21; if (view.s >= NEAR || mode === 'strike' && foe(p.o, me) || mode === 'air') p.b.forEach((b, j) => { const [a, c] = W.bpos(i, j), S = Math.min(55, 17 * view.s), im = Sprites.get(BUILD[b.k].art || b.k, 'map', S), h = S * im.h / im.w; g.globalAlpha = b.made < 1 ? .45 : 1; g.drawImage(im.c, sx(a) - S / 2, sy(c) - h / 2, S, h); g.globalAlpha = 1;
      if (W.level(b)>1) { g.fillStyle='#82d9ec'; for(let n=0;n<W.level(b);n++) g.fillRect(sx(a)-9+n*7,sy(c)+h/2+3,5,3); } }); if (p.nt >= 1 && view.s > 1.05) mesh(x, y + 10 * view.s, 62 * view.s); if (far && !big && !(mode === 'place' && i === place)) return;
      const q = big ? 4.500 : 2.500, dim = p.o === 'N'; g.globalAlpha = dim ? .6 : 1; g.strokeStyle = '#0a0c0dd0'; g.lineWidth = 2.500; if (!near) { g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.fill(); } if (big && !dim && !near) { g.fillStyle = SIDE[p.o].col; g.beginPath(); g.arc(x, y, 2.300, 0, 7); g.fill(); } g.font = `${big ? 600 : 500} ${big ? 17 : 15}px "Saira Semi Condensed",Arial,sans-serif`; if (near && big) {
        const w = g.measureText(p.n).width + 22;
        g.fillStyle = p.o === me ? '#0a344df2' : '#09141bd9';
        g.beginPath(); g.roundRect(x-w/2, y+dn-18, w, 25, 6); g.fill();
        g.lineWidth = 1; g.strokeStyle = p.o === me ? '#8ee5ff' : '#ffffff45'; g.stroke();
      } else { g.strokeStyle = '#0a0c0dc0'; g.lineWidth = 3; g.strokeText(p.n, x, y + dn); }
      g.fillStyle = '#fff'; g.fillText(p.n, x, y + dn); g.globalAlpha = 1; });
    spot();
  }
  function spot() {
    const [lo, la] = W.ll(view.x, view.y), kmpx = 111.320 * Math.cos(la * Math.PI / 180) / Math.abs(W.xy(1, la)[0] - W.xy(0, la)[0]) / view.s, km = [5000, 2000, 1000, 500, 200, 100, 50].find(q => q / kmpx < 150) || 50, dg = (v, a, b) => `${Math.abs(v).toFixed(2)}° ${v < 0 ? b : a}`; put($('#pos'), `<b>${dg(la, 'N', 'S')}, ${dg(lo, 'E', 'W')}</b><span>${num(km)} km<i style="width:${Math.round(km / kmpx)}px"></i></span>`);
  }
  const zoom = (f, cx = vw / 2, cy = vh / 2) => { const x = wx(cx), y = wy(cy); view.s = Math.max(minS, Math.min(6, view.s * f)); view.x = x - (cx - vw / 2) / view.s; view.y = y - (cy - vh / 2) / view.s; lim(); };
  let glide = null, trip = null, flick = null; const still = () => { glide = trip = flick = null; };
  const ease = (f, cx = vw / 2, cy = vh / 2) => { trip = flick = null; if (calm) return zoom(f, cx, cy); glide = { s: Math.max(minS, Math.min(6, (glide ? glide.s : view.s) * f)), cx, cy }; };
  const fly = (x, y, s = view.s) => { still(); if (calm) { view.x = x; view.y = y; view.s = s; return lim(); } trip = { a: [view.x, view.y, view.s], b: [x, y, s], t: 0, d: Math.min(1.1, .45 + hyp(x - view.x, y - view.y) * view.s / 3200) }; };
  function camera(dt) {
    if (trip) { trip.t += dt; const q = Math.min(1, trip.t / trip.d), e = q < .5 ? 4 * q * q * q : 1 - (2 - 2 * q) ** 3 / 2, { a, b } = trip; view.s = a[2] * (b[2] / a[2]) ** e; view.x = a[0] + (b[0] - a[0]) * e; view.y = a[1] + (b[1] - a[1]) * e; if (q === 1) trip = null; lim(); }
    if (glide) { const f = (glide.s / view.s) ** (1 - Math.exp(-dt * 13)); if (Math.abs(glide.s / view.s - 1) < .002) { zoom(glide.s / view.s, glide.cx, glide.cy); glide = null; } else zoom(f, glide.cx, glide.cy); }
    if (flick) { view.x -= flick[0] * dt / view.s; view.y -= flick[1] * dt / view.s; const k = Math.exp(-dt * 4.5); flick = [flick[0] * k, flick[1] * k]; lim(); if (hyp(...flick) < 14) flick = null; }
  }
  function look(n, s) { still(); const p = P[W.at(n)]; view.x = p.x; view.y = p.y; view.s = s; lim(); }

  /* ---------- army tokens */
  const NEAR = 2.45, lead = a => a.units.reduce((m, u) => { const c = UNIT[u[0]].c, v = u[1] * CLASS[c].hp * ({ ftr: .3, bmb: .3, drn: .3 }[c] || 1); return v > m[1] ? [u[0], v] : m; }, ['', -1])[0];
  function face(a) { const e = tok.get(a); if (!e || !a.units.length) return; const l = lead(a); e.style.setProperty('--c', SIDE[a.side].col); if (e._l !== l + me + foe(a.side, me)) { e._l = l + me + foe(a.side, me); e.dataset.relation = a.side === me ? 'own' : foe(a.side, me) ? 'enemy' : 'contact'; e.dataset.air = /ftr|bmb|drn/.test(UNIT[l].c) ? 1 : ''; e._m = Sprites.map(l); e.children[0].firstChild.style.backgroundImage = view.s < NEAR ? '' : e._m; e.querySelector('.nt').outerHTML = nato(naval(a) ? 'fleet' : UNIT[l].c==='inf' ? 'inf' : arm1(UNIT[l]), foe(a.side, me)); } e.querySelector('b').textContent = W.size(a); e.title = SIDE[a.side].name + ' · ' + a.name; e.setAttribute('aria-label', `${a.name}, ${W.size(a)} units`); }
  function token(a) { const e = el('button', 'army', `<span class="im"><i></i></span><span class="n"><svg class="nt"></svg><b></b></span>`); e.style.setProperty('--c', SIDE[a.side].col); e.classList.toggle('mine', a.side === me); $('#armies').append(e); tok.set(a, e); face(a); grab(a, e); }
  function where(a) { const f = a.fight; if (f && f.list[0].includes(a)) { const d = hyp(a.x - f.x, a.y - f.y) || 1, q = Math.max(1, 84 / view.s / d); return [f.x + (a.x - f.x) * q, f.y + (a.y - f.y) * q]; } if (f) { const i = f.list[1].indexOf(a); return [a.x + (i ? (i % 2 ? 1 : -1) * 46 * Math.ceil(i / 2) / view.s : 0), a.y]; } return [a.x, a.y]; }
  function tokens() { const near = view.s >= NEAR, z = near ? Math.min(1.7, .5 + view.s * .34) : Math.max(.8, Math.min(1.05, .6 + view.s * .45)); for (const [a, e] of tok) { const [x, y] = where(a), X = sx(x), Y = sy(y), on = W.vis(a) && X > -60 && X < vw + 60 && Y > -40 && Y < vh + 60; e.style.display = on ? '' : 'none'; if (!on) continue; e.style.transform = `translate(${X - 55}px,${Y - (near ? 46 : 17)}px) scale(${z})`; if (e._near !== near) { e._near = near; e.children[0].firstChild.style.backgroundImage = near ? e._m : ''; } if (near) { let h = null; const f = a.fight; if (f) { const o = f.list[0].includes(a) ? f : f.list[0][0]; if (o) h = Math.atan2(o.y - a.y, o.x - a.x); } else if (a.path && a.path.length) { const q = a.path.find(q => hyp(q[0] - a.x, q[1] - a.y) > 3); if (q) h = Math.atan2(q[1] - a.y, q[0] - a.x); } e._r ??= BLOC[a.side] === 'O' ? Math.PI - .3 : -.3; if (h !== null) { const d = Math.atan2(Math.sin(h - e._r), Math.cos(h - e._r)); if (Math.abs(d) > .01) e._r += calm ? d : d * .09; } const t = e._r.toFixed(2); if (e._t !== t) { e._t = t; e.children[0].firstChild.style.transform = `rotate(${t}rad)`; } } const c = `army${near ? '' : ' far'}${a.side === me ? ' mine' : ''}${a === sel ? ' sel' : ''}${a.fight ? ' war' : ''}${a.dry > 18 ? ' dry' : ''}${a.rout > 0 ? ' rout' : ''}${mode === 'strike' && foe(a.side, me) ? ' aim' : ''}`; if (e.className !== c) e.className = c; } for (const [f, b] of wb) { b.style.transform = `translate(${sx(f.x) - b.offsetWidth / 2}px,${sy(f.y) - (near ? 88 : 76) * z}px)`; const h = f.f.s.map(s => s.reduce((q, x) => q + x.hp, 0)); b.querySelector('u').style.width = h[0] / (h[0] + h[1] || 1) * 100 + '%'; } }

  /* ---------- everything that moves on top of the map */
  const travelTime = t => { const s = Math.max(1, Math.round(t / (speed || 1))); return s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.floor(s / 60) % 60 + ' min' : s >= 60 ? Math.floor(s / 60) + ' min ' + s % 60 + ' s' : s + ' s'; };
  function curve(pts, col, w, head, dash) { if (pts.length < 2) return; og.lineJoin = og.lineCap = 'round'; const L = () => { og.beginPath(); pts.forEach(([x, y], i) => i ? og.lineTo(sx(x), sy(y)) : og.moveTo(sx(x), sy(y))); }; if (head) { og.strokeStyle = '#0a0c0dd0'; og.lineWidth = w + 4; L(); og.stroke(); } og.strokeStyle = col; og.lineWidth = w; if (dash) og.setLineDash(dash); L(); og.stroke(); og.setLineDash([]); if (head) { const [x, y] = pts[pts.length - 1]; let j = pts.length - 2; while (j > 0 && hyp(sx(pts[j][0]) - sx(x), sy(pts[j][1]) - sy(y)) < 16) j--; const a = Math.atan2(sy(y) - sy(pts[j][1]), sx(x) - sx(pts[j][0])); og.save(); og.translate(sx(x), sy(y)); og.rotate(a); og.fillStyle = col; og.strokeStyle = '#0a0c0dd0'; og.lineWidth = 3; og.beginPath(); og.moveTo(0, 0); og.lineTo(-24, 12); og.lineTo(-18, 0); og.lineTo(-24, -12); og.closePath(); og.stroke(); og.fill(); og.restore(); } }
  /* the order arrow: soft glow, colour that brightens toward the goal, chevrons that flow along it, a sharp head and a target ring */
  function arrow(pts, col, T) {
    if (pts.length < 2) return; const P2 = pts.map(([x, y]) => [sx(x), sy(y)]), L = () => { og.beginPath(); P2.forEach(([x, y], i) => i ? og.lineTo(x, y) : og.moveTo(x, y)); };
    let len = 0; const seg = [0]; for (let i = 1; i < P2.length; i++) seg.push(len += hyp(P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1])); if (len < 6) return;
    const at = d => { let i = 1; while (i < seg.length - 1 && seg[i] < d) i++; const t = (d - seg[i - 1]) / ((seg[i] - seg[i - 1]) || 1), [x0, y0] = P2[i - 1], [x1, y1] = P2[i]; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, Math.atan2(y1 - y0, x1 - x0)]; };
    const [ex, ey] = P2.at(-1), end = Math.max(0, len - 16), G = og.createLinearGradient(P2[0][0], P2[0][1], ex, ey); G.addColorStop(0, col + '30'); G.addColorStop(1, col);
    og.save(); og.lineJoin = og.lineCap = 'round'; og.strokeStyle = '#05080acc'; og.lineWidth = 8; L(); og.stroke(); og.shadowColor = col; og.shadowBlur = 10; og.strokeStyle = G; og.lineWidth = 3.5; L(); og.stroke(); og.shadowBlur = 0;
    og.fillStyle = '#ffffffd8'; const step = 30, off = calm ? 0 : (T * 34) % step; for (let d = off + 12; d < end - 10; d += step) { const [x, y, a] = at(d); og.save(); og.translate(x, y); og.rotate(a); og.beginPath(); og.moveTo(3.5, 0); og.lineTo(-2.5, -3.6); og.lineTo(-1, 0); og.lineTo(-2.5, 3.6); og.closePath(); og.fill(); og.restore(); }
    const [hx, hy, ha] = at(end), p = calm ? .5 : (T * .9) % 1; og.strokeStyle = col; og.globalAlpha = 1 - p; og.lineWidth = 2; og.beginPath(); og.arc(ex, ey, 7 + p * 14, 0, 7); og.stroke(); og.globalAlpha = 1;
    og.fillStyle = '#05080a'; og.beginPath(); og.arc(ex, ey, 5, 0, 7); og.fill(); og.fillStyle = col; og.beginPath(); og.arc(ex, ey, 3, 0, 7); og.fill();
    og.translate(hx, hy); og.rotate(ha); og.fillStyle = col; og.strokeStyle = '#05080a'; og.lineWidth = 2.5; og.beginPath(); og.moveTo(12, 0); og.lineTo(-9, -9); og.lineTo(-4, 0); og.lineTo(-9, 9); og.closePath(); og.stroke(); og.fill(); og.restore();
  }
  function ringOf(x, y, km) { const [lo, la] = W.ll(x, y), r = Math.PI / 180, d = km / 6371, A = []; let last = null; og.beginPath(); for (let i = 0; i <= 90; i++) { const b = i * 4 * r, q = Math.asin(Math.sin(la * r) * Math.cos(d) + Math.cos(la * r) * Math.sin(d) * Math.cos(b)), l = lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la * r), Math.cos(d) - Math.sin(la * r) * Math.sin(q)) / r; const [X, Y] = W.xy(l, Math.max(-60, Math.min(84, q / r))); last !== null && Math.abs(X - last) < 900 ? og.lineTo(sx(X), sy(Y)) : og.moveTo(sx(X), sy(Y)); last = X; } }
  const now = () => performance.now() / 1000;
  function drawOver(dt) {
    og.setTransform(dpr, 0, 0, dpr, 0, 0); og.clearRect(0, 0, vw, vh); const T = now();
    if (flips.length) { og.save(); og.setTransform(view.s * dpr, 0, 0, view.s * dpr, (vw / 2 - view.x * view.s) * dpr, (vh / 2 - view.y * view.s) * dpr); og.clip(landP, 'evenodd'); for (const f of flips) { f.t += dt; og.globalAlpha = Math.max(0, .75 * (1 - f.t / .55)); og.fillStyle = '#fff'; og.fill(zp[f.z], 'evenodd'); } og.restore(); for (let i = flips.length; i--;) if (flips[i].t > .55) flips.splice(i, 1); }
    under(T, dt); for (const a of W.armies) if (a.side === me && a.path && a !== sel) curve([[a.x, a.y], ...a.path], a.rout > 0 ? '#ffffff70' : '#ffffffc0', 2.5, 0, [2, 7]);
    for (const [a, e] of tok) { if (!W.vis(a)) continue; const t = e._tr ||= []; if (a.path && a.path.length && !a.fight) { const l = t[t.length - 1]; if (!l || hyp(l[0] - a.x, l[1] - a.y) > 1.5) t.push([a.x, a.y]); if (t.length > 44) t.shift(); } else if (t.length) t.shift(); if (t.length < 2) continue; og.lineCap = 'butt'; og.strokeStyle = SIDE[a.side].col; for (let i = 1; i < t.length; i++) { og.globalAlpha = i / t.length * .75; og.lineWidth = 1 + i / t.length * 5; og.beginPath(); og.moveTo(sx(t[i - 1][0]), sy(t[i - 1][1])); og.lineTo(sx(t[i][0]), sy(t[i][1])); og.stroke(); } og.globalAlpha = 1; }
    if (sel && !sel.dead && sel.side === me) { const r = (naval(sel) ? 160 : W.reach(sel)) * view.s; og.strokeStyle = '#ffffff30'; og.lineWidth = 1; og.setLineDash([2, 6]); og.beginPath(); og.arc(sx(sel.x), sy(sel.y), r, 0, 7); og.stroke(); og.setLineDash([]); if (sel.path) { const L = [[sel.x, sel.y], ...sel.path], [ex, ey] = L[L.length - 1], tx = `Arrives in ${travelTime(W.eta(sel, L))}`; arrow(L, '#8fe3ff', T); og.font = '600 14px "Saira Semi Condensed",Arial,sans-serif'; const w = og.measureText(tx).width + 20, bx = sx(ex) + 16, by = sy(ey) + 10; og.fillStyle = '#0d1418e8'; og.strokeStyle = '#8fe3ff70'; og.lineWidth = 1; og.beginPath(); og.roundRect(bx, by, w, 26, 13); og.stroke(); og.fill(); og.fillStyle = '#fff'; og.textAlign = 'left'; og.fillText(tx, bx + 9, by + 18.500); } }
    if (mode === 'army' && sel && stops.length) {
      const path = routePreview();
      if (path) arrow(path, '#77e5ff', T);
      stops.forEach(([x, y], i) => {
        og.fillStyle = '#082232'; og.strokeStyle = '#77e5ff'; og.lineWidth = 2;
        og.beginPath(); og.arc(sx(x), sy(y), 12, 0, Math.PI * 2); og.fill(); og.stroke();
        og.font = 'bold 14px Arial'; og.textAlign = 'center'; og.fillStyle = '#fff'; og.fillText(i + 1, sx(x), sy(y) + 5);
      });
    }
    if (ghost?.r) arrow(ghost.r, /^#[0-9a-f]{6}$/i.test(ghost.col) ? ghost.col : '#8fe3ff', T);
    P.forEach((p, i) => p.b.forEach((b, j) => { if (b.made < 1 || b.hp < 40) { const [a, c] = W.bpos(i, j), x = sx(a), y = sy(c); if (x < -50 || x > vw + 50 || view.s < .7) return; if (b.made < 1) { og.lineWidth = 4; og.strokeStyle = '#0a0c0dc0'; og.beginPath(); og.arc(x, y, 14, 0, 7); og.stroke(); og.strokeStyle = '#ffffff'; og.beginPath(); og.arc(x, y, 14, -1.57, -1.57 + 6.283 * b.made); og.stroke(); } else for (let k = 0; k < 6; k++) { const q = (T * .3 + k / 6) % 1; if (q < .3) Sprites.blob(og, 'fire', k, x + Math.sin(k * 9) * 5, y - 3 - q * 14, 9, .8 - q * 2, k); Sprites.blob(og, 'dark', k, x + q * 18 + Math.sin(k * 9) * 5, y - 6 - q * 42, 7 + q * 17, .7 * (1 - q), k + q); } og.globalAlpha = 1; } }));
    if (mode === 'strike') { const u = plan.ring && UNIT[plan.ring]; if (u) { og.strokeStyle = '#fff'; og.lineWidth = 2; og.setLineDash([8, 7]); for (const q of W.pads(me, u.id).filter(q=>!strikeSource||q.a===strikeSource||q.b===strikeSource).slice(0, 8)) { ringOf(q.x, q.y, u.s.km); og.stroke(); } og.setLineDash([]); } P.forEach((p, i) => { if (foe(p.o, me)) p.b.forEach((b, j) => { const [a, c] = W.bpos(i, j), x = sx(a), y = sy(c), on = plan.T && plan.T.b === b; og.strokeStyle = on ? '#fff' : '#ff5a47'; og.lineWidth = on ? 4 : 2; og.beginPath(); og.arc(x, y, on ? 24 + Math.sin(T * 6) * 2 : Math.min(21, 10 + view.s * 6), 0, 7); og.stroke(); }); }); if (plan.T) { const [x, y] = W.spot(plan.T); og.strokeStyle = '#fff'; og.lineWidth = 3; for (let k = 0; k < 4; k++) { const a = k * 1.571 + T * .5; og.beginPath(); og.moveTo(sx(x) + Math.cos(a) * 30, sy(y) + Math.sin(a) * 30); og.lineTo(sx(x) + Math.cos(a) * 42, sy(y) + Math.sin(a) * 42); og.stroke(); } } }
    for (const s of shells) { s.t += dt; for (let k = 0; k < 3; k++) { const q = s.t / .8 - k * .14; if (q < 0 || q > 1) continue; const at = q => [sx(s.a + (s.c - s.a) * q), sy(s.b + (s.d - s.b) * q) - Math.sin(q * Math.PI) * 34]; og.lineCap = 'round'; og.strokeStyle = '#ffd9a0'; og.lineWidth = 1.800; og.globalAlpha = .9; og.beginPath(); og.moveTo(...at(Math.max(0, q - .06))); og.lineTo(...at(q)); og.stroke(); og.globalAlpha = 1; } } for (let i = shells.length; i--;) if (shells[i].t > 1.1) shells.splice(i, 1);
    for (const m of W.sky) { const X0 = sx(m.x0), Y0 = sy(m.y0); if (m.t < 0) { if (m.t > -.8) { og.globalAlpha = 1 + m.t / .8; og.fillStyle = '#fff'; og.beginPath(); og.arc(X0, Y0, 5, 0, 7); og.fill(); og.globalAlpha = 1; } continue; } if (m.t < .9 && m.s.kind !== 'drone') for (let k = 0; k < 5; k++) Sprites.blob(og, 'dust', k, X0 + Math.sin(k * 5) * 18 * m.t, Y0 + 5 + Math.cos(k * 3) * 7 * m.t, 9 + m.t * 16, .8 * (1 - m.t / .9), k);
      const X1 = sx(m.x1 + m.ox), Y1 = sy(m.y1 + m.oy), L = hyp(X1 - X0, Y1 - Y0) || 1, hi = m.s.kind === 'ballistic' ? .45 : m.s.kind === 'hypersonic' ? .2 : .04, at = q => { const b = Math.sin(q * Math.PI); return [X0 + (X1 - X0) * q - (Y1 - Y0) * b * m.bend, Y0 + (Y1 - Y0) * q + (X1 - X0) * b * m.bend - b * L * hi]; }, q = m.t / m.dur, dr = m.s.kind === 'drone', a = Math.max(0, q - (dr ? 26 / L : Math.min(.4, 170 / L))); og.lineCap = 'round'; for (let k = 0; k < 12; k++) { const A = at(a + (q - a) * k / 12), B = at(a + (q - a) * (k + 1) / 12); og.globalAlpha = (k + 1) / 13; og.strokeStyle = !dr && k > 9 ? '#ffb13a' : '#fff'; og.lineWidth = dr ? 1.5 : 1.5 + k * .24; og.beginPath(); og.moveTo(...A); og.lineTo(...B); og.stroke(); } og.globalAlpha = 1; const [x, y] = at(q), [x2, y2] = at(Math.min(1, q + .01)); og.save(); og.translate(x, y); og.rotate(Math.atan2(y2 - y, x2 - x)); og.fillStyle = foe(m.sal.s, me) ? '#c41f10' : '#15181a'; og.strokeStyle = '#fff'; og.lineWidth = 2; og.beginPath(); for (const [i, j] of dr ? [[9, 0], [-6, 7], [-4, 0], [-6, -7]] : [[13, 0], [7, 3], [-7, 3], [-11, 7], [-9, 0], [-11, -7], [-7, -3], [7, -3]]) og.lineTo(i, j); og.closePath(); og.stroke(); og.fill(); og.restore(); }
    aloft(T, dt);
    for (const b of bursts) { b.t += dt; const q = Math.min(1, b.t / 1.3), x = sx(b.x), y = sy(b.y), R = b.dead ? 13 : 13 + b.r * .75; if (!b.dead) { Sprites.boom(og, x, y, R * 1.25, q, b.x % 9); continue; } og.globalAlpha = 1 - q * q; og.strokeStyle = b.dead ? '#7fe3ff' : '#fff'; og.lineWidth = 2.5; og.beginPath(); og.arc(x, y - (b.dead ? 26 : 0), R * (.5 + q * 1.3), 0, 7); og.stroke(); og.globalAlpha = 1; } for (let i = bursts.length; i--;) if (bursts[i].t > 1.3) bursts.splice(i, 1);
  }

  /* ---------- the sky: radar, trucks, aircraft, missiles that hunt them, drones, satellites */
  const SHD = im => { const k = im.c; if (k.width < 10) return k; if (!k._sh) { const c = k._sh = document.createElement('canvas'); c.width = k.width; c.height = k.height; const q = c.getContext('2d'); q.drawImage(k, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#05080a'; q.fillRect(0, 0, c.width, c.height); } return k._sh; };
  const inView = (x, y, m = 60) => x > -m && y > -m && x < vw + m && y < vh + m, SIZE = u => ({ ftr: 54, bmb: 58, drn: 50, car: 78 }[u.c] || 52) * (HEAVY[u.id] ? 1.45 : 1);
  function stamp(im, x, y, w, h, a = 1, sh = 0) { const H = w * im.h / im.w; if (sh) { og.save(); og.globalAlpha = .34 * a; og.translate(x + sh, y + sh * 1.3); og.rotate(h); og.drawImage(SHD(im), -w / 2, -H / 2, w, H); og.restore(); } og.save(); og.globalAlpha = a; og.translate(x, y); og.rotate(h); og.drawImage(im.c, -w / 2, -H / 2, w, H); og.restore(); }
  const PLANE = new Path2D('M12 0L-3 -3L-7 -11L-10 -11L-8.500 -3L-12 -2.500L-15 -5.500L-17 -5.500L-15.500 0L-17 5.500L-15 5.500L-12 2.500L-8.500 3L-10 11L-7 11L-3 3Z'), ZR = () => Math.min(1.25, .42 + view.s * .3);
  /* on the ground: clean radar rings with one slow sweep, truck convoys, drones' prey */
  function under(T, dt) {
    const near = view.s >= NEAR, z = ZR(); for (const e of W.eyes) { if (e.s !== me || !['radar','aew'].includes(e.k)) continue; if (e.flight?.gone) continue; const x = sx(e.flight?.x ?? e.x), y = sy(e.flight?.y ?? e.y), r = e.r * view.s; if (x < -r || y < -r || x > vw + r || y > vh + r) continue; if (!calm && (mode === 'air' || e.k === 'aew')) { const q = og.createConicGradient(T * .7 + (e.flight?.id ?? e.x), x, y); q.addColorStop(0, '#9fe6d000'); q.addColorStop(.93, '#9fe6d000'); q.addColorStop(1, '#9fe6d026'); og.fillStyle = q; og.beginPath(); og.arc(x, y, r, 0, 7); og.fill(); } og.beginPath(); og.arc(x, y, r, 0, 7); og.strokeStyle = mode === 'air' ? '#9fe6d0a0' : '#9fe6d038'; og.lineWidth = 1; og.stroke(); if (mode === 'air') { og.strokeStyle = '#9fe6d033'; og.beginPath(); og.arc(x, y, r / 2, 0, 7); og.stroke(); } }
    for (const c of W.cars) { if (!pal(c.s, me) && !c.vis) continue; const x = sx(c.x), y = sy(c.y); if (!inView(x, y)) continue; c._h ??= c.h; const d = Math.atan2(Math.sin(c.h - c._h), Math.cos(c.h - c._h)); c._h += d * Math.min(1, dt * 6); if (near) stamp(Sprites.get(W.zone(c.x, c.y) < 0 ? 'car-ship' : 'car-' + (c.k === 'metal' ? 'chips' : c.k), 'map'), x, y, 52 * z, c._h); else { og.fillStyle = '#0a0c0dc0'; og.beginPath(); og.arc(x, y, 4, 0, 7); og.fill(); og.fillStyle = SIDE[c.s].col; og.beginPath(); og.arc(x, y, 2.600, 0, 7); og.fill(); } }
  }
  function aloft(T, dt) {
    const near = view.s >= NEAR, z = ZR();
    for (const q of W.R[me].sats) { const [X, Y] = W.satAt(q), x = sx(X), y = sy(Y), r = W.SWATH * view.s; if (x < -r || y < -r || x > vw + r || y > vh + r) continue; const G = og.createRadialGradient(x, y, r * .55, x, y, r); G.addColorStop(0, '#cfe6ff00'); G.addColorStop(1, '#cfe6ff1c'); og.fillStyle = G; og.beginPath(); og.arc(x, y, r, 0, 7); og.fill(); og.strokeStyle = '#cfe6ff59'; og.lineWidth = 1; og.setLineDash([3, 7]); og.stroke(); og.setLineDash([]); stamp(Sprites.get('sat', 'map'), x, y - 18, 58, -.5 + Math.sin(T * .3) * .06, 1); }
    for (const f of W.air) { if (f.up < 0 || f.n < 1 || !pal(f.s, me) && !f.vis) continue; const mine = f.s === me, x = sx(f.x), y = sy(f.y), tr = f._tr ||= []; if (!tr.length || hyp(tr[tr.length - 1][0] - f.x, tr[tr.length - 1][1] - f.y) > 4) { tr.push([f.x, f.y]); if (tr.length > 34) tr.shift(); }
      if (mine && f.st === 'go' && mode === 'air') { og.strokeStyle = '#ffffff66'; og.lineWidth = 1.500; og.setLineDash([3, 7]); og.beginPath(); og.moveTo(x, y); og.lineTo(sx(f.T.x), sy(f.T.y)); og.stroke(); og.setLineDash([]); } if (!inView(x, y, 160)) continue;
      const lift = Math.min(1, f.up / 1.600) * (f.down ?? 1), S = SIZE(f.u) * z * (.62 + .38 * lift); if (lift > .8) for (let i = 1; i < tr.length; i++) { og.globalAlpha = i / tr.length * .34; og.strokeStyle = '#fff'; og.lineWidth = near ? 1 + i / tr.length * 1.800 : 1.200; og.beginPath(); og.moveTo(sx(tr[i - 1][0]), sy(tr[i - 1][1])); og.lineTo(sx(tr[i][0]), sy(tr[i][1])); og.stroke(); } og.globalAlpha = 1;
      const n = Math.min(4, f.n), c = Math.cos(f.h), d = Math.sin(f.h); if (near) { const im = Sprites.get(f.u.art || f.u.id, 'map', S); for (let i = n; i--;) { const b = -Math.ceil(i / 2) * S * .72, e = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * S * .74; stamp(im, x + c * b - d * e, y + d * b + c * e, S, f.h, 1, 3 + 17 * lift * z); } } else { og.save(); og.translate(x, y); og.rotate(f.h); og.scale(.9, .9); og.strokeStyle = '#0a0c0dd0'; og.lineWidth = 3.500; og.lineJoin = 'round'; og.stroke(PLANE); og.fillStyle = mine ? '#fff' : SIDE[f.s].col; og.fill(PLANE); og.restore(); }
      if (f.n > 1 || !near) { og.font = '600 13px "Saira Semi Condensed",Arial,sans-serif'; og.textAlign = 'center'; og.lineWidth = 3; og.strokeStyle = '#0a0c0dd0'; const t = `${f.n}`, Y = y + (near ? S * .62 : 24); og.strokeText(t, x, Y); og.fillStyle = foe(f.s, me) ? '#ff9a90' : '#fff'; og.fillText(t, x, Y); } }
    for (const m of W.sams) { if (m.t < 0) continue; const t = m.f || { x: m.m.x1 + m.m.ox, y: m.m.y1 + m.m.oy - 16 }, X0 = sx(m.x), Y0 = sy(m.y), X1 = sx(t.x), Y1 = sy(t.y); if (!inView(X0, Y0, 200) && !inView(X1, Y1, 200) || m.f && !pal(m.f.s, me) && !m.f.vis) continue; const q = Math.min(1, m.t / m.d), e = q * q * (3 - 2 * q), B = Math.sin(e * Math.PI) * .16 * (m.x % 2 ? 1 : -1), at = e => [X0 + (X1 - X0) * e - (Y1 - Y0) * B, Y0 + (Y1 - Y0) * e + (X1 - X0) * B]; og.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = Math.max(0, e - .42 + k * .06), b = Math.max(0, e - .36 + k * .06), A = at(a), C = at(b); og.globalAlpha = (k + 1) / 8; og.strokeStyle = k > 5 ? '#ffd27a' : '#fff'; og.lineWidth = 1 + k * .22; og.beginPath(); og.moveTo(...A); og.lineTo(...C); og.stroke(); } og.globalAlpha = 1; const [x, y] = at(e); og.fillStyle = '#fff'; og.beginPath(); og.arc(x, y, 2.400, 0, 7); og.fill(); }
    for (const f of W.fpv) { if (!inView(sx(f.x1 ?? f.x), sy(f.y1 ?? f.y), 200)) continue; const q = f.t / f.d, x = sx(f.x + ((f.x1 ?? f.x) - f.x) * q), y = sy(f.y + ((f.y1 ?? f.y) - f.y) * q) - Math.sin(q * 3.14) * 16 + Math.sin(T * 14) * 1.500, h = Math.atan2((f.y1 ?? f.y) - f.y, (f.x1 ?? f.x) - f.x); og.strokeStyle = foe(f.s, me) ? '#ff9a9073' : '#ffffff73'; og.lineWidth = 1; og.setLineDash([2, 4]); og.beginPath(); og.moveTo(sx(f.x), sy(f.y)); og.lineTo(x, y); og.stroke(); og.setLineDash([]); if (near) stamp(Sprites.get('fpv', 'map'), x, y, 17 * z + 3, h, 1, 8); else { og.fillStyle = foe(f.s, me) ? '#ff9a90' : '#fff'; og.beginPath(); og.arc(x, y, 2.500, 0, 7); og.fill(); } }
    for (const f of cachedFields) {
      if (!inView(sx(f.x),sy(f.y)) || !near) continue;
      const parked = Object.entries(f.b.w).flatMap(([id,n]) => Array(Math.min(n,3)).fill(id)).slice(0,3);
      parked.forEach((id,i) => stamp(Sprites.get(id,'map'),sx(f.x)+(i-1)*23,sy(f.y)-23,27,-.8,1,2));
    }
    if (mode === 'air') airDraw(T);
    if (mode === 'flight' && selectedFlight && !selectedFlight.gone) {
      const f=selectedFlight;
      og.strokeStyle='#84e6ff'; og.lineWidth=1.5; og.setLineDash([6,5]);
      ringOf(f.x0,f.y0,reachKm(f.u)); og.stroke(); og.setLineDash([]);
      if (f.st!=='back') curve([[f.x,f.y],[f.T.x,f.T.y]],'#84e6ff',2,1);
    }
  }
  const mesh = (x, y, r) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.strokeStyle = '#f2f4f073'; g.lineWidth = .8; g.beginPath(); for (let i = -r; i <= r; i += 7) { g.moveTo(x + i - r, y - r); g.lineTo(x + i + r, y + r); g.moveTo(x + i + r, y - r); g.lineTo(x + i - r, y + r); } g.stroke(); g.restore(); g.strokeStyle = '#f2f4f0b0'; g.lineWidth = 1.200; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };

  /* ---------- controls: drag an army anywhere, or tap it and then tap the map */
  let ghost = null; const tip = $('#tip');
  function say(h, k, x, y) { tip.innerHTML = h; tip.style.setProperty('--k', k); tip.hidden = false; const w = tip.offsetWidth, Y = y - 96 < 66 ? y + 34 : y - 96; tip.style.transform = `translate(${Math.max(8, Math.min(vw - w - 8, x - w / 2))}px,${Y}px)`; }
  let command = 'move', stops = [], confirmOrder = null, plotted = null;
  function routePreview() {
    // Committed legs stay fixed while the pointer previews the last leg.
    if (!plotted || plotted.length !== stops.length || plotted.x !== sel.x || plotted.y !== sel.y)
      plotted = { length: stops.length, x: sel.x, y: sel.y, path: W.itinerary(sel, stops) };
    return plotted.path;
  }
  const clearPreview = () => { ghost = null; tip.hidden = true; };
  function resetOrder() { command = 'move'; stops = []; plotted = null; clearPreview(); }
  function contactAt(X, Y) {
    // At close zoom the count badge sits below the model. Include both drop targets.
    const button = document.elementFromPoint(X, Y)?.closest('.army');
    if (button) for (const [a, el] of tok) {
      if (el === button && !pal(a.side, me) && W.vis(a) && !a.rout) return a;
    }
    return W.armies.filter(a => !pal(a.side, me) && W.vis(a) && !a.rout)
      .map(a => [a, hyp(sx(a.x) - X, sy(a.y) - Y)]).filter(q => q[1] < 32).sort((a,b) => a[1] - b[1])[0]?.[0];
  }
  function preview(a, X, Y, exact = false, target = null) {
    const contact = target || contactAt(X, Y), e = contact && naval(contact) === naval(a) ? contact : null, x = e?.x ?? wx(X), y = e?.y ?? wy(Y);
    const i = W.zoneNear(x, y), country = e?.side || Z[i]?.o;
    const foreign = country && !pal(country, me), col = foreign ? '#ff906b' : '#74e7ff';
    const [u,v] = stops.at(-1) || [a.x, a.y];
    // Reuse the expensive route inside a grid cell, but always follow the pointer.
    const key = [a.id, u, v, Math.floor(x/8), Math.floor(y/8), e?.id].join();
    if (!exact && ghost?.key === key && ghost.r) {
      ghost.r[ghost.r.length - 1] = [x, y]; ghost.x = x; ghost.y = y;
      tip.style.transform = `translate(${Math.max(8, Math.min(vw - tip.offsetWidth - 8, X - tip.offsetWidth/2))}px,${Y < 162 ? Y+34 : Y-96}px)`;
      return;
    }
    const r = (naval(a) ? W.zone(x,y) >= 0 : i < 0) ? null : W.route(u, v, x, y, naval(a));
    ghost = { key, r, x, y, e, col, country };
    if (!r) return say(naval(a) ? 'Choose a point at sea' : 'Choose a point on land', '#acbdc7', X, Y);
    const eta = travelTime(W.eta(a, r) + (stops.length && routePreview() ? W.eta(a, routePreview()) : 0)), title = e ? SIDE[e.side].name + ' · ' + W.size(e) + ' units' : naval(a) ? 'Open water' : name(Z[i].p);
    let intent = command === 'route' ? 'Add waypoint' : 'Move';
    if (foreign && !foe(country, me)) intent = 'Requires declaration of war';
    else if (e) {
      const odds = Combat.odds(a.units, e.units, W.ground(x, y), 24);
      intent = 'Attack · ' + pct(odds.p) + ' chance';
    }
    say(`<b>${esc(title)}</b>${intent} · ${eta}`, col, X, Y);
  }
  function askWar(countries, run) {
    const names = countries.map(s => SIDE[s].name).join(', ');
    confirmOrder = () => { for (const s of countries) W.declare(me, s); run(); bank(); };
    dlg.innerHTML = `<div class="dl"><h2>Declare war on ${esc(names)}?</h2><p>This order will end the peace. Their forces can attack your armies and cities.</p><div class="act"><button data-cancel>Cancel</button><button class="main" data-confirm>Declare war</button></div></div>`;
    dlg.hidden = false; dlg.querySelector('[data-cancel]').focus();
  }
  function sendOrder(a, points, e) {
    const r = W.itinerary(a, points);
    if (!r || a.fight || a.dead || a.rout > 0) return toast('This army cannot take that route.');
    const countries = [...new Set(e ? [e.side] : points.map(([x,y]) => Z[W.zoneNear(x,y)]?.o))]
      .filter(s => BLOC[s] && !pal(s, me) && !foe(s, me));
    const run = () => {
      if (!W.march(a, r, e)) return toast('Order unavailable.');
      acted = true; $('.first')?.remove(); resetOrder(); pickA(a); bank();
    };
    if (countries.length) askWar(countries, run); else run();
  }
  function drop(a) {
    const h = ghost; clearPreview();
    if (!h?.r) return toast('Choose a destination on land.');
    if (command === 'route') { plotted = null; stops.push([h.x, h.y]); return pickA(a); }
    if (command === 'attach') return toast('Tap one of your armies to join.');
    if (command === 'attack' && (!h.country || pal(h.country, me))) return toast('Choose a foreign province or a detected army.');
    sendOrder(a, [[h.x, h.y]], h.e);
  }
  let queuedPreview = null;
  function grab(a, e) { let s = null; e.onpointerdown = q => { if (q.button) return; q.stopPropagation(); still(); s = [q.clientX, q.clientY, 0]; e.setPointerCapture(q.pointerId); }; e.onpointermove = q => { if (!s) return; if (!s[2] && hyp(q.clientX - s[0], q.clientY - s[1]) > 4) { if (a.side !== me || a.fight || mode === 'strike') return; s[2] = 1; pickA(a, false); } if (s[2]) queuedPreview = [a,q.clientX,q.clientY]; }; e.onpointercancel = () => { s = null; queuedPreview=null; ghost = null; tip.hidden = true; }; e.onpointerup = q => { if (!s) return; const d = s[2]; s = null; queuedPreview=null; if (d) { preview(a, q.clientX, q.clientY, true); return drop(a); } tap(a); }; e.onkeydown = q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); tap(a); } }; }
  function tap(a) { if (mode === 'flight' && flightOrder) return rerouteTap(sx(a.x),sy(a.y),a); if (mode === 'strike' && foe(a.side, me)) return target({ a }); if (mode === 'air') return airTap(sx(a.x), sy(a.y), a); if (a.fight) return watch(a.fight); if (sel && sel.side === me && !pal(a.side, me)) { preview(sel, sx(a.x), sy(a.y), true, a); return drop(sel); } if (mode === 'army' && command === 'attach' && sel && sel.side === me && a.side === me && a !== sel) { if (W.attach(sel, a)) { acted = true; toast(`${sel.name} is on its way to join ${a.name}.`, 'good'); const k = sel; resetOrder(); pickA(k); bank(); } else toast('These two cannot join.'); return; } sel === a ? shut() : pickA(a); }
  function pickA(a, open = true) { $('.first')?.remove(); if (sel !== a) resetOrder(); sel = a; dirty = true; if (open) { mode = 'army'; sheet(); } }
  const ptr = new Map(); let mv = null, pin = 0, vel = null;
  cv.onpointerdown = e => { still(); vel = null; cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); mv = ptr.size === 1 ? [e.clientX, e.clientY, view.x, view.y, 0] : null; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pin = hyp(a[0] - b[0], a[1] - b[1]); } };
  cv.onpointermove = e => { if (!ptr.has(e.pointerId)) { if (sel && sel.side === me && mode === 'army' && dlg.hidden && !sel.fight && e.pointerType === 'mouse') preview(sel, e.clientX, e.clientY); return; } ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = hyp(a[0] - b[0], a[1] - b[1]); zoom(d / pin, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pin = d; return; } if (!mv) return; if (hyp(e.clientX - mv[0], e.clientY - mv[1]) > 6) { mv[4] = 1; cv.classList.add('drag'); ghost = null; tip.hidden = true; } if (mv[4]) { const n = performance.now(); if (vel) { const h = Math.max(1, n - vel[2]) / 1000, m = Math.min(1, h * 22); vel = [e.clientX, e.clientY, n, vel[3] + ((e.clientX - vel[0]) / h - vel[3]) * m, vel[4] + ((e.clientY - vel[1]) / h - vel[4]) * m]; } else vel = [e.clientX, e.clientY, n, 0, 0]; view.x = mv[2] - (e.clientX - mv[0]) / view.s; view.y = mv[3] - (e.clientY - mv[1]) / view.s; lim(); } };
  cv.onpointerleave = () => { if (!ptr.size) { ghost = null; tip.hidden = true; } };
  cv.onpointerup = cv.onpointercancel = e => { ptr.delete(e.pointerId); cv.classList.remove('drag'); const m = mv; mv = null; if (m && m[4] && vel && !calm && performance.now() - vel[2] < 60 && hyp(vel[3], vel[4]) > 90) flick = [Math.max(-2600, Math.min(2600, vel[3])), Math.max(-2600, Math.min(2600, vel[4]))]; if (!m || m[4] || e.type !== 'pointerup') return; const X = e.clientX, Y = e.clientY;
    if (mode === 'flight' && flightOrder) return rerouteTap(X,Y);
    if (mode === 'air') return airTap(X, Y); if (mode === 'strike') { let b = null, d = 30; P.forEach((p, i) => { if (foe(p.o, me)) p.b.forEach((q, j) => { const [a, c] = W.bpos(i, j), h = hyp(sx(a) - X, sy(c) - Y); if (h < d) { d = h; b = { p: i, b: q }; } }); }); if (b) return target(b);
      const p = provinceAt(X,Y);
      if (p !== undefined && foe(P[p].o,me)) return target({p});
      return toast('Tap an enemy province, army or building.'); }
    if (sel && sel.side === me && mode === 'army') { ghost = null; preview(sel, X, Y); return drop(sel); } clearPreview(); const city = P.findIndex(p => hyp(sx(p.x)-X, sy(p.y)-Y) < 30 ||
      (view.s >= NEAR && p.t === 'city' && Math.abs(sx(p.x)-X) < 15 + p.n.length*4 && Math.abs(sy(p.y)-27*view.s-12-Y) < 15)); const i = city >= 0 ? P[city].core : W.zoneNear(wx(X), wy(Y)); ghost = null; tip.hidden = true; if (i < 0 || Z[i].o === 'N') return shut(); openPlace(Z[i].p, false); };
  cv.addEventListener('wheel', e => { e.preventDefault(); ease(Math.exp(-e.deltaY * .0014), e.clientX, e.clientY); }, { passive: false }); $('#zoom').onclick = e => { if (e.target.dataset.z) ease(+e.target.dataset.z); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.hidden) { if (confirmOrder) return dlg.querySelector('[data-cancel]').click(); if (!$('#tree').hidden || !$('#fights').hidden) location.hash = 'map'; else if (watching) unwatch(); else shut(); } }); addEventListener('pointerdown', () => down = true, true); addEventListener('pointerup', () => setTimeout(() => down = false, 0), true); addEventListener('pointercancel', () => down = false, true);

  /* ---------- side sheet */
  const box = $('#sheet'); let wide = false; const X2 = '<a class="btn back" href="#map" data-close>Back to map</a>', isFull = () => mode === 'cyber' || mode === 'eco' || mode === 'place' && wide; function shut() { selectedFlight=null; flightOrder=null; resetOrder(); mode = null; sel = null; plan.T = null; place = -1; ghost = null; tip.hidden = true; box.hidden = true; box._h = null; dirty = true; docks(); }
  const onTree = () => location.hash === '#tree'; function docks() {
    const at = onTree() ? 'tree' : mode, L = $('#lens'); cv.classList.toggle('aim', mode === 'strike' || mode === 'air'); $$('#dock [data-go]').forEach(b => { const on = b.dataset.go === at; b.classList.toggle('on', on); if (on && L._b !== b.offsetLeft + '.' + b.offsetTop + '.' + b.offsetWidth) { L._b = b.offsetLeft + '.' + b.offsetTop + '.' + b.offsetWidth; L.style.cssText = `width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`; L.classList.remove('go'); void L.offsetWidth; L.classList.add('go'); } });
  } addEventListener('resize', () => docks());
  let face0 = ''; function sheet() { if (!mode) return; const h = { place: placeH, army: armyH, strike: strikeH, air: airH, flight: flightH, info: infoH, troops: troopsH, cyber: cyberH, eco: ecoH, war: warH }[mode](); if (h === null) return shut(); docks(); box.hidden = false; box.dataset.mode = mode; box.classList.toggle('full', isFull()); put(box, h); const k = [mode, place, !!plan.T, sel?.id, res, am].join(); if (k !== face0) { face0 = k; const b = box.querySelector('.sb'); if (b) b.scrollTop = 0; } bars(); }
  function bars() { if (mode === 'place' && place >= 0) { const p = P[place]; $$('#sheet [data-mk]').forEach(u => { const b = p.b[u.dataset.mk]; if (b) u.style.width = b.made * 100 + '%'; }); const q = box.querySelector('.line'); if (q) q.style.setProperty('--p', p.qt * 100 + '%'); } }
  $('#dock').onclick = e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    if (b.dataset.go === 'tree') { shut(); location.hash = onTree() ? 'map' : 'tree'; return; }
    if (onTree()) { location.hash = 'map'; $('#tree').hidden = true; }
    if (b.dataset.go === mode) return shut();
    if (b.dataset.go === 'info') { unread=0; $('#infoCount').hidden=true; }
    if (b.dataset.go==='eco') res='p';
    open(b.dataset.go);
  };

  function open(go) { resetOrder(); strikeSource = null; sel = null; plan.T = null; mode = go; if (go === 'strike') plan.ring = Object.keys(W.R[me].stock).filter(i => W.R[me].stock[i]).sort((a, b) => UNIT[b].s.km - UNIT[a].s.km)[0] || null; dirty = true; box._h = null; sheet(); };
  let provinceTab = "Air", provinceItem = "";
  function openPlace(i, full) {
    provinceTab = "Air"; provinceItem = "";
    $('.first')?.remove();
    resetOrder();
    if (full !== undefined) wide = full;
    sel = null;
    plan.T = null;
    mode = 'place';
    place = i;
    dirty = true;
    sheet();
  }
  function placeH() {
    const i = place, p = P[i], mine = p.o === me, R = W.R[me], e = R.e, L = W.lines(i); if (p.o === 'N') return null; const area = p.z.filter(z => Z[z].o === p.o).length, report = `${mine ? Math.floor(p.metal || 0) + ' metal on site · ' : ''}${SIDE[p.o].name}, ${area}/${p.z.length} zones held${RICH.o.includes(p.n) ? ' · Oil region' : ''}${RICH.c.includes(p.n) ? ' · Chip region' : ''}`;
    const head = `<div class="sh districtHead"><span class="pip">${pip(p.o)}</span><div><h3>${esc(p.n)}</h3><p>${mine ? (p.t === 'city' ? 'City' : 'Province') + ' · ' + (W.slots(i)-p.b.length) + ' free plots' : report}</p></div>${mine ? `<button data-wide aria-label="${wide ? 'Collapse panel' : 'Expand panel'}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${wide ? 'M20 4l-7 7m0-6v6h6M4 20l7-7m0 6v-6H5' : 'M13 4h7v7m0-7l-7 7M11 20H4v-7m0 7l7-7'}"/></svg></button>` : ''}${X}</div>`;
    const plant = (b, j) => { const B = BUILD[b.k], off = b.made >= 1 && !W.live(b), dark = W.live(b) && B.draw && mine && e.power < .99; return `<div class="l ${off ? 'off' : ''}"><i ${img(b.k)}></i><div><b>${B.name}${GROUP[b.k] === 'arms' ? ' · Level '+W.level(b) : ''}</b><span class="${off || dark ? 'warn' : ''}">${b.made < 1 ? 'Under construction' : off ? 'Hit. Repairing' : dark ? 'Short of power' : B.power ? `Makes ${B.power} GW${B.burn ? `, burns ${B.burn} oil a day` : ''}` : b.k === 'air' ? (mine ? `${Object.values(b.w || {}).reduce((a, n) => a + n, 0)} ready, ${W.held(b)} of ${W.ROOM} places used` : 'Aircraft are based here') : b.k === 'radar' ? 'Watching the sky' : b.k === 'space' ? `${W.R[p.o].sats.length} satellites in orbit` : b.k === 'base' ? `${Math.floor(b.n + .001)} of 4 launchers ready` : b.k === 'shield' ? `${Math.floor(b.n)} of 6 interceptors ready` : B.make ? `Makes ${Object.entries(B.make).map(([k, v]) => v * (RICH[k].includes(p.n) ? 2 : 1) + ' ' + NM[k]).join()} a day` : `Uses ${B.draw} GW`}</span></div>${mine && (b.k === 'air' || b.k === 'space') && b.made >= 1 ? `<button data-field="${j}">Open</button>` : ''}${mine && GROUP[b.k] === 'arms' && W.live(b) && W.level(b) < 3 ? `<button data-upgrade="${j}" ${b.up || !W.can(me,W.upgradeCost(b)) ? 'disabled' : ''}>${b.up ? 'Upgrading' : 'Upgrade · ' + W.upgradeCost(b).m + ' funds'}</button>` : ''}${mine && b.k === 'base' && W.live(b) ? `<button data-launchers="${j}">Missile command</button>` : ''}${mine ? `<button data-scrap="${j}" class="x" aria-label="Remove ${B.name}"><svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg></button>` : foe(p.o, me) ? `<button data-hit="${j}">Strike</button>` : ''}${b.made < 1 ? `<u data-mk="${j}"></u>` : ''}</div>`; };
    if (!mine) return head + `<div class="sb">${foe(p.o,me) ? `<button class="main" data-province-strike="${i}">Plan province strike</button>` : ''}${p.b.map(plant).join('') || '<p class="note">Nothing built here.</p>'}<p class="note">${foe(p.o, me) ? `March an army to the ${p.t === 'city' ? 'city' : 'town'} to take it, factories included.` : pal(p.o, me) ? 'Allied land.' : 'At peace. Military positions are hidden until detected.'}</p>${!pal(p.o,me) && !foe(p.o,me) ? `<button data-declare="${p.o}">Declare war</button>` : ''}</div>`;
    const cities = W.cities(me), row = `<div class="row" aria-label="Your cities">${cities.map(c => `<button data-place="${c}" class="${c === i ? 'on' : ''}">${esc(name(c))}<small>${P[c].q.length ? P[c].q.length + ' in line' : 'Idle'}</small></button>`).join('')}</div>`, now_ = p.q[0], line = `<div class="line ${now_ ? '' : 'idle'}"><div class="job">${now_ ? `<i class="ghost" style="--m:${Sprites.css(now_)}"></i><i class="done" style="background-image:${Sprites.css(now_)}"></i>` : ''}</div><div class="jobt"><b>${now_ ? esc(UNIT[now_].name) : 'The line is empty'}</b><span>${now_ ? (winged(UNIT[now_]) && p.qt >= 1 ? 'Waiting for an open airport slot' : 'In production') : 'Pick a unit below to start building'}</span></div><div class="q">${p.q.map((id, j) => `<button data-undo="${j}" aria-label="Cancel ${esc(UNIT[id].name)}" title="Tap to cancel" style="background-image:${Sprites.css(id)}"></button>`).join('')}</div></div>`;
    const card = (u, sub) => { const k = W.cost(u), need = !R.done.has(u.id) ? 'Research in the Tree' : !W.lines(i,u) ? BUILD[W.factory(u)].name + ' · level ' + W.tech(u) : !testMode && p.metal < W.metalCost(u) ? W.metalCost(u) + ' metal delivered here' : winged(u) && !W.localAirfield(i) ? 'Working airport in this province' : '';
      return `<button ${need ? 'disabled' : ''} class="c ${W.can(me, k) ? '' : 'poor'}" data-buy="${u.id}"><i ${img(u.id)}></i><div><b>Produce ${esc(u.name)}</b><span>${need ? "Needs " + need : sub}</span>${cost(k)}</div></button>`; };
    const special = Object.values(SPECIAL).filter(u=>(!winged(u) || !R.done.has(u.id)) && p.b.some(b=>b.k===W.factory(u)));
    const specialist = special.length ? `<h4>Reconnaissance and naval production</h4><div class="g2">${special.map(u => R.done.has(u.id) ? card(u,u.role) : `<button class="c" data-special="${u.id}" ${R.work ? 'disabled' : ''}><i ${img(u.id)}></i><div><b>Research ${esc(u.name)}</b><span>${esc(u.role)} · Requires level ${W.tech(u)}</span>${cost(W.fee(u))}</div></button>`).join('')}</div>` : '';
    const free = W.slots(i) - p.b.length;
    const powerMargin = free ? W.powerAfter(me,'farm') : 0;
    const building = k => {
      const B = BUILD[k], duration = W.buildSeconds(k,me);
      return `<button class="c" data-add="${k}" ${!free || !W.can(me,B.cost) ? 'disabled' : ''}><i ${img(k)}></i><div><b>Build ${B.name}</b><span>${duration ? duration+' s' : 'Instant'}${B.draw ? ' · '+B.draw+' GW' : ''}${B.draw && powerMargin<B.draw ? ' · Power shortfall' : ''}</span>${cost(B.cost)}</div></button>`;
    };
    const catalog = Object.values(UNIT);
    const researched = catalog.filter(u => R.done.has(u.id));
    const aircraft = researched.filter(winged);
    const introduction = catalog.find(u => u.c === 'ftr' && slot(me,u.id) && !slot(me,u.id).prev);
    const planes = aircraft.length ? aircraft : introduction ? [introduction] : [];
    const groups = {
      Air: ['airworks','air', ...planes.map(u=>u.id)],
      Industry: ['farm','steel','hub','oil','fab','solar','gas','nuclear'],
      Forces: ['arms','armorworks','missileworks', ...(W.port(i) ? ['dockyard'] : []), ...(L ? researched.filter(u=>!winged(u) && !u.naval).map(u=>u.id) : [])],
      Defence: ['base','shield','radar','data','space'],
      Report: []
    };
    const tabs = Object.keys(groups).map(t=>`<button data-province-tab="${t}" aria-pressed="${provinceTab===t}">${t}</button>`).join('');
    const choices = groups[provinceTab].map(id=>{
      const label = BUILD[id]?.name || UNIT[id].name;
      const shortName = winged(UNIT[id] || {}) ? label.split(' ')[0] : label;
      return `<button class="assetTile" data-inspect="${id}" aria-label="${esc(label)}" aria-pressed="${provinceItem===id}"><i ${img(id)}></i><b>${esc(shortName)}</b></button>`;
    }).join('');
    const detail = groups[provinceTab].includes(provinceItem) ? BUILD[provinceItem] ? building(provinceItem) : card(UNIT[provinceItem],CLASS[UNIT[provinceItem].c].name) : '';
    return head + `<nav class="districtTabs" aria-label="Province orders">${tabs}</nav><div class="sb districtBody">
      ${now_ ? line : ''}
      ${choices ? `<div class="assetGrid">${choices}</div>` : ''}
      ${detail ? `<div class="assetDetail">${detail}</div>` : ''}
      ${provinceTab === 'Forces' ? specialist : ''}
      ${provinceTab === 'Defence' ? `
      <div class="l netl ${p.nt >= 1 ? 'on' : ''}"><svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path class="ln" d="M3 8a9 9 0 0 1 18 0M3 8v12M21 8v12M3 12h18M3 16h18M7.500 4v16M12 2.500V20M16.500 4v16"/></svg><div><b>Anti-drone nets</b><span>${p.nt >= 1 ? 'Up. 9 in 10 drones miss trucks here' : p.nt > 0 ? `Going up, ${Math.round(p.nt * 100)}%` : 'Cover the roads so FPV drones miss trucks and new planes'}</span></div>${p.nt > 0 ? '' : `<button data-net ${W.can(me, W.netCost) ? '' : 'disabled'}>${cost(W.netCost)}</button>`}</div>
      ` : ''}
      ${provinceTab === 'Report' ? `<p>${report}</p>${row}${L && e.power < .99 ? `<p class="warn">Factories at ${Math.round(e.pw.arms * 100)}% power.</p>` : ''}
      ${p.b.length ? `<h4>Standing here</h4><div class="own">${p.b.map(plant).join('')}</div>` : ''}` : ''}
    </div>`;

  }
  const orderPaths = {
    move:'M4 20 19 5m-10 0h10v10', attack:'M12 2v4m0 12v4M2 12h4m12 0h4M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0z',
    route:'M4 18h6a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h10m-3-3 3 3-3 3',
    split:'M12 21v-6L5 8V4m-3 3 3-3 3 3m4 8 7-7V4m-3 3 3-3 3 3',
    stop:'M6 6h12v12H6z', attach:'M12 5v14M5 12h14', set:'m4 12 5 5L20 6', undo:'M9 5 4 10l5 5M5 10h9a5 5 0 0 1 0 10', cancel:'m6 6 12 12M18 6 6 18'
  };
  const orderIcon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${orderPaths[key]}"/></svg>`;
  /* health is what is left of the strongest the army has been; the map keeps no damage between battles */
  const health = a => { const pk = a.pk ||= {}; let n = 0, m = 0; for (const [id, k] of a.units) { pk[id] = Math.max(pk[id] || 0, k); n += k; m += pk[id]; } return m ? n / m : 1; };
  const chev = r => `<span class="rk r${r}" title="${['Recruit', 'Veteran', 'Elite'][r - 1]}">${'<svg viewBox="0 0 12 6"><path d="M1 5 6 1l5 4"/></svg>'.repeat(r)}</span>`;
  const power = a => Math.round(a.units.reduce((t, [id, n]) => { const u = UNIT[id], c = CLASS[u.c]; return t + (c ? Math.max(...Object.values(c.atk)) * u.q * n : 0); }, 0) * (1 + .1 * (W.rank(a) - 1)));
  const placeOf = a => { const z = W.zoneNear(a.x, a.y); return z >= 0 ? name(Z[z].p) : 'At sea'; };
  function unitCard(a, id, n) {
    const u = UNIT[id], c = CLASS[u.c], h = Math.min(1, n / (a.pk?.[id] || n)), beat = BEATS[u.c] || [], fear = FEARS[u.c] || [];
    return `<div class="uc" title="${esc(c ? c.tip : u.role || '')}"><i ${img(id)}></i><b>${esc(u.name)}</b><span class="n">×${n}</span><span class="hp"><i style="width:${Math.round(h * 100)}%" class="${h < .4 ? 'lo' : h < .75 ? 'mid' : ''}"></i></span>
      <span class="st">${c ? `<em>HP ${Math.round(c.hp * u.q)}</em><em>ATK ${(Math.max(...Object.values(c.atk)) * u.q).toFixed(1)}</em>` : ''}</span>
      <span class="vs">${beat.length ? `<span class="good">${beat.filter(k => CLASS[k] || GL[k]).slice(0, 3).map(k => nato(k, false)).join('')}</span>` : '<small>Support</small>'}${fear.length ? `<span class="bad">${fear.slice(0, 3).map(k => nato(k, true)).join('')}</span>` : ''}</span></div>`;
  }
  let rosterArmy = null;
  function armyH() {
    const a = sel; if (!a || a.dead) return null; const mine = a.side === me, left = a.path && Math.round(W.eta(a, [[a.x, a.y], ...a.path]));
    if (!mine && !W.vis(a)) return null; const hp = health(a), r = W.rank(a), join = a.to && !a.to.dead && a.path ? ` · joining ${esc(a.to.name)}` : '';
    const info = a.rout > 0 ? 'Falling back' : a.fight ? 'In battle' : a.dry > 3 ? 'Low supply' : a.path ? 'Arrives in ' + travelTime(left) + join : 'Standing by';
    const orders = command === 'route' ? `<button data-order="set" ${stops.length ? '' : 'disabled'}>${orderIcon('set')}Set route (${stops.length})</button><button data-order="undo">${orderIcon('undo')}Undo</button><button data-order="move">${orderIcon('cancel')}Cancel</button>` :
      `<button data-order="move" aria-pressed="${command === 'move'}">${orderIcon('move')}Send</button><button data-order="attack" aria-pressed="${command === 'attack'}">${orderIcon('attack')}Attack</button><button data-order="attach" aria-pressed="${command === 'attach'}">${orderIcon('attach')}Attach</button><button data-order="route">${orderIcon('route')}Route</button><button data-act="split">${orderIcon('split')}Split</button><button data-act="stop" ${a.path && !a.rout ? '' : 'disabled'}>${orderIcon('stop')}Stop</button>`;
    const help = command === 'route' ? 'Tap waypoints in order, then set the route.' : command === 'attack' ? 'Choose a detected army or foreign territory.' : command === 'attach' ? 'Tap one of your armies. This one marches to where it is going and joins it.' : '';
    return `<div class="unitHead"><i ${img(lead(a))}></i><div><b>${esc(a.name)} ${chev(r)}</b><small>${mine ? info : SIDE[a.side].name} · ${esc(placeOf(a))}</small></div>${X}</div>
      <div class="stats"><span><small>Units</small><b>${W.size(a)}</b></span><span><small>Attack</small><b>${power(a)}</b></span><span><small>Health</small><b class="${hp < .5 ? 'warn' : ''}">${Math.round(hp * 100)}%</b></span><span><small>Rank</small><b>${['Recruit', 'Veteran', 'Elite'][r - 1]}</b></span></div>
      <div class="ucs">${a.units.map(([id, n]) => unitCard(a, id, n)).join('')}</div>
      <div class="orders">${mine ? orders + (W.mobileLauncher(a) ? `<button data-act="missiles" ${a.path || a.fight || a.deployAt > W.t ? "disabled" : ""}>Missiles</button>` : "") : foe(a.side, me) ? '<button data-act="aim">Plan a strike</button>' : `<button data-declare="${a.side}">Declare war</button>`}</div>
      ${mine ? `<small class="help">${help}</small>` : ''}`;
  }
  /* every army of yours: tap one to select it */
  function troopsH() {
    const L = W.armies.filter(a => a.side === me).sort((a, b) => !!b.fight - !!a.fight || W.size(b) - W.size(a));
    const row = a => { const hp = health(a), left = a.path && W.eta(a, [[a.x, a.y], ...a.path]); return `<button class="tr" data-troop="${a.id}"><i ${img(lead(a))}></i><div><b>${esc(a.name)} ${chev(W.rank(a))}</b><small>${esc(placeOf(a))} · ${W.size(a)} units${a.fight ? ' · <span class="warn">In battle</span>' : a.path ? ' · ' + travelTime(left) + ' to arrive' : ''}</small><span class="hp"><i style="width:${Math.round(hp * 100)}%" class="${hp < .4 ? 'lo' : hp < .75 ? 'mid' : ''}"></i></span></div></button>`; };
    return `<div class="sh"><div><h3>Troops</h3><p>${L.length} armies, ${L.reduce((t, a) => t + W.size(a), 0)} units</p></div>${X}</div><div class="sb troops">${L.map(row).join('') || '<p class="note">No armies. Produce units in a city.</p>'}</div>`;
  }

  /* ---------- strike planner */
  function target(T) { plan.T = T; plan.mix = Object.fromEntries(W.suggest(me, T)); mode = 'strike'; sel = null; dirty = true; sheet(); }
  const mixL = () => Object.entries(plan.mix).filter(q => q[1] > 0), arms = () => Object.values(UNIT).filter(u => u.s && W.R[me].done.has(u.id)).sort((a, b) => (a.s.kind === 'drone' ? 0 : a.s.km) - (b.s.kind === 'drone' ? 0 : b.s.km));
  let best = {}, exp = {}, strikeSource = null; function strikeH() {
    const T = plan.T, S = W.R[me].stock; if (T && (T.a ? T.a.dead || !W.vis(T.a) || !foe(T.a.side, me) : (T.b && !P[T.p].b.includes(T.b)) || !foe(P[T.p].o, me))) plan.T = null; const dead = !plan.T;
    if (dead) { const T0 = performance.now(); if (!best.L || best.me !== me || T0 - best.t > 2500) { const L = []; P.forEach((p, i) => { if (foe(p.o, me)) p.b.forEach(b => { if (!W.live(b)) return; const t = { p: i, b }, n = Object.keys(S).reduce((q, id) => q + W.ready(me, id, t, strikeSource).n, 0); if (n) L.push([(BUILD[b.k].power || 0) + (b.k === 'base' ? 4 : b.k === 'arms' ? 3 : 1), i, b, n]); }); }); L.sort((a, b) => b[0] - a[0]); const top = L.slice(0, 16).map(q => { const t = { p: q[1], b: q[2] }, m = W.suggest(me, t); q[4] = m.length ? W.expect(t, m, me, 14).dmg * 1.1 : 0; q[0] *= .15 + Math.min(1, q[4] / 32); return q; }).sort((a, b) => b[0] - a[0]); best = { L: top, me, t: T0 }; } const L = best.L.filter(([, i, b]) => P[i].b.includes(b) && foe(P[i].o, me)); return `<div class="sh"><div><h3>Plan a strike</h3><p>Tap an enemy province, army, convoy or building on the map</p></div>${X}</div><div class="sb">${L.length ? '<h4>Best targets in range</h4>' : '<p class="note">No target in range with what you have in stock. Build more missiles, or put a missile base closer to the front.</p>'}${L.slice(0, 6).map(([, i, b, , dm]) => `<button class="l" data-t="${i},${P[i].b.indexOf(b)}"><i ${img(b.k)}></i><div><b>${BUILD[b.k].name}</b><span>${esc(name(i))}, ${SIDE[P[i].o].name}${BUILD[b.k].power ? `, ${BUILD[b.k].power} GW` : ''}. ${dm >= b.hp ? 'You can destroy it' : dm > b.hp - 40 ? 'You can knock it out' : 'Well guarded'}</span></div><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7-1.500-1.500L13 12 7.500 6.500z"/></svg></button>`).join('')}</div>`; }
    const nm = T.a ? T.a.name : T.b ? BUILD[T.b.k].name : name(T.p), wh = T.a ? `${W.size(T.a)} units, ${SIDE[T.a.side].name}` : `${name(T.p)}, ${SIDE[P[T.p].o].name}`; let any = 0; const rows = arms().map(u => { const r = W.ready(me, u.id, T, strikeSource), have = S[u.id] || 0; let n = plan.mix[u.id] = Math.min(plan.mix[u.id] || 0, r.n); any += n; const far = r.near === null, k = W.cost(u); return `<div class="l ${far ? 'off' : ''} ${plan.ring === u.id ? 'on' : ''}" data-ring="${u.id}"><i ${img(u.id)}></i><div><b>${esc(u.name)}</b><span class="${far && have ? 'warn' : ''}">${far ? `Out of range (${num(u.s.km)} km)` : !have ? 'None in stock' : `${have} in stock, ${u.s.kind === 'drone' ? 'launches anywhere' : r.tubes + ' launcher' + (r.tubes === 1 ? '' : 's') + ' ready'}`}</span></div>${have || far ? `<div class="st"><button data-step="${u.id},-1" ${n ? '' : 'disabled'} aria-label="Fewer ${esc(u.name)}">−</button><b>${n}</b><button data-step="${u.id},1" ${n < r.n ? '' : 'disabled'} aria-label="More ${esc(u.name)}">+</button></div>` : `<button data-make="${u.id}" ${W.can(me, k) ? '' : 'disabled'}>Build one</button>`}</div>`; }).join('');
    const M = mixL(), q = M.length ? (() => { const [x, y] = W.spot(T), gN = W.cover(x, y, me).reduce((s, c) => s + Math.floor(c.n), 0), key = JSON.stringify([M, gN, T.a?.id, T.p]); if (exp.key !== key) exp = { key, ...W.expect(T, M, me) }; return exp; })() : null, hp = T.b ? T.b.hp : 0;
    return `<div class="sh"><div><h3>${esc(nm)}</h3><p>${esc(wh)}</p></div><button data-back>Change</button>${X}</div><div class="tgt" style="background-image:${Sprites.css(T.b ? T.b.k : T.a ? lead(T.a) : 'city0')}"><i></i></div><div class="sb">${rows}</div><div class="sum">${q ? `<div><b>About ${Math.round(q.hit)} of ${q.of} get through</b><p class="note">${q.guard ? `${q.guard} interceptors guard it. ` : 'No air defence there. '}${T.b ? (q.dmg * 1.1 >= hp ? 'Likely destroys it.' : q.dmg * 1.1 > hp - 40 ? 'Likely knocks it out for repairs.' : 'Too weak to stop it.') : T.a ? `Around ${Math.max(0, Math.round(q.dmg / 18))} units lost.` : P[T.p].b.length ? `Damage shared across ${P[T.p].b.length} installations.` : 'No installations to damage.'}</p></div>` : '<p class="note">Add drones or missiles. Drones go in first, missiles land right behind them.</p>'}<button class="main" data-fire ${any ? '' : 'disabled'}>Launch ${any || ''}</button></div>`;
  }

  /* ---------- air command: pick an airport, pick planes, tap the map */
  let af = null, am = 'strike', amix = {}; const JOB = { strike: ['Strike', /bmb|drn|ftr/, 'Tap an enemy province, army, convoy or building'], cap: ['Patrol', /ftr|car/, 'Tap where the fighters should circle'], supply: ['Supply', /car/, 'Tap a cut-off army or another airport'], move: ['Move base', /./, 'Tap another airport of yours'] };
  const missionFit = u => u.radar ? am === 'cap' || am === 'move' : am === 'cap' ? u.c === 'ftr' : JOB[am][1].test(u.c);
  const fieldsMe = () => W.fields(me, 1), fld = () => { const L = fieldsMe(); return L.find(f => f.b === af) || (af = null, L.sort((a, b) => Object.keys(b.b.w).length * 400 - hyp(b.x - view.x, b.y - view.y) - Object.keys(a.b.w).length * 400 + hyp(a.x - view.x, a.y - view.y))[0]); };
  function airOpen(b) { af = b || null; const f = fld(); if (f) { af = f.b; fillMix(); } } const fillMix = () => { amix = {}; if (!af) return; let room = 4; for (const [id, n] of Object.entries(af.w || {}).sort((a, b) => (UNIT[b[0]].c === 'bmb') - (UNIT[a[0]].c === 'bmb'))) { const c = UNIT[id].c; if (!missionFit(UNIT[id]) || am === 'strike' && c === 'ftr' && room < 4) continue; const k = am === 'move' ? 0 : am === 'supply' ? 1 : Math.min(n, room); amix[id] = k; room -= k; } };
  const amixL = f => Object.entries(amix).map(([id, n]) => [id, Math.min(n, f.b.w[id] || 0)]).filter(q => q[1] > 0 && missionFit(UNIT[q[0]]));
  let cachedFields = [], airfieldKey = '';
  function fieldBadges(refresh) {
    if (refresh) {
      cachedFields = fieldsMe();
      const html = cachedFields.map((f,i) => `<button data-airfield="${i}" title="${esc(name(f.p))} airport" aria-label="Open ${esc(name(f.p))} airport">${nato('ftr',false)}<b>${Object.values(f.b.w).reduce((a,n)=>a+n,0)}</b></button>`).join('');
      if (html !== airfieldKey) { $('#airfields').innerHTML = html; airfieldKey = html; }
    }
    [...$('#airfields').children].forEach((el,i) => {
      const f = cachedFields[i]; if (!f) return;
      const x = sx(f.x), y = sy(f.y);
      el.hidden = !inView(x,y);
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    });
  }
  $('#airfields').onclick = e => {
    const button = e.target.closest('[data-airfield]'); if (!button) return;
    const field = cachedFields[button.dataset.airfield];
    if (mode === 'air' && (am === 'move' || am === 'supply') && fld()?.b !== field.b) return airTap(sx(field.x),sy(field.y));
    selectField(field.b);
  };
  function selectField(b) { am = 'strike'; airOpen(b); open('air'); }
  function airH() {
    const L = fieldsMe(), f = fld(), R = W.R[me], up = W.air.filter(q => q.s === me).reduce((a, q) => a + q.n, 0), pad = P.some(p => p.o === me && p.b.some(b => b.k === 'space' && W.live(b))), head = `<div class="sh"><div><h3>Air command</h3><p>${up ? `${up} aircraft in the air` : 'All aircraft on the ground'}</p></div>${X}</div>`;
    const sat = `<h4>Satellites</h4><div class="l satl"><i style='background-image:url(art/sat-t.svg)'></i><div><b>${R.sats.length} of 3 in orbit</b><span>${R.sats.length ? `Each pass shows hidden armies and adds 20% to strikes. Oldest lasts ${Math.ceil(W.satLeft(R.sats[0]) / DAY)} more days` : pad ? 'Shows hidden armies as it passes over' : 'Build a launch site in a city first'}</span></div>${pad && R.sats.length < 3 ? `<button data-orbit ${W.can(me, W.satCost) ? '' : 'disabled'}>Launch</button>` : ''}</div>`;
    if (!f) return head + `<div class="sb"><p class="note">Build an airport in the same province as your aircraft factory.</p>${sat}</div>`; const live = W.live(f.b), W_ = Object.entries(f.b.w).filter(([id]) => missionFit(UNIT[id])), come = W.cars.filter(c => c.b === f.b).length;
    return head + `<div class="row">${L.map(q => `<button data-af="${q.p},${P[q.p].b.indexOf(q.b)}" class="${q.b === f.b ? 'on' : ''}">${esc(name(q.p))}<small>${Object.values(q.b.w).reduce((a, n) => a + n, 0)} ready</small></button>`).join('')}</div><div class="sb"><div class="seg">${Object.entries(JOB).map(([k, j]) => `<button data-am="${k}" class="${am === k ? 'on' : ''}">${j[0]}</button>`).join('')}</div><p class="note ${live ? '' : 'warn'}">${live ? JOB[am][2] : 'This airport is damaged. Nothing can take off until it is repaired'}.</p>${W_.map(([id, n]) => { const u = UNIT[id], k = Math.min(amix[id] || 0, n); return `<div class="l"><i ${img(id)}></i><div><b>${esc(u.name)}</b><span>${n} ready, game radius ${num(reachKm(u))} km${STEALTH.has(id) ? ', stealth' : ''}</span></div><div class="st"><button data-astep="${id},-1" ${k ? '' : 'disabled'} aria-label="Fewer ${esc(u.name)}">−</button><b>${k}</b><button data-astep="${id},1" ${k < n ? '' : 'disabled'} aria-label="More ${esc(u.name)}">+</button></div></div>`; }).join('') || `<p class="note">No ${{ strike: 'strike aircraft', cap: 'fighters', supply: 'cargo planes', move: 'aircraft' }[am]} ready here.</p>`}${f.b.r.length ? `<h4>Rearming${f.b.sup > 0 ? ', twice as fast after a supply flight' : ''}</h4>${f.b.r.map(r => `<div class="l small"><i ${img(r.id)}></i><div><b>${r.n} × ${esc(UNIT[r.id].name)}</b><span>Ready in ${Math.ceil(r.t / (f.b.sup > 0 ? 2 : 1))} s</span></div></div>`).join('')}` : ''}${come ? `<p class="note">${come} new aircraft on the road from the factory.</p>` : ''}${sat}<p class="note">Fighters take off by themselves when radar finds an intruder. Cargo planes feed cut-off armies by themselves.</p></div>`;
  }
  function airDraw(T) {
    const f = fld(); if (!f) return; const L = amixL(f), x0 = sx(f.x), y0 = sy(f.y); og.strokeStyle = '#fff'; og.lineWidth = 2; og.beginPath(); og.arc(x0, y0, 24, 0, 7); og.stroke(); const radii = (L.length ? L : Object.entries(f.b.w)).map(q => reachKm(UNIT[q[0]]));
    if (radii.length) { og.lineWidth = 2.5; og.strokeStyle = '#84e6ff'; og.setLineDash([8, 7]); ringOf(f.x, f.y, Math.min(...radii)); og.stroke(); og.setLineDash([]); }
    if (am === 'strike') P.forEach((p, i) => { if (foe(p.o, me)) p.b.forEach((b, j) => { const [a, c] = W.bpos(i, j), x = sx(a), y = sy(c); if (!inView(x, y)) return; og.strokeStyle = '#ff5a47'; og.lineWidth = 2; og.beginPath(); og.arc(x, y, Math.min(21, 9 + view.s * 3), 0, 7); og.stroke(); }); }); else if (am !== 'cap') for (const q of fieldsMe()) if (q.b !== f.b) { og.strokeStyle = '#8fd3ae'; og.lineWidth = 2; og.beginPath(); og.arc(sx(q.x), sy(q.y), 18, 0, 7); og.stroke(); }
  }
  let selectedFlight = null, flightOrder = null;
  const flightButtons = new Map();
  function flightBadges() {
    const current = new Set();
    for (const f of W.air) {
      if (f.s!==me || f.gone || f.up<0 || !f.n || !inView(sx(f.x),sy(f.y))) continue;
      current.add(f);
      let button=flightButtons.get(f);
      if (!button) {
        button=el('button','flight-badge',`${nato('ftr',false)}<b></b>`);
        button.title='Open flight orders';
        button.onclick=()=>{ selectedFlight=f; flightOrder=null; open('flight'); };
        flightButtons.set(f,button);
        $('#flights').append(button);
      }
      button.lastElementChild.textContent=f.n;
      button.setAttribute('aria-label',`Select ${f.n} ${f.u.name} in flight`);
      button.classList.toggle('picked', f===selectedFlight && mode==='flight');
      button.style.transform=`translate(${sx(f.x)}px,${sy(f.y)}px) translate(-50%,-50%)`;
    }
    for (const [f,button] of flightButtons) if (!current.has(f)) { button.remove(); flightButtons.delete(f); }
  }
  function flightH() {
    const f=selectedFlight;
    if (!f || f.gone || !W.air.includes(f)) return null;
    const strike = ['ftr','bmb','drn'].includes(f.u.c), patrol = f.u.c==='ftr'||f.u.radar;
    return `<div class="sh"><div><h3>${f.n} × ${esc(f.u.name)}</h3><p>${flightOrder ? (flightOrder==='cap' ? 'Tap a new patrol point' : 'Tap an enemy province or detected stack') : f.st==='back' ? 'Returning to base' : f.k==='cap' ? 'Patrol mission' : 'In flight'}</p></div>${X}</div><div class="sb"><div class="seg">
      ${patrol ? '<button data-flight-order="cap">Reroute patrol</button>' : ''}
      ${strike ? '<button data-flight-order="strike">Change strike target</button>' : ''}
      <button data-flight-order="return">Return to base</button></div><p class="note">New targets must be within ${num(reachKm(f.u))} km of the takeoff point.</p></div>`;
  }
  function provinceAt(X,Y) {
    const center=P.findIndex(p=>hyp(sx(p.x)-X,sy(p.y)-Y)<28);
    return center>=0 ? center : Z[W.zoneNear(wx(X),wy(Y))]?.p;
  }
  function rerouteTap(X,Y,a) {
    const f=selectedFlight;
    if (!f || !flightOrder) return;
    const p=provinceAt(X,Y), enemy=a || contactAt(X,Y);
    const T=flightOrder==='cap' ? {x:wx(X),y:wy(Y)} : enemy && foe(enemy.side,me) ? {a:enemy} : {p};
    if (!W.reroute(me,f,flightOrder,T)) return toast('Choose a valid target within range.');
    flightOrder=null;
    sheet();
  }
  function airTap(X, Y, a) {
    const f = fld(); if (!f) return; const L = amixL(f); if (!L.length) return toast('Pick at least one plane first.'); const x = wx(X), y = wy(Y); let T = null, k = am;
    if (am === 'strike') {
      const convoy = W.cars.find(c => !c.gone && c.vis && foe(c.s,me) && hyp(sx(c.x)-X,sy(c.y)-Y)<22);
      if (convoy) T = {convoy};
      if (!a && !T) a = contactAt(X,Y) || W.armies.filter(q => foe(q.side, me) && W.vis(q) && hyp(sx(q.x) - X, sy(q.y) - Y) < 34)[0];
      if (a && !pal(a.side,me) && W.vis(a) && !foe(a.side,me)) {
        if (!L.some(([id])=>W.inRange(f,id,a.x,a.y))) return toast('This contact is outside the selected aircraft range.');
        return askWar([a.side],()=>airTap(sx(a.x),sy(a.y),a));
      }
      if (a && foe(a.side, me) && W.vis(a)) T = { a }; else if (!T) { let d = 30; P.forEach((p, i) => { if (foe(p.o, me)) p.b.forEach((b, j) => { const [u, v] = W.bpos(i, j), h = hyp(sx(u) - X, sy(v) - Y); if (h < d) { d = h; T = { p: i, b }; } }); }); } if (!T) {
        const p=provinceAt(X,Y);
        if (p!==undefined && foe(P[p].o,me)) T={p};
      }
      if (!T) return toast('Tap an enemy province, army, convoy or highlighted building.'); }
    else if (am === 'cap') T = { x, y }; else { const q = fieldsMe().filter(q => q.b !== f.b && hyp(sx(q.x) - X, sy(q.y) - Y) < 34)[0]; if (am === 'supply' && a && a.side === me) { T = { a }; k = 'drop'; } else if (q) { T = { x: q.x, y: q.y, b2: q.b }; k = am === 'supply' ? 'haul' : 'ferry'; } else return toast(am === 'supply' ? 'Tap one of your armies or another airport.' : 'Tap another airport of yours.'); }
    if (k === 'ferry') { const room = W.ROOM - W.held(T.b2), all = L.reduce((q, l) => q + l[1], 0); if (room < all) return toast(`Only ${room} free places there.`); } if (W.R[me].o < 1) return toast('No oil left to fly.'); const n = W.sortie(me, f, L, k, T); if (!n) return toast(W.live(f.b) ? 'Out of range for these planes.' : 'This airport is damaged.'); acted = true; if (k === 'ferry') W.air.forEach(q => { if (q.home === f.b && q.T.b2 === T.b2 && q.k === 'ferry') { q.home = T.b2; q.st = 'back'; } }); toast(`${n} aircraft taking off from ${name(f.p)}.`, '', 2200); fillMix(); sheet();
  }

  /* ---------- cyber */
  let mark = 'R'; const why = (k, to) => ({ intel: W.R[me].e.data ? 'Data centre online' : 'Requires a working data centre', grid: `Makes ${Math.round(W.R[to].e.make)} GW, needs ${W.R[to].e.use}`, steal: W.R[me].work ? `Speeds up ${UNIT[W.R[me].work].name}` : 'Start some research first' })[k] || '';
  const sectorMaps = new Map();
  function sectorMap(side) {
    if (sectorMaps.has(side)) return sectorMaps.get(side);
    const p = P[W.at(CAPITAL[side])], w = 760, h = 340;
    const map = `<svg class="sectorMap" role="img" aria-label="${esc(LAND[side].name)} operational map" viewBox="${p.x-w/2} ${p.y-h/2} ${w} ${h}"><image href="base.jpg" width="${D.w}" height="${D.h}"/><circle cx="${p.x}" cy="${p.y}" r="8"/><text x="${p.x+15}" y="${p.y+5}">${esc(p.n)}</text></svg>`;
    sectorMaps.set(side,map); return map;
  }
  function cyberH() {
    if (!foe(mark, me)) mark = foes(me)[0]; if (!mark) return `<div class="sh"><div><h3>Cyber command</h3><p>Military records require a data centre and a wartime target.</p></div>${X}</div><div class="sb">${sectorMap(me)}</div>`; const R = W.R[me], T = W.R[mark], c = Math.ceil(R.cool / (1 + .35 * R.e.data)), live = k => P.reduce((n, p) => n + (p.o === mark ? p.b.filter(b => b.k === k && W.live(b)).length : 0), 0);
    return `<div class="sh"><div><h3>Cyber command</h3><p>${c ? `Team ready in ${c} s` : 'Your team is ready'}</p></div>${X}</div><div class="cy"><div class="cyl"><div class="seg scr">${foes(me).map(s => `<button data-mark="${s}" class="${s === mark ? 'on' : ''}"><span class="pip">${pip(s)}</span>${SIDE[s].name}</button>`).join('')}</div>${sectorMap(mark)}<dl><div><dt>Power</dt><dd class="${T.e.make < T.e.use ? 'warn' : ''}">${Math.round(T.e.make)} GW, needs ${T.e.use}</dd></div><div><dt>Air defence sites</dt><dd class="${T.fx.radar > 0 ? 'warn' : ''}">${T.fx.radar > 0 ? 'Weakened' : live('shield')}</dd></div><div><dt>Data centres</dt><dd>${live('data')}</dd></div><div><dt>Alert</dt><dd class="${T.alert > 1 ? 'warn' : ''}">${T.fx.shield > 0 ? 'Hardened' : T.alert > 1.5 ? 'High' : T.alert > .4 ? 'Raised' : 'Calm'}</dd></div></dl></div><div class="sb"><i class="cool"><u style="width:${Math.max(0, 100 - R.cool * 3.8)}%"></u></i>${Object.entries(HACK).map(([k, h]) => { const on = Math.ceil(W.R[k === 'shield' ? me : mark].fx[k] || 0), no = (k==='intel' && !R.e.data) || c || !W.can(me, h.cost) || k === 'steal' && !R.work; return `<button class="l ${on ? 'on' : ''}" data-hack="${k}" ${no ? 'disabled' : ''}><div><b>${h.name}</b><span>${on ? `<span class="warn">Active, ${on} s left</span>` : `${h.what}${h.sec ? ` for ${h.sec} s` : ''}. ${k === 'shield' ? '' : `<em class="od">${Math.round(hackOdds(T, k) * 100)}% chance</em> `}${why(k, mark)}`}</span></div>${cost(h.cost)}</button>`; }).join('')}<p class="note">Every try raises their alert, so the next hack is harder. A failed hack is traced and costs 10 s more. Data centres make your team ready sooner.</p></div></div>`;
  }

  /* ---------- economy: where it comes from, where it goes, what to do about it */
  let res = 'p'; const MAKES = { m: [], p: ['solar', 'gas', 'nuclear'], o: ['oil','hub'], c: ['fab','hub'] }, FIRST = [['', 'Share it'], ['arms', 'Arms'], ['fab', 'Industry'], ['def', 'Missiles']], sg = n => (n < 0 ? '−' : '+') + num(Math.abs(n));
  /* one side of the board: each block is joined to the bus by a line as thick as its share */
  const feed = (L, max, cl) => `<div class="feed ${cl}">${L.filter(q => q[1] || q[4]).map(([t, v, txt, pic, keep, bad]) => `<div class="fd ${bad ? 'bad' : ''}" style="--w:${Math.max(2, Math.round(Math.abs(v) / (max || 1) * 26))}px">${pic ? `<i style="background-image:${Sprites.css(pic)}"></i>` : ''}<div><b>${txt}</b><span>${t}</span></div></div>`).join('') || '<p class="note">Nothing yet</p>'}</div>`;
  function ecoH() {
    const R = W.R[me], e = R.e, all = []; P.forEach((p, i) => { if (p.o === me) p.b.forEach((b, j) => all.push([b, i, j])); }); const on = all.filter(q => W.live(q[0])), cnt = k => on.filter(q => q[0].k === k).length, land = Z.filter(z => z.o === me).length, city = P.filter(p => p.o === me && p.t === 'city').length, spare = e.make - e.use;
    const tile = (k, t, v, s, low) => `<button data-res="${k}" class="${res === k ? 'on' : ''} ${low ? 'low' : ''}"><span>${ico(k)}${t}</span><b>${v}</b><small>${s}</small></button>`; let L = [], U = [], big = '', say_ = '', bad = false, side = '';
    if (res === 'm') { const f = R.fx.bank > 0 ? .7 : 1, cm = 16 * (kind(me).city || 1), t = e.trib || 0; L = [['Base income', 170 * f, sg(170 * f)], [`${land} zones of land`, land * 1.1 * f, sg(land * 1.1 * f)], [`${city} cities`, city * cm * f, sg(city * cm * f)], ['Paid by allies you spared', t, sg(t)]]; big = [num(R.m), 'in the treasury']; bad = f < 1; say_ = bad ? 'Your banks are hacked. Income is down 30%.' : 'Take land and cities to earn more. A country you turn into an ally pays you 90 a day.'; U = [['a day, ready to spend', e.m, sg(e.m)]]; }
    if (res === 'p') { L = [...MAKES.p.map(k => [`${cnt(k)} × ${BUILD[k].name}`, k === 'gas' && R.o < 1 ? 0 : cnt(k) * BUILD[k].power, `${k === 'gas' && R.o < 1 ? 0 : cnt(k) * BUILD[k].power} GW`, k, cnt(k), k === 'gas' && R.o < 1]), ['City grids', city * (1 + (kind(me).grid || 0)), `${city * (1 + (kind(me).grid || 0))} GW`]]; U = [['arms', 'Production facilities'], ['fab', 'Resources and data', 'fab'], ['def', 'Bases, airports and air defence', 'shield']].map(([k, t, pic]) => [t + (e.pw[k] < .995 && e.by[k] ? `, at ${Math.round(e.pw[k] * 100)}%` : ''), e.by[k], `${num(e.by[k])} GW`, pic || k, 0, e.pw[k] < .995 && e.by[k]]); big = [`${num(e.make)} GW`, `made, ${num(e.use)} GW needed`]; bad = spare < 0; say_ = R.fx.grid > 0 ? 'Your grid is hacked. Output is down 30%.' : R.o < 1 && all.some(q => q[0].k === 'gas') ? 'No oil, so your gas plants are off.' : bad ? `You are ${num(-spare)} GW short. Everything that needs power slows down.` : `Everything runs, with ${num(spare)} GW to spare.`; side = `<h4>If power runs short, feed first</h4><div class="seg">${FIRST.map(([k, t]) => `<button data-first="${k}" class="${(R.first || '') === k ? 'on' : ''}">${t}</button>`).join('')}</div>`; }
    if (res === 'o' || res === 'c') { const k = res, raw = e['raw' + k] || 0, got = raw * e.pw.fab, b0 = k === 'o' ? 8 : 5, d = e[k] < -.5 ? R[k] / -e[k] : 0, q = MARKET[k][1], buy = W.quote(k), sell = W.quote(k, 1), pl = MAKES[k][0]; bad = !!d; L = [[`${cnt(pl)} × ${BUILD[pl].name}${cnt("hub") ? " + " + cnt("hub") + " hubs" : ""}${got < raw - .5 ? ', short of power' : ''}`, got, sg(got), pl, cnt(pl), got < raw - .5], [k === 'o' ? 'Small wells' : 'Small makers', b0, sg(b0)]]; U = k === 'o' && e.burn ? [['Burned by gas power plants', e.burn, sg(-e.burn), 'gas']] : []; U.push([e[k] < 0 ? 'a day, taken from the tank' : 'a day, into stock', e[k], sg(e[k]), '', 1, e[k] < 0]); big = [num(R[k]), `${NM[k]} in stock`]; say_ = d ? `Your ${NM[k]} runs out in ${d < 1 ? 'less than a day' : Math.round(d) + (Math.round(d) > 1 ? ' days' : ' day')}.` : k === 'o' ? 'Tanks, jets and rocket launchers need oil.' : 'Missiles, jets, drones and research need chips.';
      side = `<h4>World market</h4><div class="g2 mk"><button class="deal" data-trade="${k}" ${R.m < buy ? 'disabled' : ''}><b>Buy ${q}</b><span>${ico('m')}${buy}</span></button><button class="deal" data-trade="${k}" data-sell="1" ${R[k] < q ? 'disabled' : ''}><b>Sell ${q}</b><span>${ico('m')}${sell}</span></button></div><p class="note">${W.mk[k] > 1.12 ? 'Price is high right now. It settles after a while.' : W.mk[k] < .9 ? 'Price is low right now. It recovers after a while.' : 'Buying a lot pushes the price up.'}</p>`; }
    const mx = Math.max(1, ...L.map(q => q[1]), ...U.map(q => Math.abs(q[1]))), mine = all.filter(q => MAKES[res].includes(q[0].k)); if (MAKES[res].length) side += '<h4>Build more</h4><div class="g2">' + MAKES[res].map(k => { const i = W.site(me, k), B = BUILD[k]; return `<button class="c ${W.can(me, B.cost) ? '' : 'poor'}" data-quick="${k}" ${i < 0 ? 'disabled' : ''}><i ${img(k)}></i><div><b>${B.name}</b><span>${i < 0 ? 'No free plot left' : `Best site: ${esc(name(i))}${B.make && RICH[res].includes(name(i)) ? ', double output' : ''}`}</span>${cost(B.cost)}</div></button>`; }).join('') + '</div>';
    if (mine.length) side += `<h4>Your plants</h4><div class="own">${mine.map(([b, i]) => { const B = BUILD[b.k], off = b.made >= 1 && !W.live(b); return `<button class="l ${off ? 'off' : ''}" data-see="${i}"><i ${img(b.k)}></i><div><b>${esc(name(i))}</b><span class="${off ? 'warn' : ''}">${B.name}. ${b.made < 1 ? `Ready in ${Math.ceil((1 - b.made) * B.secs)} s` : off ? 'Hit, repairing' : B.power ? `${b.k === 'gas' && R.o < 1 ? 'Off, no oil' : B.power + ' GW'}` : `${B.make[res] * (RICH[res].includes(name(i)) ? 2 : 1)} a day`}</span></div></button>`; }).join('')}</div>`;
    return `<div class="sh"><div><h3>${{ m: 'Treasury', p: 'Power control', o: 'Oil supply', c: 'Chip supply' }[res]}</h3><p>Per day. One day is ${DAY} seconds</p></div>${X}</div><div class="sb"><div class="tiles">${tile('m', 'Money', num(R.m), sg(e.m) + ' a day')}${tile('p', 'Power', sg(spare), 'GW spare', spare < 0)}${tile('o', 'Oil', num(R.o), sg(e.o) + ' a day', e.o < 0 && R.o < 40)}${tile('c', 'Chips', num(R.c), sg(e.c) + ' a day')}</div><div class="board ${bad ? 'bad' : ''}">${feed(L, mx, 'in')}<div class="bus"><b>${big[0]}</b><span>${big[1]}</span></div>${feed(U, mx, 'out')}<p class="sayp">${say_}</p></div>${side}</div>`;
  }

  /* ---------- the war: who is close to giving up, and why */
  function warH() {
    const card = s => { const w = W.will(s), c = CAPITAL[s], own = s === me; return `<div class="wc"><div class="wh"><span class="pip">${pip(s)}</span><b>${SIDE[s].name}</b><strong class="${w.v < 35 ? 'warn' : ''}">${w.v}</strong></div><i class="wb" style="--c:${SIDE[s].col}"><u style="width:${w.v}%"></u></i><ul><li class="${w.cap ? 'hit' : ''}"><span>${c} ${w.cap ? 'lost' : 'held'}</span><b>${w.cap ? '−' + w.cap : `worth ${WILL.cap}`}</b></li><li class="${w.lost ? 'hit' : ''}"><span>${w.lost} of ${w.of} other home cities lost</span><b>${w.lost ? '−' + Math.round(w.city) : `worth ${Math.round(WILL.city / w.of)} each`}</b></li><li class="${w.army > 1 ? 'hit' : ''}"><span>Recent army losses</span><b>${w.army > .5 ? '−' + Math.round(w.army) : `worth up to ${WILL.army}`}</b></li><li class="${w.dark > 1 ? 'hit' : ''}"><span>Blackout</span><b>${w.dark > .5 ? '−' + Math.round(w.dark) : `worth up to ${WILL.dark}`}</b></li></ul>${own ? '' : `<button data-see="${W.at(c)}" data-far="1">Show ${c}</button>`}</div>`; };
    return `<div class="sh"><div><h3>Will to fight</h3><p>At 0 a country surrenders</p></div>${X}</div><div class="sb">${foes(me).map(card).join('')}<h4>You</h4>${card(me)}</div>`;
  }

  /* ---------- surrender and the end of the war */
  const dlg = $('#deal'); function peace(s) { shut(); if (watching) unwatch(); const n = Z.filter(z => z.o === s).length, a = W.armies.filter(q => q.side === s), u = a.reduce((t, q) => t + W.size(q), 0), b = P.reduce((t, p) => t + (p.o === s ? p.b.length : 0), 0); dlg.hidden = false; dlg.innerHTML = `<div class="dl"><span class="pip">${pip(s)}</span><h2>${SIDE[s].name} surrenders</h2><p>You decide what happens to it. The war is paused.</p><div class="opt"><button data-how="annex"><b>Annex it</b><span>Its last ${n} zones and ${b} plants become yours, but they are damaged. Its ${u} units go home.</span></button><button data-how="ally"><b>Make it an ally</b><span>It keeps its remaining land and ${u} units, fights for you and pays you 90 money a day. It hands back what it took from your allies.</span></button></div></div>`; dlg.querySelector('button').focus(); }
  function over(win, s) { shut(); if (watching) unwatch(); const L = Z.filter(z => z.o === me).length; dlg.hidden = false; dlg.innerHTML = `<div class="dl"><span class="pip">${pip(me)}</span><h2>${win ? 'You won the war' : 'You lost the war'}</h2><p>${win ? `Every enemy country has surrendered. The war ended on day ${Math.floor(W.t / DAY) + 1} and you hold ${L} zones.` : `Your will to fight ran out on day ${Math.floor(W.t / DAY) + 1}. Losing the capital and home cities hurts it most.`}</p><div class="act"><button class="main" data-new>New war</button><button data-look>Look at the map</button></div></div>`; dlg.querySelector('button').focus(); }
  dlg.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (confirmOrder) { const run = confirmOrder; confirmOrder = null; dlg.hidden = true; if ('confirm' in b.dataset) run(); return; } if (b.dataset.how) { dlg.hidden = true; W.settle(W.peace, b.dataset.how); } if ('look' in b.dataset) dlg.hidden = true; if ('new' in b.dataset) { dlg.hidden = true; menuOpen('home'); } };
  function fresh() { notices.length=0; unread=0; $('#infoCount').hidden=true; shut(); if (watching) unwatch(); af = null; best = {}; W.reset(); wb.forEach(b => b.remove()); wb.clear(); flips.length = bursts.length = shells.length = 0; W.load(D); P = W.P; Z = W.Z; best = {}; deploy(); geo = dirty = true; ALL.forEach(W.eco); seat(); look(HOME[me], vw < 860 ? 1.55 : 1.85); acted = false; }
  const the = s => (/^United/.test(SIDE[s].name) ? 'the ' : '') + SIDE[s].name;
  const deploy = () => W.deploy();

  box.onclick = e => {
    const b = e.target.closest('button,[data-ring]'); if (!b) return; const d = b.dataset; if (d.order) {
      if (d.order === 'set') return sendOrder(sel, stops);
      if (d.order === 'undo') stops.pop(); else { resetOrder(); command = d.order; }
      clearPreview(); return sheet();
    }
    if ('provinceStrike' in d) { strikeSource=null; return target({p:+d.provinceStrike}); }
    if (d.flightOrder) {
      if (d.flightOrder==='return') { W.reroute(me,selectedFlight,'return'); flightOrder=null; }
      else flightOrder=d.flightOrder;
      return sheet();
    }
    if (d.troop) { const a = W.armies.find(q => q.id === +d.troop); if (a) { fly(a.x, a.y, Math.max(view.s, 1.1)); pickA(a); } return; }
    if ('roster' in d) { rosterArmy = rosterArmy===sel ? null : sel; return sheet(); }
    if (d.provinceTab) { provinceTab = d.provinceTab; provinceItem = ''; return sheet(); }
    if (d.inspect) { provinceItem = provinceItem === d.inspect ? '' : d.inspect; sheet(); box.querySelector('.assetDetail')?.scrollIntoView({block:'nearest'}); return; }
    if (d.declare) return askWar([d.declare], () => sheet());

    if ('close' in d) return shut(); if ('wide' in d) { wide = !wide; dirty = true; return sheet(); } if (d.place) return openPlace(+d.place); if (d.res) res = d.res; if ('first' in d) { W.R[me].first = d.first || null; W.eco(me); } if (d.trade && W.trade(me, d.trade, !!d.sell)) toast(`${d.sell ? 'Sold' : 'Bought'} ${MARKET[d.trade][1]} ${NM[d.trade]}.`, 'good', 1800); if (d.quick) { const i = W.site(me, d.quick); if (i >= 0) W.build(me, i, d.quick) ? toast(`${BUILD[d.quick].name} started in ${name(i)}.`, 'good') : short(BUILD[d.quick].cost); dirty = true; } if (d.see) { const p = P[d.see]; const s1 = Math.max(view.s, 1.3); fly(p.x + (vw > 860 ? 190 / s1 : 0), p.y + (vw > 860 ? 0 : vh * .25 / s1), s1); if (d.far) return shut(); return openPlace(+d.see, false); }
    if (d.special) { if (!W.research(d.special,me)) short(W.fee(UNIT[d.special])); return sheet(); }
    if ('upgrade' in d) { if (W.upgrade(me,place,+d.upgrade)) bank(); return sheet(); }
    if ('launchers' in d) {
      const source = P[place].b[Number(d.launchers)];
      open('strike'); strikeSource = source; best = {}; return sheet();
    }
    if (d.act === 'missiles') {
      const source = sel;
      open('strike'); strikeSource = source; best = {}; return sheet();
    }
    if (d.buy && !W.buy(me, place, d.buy)) winged(UNIT[d.buy]) && !W.localAirfield(place) ? toast('Build a working airport in this province first.') : short(W.cost(UNIT[d.buy])); if (d.undo) W.cancel(me, place, +d.undo); if (d.add) { const shortage = BUILD[d.add].draw && W.powerAfter(me,d.add)<0;
      if (W.build(me, place, d.add)) { if (shortage) toast('Power shortfall. Build more generation to keep factories running at full speed.', 'bad'); bank(); dirty = true; } else short(BUILD[d.add].cost); } if (d.scrap) { W.scrap(me, place, +d.scrap); dirty = true; } if (d.hit) return target({ p: place, b: P[place].b[d.hit] });
    if (d.field !== undefined) { return selectField(P[place].b[d.field].k === 'air' ? P[place].b[d.field] : null); } if ('net' in d) W.net(me, place) ? toast(`Nets are going up around ${name(place)}.`, 'good') : short(W.netCost); if (d.am) { am = d.am; fillMix(); dirty = true; } if (d.af) { const [i, j] = d.af.split(','); af = P[i].b[j]; fillMix(); const [x, y] = W.bpos(+i, +j); fly(x + (vw > 860 ? 190 / view.s : 0), y + (vw > 860 ? 0 : vh * .22 / view.s), Math.max(view.s, .8)); } if (d.astep) { const [id, n] = d.astep.split(','); amix[id] = Math.max(0, (amix[id] || 0) + +n); } if ('orbit' in d) W.orbit(me) ? toast('Satellite in orbit.', 'good') : short(W.satCost); if (d.act === 'split') { resetOrder(); const n = W.split(sel); if (!n) toast('Too small to split.'); } if (d.act === 'stop' && !sel.rout) { if (sel.path) sel.deployAt = W.t+25; sel.path = sel.hunt = null; resetOrder(); bank(); } if (d.act === 'aim') return target({ a: sel });
    if (d.t) { const [i, j] = d.t.split(','); const p = P[i]; const s1 = Math.max(view.s, 1.3); fly(p.x + (vw > 860 ? 190 / s1 : 0), p.y + (vw > 860 ? 0 : vh * .25 / s1), s1); return target({ p: +i, b: p.b[j] }); } if ('back' in d) plan.T = null; if (d.ring) plan.ring = d.ring; if (d.step) { const [id, n] = d.step.split(','); plan.mix[id] = (plan.mix[id] || 0) + +n; plan.ring = id; }
    if (d.make) { const L = W.works(me).filter(i => W.lines(i, UNIT[d.make])).sort((x, y) => P[x].q.length / W.lines(x) - P[y].q.length / W.lines(y)); if (!L.length) return toast('Build or upgrade a missile factory first.'); if (W.buy(me, L[0], d.make)) toast(`${UNIT[d.make].name} ordered in ${name(L[0])}.`); else short(W.cost(UNIT[d.make])); }
    if ('fire' in d) { const n = W.strike(me, plan.T, mixL(), strikeSource); if (n) { toast(`${n} away. They land together in about ${Math.round(Math.max(...W.sky.filter(m => m.sal.s === me).map(m => m.dur - m.t)))} s.`); plan.T = null; } }
    if (d.mark) mark = d.mark; if (d.hack) { const r = W.hack(me, d.hack, mark), h = HACK[d.hack]; if (r===true && d.hack==='intel') { shut(); const p=P[W.at(CAPITAL[mark])]; fly(p.x,p.y,1.3); toast('Military records acquired · contacts visible for 12 s','good'); return; } if (r === true) toast(d.hack === 'shield' ? 'Your networks are hardened.' : `It worked. ${SIDE[mark].name}: ${h.what.replace('Their ', '').toLowerCase()}.`, 'good'); else if (r === false) toast(`${SIDE[mark].name} blocked the hack.`); } money(); sheet();
  };
  function short(c) { const k = Object.keys(c).find(k => W.R[me][k] < c[k]); toast(k ? `Not enough ${NM[k]}. ${{ m: 'Take more land or wait a moment.', o: 'Build an oil refinery.', c: 'Build a chip factory.' }[k]}` : 'The queue is full.'); }

  /* ---------- top bar */
  function money() { const R = W.R[me], e = R.e || W.eco(me), low = e.make < e.use; put($('#res'), `<button data-res="m" title="Money">${ico('m')}<b>${num(R.m)}</b><small>+${num(e.m)}</small></button><button data-res="p" title="Electricity: made / needed" class="${low ? 'low' : ''}">${ico('p')}<b>${num(e.make)}/${e.use}</b><small>GW</small><i><u style="width:${Math.min(100, e.use / (e.make || 1) * 100)}%"></u></i></button><button data-res="o" title="Oil" class="${R.o < 5 && e.o < 0 ? 'low' : ''}">${ico('o')}<b>${num(R.o)}</b><small>${e.o < 0 ? '−' : '+'}${num(Math.abs(e.o))}</small></button><button data-res="c" title="Chips">${ico('c')}<b>${num(R.c)}</b><small>+${num(e.c)}</small></button><button data-res="p" title="Food. Build farms to sustain larger armies. Zero food slows marches.">${ico('food')}<b>${num(R.food ?? 35)}</b><small>Food</small></button>`); }
  $('#res').onclick = e => { const b = e.target.closest('[data-res]'); if (!b) return; if (mode === 'eco' && res === b.dataset.res) return shut(); res = b.dataset.res; open('eco'); }; $('#fx').onclick = e => { if (e.target.closest('[data-power]')) { res='p'; return open('eco'); } if (e.target.closest('[data-war]')) mode === 'war' ? shut() : open('war'); };
  const FXI = { grid: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>', radar: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9h-2a7 7 0 1 1-7-7zm0 4a5 5 0 1 0 5 5h-2a3 3 0 1 1-3-3zm1 3 7-7 1.400 1.400-7 7z"/></svg>', bank: '<svg viewBox="0 0 24 24"><path d="M12 2 2 7v2h20V7zM4 11v7h3v-7zm6.500 0v7h3v-7zM17 11v7h3v-7zM2 20h20v2H2z"/></svg>', shield: '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.400 9.300 8 11 4.600-1.700 8-6 8-11V5zm-1.300 14-4-4 1.400-1.400 2.600 2.600 5.200-5.200 1.400 1.400z"/></svg>' };
  const FX = { grid: 'Power down 30%', radar: 'Radars half blind', bank: 'Banks frozen', shield: 'Networks hardened' };
  function status() { put($('#fx'), (W.R[me].e.power < .95 ? `<button data-power class="fxc bad gridAlert"><i class="fi">${FXI.grid}</i><em>Power short · factories ${Math.round(W.R[me].e.pw.arms * 100)}%</em><b>›</b></button>` : '') + [...foes(me), me].map(s => { const v = W.will(s).v; return v > 85 ? '' : `<button data-war class="wl" title="${SIDE[s].name}: will to fight" style="--c:${SIDE[s].col}"><span class="pip">${pip(s)}</span><em>${s === me ? 'You' : SIDE[s].name}</em><i><u style="width:${v}%"></u></i><b>${v}</b></button>`; }).join('') + ALL.flatMap(s => Object.keys(FX).filter(k => W.R[s].fx[k] > 0 && (k !== 'shield' || s === me)).map(k => { const t = W.R[s].fx[k], of = HACK[k]?.sec || t; return `<span class="fxc ${s === me && k !== 'shield' ? 'bad' : 'good'}"><i class="fi">${FXI[k]}</i><span class="pip">${pip(s)}</span><em>${FX[k]}</em><b>${Math.ceil(t)}s</b><u style="width:${Math.min(100, t / of * 100)}%"></u></span>`; })).join('')); }
  function tock() { const h = 9 + W.t * 24 / DAY; $('#time').textContent = `Day ${Math.floor(h / 24) + 1}, ${String(Math.floor(h % 24)).padStart(2, '0')}:00`; }
  $('#clock').onclick = e => { const b = e.target.closest('button'); if (!b) return; speed = +b.dataset.s; $$('#clock button').forEach(q => q.classList.toggle('on', q === b)); };
  function seat() { W.me = me; W.instant = testMode;
    if (testMode && !W.R[me].testFunded) { Object.assign(W.R[me], {m:50000,o:2000,c:2000,food:500,testFunded:true}); }
    fieldBadges(true); $('#flag').innerHTML = pip(me); $('#whoN').innerHTML = `${SIDE[me].name}`; $('#whoK').innerHTML = kindOf(me); W.lookNow(); document.documentElement.style.setProperty('--mine', SIDE[me].col); for (const [a, e] of tok) { e.classList.toggle('mine', a.side === me); face(a); } money(); }
  const HOME = CAPITAL; $('#who').onclick = () => { shut(); if (watching) unwatch(); menuOpen('home'); };

  /* ---------- battle screen */
  const BV = new BattleView($('#fCv'), $('#fLine')), PV = new BattleView($('#pCv'), $('#pLine')), whereF = f => f.p < 0 ? 'the open sea' : name(f.p);
  function watch(f) { watching = f; ghost = null; tip.hidden = true; const F = $('#fight'); F.hidden = false; F.style.setProperty('--a', SIDE[f.side[0]].col); F.style.setProperty('--b', SIDE[f.side[1]].col); $('#fTitle').textContent = `Battle for ${whereF(f)}`; $('#fA').textContent = SIDE[f.side[0]].name; $('#fB').textContent = SIDE[f.side[1]].name; const c = GROUND[f.f.ground]; BV.open(f.f, { cols: f.side.map(s => SIDE[s].col), intro: c.cover ? `${c.name}: the defender takes ${c.cover * 100}% less ground damage.` : 'Open ground, no cover.' }); cmd(); }
  const unwatch = () => { watching = null; BV.f = null; $('#fight').hidden = true; }; $('#fClose').onclick = unwatch; $('#fIr').onclick = e => { const on = $('#fight').classList.toggle('ir'); e.currentTarget.setAttribute('aria-pressed', on); };
  function tacs(mine, foeT, next, cd, attr) { return `<div class="tac">${Object.entries(TACTIC).map(([k, t]) => `<button data-${attr}="${k}" class="${k === mine ? 'on' : ''} ${t.beats === (next || foeT) ? 'win' : ''}" ${cd > 0 && k !== mine ? 'disabled' : ''}><b>${t.name}</b><span>${t.what}</span></button>`).join('')}</div>`; }
  function cmd() {
    const f = watching; if (!f) return; const i = f.side.indexOf(me), s = f.res; $('#fSub').textContent = s ? '' : [f.ways > 1 ? `Attack from ${f.ways} sides: +${Math.round(Math.min(.6, .2 * (f.ways - 1)) * 100)}% damage` : 'Attack from one side', ...f.list.map((L, j) => L.some(a => a.dry > 18) ? `${SIDE[f.side[j]].name} is out of supply` : '').filter(Boolean)].join('. ');
    if (s) return put($('#fCmd'), `<p><b>${s.w === i ? 'Victory.' : i < 0 ? `${SIDE[f.side[s.w]].name} won.` : 'Defeat.'}</b> ${i >= 0 ? `You have ${s.left[i]} of ${f.n[i]} units left. ` : ''}${s.away ? 'The losers fell back.' : 'The losers had nowhere to run.'}</p>`);
    if (i < 0) return put($('#fCmd'), '<p>You are watching. Send an army here to join in.</p>'); const T = f.f.tac, q = W.support(f), cd = k => Math.ceil(f.cd[k] || 0), E = TACTIC[T[1 - i]].name, e = Combat.edge({ tac: T }, i) > 1 ? 'You have the edge, +30% damage.' : Combat.edge({ tac: T }, 1 - i) > 1 ? 'They have the edge, +30% damage.' : 'Neither side has the edge.';
    const st = Object.entries(W.R[me].stock).some(([id, n]) => n > 0 && UNIT[id].s);
    put($('#fCmd'), `<div><h4>${f.next ? `Enemy: <b>${E}</b>, <b class="warn">switching to ${TACTIC[f.next.k].name} in ${Math.ceil(f.next.t)}</b>` : `Enemy: <b>${E}</b>. ${e}`}</h4>${tacs(T[i], T[1 - i], f.next && f.next.k, f.cd.tac, 'tac')}</div><div><h4>Call in support</h4><div class="sup"><button data-call="guns" ${q.guns && !cd('guns') ? '' : 'disabled'}><b>Barrage</b><span>${cd('guns') ? cd('guns') + ' s' : q.guns ? q.guns + ' guns near' : 'No guns near'}</span></button><button data-call="jets" ${q.jets && !cd('jets') ? '' : 'disabled'}><b>Air strike</b><span>${cd('jets') ? cd('jets') + ' s' : q.base ? `${q.base.n} planes from ${esc(name(q.base.f.p))}` : q.heli ? q.heli + ' helicopters near' : 'No aircraft in range'}</span></button><button data-call="out"><b>Fall back</b><span>Save your army</span></button></div></div>`);
  }
  $('#fCmd').onclick = e => { const b = e.target.closest('button'), f = watching; if (!b || !f || f.res) return; if (b.dataset.tac) W.tactic(f, b.dataset.tac); const c = b.dataset.call; if (c === 'out') { W.withdraw(f); return; } if (c) W.call(f, c); cmd(); };

  /* ---------- what the world tells us */
  const ours = s => s === me; W.on = (t, x) => {
    if (t==='made' && ours(P[x.p].o)) notice(`${UNIT[x.id].name} finished in ${name(x.p)}.`,'good',x.id,'Production complete');
    if (t==='fight' && x.list[1].some(a=>ours(a.side))) notice(`Under attack near ${whereF(x)}.`,'bad');
    if (t==='end' && x.side.includes(me)) {
      const i=x.side.indexOf(me), lost=Math.max(0,x.n[i]-x.res.left[i]);
      if (lost) notice(`${lost} units lost near ${whereF(x)}.`,'bad');
    }
    if (t==='casualties' && ours(x.a.side)) notice(`${x.a.name} lost ${x.lost} ${x.lost===1?'unit':'units'}.`,'bad');
    if (t==='report' && ours(x.foe)) notice(`Strike on ${x.name}. ${x.hit} of ${x.n} got through.`,'bad');
    if (t==='down' && ours(x.s)) notice(`${x.u.name} shot down.`,'bad');
    if (t === 'declare') { geo = dirty = true; best = {}; for (const a of tok.keys()) face(a); W.lookNow(); }
    else if (t === 'army') token(x); else if (t === 'size') { face(x); } else if (t === 'gone') { tok.get(x)?.remove(); tok.delete(x); if (sel === x) { if (x.into && !x.into.dead) sel = x.into; else shut(); } }
    else if (t === 'zone') { geo = dirty = true; flips.push({ z: x.z.i, t: 0 }); } else if (t === 'fall') { const n = name(x.p), c = P[x.p].t === 'city'; if (ours(x.side)) gain('city', c ? 30 : 15); if (ours(x.side)) toast(`${n} is yours${P[x.p].b.length ? ', with everything built there' : ''}.`, 'good'); else if (ours(x.was)) toast(`${SIDE[x.side].name} took ${n}.`, 'bad'); else if (c) toast(`${SIDE[x.side].name} took ${n}.`); }
    else if (t === 'won') { const w = BLOC[x.side] === BLOC[me]; gain(w ? 'won' : 'lost', w ? 600 : 60); over(w, x.s); } else if (t === 'peace') { gain('beat', 200); peace(x.s); } else if (t === 'yield') toast(`${SIDE[x.s].name} surrendered to ${SIDE[x.by].name}.`, pal(x.by, me) ? 'good' : 'bad', 7000);
    else if (t === 'settled') { geo = dirty = true; best = {}; if (x.to === me && foes(me).length) toast(x.how === 'annex' ? `${SIDE[x.s].name} is yours.` : `${SIDE[x.s].name} now fights on your side.`, 'good', 6000); }
    else if (t === 'fight') { const b = el('button', 'war-b' + (x.side.includes(me) ? ' me' : ''), `<i><u></u></i>${x.side.includes(me) ? 'Command' : 'Watch'}`); b.style.setProperty('--a', SIDE[x.side[0]].col); b.style.setProperty('--b', SIDE[x.side[1]].col); b.onclick = () => watch(x); $('#armies').append(b); wb.set(x, b); if (x.side[0] === me && !watching && x.list[0].includes(sel)) { shut(); watch(x); } else if (x.side.includes(me)) toast(x.side[1] === me ? `You are under attack near ${whereF(x)}.` : `Your army is attacking near ${whereF(x)}.`, x.side[1] === me ? 'bad' : ''); }
    else if (t === 'round') { if (watching === x.f) BV.play(x.shots, 1.25); } else if (t === 'call') { if (watching === x.f) { BV.blast(x.i); BV.say(`${x.k === 'guns' ? 'Barrage' : 'Air strike'} destroys ${x.n} unit${x.n === 1 ? '' : 's'}.`); } }
    else if (t === 'end') { wb.get(x)?.remove(); wb.delete(x); const i = x.side.indexOf(me); if (watching === x) { cmd(); if (i >= 0 && x.res.w === i) gain('fight', 20); } else if (i >= 0) x.res.w === i && gain('fight', 20), toast(x.res.w === i ? `Victory near ${whereF(x)}. ${x.res.left[i]} of ${x.n[i]} units left.` : `Defeat near ${whereF(x)}. ${x.res.left[i] ? `${x.res.left[i]} units fell back.` : 'The army is gone.'}`, x.res.w === i ? 'good' : 'bad'); }
    else if (t === 'impact') bursts.push({ ...x, t: 0 }); else if (t === 'shell') shells.push({ a: x.a.x, b: x.a.y, c: x.e.x, d: x.e.y, t: 0 }); else if (t === 'launch') { if (x.foe === me && x.s !== me) toast(`${x.n} incoming at ${x.name}!`, 'bad'); }
    else if (t === 'report') { dirty = true; if (x.s === me && x.broke) gain('hit', 12); if (x.s === me || x.foe === me) toast(`${x.name}: ${x.hit} of ${x.n} got through.${x.broke ? ' Destroyed.' : x.off ? ' Knocked out for repairs.' : ''}${x.lost ? ` ${x.lost} unit${x.lost > 1 ? 's' : ''} lost.` : ''}`, x.s === me ? (x.hit ? 'good' : '') : 'bad', 6000); }
    else if (t === 'down') { bursts.push({ x: x.x, y: x.y, r: 14, t: 0 }); if (ours(x.by)) gain('down', 6); if (ours(x.s)) { notice(`${x.u.name} downed by ${SIDE[x.by]?.name || 'enemy forces'}.`,'bad',x.u.id,'Aircraft loss'); if (performance.now() - (lastDown || -1e9) > 9000) { lastDown = performance.now(); toast(`${x.u.name} lost in action.`, 'bad', 2600,x.u.id); } } else if (ours(x.by)) toast(`You shot down a ${x.u.name} from ${the(x.s)}.`, 'good', 2600); }
    else if (t === 'wreck') { bursts.push({ x: x.c.x, y: x.c.y, r: 6, t: 0 }); if (ours(x.c.s)) toast(`${x.how === 'fpv' ? 'An FPV drone hit' : 'You lost'} a truck with ${x.c.k === 'plane' ? `a new ${UNIT[x.c.u].name}` : x.c.k === 'oil' ? 'oil' : 'chips'}.${x.how === 'fpv' ? ' Nets would stop most of them.' : ''}`, 'bad'); else if (ours(x.by)) { gain('truck', 4); toast(`You destroyed a truck with ${x.c.k === 'plane' ? `a ${UNIT[x.c.u].name}` : x.c.k}.`, 'good', 2400); } }
    else if (t === 'netted') bursts.push({ x: x.x, y: x.y, r: 2, dead: 1, t: 0 }); else if (t === 'takeoff') { if (foe(x.s, me) && x.k === 'strike' && (x.T.a?.side || x.T.convoy?.s || P[x.T.p]?.o) === me && W.spotted(x.f.x, x.f.y, me)) toast(`Radar: ${x.n} aircraft leaving ${name(x.f.p)}, heading for you.`, 'bad'); }
    else if (t === 'bombed') { dirty = true; const to = x.T.a ? x.T.a.side : P[x.T.p].o, w = x.T.a ? x.T.a.name : x.T.b ? `the ${BUILD[x.T.b.k].name.toLowerCase()} in ${name(x.T.p)}` : name(x.T.p); if (ours(to)) notice(`Air strike on ${w}.${x.damaged ? ' Installations hit: '+x.damaged+'.' : ''}`,'bad'); if (ours(x.s) || ours(to)) toast(`${x.f.u.name} hit ${w}.${x.broke ? ' Destroyed.' : ''}${x.lost ? ` ${x.lost} unit${x.lost > 1 ? 's' : ''} lost.` : ''}`, ours(x.s) ? 'good' : 'bad', 3600); if (ours(x.s) && x.broke) gain('hit', 12); }
    else if (t === 'grounded') { if (ours(x.s)) toast(`${x.n} aircraft lost, no airport had room.`, 'bad'); } else if (t === 'hauled') { if (ours(x.s)) toast(`New ${UNIT[x.id].name} on the road to ${name(x.to)}.`, '', 2400); } else if (t === 'fed') { if (ours(x.s)) toast(`${x.a.name} got supplies from the air.`, 'good'); } else if (t === 'orbit') { if (foe(x.s, me)) toast(`${SIDE[x.s].name} put a satellite into orbit.`); }
    else if (t === 'built') { if (ours(P[x.p].o)) notice(`${BUILD[x.b.k].name} operational in ${name(x.p)}.`,'good',x.b.k,'Construction complete'); dirty = true; if (ours(P[x.p].o)) toast(`${BUILD[x.b.k].name} operational in ${name(x.p)}.`, 'good',4200,x.b.k); } else if (t === 'learn') { if (ours(x.s)) { toast(`${UNIT[x.id].name} researched. Requires ${BUILD[W.factory(UNIT[x.id])].name.toLowerCase()}.`, 'good'); if (!$('#tree').hidden) lanes(); } } else if (t === 'dry') { if (ours(x.side)) toast(`${x.name} is cut off and losing units.`, 'bad'); }
    else if (t === 'hack' && x.to === me && x.k !== 'steal' && x.k !== 'shield' && x.k !== 'intel') toast(x.ok ? `${SIDE[x.s].name} hacked you: ${FX[x.k]}.` : `You blocked a hack from ${SIDE[x.s].name}.`, x.ok ? 'bad' : '');
  };

  /* ---------- how to play: practice battle */
  const KIT = { l: ['usrifle', 'javelin', 'sepv3', 'himars', 'patriot', 'f22', 'ah64', 'mq9'], r: ['rurifle', 'kornet', 't90m', 'msta', 'pantsir', 'su35', 'su34', 'lancet'] };
  const PRE = [['Mixed armies', [8, 3, 5, 3, 2, 2, 2, 2], [10, 3, 4, 3, 2, 2, 1, 2], 'plains'], ['Tanks into missile teams', [0, 0, 8, 0, 0, 0, 0, 0], [0, 11, 0, 0, 0, 0, 0, 0], 'plains'], ['Drones hunt tanks', [0, 0, 0, 0, 0, 0, 0, 9], [0, 0, 7, 0, 0, 0, 0, 0], 'plains'], ['Drones meet air defence', [0, 0, 0, 0, 0, 0, 0, 10], [0, 0, 6, 0, 3, 0, 0, 0], 'plains'], ['F-22 against Su-35', [0, 0, 0, 0, 0, 6, 0, 0], [0, 0, 0, 0, 0, 6, 0, 0], 'plains'], ['Storming a city', [14, 0, 0, 0, 0, 0, 0, 0], [12, 0, 0, 0, 0, 0, 0, 0], 'city']];
  let pr = { l: [...PRE[0][1]], r: [...PRE[0][2]], ground: 'plains', f: null, run: 0, t: 0, i: 0 }; const team = k => KIT[k].map((id, i) => [id, pr[k][i]]).filter(u => u[1]), SH = { inf: 'Infantry', at: 'Teams', tank: 'Armour', art: 'Artillery', aa: 'Defence', ftr: 'Fighters', bmb: 'Strike', drn: 'Drones' };
  function setup() {
    $('#presets').innerHTML = PRE.map((p, i) => `<button data-i="${i}" class="${pr.i === i ? 'on' : ''}">${p[0]}</button>`).join(''); for (const [q, k, t] of [['#pA', 'l', 'Attacker'], ['#pB', 'r', 'Defender']]) $(q).innerHTML = `<h4>${t}</h4><div class="pick">${KIT[k].map((id, i) => `<div class="pc ${pr[k][i] ? '' : 'no'}"><i ${img(id, 'card', 140)}></i><span><b>${pr[k][i]}</b> ${SH[UNIT[id].c]}</span><button data-k="${k}" data-i="${i}" data-d="-1" aria-label="Fewer ${SH[UNIT[id].c]}">−</button><button data-k="${k}" data-i="${i}" data-d="1" aria-label="More ${SH[UNIT[id].c]}">+</button></div>`).join('')}</div>`;
    $('#pGround').innerHTML = Object.entries(GROUND).map(([k, v]) => `<button data-g="${k}" class="${k === pr.ground ? 'on' : ''}">${v.name}</button>`).join(''); const a = team('l'), b = team('r'), ok = a.length && b.length; pr.run = 0; $('#pGo').disabled = !ok; $('#pGo').textContent = 'Start battle'; if (ok) { const o = Combat.odds(a, b, pr.ground, 120); $('#pOdds').textContent = (s => s[0].toUpperCase() + s.slice(1))(`${pct(o.p)} to win`); $('#pLoss').textContent = o.p > .02 ? `Winning costs about ${o.loss} of ${o.of} units` : 'The attack fails'; } else { $('#pOdds').textContent = 'Add units'; $('#pLoss').textContent = 'Both sides need an army'; }
    pr.f = Combat.start(a, b, pr.ground); PV.open(pr.f, { cols: [SIDE.U.col, SIDE.R.col], intro: 'Press Start battle and watch who hurts whom.' });
  }
  function practice(dt) { if (pr.run) { pr.t -= dt; if (pr.t < 0 && pr.f.over === null) { pr.t = 1.25; PV.play(Combat.round(pr.f), 1.25); if (pr.f.over !== null) { pr.run = 2; pr.t = 1.3; } } else if (pr.run === 2 && pr.t < 0) { pr.run = 0; PV.say(`${pr.f.over ? 'The defender holds' : 'The attacker wins'}. The other side breaks and falls back.`); $('#pGo').textContent = 'Fight again'; $('#pGo').disabled = false; } } PV.draw(dt); }
  $('#pGo').onclick = () => { setup(); pr.run = 1; pr.t = .5; $('#pGo').disabled = true; $('#pGo').textContent = 'Fighting'; }; $('#pGround').onclick = e => { if (e.target.dataset.g) { pr.ground = e.target.dataset.g; setup(); } }; $('#presets').onclick = e => { const i = e.target.dataset.i; if (i) { pr.i = +i; pr.l = [...PRE[i][1]]; pr.r = [...PRE[i][2]]; pr.ground = PRE[i][3]; setup(); $('#pGo').click(); } };
  $('.setup').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const { k, i, d } = b.dataset; pr[k][i] = Math.max(0, Math.min(20, pr[k][i] + +d)); pr.i = -1; setup(); });
  const force = v => v >= 12 ? 'Deadly' : v >= 5 ? 'Strong' : v >= 2 ? 'Fair' : v >= 1 ? 'Weak' : 'None'; $('#chart').innerHTML = `<tr><th>Unit</th>${Object.values(KINDS).map(k => `<th>Against ${k}</th>`).join('')}</tr>` + Object.values(CLASS).map(c => `<tr><th>${c.name}<small>${c.tip}</small></th>${Object.keys(KINDS).map(k => `<td>${force(c.atk[k])}<i style="width:${Math.min(100, c.atk[k] / 17 * 100)}%"></i></td>`).join('')}</tr>`).join('');

  /* ---------- military tree: your kind of country is open, the others stay visible but locked */
  const mineU = id => !!slot(me, id), stateOf = u => !mineU(u.id) ? 'shut' : W.R[me].done.has(u.id) ? 'done' : W.R[me].work === u.id || W.canResearch(u.id) ? 'go' : 'lock', BI = ['inf', 'tank', 'art', 'aa', 'ftr', 'bmb', 'drn', 'mis', 'car'], firstU = () => KIN[LAND[me].k][4][0][1];
  let cur = 'f22', pane = 'art', arm = -1, tkey = ''; const LOCK = '<svg class="tk" viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3M5.500 11h13v9h-13z"/></svg>';
  function lanes() {
    const R = W.R[me], k0 = LAND[me].k, own = Object.keys(SLOT[k0]), sm = vw < 860, B = BRANCHES.map((_, b) => b).filter(b => arm < 0 || arm === b), most = 4, fit_ = (vw - 104 - 40 - 280) / most, nw = sm ? 114 : Math.round(Math.max(150, Math.min(174, fit_ * .68))), nh = sm ? 88 : 96, gx = sm ? 16 : Math.round(Math.max(28, Math.min(72, fit_ * .2))), gy = 18, gap = sm ? 48 : 34, x0 = sm ? 62 : 280, X_ = t => x0 + t * (nw + gx), bx = 176, wires = [], cv_ = (a, b, c, d) => { const m = (c - a) * .5; return `M${a} ${b}C${a + m} ${b} ${c - m} ${d} ${c} ${d}`; };
    const Wd = X_(most) - gx + 8; let y = sm ? 44 : 24, html = ''; const ends = [], top0 = y;
    const row = (ids, y, shut_, b) => ids.map((id, t) => { const u = UNIT[id], s_ = shut_ ? 'shut' : stateOf(u), w = !shut_ && R.work === id; if (t) wires.push([w ? 'work' : s_, cv_(X_(t - 1) + nw, y + nh / 2, X_(t), y + nh / 2)]); return `<button class="nd ${s_}${w ? ' work' : ''} ${id === cur ? 'sel' : ''}" data-u="${id}" style="left:${X_(t)}px;top:${y}px;width:${nw}px;height:${nh}px;--d:${t * 55 + Math.min(8, b) * 22}ms"><i style="${s_ === 'done' ? `background-image:${Sprites.css(id)}` : `--m:${Sprites.css(id)}`}"></i><b>${esc(u.name)}</b><small>${shut_ ? 'Locked' : w ? 'In research' : s_ === 'go' ? 'Ready to research' : u.year}</small>${s_ === 'done' ? '<svg class="tk" viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : s_ === 'go' ? '' : LOCK}${w ? `<u style="width:${R.wt * 100}%"></u>` : ''}</button>`; }).join('');
    const group = (k, b, shut_) => { const rows = KIN[k][b].filter(r => r.length), h = rows.length * (nh + gy) - gy, m = y + h / 2; html += `<div class="br${shut_ ? ' shut' : ''}" style="left:${sm ? 8 : bx}px;top:${m - 20}px">${nato(BI[b])}<span>${BRANCHES[b]}</span></div>`; rows.forEach((r, i) => { const Y = y + i * (nh + gy); wires.push([shut_ ? 'shut' : 'done', cv_(sm ? 46 : bx + 44, m, x0, Y + nh / 2)]); html += row(r, Y, shut_, b); }); if (!shut_) ends.push(m); y += h + gap; };
    B.forEach(b => group(k0, b, false)); const mid = (ends[0] + ends[ends.length - 1]) / 2; if (!sm) ends.forEach(m => wires.push(['done', cv_(96, mid, bx - 4, m)]));
    const n = own.filter(id => R.done.has(id)).length; put($('#chips'), `<div class="tl">${kindOf(me)}<b>${SIDE[me].name}</b><small>${n} of ${own.length}</small></div>` + ['All', ...BRANCHES].map((b, i) => `<button data-b="${i - 1}" class="${arm === i - 1 ? 'on' : ''}">${i ? glyph(BI[i - 1]) : ''}${b}</button>`).join(''));
    put($('#lanes'), `<div class="grid" style="width:${Wd}px;height:${y}px"><svg class="wires" width="${Wd}" height="${y}" aria-hidden="true">${wires.map(([c, d]) => `<path class="bed" d="${d}"/><path class="${c}" d="${d}"/>`).join('')}</svg>${sm ? '' : `<div class="root" style="top:${mid - 48}px">${kindOf(me)}</div>`}${html}</div>`); show(cur);
  }
  /* ratings for the cards: speed on a log scale from walking pace to Mach 2.5, strength and health from the real battle rules */
  const kmh = u => { if (u.s) return u.s.v; const t = u.speed; let m = t.match(/Mach ([\d.]+)/); if (m) return m[1] * 1200; if (/supersonic/i.test(t)) return 2000; if (/subsonic/i.test(t)) return 950; m = t.replace(/,/g, '').match(/(\d+)(?: to (\d+))? km\/h/); if (m) return +(m[2] || m[1]); return /foot|Towed/.test(t) ? 6 : u.c === 'drn' ? 110 : 70; };
  const stat = u => { const c = CLASS[u.c], v = Math.log(kmh(u) / 4) / Math.log(14000 / 4), pw = u.s ? STRIKE[u.s.kind].dmg / 46 : Math.max(...Object.values(c.atk)) * u.q / 23, hp = u.s ? 1 - STRIKE[u.s.kind].stop : c.hp * u.q / 47; return [['speed', 'Speed', v, u.speed], ['hit', 'Strength', pw, pw > .72 ? 'Very high' : pw > .45 ? 'High' : pw > .2 ? 'Medium' : pw > 0 ? 'Low' : 'Unarmed'], u.s ? ['shield', 'Gets through', hp, `${Math.round(hp * 100)}% past one interceptor`] : ['heart', 'Health', hp, String(Math.round(c.hp * u.q))], ...(winged(u) || u.s ? [['range', 'Reach', Math.min(1, (u.s ? u.s.km : reachKm(u)) / 6000) ** .5, `${num(u.s ? u.s.km : reachKm(u))} km`]] : [])]; };
  const SI = { speed: '<path d="M12 4a10 10 0 0 0-8.700 15h17.400A10 10 0 0 0 12 4zm5.300 5.200L13.600 15a2 2 0 1 1-1.400-1z" fill-rule="evenodd"/>', hit: '<path d="M14 1.500l1.600 6 5.900-1.600-4.200 4.500 5.200 3.300-6.100.7.900 6.100-4.500-4.200-3.900 4.900-.4-6.200L2.500 17l3.700-5L1 8.700l6.100-.3-1-6 4.600 4.100z"/>', heart: '<path d="M12 21.500C5 16 2 12.500 2 8.300A5.300 5.300 0 0 1 12 5.600a5.300 5.300 0 0 1 10 2.700c0 4.200-3 7.700-10 13.200zM11 9v2.500H8.500v2H11V16h2v-2.500h2.500v-2H13V9z" fill-rule="evenodd"/>', shield: GL.mis, range: '<path fill-rule="evenodd" d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 4.200a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600z"/>' };
  const chips_ = (L, t, cl) => L && L.length ? `<div class="vs ${cl}"><b>${t}</b>${L.map(c => `<span title="${KIND[c]}">${nato(c, true)}${KIND[c]}</span>`).join('')}</div>` : '';
  function picture(id) {
    const u = UNIT[id], model = u.art || id, sideOnly = u.s && !['lucas','geran','sunflower'].includes(model);
    const topOnly = u.s && !sideOnly;
    const view = pane === 'profile' && !topOnly ? 's' : pane === 'overhead' && !sideOnly ? 't' : null;
    const src = view ? Sprites.src(model, view) : Sprites.card(id);
    const img = $('#spin');
    if (img.getAttribute('src') !== src) img.src = src;
    $('#hero').dataset.pane = pane;
    for (const b of $$('#panes button')) {
      b.hidden = (b.dataset.pane === 'profile' && topOnly) || (b.dataset.pane === 'overhead' && sideOnly);
      b.classList.toggle('on', b.dataset.pane === pane);
    }
  }
  function show(id) { const moved = cur !== id; cur = id; const u = UNIT[id], R = W.R[me], s = stateOf(u), c = CLASS[u.c], k = W.fee(u), prev = UNIT[slot(me, id)?.prev]; $$('.nd').forEach(e => e.classList.toggle('sel', e.dataset.u === id));
    const sp = $('#spin'), hero = $('#hero'); if (sp._id !== id) { sp._id = id; pane = 'art'; picture(id); sp.alt = u.name; $('#plan').style.setProperty('--m', Sprites.plan(id)); if (moved) { hero.classList.remove('swap'); void hero.offsetWidth; hero.classList.add('swap'); } } hero.dataset.pane = pane; put($('#facts'), `<h2>${esc(u.name)}</h2><p>${esc(u.role)} · ${BUILD[W.factory(u)].name}</p><div class="stt">${stat(u).map(([i, n, v, t]) => `<div><svg class="gi" viewBox="0 0 24 24" aria-hidden="true">${SI[i]}</svg><span>${n}</span><em>${esc(t)}</em><i>${Array.from({ length: 10 }, (_, k) => `<u class="${k < Math.round(Math.max(.05, Math.min(1, v)) * 10) && v > 0 ? 'f' : ''}"></u>`).join('')}</i></div>`).join('')}</div>${chips_(BEATS[u.c], 'Strong against', 'good')}${chips_(FEARS[u.c], 'Watch out for', 'poor')}<dl><dt>Weapons</dt><dd>${esc(u.arm)}</dd><dt>In service</dt><dd>${u.year}</dd></dl><div id="rs">${s === 'shut' ? `<b class="no">${LOCK}Locked for ${esc(the(me))}</b>` : R.work === id ? `<b>Researching, <span id="rp">${Math.round(R.wt * 100)}</span>%</b>` : s === 'done' ? '<button class="main" id="doB">Build it</button>' : (s === 'go' || testMode && s === 'lock') ? `${cost(k)}<button class="main" id="doR" ${R.work || !W.can(me, k) ? 'disabled' : ''}>${R.work ? `Busy with ${esc(UNIT[R.work].name)}` : 'Research'}</button>` : `<b>Research ${esc(prev.name)} first</b>`}</div><p class="note">Published open-source figures, rounded. Many are still unchecked; newer weapons are estimates or maker claims. Bars and interception odds are game values.</p>`); }
  $('#lanes').onclick = e => { const b = e.target.closest('.nd'); if (b && !pan) { show(b.dataset.u); $('#tree').classList.add('open'); if (vw >= 860) { const L = $('#lanes'), over = b.getBoundingClientRect().right - (vw - 420); if (over > 0) L.scrollBy({ left: over, behavior: calm ? 'auto' : 'smooth' }); } } };
  let pan = 0; { const L = $('#lanes'); let q = null; L.onpointerdown = e => { pan = 0; if (e.pointerType === 'mouse' && !e.button) q = [e.clientX, e.clientY, L.scrollLeft, L.scrollTop]; }; addEventListener('pointermove', e => { if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; if (!pan && hyp(dx, dy) < 6) return; pan = 1; L.classList.add('drag'); L.scrollLeft = q[2] - dx; L.scrollTop = q[3] - dy; }); addEventListener('pointerup', () => { q = null; L.classList.remove('drag'); setTimeout(() => pan = 0, 0); }); }
  $('#chips').onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; arm = +b.dataset.b; lanes(); $('#lanes').scrollTo({ top: 0, left: 0 }); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
  $('#panes').onclick = e => { const b = e.target.closest('[data-pane]'); if (!b) return; pane = b.dataset.pane; picture(cur); }; $('#less').onclick = () => $('#tree').classList.remove('open'); $('#facts').onclick = e => { if (e.target.id === 'doR') { if (W.research(cur)) lanes(); } if (e.target.id === 'doB') { location.hash = 'map'; $('#tree').hidden = true; const ready = W.works(me).find(i => W.lines(i, UNIT[cur])), city = ready ?? W.cities(me)[0]; if (city !== undefined) { openPlace(city, true); box.querySelector(ready === undefined ? `[data-add=${W.factory(UNIT[cur])}]` : `[data-buy=${cur}]`)?.scrollIntoView({block:'nearest'}); } } };
  const nav = () => { const h = location.hash; $('#tree').hidden = h !== '#tree'; $('#fights').hidden = h !== '#fights'; if (h === '#tree') { if (!box.hidden) shut(); if (!mineU(cur)) cur = firstU(); const T = $('#tree'); T.classList.toggle('open', vw >= 1700); T.classList.add('in'); setTimeout(() => T.classList.remove('in'), 900); lanes(); const n = $('.nd.sel'), L = $('#lanes'); L.scrollTop = n.offsetTop - L.clientHeight / 2 + 60; L.scrollLeft = 0; } docks(); if (h === '#fights') setup(); if (h === '#tree' || h === '#fights') $('.first')?.remove(); }; addEventListener('hashchange', nav);

  /* ---------- your account: level and record, kept in this browser and, when signed in, in private storage of this page */
  let lastDown = 0; const RANK = ['Recruit', 'Sergeant', 'Lieutenant', 'Captain', 'Major', 'Colonel', 'Brigadier', 'General', 'Marshal'], KEY = testMode ? 'iron-meridian-test-account' : 'iron-meridian', need = l => 120 * l * l; let acc = { xp: 0, wars: 0, won: 0, fight: 0, city: 0, down: 0, at: 0 }, store = null, lastPut = 0;
  const level = x => Math.floor(Math.sqrt(x / 120)) + 1, rank = l => RANK[Math.min(RANK.length - 1, Math.floor((l - 1) / 2))]; try { acc = { ...acc, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
  const keep = (force) => { acc.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(acc)); } catch { } if (store && (force || acc.at - lastPut > 20000)) { lastPut = acc.at; store.set({ ...acc }).catch(() => { }); } };
  function gain(k, xp) { const a = level(acc.xp); acc.xp += xp; if (k in acc) acc[k]++; const b = level(acc.xp); if (b > a) { toast(`Level ${b}. ${rank(b) !== rank(a) ? `You are now ${rank(b)}.` : 'Well fought.'}`, 'good', 6000); keep(1); } else keep(); }
  (async () => { try { const c = window.claude; if (!c?.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; const ref = db.doc(`data/users/${id}/profile`), q = await ref.get(); if (q.metadata?.fromCache && !q.exists) return; store = ref; const d = q.exists ? q.data() : null; if (d && d.xp > acc.xp) { for (const k in acc) if (Number.isFinite(d[k])) acc[k] = d[k]; try { localStorage.setItem(KEY, JSON.stringify(acc)); } catch { } if (!menu.hidden && step === 'home') menuOpen('home'); } else if (acc.xp > (d?.xp || 0)) keep(1); } catch { } })();
  /* the running war is kept in this browser, so closing the page does not lose it */
  const WAR = testMode ? 'iron-meridian-test' : 'iron-meridian-war-v7'; let live = false, banked = 0;
  function bank() { banked = Date.now(); if (!live || W.peace) return; try { if (W.won) localStorage.removeItem(WAR); else localStorage.setItem(WAR, JSON.stringify(W.save())); } catch { } }
  const kept = () => { try { const d = JSON.parse(localStorage.getItem(WAR)); return d && d.v === 8 && !d.won ? d : null; } catch { return null; } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { bank(); if (acc.xp) keep(1); } }); addEventListener('pagehide', bank);

  /* ---------- start screen: account, then the world, then your country */
  const menu = $('#menu');
  let step = 'home', cho = 'U';
  let countryMap = '';
  function countryPicker() {
    if (!countryMap) {
      const outlines = {};
      D.cells.forEach((cell,i) => { const side = Z[i].h; outlines[side] = (outlines[side] || '') + cell.map(ring=>path(ring)+'Z').join(''); });
      countryMap = ALL.map(side => `<path data-country="${side}" d="${outlines[side] || ''}" style="--country:${LAND[side].col}"><title>${esc(LAND[side].name)}</title></path>`).join('');
    }
    const p = P[W.at(CAPITAL[cho])];
    return `<svg id="countryMap" data-selected="${cho}" viewBox="0 0 ${D.w} ${D.h}" aria-label="Select a country on the map">${countryMap.replace('data-country="'+cho+'"','data-country="'+cho+'" class="selected"')}<circle cx="${p.x}" cy="${p.y}" r="22"/></svg>
      <label class="countrySearch">Country <select id="countrySelect">${[...ALL].sort((a,b)=>LAND[a].name.localeCompare(LAND[b].name)).map(s=>`<option value="${s}" ${s===cho?'selected':''}>${esc(LAND[s].name)}</option>`).join('')}</select></label>
      <details class="classGuide"><summary>Compare class perks</summary>${Object.keys(TYPE).map(k=>`<section>${mark_(k)}${perks(k)}</section>`).join('')}</details>`;
  }
  menu.onchange = e => { if (e.target.id === 'countrySelect') { cho=e.target.value; menuOpen(); } };

  function backdrop() {
    const c = $('#mBg'), w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio);
    if (!w || menu._w === w + 'x' + h) return;
    menu._w = w + 'x' + h; c.width = w * d; c.height = h * d;
    const q = c.getContext('2d'), scale = Math.max(w / W.w, h / W.h), [cx, cy] = W.xy(29, 42);
    const x = Math.max(w - W.w * scale, Math.min(0, w * .68 - cx * scale)), y = Math.max(h - W.h * scale, Math.min(0, h * .44 - cy * scale));
    q.scale(d, d); q.drawImage(base, x, y, W.w * scale, W.h * scale);
    q.fillStyle = '#06192552'; q.fillRect(0, 0, w, h);
    q.fillStyle = '#b3e4ed1c';
    for (let i = x % 80; i < w; i += 80) q.fillRect(i, 0, 1, h);
    for (let i = y % 80; i < h; i += 80) q.fillRect(0, i, w, 1);
    q.font = 'bold 13px monospace'; q.shadowColor = '#00101a'; q.shadowBlur = 5;
    for (const s of ['U','E','R','C','T','I','P','J','K']) {
      const p = P[W.at(CAPITAL[s])], X = p.x * scale + x, Y = p.y * scale + y;
      if (X < 12 || Y < 14 || X > w - 12 || Y > h - 14 || (X < .54 * w && Y < .52 * h && w > 860)) continue;
      q.strokeStyle = q.fillStyle = LAND[s].bloc === 'W' ? '#85e3ff' : '#ff9878';
      q.beginPath(); q.arc(X, Y, 10, 0, Math.PI * 2); q.stroke(); q.fillRect(X - 3, Y - 3, 6, 6);
      q.fillStyle = '#fff'; const label = p.n.toUpperCase(), width = q.measureText(label).width; q.fillText(label, X + 16 + width > w ? X - width - 16 : X + 16, Y + 5);
    }
  }
  const force_ = s => W.armies.filter(a => a.side === s).reduce((t, a) => t + W.size(a), 0), planes = s => ['ftr', 'bmb', 'drn', 'car'].reduce((t, c) => t + W.count(s, c), 0), cities = s => P.filter(p => p.o === s && p.t === 'city').length;
  function menuOpen(at) {
    if (at) step = at; menu.hidden = false; menu.dataset.step = step; $('#toast').innerHTML = ''; const l = level(acc.xp), a = need(l - 1), b = need(l), q = (acc.xp - a) / (b - a), day = Math.floor((9 + W.t * 24 / DAY) / 24) + 1, box_ = $('#mBar'), back = t => `<button class="x bk" data-to="${t}" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>`; let h = '';
    if (step === 'home') h = `<div class="acc"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="v" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="${Math.max(1, q * 100).toFixed(1)} 200" transform="rotate(-90 50 50)"/></svg><div class="lv"><small>Level</small><b>${l}</b></div><div class="who"><b>${rank(l)}</b><span>${num(b - acc.xp)} points to level ${l + 1}</span></div><dl><div><dt>Wars won</dt><dd>${acc.won}</dd></div><div><dt>Battles won</dt><dd>${acc.fight}</dd></div><div><dt>Places taken</dt><dd>${acc.city}</dd></div><div><dt>Aircraft downed</dt><dd>${acc.down}</dd></div></dl></div><div class="go">${live && !W.won ? `<button class="main" data-resume>Continue as ${SIDE[me].name}, day ${day}</button><button data-to="world">Join new game</button>` : '<button class="main" data-to="world">Join new game</button>'}<button data-help>How to play</button></div>`;
    if (step === 'world') h = `${back('home')}<button class="wcard" data-to="land"><i></i><span class="wn">WW3</span><span class="wt">${ALL.length} countries · Single player · Peacetime start</span><span class="main">Join</span></button>`;
    if (step === 'land') { const k = LAND[cho].k; h = `<div class="pick_"><div class="ph">${back('world')}<h2>Pick your country</h2></div>${countryPicker()}</div><div class="ben"><div class="bh">${mark_(k)}<div><b>${SIDE[cho].name}</b><span>${start0[cho]}</span></div></div><details class="countryIntel"><summary>Forces &amp; perks</summary>${perks(k)}<div class="has">${KIN[k].flatMap(r => r.map(x => x[x.length - 1])).filter(id => /ftr|tank|msl|bmb/.test(UNIT[id]?.c)).slice(0, 6).map(id => `<span><i ${img(id)}></i>${esc(UNIT[id].name)}</span>`).join('')}</div></details><button id="go" class="main">Lead ${the(cho)}</button></div>`; }
    menu.classList.toggle('testMode',testMode); put(box_, h); backdrop();
  }
  menu.onclick = e => { const country = e.target.closest('[data-country]')?.dataset.country; if (country) { cho=country; menuOpen(); return; } const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.to) { if (d.to === 'land') cho = me; return menuOpen(d.to); } if (d.side) { cho = d.side; menuOpen(); if (vw <= 860) $('#go').scrollIntoView({block:'nearest'}); return; } const out = () => { menu.hidden = true; }; if ('help' in d) { out(); location.hash = 'fights'; return; } if ('resume' in d) return out(); if (b.id !== 'go') return; out(); const again = live || W.t > 0 || acted; speed = 1; pending = 0; $$('#clock button').forEach(q => q.classList.toggle('on', q.dataset.s === '1')); me = cho; cur = firstU(); arm = -1; acc.wars++; keep(); if (again) fresh(); else { seat(); look(HOME[me], vw < 860 ? 1.55 : 1.85); } acted = false; live = true; bank(); hint(); };
  addEventListener('resize', () => { if (!menu.hidden) backdrop(); }); let start0 = {}; const facts0 = () => { start0 = Object.fromEntries(ALL.map(s => [s, `${force_(s)} units, ${planes(s)} aircraft, ${cities(s)} cit${cities(s) > 1 ? 'ies' : 'y'}`])); };
  function hint() { if (!acted) { const p = el('p', 'first'); p.textContent = 'At peace · Select a city to build or a stack to give orders.'; $('#toast').append(p); setTimeout(() => p.remove(), 3800); } }

  /* ---------- loop */
  let last = 0, tick = 0, drawn = 0, pending = 0; function loop(t) {
    const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; requestAnimationFrame(loop); if (queuedPreview) { preview(...queuedPreview); queuedPreview=null; } const tr = !$('#tree').hidden, fi = !$('#fights').hidden; if (fi) return practice(dt); if (!menu.hidden) return;
    // Keep simulation work at 20 steps per game second regardless of display refresh.
    if (dlg.hidden && speed) pending += dt * speed;
    while (pending >= .05 && dlg.hidden) { W.tick(.05); pending -= .05; }
    if (!dlg.hidden) pending = 0;
    if (!drawn || !tr && !(isFull() && !box.hidden)) { camera(dt); paint(); drawOver(dt); tokens(); fieldBadges(false); flightBadges(); drawn = 1; }
    if (watching) { BV.draw(dt); const h = watching.f.s.map(s => s.reduce((q, x) => q + x.hp, 0)); $('#fBar').style.width = h[0] / (h[0] + h[1] || 1) * 100 + '%'; } if ((tick += dt) > .2) { tick = 0; fieldBadges(true); if (Date.now() - banked > 10000 && menu.hidden) bank(); tock(); money(); status(); if (!down) { if (!tr) sheet(); if (watching && !watching.res) cmd(); if (tr) { const r = $('#rp'); if (r) r.textContent = Math.round(W.R[me].wt * 100); const u = $('.nd u'), k = [...W.R[me].done].length + (W.R[me].work || ''); if (u) u.style.width = W.R[me].wt * 100 + '%'; if (k !== tkey) { tkey = k; lanes(); } else if (!W.R[me].work) show(cur); } } else bars(); }
  }
  async function start(sv) {
    try { const [j, b] = await Promise.all([fetch('geo.json').then(r => r.json()), new Promise((k, x) => { const i = new Image(); i.onload = () => k(i); i.onerror = x; i.src = 'base.jpg'; }), document.fonts ? Promise.race([document.fonts.load('600 15px "Saira Semi Condensed"'), new Promise(k => setTimeout(k, 2500))]).catch(() => { }) : 0]); D = j; base = b; } catch (e) { $('#loadmsg').textContent = 'The map could not load. Please reload the page.'; console.error(e); return; }
    Sprites.onload = () => { dirty = true; };
    W.w = D.w; W.h = D.h; W.load(D); P = W.P; Z = W.Z; landP = new Path2D(D.land.map(a => path(a) + 'Z').join('')); D.arcs.forEach(([, , a]) => { for (let i = 2; i < a.length; i += 2) SEG.add(segKey(a[i - 2], a[i - 1], a[i], a[i + 1])); }); zp = D.cells.map(c => new Path2D(c.map(a => path(fine(a, 1)) + 'Z').join(''))); arcP = D.arcs.map(([l, r, a]) => { const q = fine(a); return [l, r, new Path2D(path(q)), q]; });
    const hot = sv && sv.v === 8; if (!hot) sv = kept(); deploy(); facts0();
    if (sv) try { W.reset(); W.load(D); P = W.P; Z = W.Z; W.restore(sv); me = sv.me; acted = live = true; } catch (e) { console.warn('The saved war could not be read.', e); try { localStorage.removeItem(WAR); } catch { } W.reset(); W.load(D); P = W.P; Z = W.Z; deploy(); me = 'U'; acted = live = false; }
    ALL.forEach(W.eco); seat(); fit(); look(HOME[me], vw < 860 ? 1.55 : 1.85); tock(); addEventListener('resize', fit); nav(); $('#load').remove(); requestAnimationFrame(loop);
    if (!(hot && acted) && !['#tree', '#fights'].includes(location.hash)) menuOpen('home');
    window.claude?.hot?.snapshot?.(() => W.save()); window.__g = { get me() { return me; }, get view() { return view; }, get mode() { return mode; }, menuOpen, acc: () => acc, gain, W, P, Z, sx, sy, look, fly, target, plan, watch, BV, set speed(v) { speed = v; } }; window.__ready = 1;
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
