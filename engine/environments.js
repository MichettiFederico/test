/* ---------- ambientación por lugar: materiales, cielo, partículas, luces y color ---------- */
// s: textura del escalón [tipo, color1, color2, color3] · k: cielo [abajo, arriba, estrellas] · g: suelo [tipo, c1, c2]
// p: partículas [movimiento, tamaño, brillo, ...colores] · l: luces de baranda [tipo, ...colores] · c: color [tinte, saturación, bloom]
const AMB = {
  cabin:{ s:['planks','#8a5530','#4f2c14','#c08a55'], k:['#31486e','#0b1530',.6], g:['snow','#dce8f5','#9fb6d6'], p:['fall',.11,0,'#ffffff','#dcecff'], l:['lantern','#ffb35c'], c:['#fff1e2',1.12,.38] },
  beach:{ s:['planks','#e8cf9d','#b8925a','#fff0c8'], k:['#8fe0dc','#38a9c4',0], g:['sand','#ecd39b','#c9a866'], p:['float',.09,1,'#fff7c2','#ffffff'], l:['lantern','#ffe08a'], c:['#fff8e6',1.22,.28] },
  loft:{ s:['plates','#4b3a58','#241a30','#ff4fa3'], k:['#43114e','#0d0414',.3], p:['rise',.1,1,'#ff4fa3','#4ff0ff'], l:['orb','#ff4fa3','#4ff0ff'], c:['#f6e6ff',1.2,.6] },
  marble:{ s:['marble','#f2ece0','#a99b85','#d4af37'], k:['#efe8d8','#b9ab8d',0], p:['float',.08,1,'#ffe9a8','#ffffff'], l:['orb','#ffe7b0'], c:['#fff7e8',1.06,.3] },
  dojo:{ s:['tatami','#c9bd6e','#8d8238','#3b2a14'], k:['#4f7a2c','#132507',0], p:['fall',.14,0,'#9fd45a','#e4c94f'], l:['paper','#ffc27a'], c:['#f4ffe4',1.15,.35] },
  castle:{ s:['blocks','#6d6a78','#35323f','#9a96a8'], k:['#2b3040','#07090f',.8], p:['rise',.09,1,'#ff9a3c','#ffd27a'], l:['torch','#ff8a2a'], c:['#f0ecff',1.08,.55] },
  springfield:{ s:['runner','#6b74cc','#4d55a8','#9ca5ee'], p:['float',.09,1,'#fff27a','#ffffff'], l:['orb','#ffe14d'], c:['#fff4fa',1.2,.25] },
  hogwarts:{ s:['blocks','#8a6238','#3f2913','#c59a5c'], k:['#2b1c10','#070403',.5], p:['float',.12,1,'#ffd27a','#fff3c4','#ff9f3c'], l:['torch','#ffb45c'], c:['#fff0d8',1.12,.6] },
  paris:{ s:['cobble','#d9c4a6','#8f7a5e','#f5e6cc'], k:['#ffb7a0','#8f5f9a',.2], g:['grass','#6f9a52','#41662f'], p:['fall',.12,0,'#ffb3c1','#ff8fa3','#fff0f3'], l:['lantern','#ffe0ad'], c:['#fff0ea',1.15,.38] },
  tokyo:{ s:['planks','#b48a58','#5e3b22','#e9c795'], k:['#4a2a78','#0c0726',.9], g:['water','#2d2858','#7a5cff'], p:['fall',.15,0,'#ffb3d1','#ff7fb0','#ffe3ee'], l:['paper','#ff6a72','#ffb05a'], c:['#f8eaff',1.2,.6] },
  newyork:{ s:['concrete','#515e7e','#2a3247','#ffc933'], k:['#1c2b52','#050914',.7], p:['float',.09,1,'#ffdf8a','#8ab6ff'], l:['lantern','#ffc15e'], c:['#eef2ff',1.14,.58] },
  egypt:{ s:['blocks','#e3bd73','#9b7433','#ffe3a0'], k:['#ffd08a','#e07b3a',0], g:['sand','#e0ae5c','#b07f34'], p:['drift',.09,1,'#ffe2a0','#ffc46b'], l:['torch','#ff9a2a'], c:['#fff0cf',1.2,.38] },
  rio:{ s:['waves','#f3e6c4','#2c2a26','#ffffff'], k:['#7fe3d6','#1f9bb0',0], g:['sand','#efd9a0','#cfae66'], p:['fall',.12,0,'#ff5d8f','#ffd23f','#3bceac','#ffffff'], l:['bulbs','#ff5d8f','#ffd23f','#3bceac','#4aa8ff'], c:['#fffbe8',1.25,.3] },
  marrakech:{ s:['zellige','#e9b77e','#1d6f6a','#b83a2a'], k:['#ff9a62','#a8321f',.2], g:['tiles','#c65b35','#7e2d18'], p:['float',.1,1,'#ffc46b','#ff8a5c'], l:['paper','#ffb03c','#ff6b4a','#3bceac'], c:['#fff0de',1.22,.45] },
  versalles:{ s:['marble','#f3d3cf','#b98a8a','#d4af37'], k:['#d9e2b0','#6e8a4a',0], g:['grass','#8fb35e','#587a31'], p:['fall',.11,0,'#ffc2d1','#ffffff'], l:['orb','#ffe7a0'], c:['#fff6ee',1.14,.35] },
  pirata:{ s:['planks','#8b3a1c','#3f1407','#c97a45'], k:['#1d6273','#04141f',.8], g:['water','#0d4f5e','#7fe3e0'], p:['drift',.09,1,'#cfffff','#8fe3e0'], l:['lantern','#ffa83c'], c:['#eafcff',1.15,.5] },
  maya:{ s:['moss','#8d8a55','#3e3c1e','#6fa83a'], k:['#7db86a','#123d18',0], g:['grass','#2f6b22','#143a0c'], p:['float',.12,1,'#e8ff7a','#9dff6a'], l:['torch','#ff9a2a'], c:['#f2ffe6',1.22,.5] },
  saloon:{ s:['planks','#9a3f14','#461604','#d98a42'], k:['#ffae52','#c2410c',0], g:['sand','#d77f2e','#93470f'], p:['drift',.11,0,'#ffd8a0','#e8a35c'], l:['lantern','#ffc15e'], c:['#fff0d6',1.18,.38] },
  subte:{ s:['terrazzo','#8d939c','#4d535d','#ffd000'], p:['float',.07,1,'#ffffff','#9fd0ff'], l:['orb','#dff0ff'], c:['#eef6ff',1.1,.42] },
  nave:{ s:['plates','#9fb0c2','#4a5868','#7ff6ff'], k:['#101a38','#000005',1], p:['float',.09,1,'#ffffff','#7ff6ff'], l:['orb','#7ff6ff'], c:['#eefbff',1.12,.62] },
  cyber:{ s:['circuit','#1c1140','#00f0ff','#ff2bd6'], k:['#3d0b63','#02010a',.9], p:['rise',.1,1,'#00f0ff','#ff2bd6','#ffe600'], l:['orb','#00f0ff','#ff2bd6'], c:['#f4eaff',1.28,.75] },
  ovejas:{ s:['knit','#e3d2b2','#a8926a','#fff8ea'], k:['#cfeeb0','#7cc0e8',0], g:['grass','#86c04f','#4f8a24'], p:['fall',.16,0,'#ffffff','#fff6e8'], l:['bulbs','#ff8fb0','#ffd23f','#8fd3ff','#c79bff'], c:['#fffdf0',1.2,.28] },
  embrujada:{ s:['planks','#3b3244','#141019','#6b5a80'], k:['#2c1f45','#030206',.7], g:['grass','#1d2620','#070b08'], p:['rise',.15,1,'#b7ffcf','#c9a8ff'], l:['torch','#7dff9a'], c:['#eee8ff',1.08,.68] },
  chocolate:{ s:['choco','#5a2a17','#2c1007','#8d4a2c'], k:['#ffe1ea','#e79ab2',0], g:['tiles','#f7c8d4','#d98ca2'], p:['fall',.12,0,'#ff5d8f','#ffd23f','#3bceac','#ffffff','#7a4bff'], l:['bulbs','#ff5d8f','#ffffff'], c:['#fff1ee',1.2,.32] },
  submarina:{ s:['plates','#7d9a5a','#33452a','#b9ffe0'], k:['#0b6a78','#01141d',0], g:['sand','#1f5a5e','#0a2d33'], p:['rise',.13,1,'#cfffff','#7fe3ff'], l:['orb','#7fffe0'], c:['#e2fbff',1.16,.6] },
  cristal:{ s:['facets','#b99aee','#5b3aa0','#ffe0ff'], k:['#4b1a78','#06010f',1], p:['float',.14,1,'#ff9df2','#9df3ff','#ffffff'], l:['orb','#ff9df2','#9df3ff'], c:['#f8ecff',1.25,.75] },
  backrooms:{ s:['carpet','#b9a23f','#7d6a1c','#d9c66a'], p:['float',.07,1,'#fff8b0'], l:['orb','#fff8b0'], c:['#fffbd0',1.02,.5] },
  reloj:{ s:['gold','#a86f22','#4a2b06','#f0c060'], k:['#4a2a08','#080401',.2], p:['rise',.08,1,'#ffc966','#ff9a3c'], l:['lantern','#ffb03c'], c:['#fff0cf',1.14,.58] },
  winxp:{ s:['tiles','#c9ced6','#8b939f','#1c5fd4'], k:['#9fd0ff','#1c6fd4',0], g:['grass','#59b62e','#2f7a12'], p:['rise',.11,0,'#ffffff','#1c5fd4'], l:['orb','#4aa8ff'], c:['#f4fbff',1.22,.3] },
  pool:{ s:['carpet','#15803d','#0a4a20','#3fc272'], k:['#0f5c2c','#021407',0], p:['float',.08,1,'#fff3c4'], l:['orb','#fff0a8'], c:['#f0fff0',1.16,.45] },
  gamer:{ s:['circuit','#0b2a2c','#39ff88','#b14dff'], k:['#12203a','#020308',.6], p:['rise',.1,1,'#39ff88','#b14dff','#00e5ff'], l:['bulbs','#39ff88','#b14dff','#00e5ff','#ff3d81'], c:['#effcff',1.25,.72] },
  tron:{ s:['neon','#030b14','#00d8ff','#ff9b1a'], k:['#022a44','#000204',.8], p:['rise',.09,1,'#00d8ff','#ff9b1a'], l:['orb','#00d8ff'], c:['#e4f8ff',1.2,.8] },
  medias:{ s:['knit','#a13b4c','#5e1824','#e58a98'], k:['#e3cdf2','#9a78b8',0], p:['fall',.13,0,'#ff8fb0','#ffd23f','#8fd3ff','#ffffff'], l:['bulbs','#ff8fb0','#ffd23f','#8fd3ff'], c:['#fff2fa',1.15,.3] },
  piano:{ s:['keys','#f6f0e2','#14100d','#d4af37'], k:['#7a0e18','#130103',0], p:['rise',.12,1,'#ffd27a','#ff8a8a'], l:['orb','#ffd27a'], c:['#fff0ea',1.14,.55] },
  dino:{ s:['blocks','#8d7a58','#453822','#c2ad84'], k:['#d9c7a2','#7a6441',0], g:['tiles','#a3906c','#5f4f32'], p:['float',.08,1,'#fff0c4'], l:['torch','#ffa53c'], c:['#fff4dd',1.1,.4] },
  oro:{ s:['gold','#f2c230','#8a5d00','#fff3a0'], k:['#5c4205','#0a0600',.5], p:['fall',.12,1,'#ffe066','#fff7c0','#ffb300'], l:['orb','#ffd23f'], c:['#fff5cc',1.22,.7] },
  tren:{ s:['planks','#c96a22','#6e2f08','#f0a55c'], k:['#cfe8a0','#6aa8d8',0], g:['grass','#7cae3e','#47701c'], p:['rise',.2,0,'#ffffff','#e8eef5'], l:['lantern','#ffd23f'], c:['#fffbe6',1.2,.3] },
  freezer:{ s:['ice','#a9d3e8','#5f93b8','#ffffff'], k:['#e6f6ff','#86b8d8',0], g:['snow','#e4f3fb','#a9cfe4'], p:['fall',.13,1,'#ffffff','#cfeeff'], l:['orb','#9fe4ff'], c:['#eefaff',1.1,.45] },
  panqueques:{ s:['pancake','#e9a94a','#9a5a12','#fff0a0'], k:['#d9efe0','#6fb0a0',0], g:['tiles','#f4ead2','#d6584f'], p:['fall',.12,0,'#d6263c','#3f51b5','#ffe066'], l:['bulbs','#ff5d5d','#ffe066'], c:['#fff6e0',1.22,.32] },
  colchones:{ s:['quilt','#c94a52','#7d1f27','#ffd7a0'], k:['#9aa6b8','#3d4656',0], g:['concrete','#8a919d','#596170'], p:['fall',.17,0,'#ffffff','#fff2d8'], l:['lantern','#ffe0a0'], c:['#fff5ec',1.15,.32] },
  anses:{ s:['tiles','#9aa095','#5d6359','#2b6cb0'], p:['fall',.14,0,'#ffffff','#f1f1e4'], l:['orb','#e8f4ff'], c:['#f4f8ee',.98,.3] },
  rock:{ s:['plates','#3a2b47','#100a16','#ffe600'], k:['#2a0838','#010002',.6], p:['rise',.13,1,'#ff2bd6','#ffe600','#39ff88','#00e5ff'], l:['bulbs','#ff2bd6','#ffe600','#39ff88','#00e5ff'], c:['#f8eaff',1.3,.8] },
  volcan:{ s:['lava','#2a0d08','#ff5a0a','#ffd23f'], k:['#7a1602','#0d0100',.2], p:['rise',.14,1,'#ff5a0a','#ffb300','#ff2a00'], l:['torch','#ff5a0a'], c:['#ffeadc',1.25,.78] },
  agujero:{ s:['galaxy','#0d0a22','#8a5cff','#ffb36b'], k:['#2a0f55','#000003',1], p:['float',.12,1,'#ffffff','#b08cff','#ffb36b'], l:['orb','#b08cff','#ffb36b'], c:['#f2ecff',1.25,.78] }
};
function ambSkinTex(kind, a, b, d) {
  const N = LOW_POWER ? 256 : 512, cv = document.createElement('canvas'), ev = document.createElement('canvas');
  cv.width = cv.height = ev.width = ev.height = N;
  const c = cv.getContext('2d'), e = ev.getContext('2d'); let glow = 0, rough = .75, metal = 0, scale = 1.6;
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  e.fillStyle = '#000'; e.fillRect(0, 0, N, N);
  const fill = (col) => { c.fillStyle = col; c.fillRect(0, 0, N, N); };
  const speck = (n, col, r0, r1, al = .5) => { c.fillStyle = col; for (let i = 0; i < n; i++) { c.globalAlpha = R() * al; c.beginPath(); c.arc(R() * N, R() * N, (r0 + R() * (r1 - r0)) * N / 512, 0, 7); c.fill(); } c.globalAlpha = 1; };
  const line = (x0, y0, x1, y1, col, w, ctx = c) => { ctx.strokeStyle = col; ctx.lineWidth = w * N / 512; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  const veins = (n, col, w, ctx = c) => { for (let i = 0; i < n; i++) { let x = R() * N, y = R() * N, ang = R() * 6.28; ctx.strokeStyle = col; ctx.lineWidth = w * (.5 + R()) * N / 512; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 9; j++) { ang += (R() - .5) * 1.5; x += Math.cos(ang) * N * .09; y += Math.sin(ang) * N * .09; ctx.lineTo(x, y); } ctx.stroke(); } };
  const grid = (nx, ny, f) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f(i, j, i * N / nx, j * N / ny, N / nx, N / ny); };
  fill(a);
  switch (kind) {
    case 'planks': grid(1, 6, (i, j, x, y, w, h) => { c.fillStyle = a; c.fillRect(x, y, w, h); c.globalAlpha = R() * .35; c.fillStyle = R() > .5 ? b : d; c.fillRect(x, y, w, h); c.globalAlpha = 1;
      for (let q = 0; q < 14; q++) { c.globalAlpha = .12 + R() * .25; const yy = y + R() * h; c.strokeStyle = R() > .3 ? b : d; c.lineWidth = 1 + R() * 2; c.beginPath(); c.moveTo(0, yy); c.bezierCurveTo(N * .3, yy + (R() - .5) * 18, N * .6, yy + (R() - .5) * 18, N, yy); c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x, y, w, 3 * N / 512); c.fillRect(R() * N, y, 3, h);
      for (const u of [.06, .94]) { c.beginPath(); c.arc(u * N, y + h / 2, 3.5 * N / 512, 0, 7); c.fill(); } }); rough = .55; break;
    case 'marble': veins(14, b, 2.4); veins(6, d, 1.6); speck(500, '#fff', 1, 3, .4); rough = .22; scale = 2.6; break;
    case 'blocks': case 'moss': fill(b); grid(4, 6, (i, j, x, y, w, h) => { const o = j % 2 ? w / 2 : 0; for (const xx of [x + o, x + o - N]) { c.fillStyle = a; c.beginPath(); c.roundRect(xx + 4, y + 4, w - 8, h - 8, 9 * N / 512); c.fill(); c.globalAlpha = .1 + R() * .3; c.fillStyle = R() > .5 ? b : d; c.fill(); c.globalAlpha = 1; } });
      speck(900, b, 1, 4, .5); speck(400, d, 1, 3, .4); if (kind === 'moss') speck(260, d, 8, 34, .55); rough = .9; break;
    case 'cobble': fill(b); grid(8, 8, (i, j, x, y, w, h) => { c.fillStyle = a; c.beginPath(); c.roundRect(x + 4 + (j % 2) * w * .3, y + 4, w - 8, h - 8, w * .32); c.fill(); c.globalAlpha = R() * .45; c.fillStyle = R() > .5 ? b : d; c.fill(); c.globalAlpha = 1; }); rough = .8; break;
    case 'sand': speck(2500, b, 1, 2.5); break;
    case 'tatami': for (let y = 0; y < N; y += 5) { c.globalAlpha = .25 + R() * .4; line(0, y, N, y, R() > .5 ? b : '#efe6a0', 2); } c.globalAlpha = 1; for (const x of [0, N / 2]) { c.fillStyle = d; c.fillRect(x, 0, 14 * N / 512, N); } rough = .9; break;
    case 'concrete': speck(2600, b, 1, 4, .6); speck(700, '#fff', 1, 2, .2); c.fillStyle = d; for (let x = 0; x < N; x += N / 4) c.fillRect(x, N * .48, N / 8, 7 * N / 512); rough = .85; break;
    case 'terrazzo': speck(700, b, 3, 11, .9); speck(500, '#fff', 3, 9, .7); speck(160, d, 3, 8, .9); rough = .38; break;
    case 'plates': grid(3, 3, (i, j, x, y, w, h) => { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x + 3, y + 3, w - 6, h - 6);
      c.fillStyle = 'rgba(0,0,0,.5)'; for (const [u, v] of [[.1, .1], [.9, .1], [.1, .9], [.9, .9]]) { c.beginPath(); c.arc(x + u * w, y + v * h, 4 * N / 512, 0, 7); c.fill(); }
      if ((i + j) % 2) { c.fillStyle = e.fillStyle = d; c.fillRect(x + w * .25, y + h * .48, w * .5, 5 * N / 512); e.fillRect(x + w * .25, y + h * .48, w * .5, 5 * N / 512); } });
      glow = 1.3; rough = .38; metal = .55; break;
    case 'circuit': for (let i = 0; i < 46; i++) { const col = R() > .5 ? b : d; let x = Math.round(R() * 16) * N / 16, y = Math.round(R() * 16) * N / 16;
      for (let q = 0; q < 3; q++) { const nx = R() > .5 ? x + (R() - .5) * N * .5 : x, ny = nx === x ? y + (R() - .5) * N * .5 : y; line(x, y, nx, ny, col, 3); line(x, y, nx, ny, col, 3, e); x = nx; y = ny; }
      for (const t of [c, e]) { t.fillStyle = col; t.beginPath(); t.arc(x, y, 7 * N / 512, 0, 7); t.fill(); } } glow = 1.5; rough = .3; metal = .3; break;
    case 'neon': for (let q = 0; q <= 6; q++) { const t = q * N / 6; for (const x of [c, e]) { line(t, 0, t, N, b, 4, x); line(0, t, N, t, b, 4, x); } } glow = 1.7; rough = .2; metal = .4; break;
    case 'zellige': grid(8, 8, (i, j, x, y, w, h) => { c.save(); c.translate(x + w / 2, y + h / 2); c.fillStyle = (i + j) % 2 ? b : d;
      for (let q = 0; q < 2; q++) { c.fillRect(-w * .31, -h * .31, w * .62, h * .62); c.rotate(Math.PI / 4); } c.fillStyle = a; c.beginPath(); c.arc(0, 0, w * .16, 0, 7); c.fill(); c.restore(); }); rough = .35; break;
    case 'waves': for (let j = -1; j < 7; j++) { c.strokeStyle = b; c.lineWidth = 27 * N / 512; c.beginPath(); for (let x = 0; x <= N; x += 4) c[x ? 'lineTo' : 'moveTo'](x, j * N / 6 + N / 12 + Math.sin(x / N * Math.PI * 4) * N * .055); c.stroke(); } speck(900, '#cbb27c', 1, 2.5); rough = .6; break;
    case 'runner': c.fillStyle = b; c.fillRect(0, 0, N * .12, N); c.fillRect(N * .88, 0, N * .12, N); speck(1800, d, 1, 3, .5); rough = .95; break;
    case 'carpet': speck(6000, b, 1, 2.6, .75); speck(3000, d, 1, 2.2, .55); rough = 1; break;
    case 'knit': grid(16, 14, (i, j, x, y, w, h) => { for (const s of [-1, 1]) { c.save(); c.translate(x + w / 2 + s * w * .22, y + h / 2); c.rotate(s * .5); c.fillStyle = a; c.strokeStyle = b; c.lineWidth = 2.5 * N / 512; c.beginPath(); c.ellipse(0, 0, w * .25, h * .58, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = d; c.globalAlpha = .35; c.beginPath(); c.ellipse(-w * .06, -h * .15, w * .09, h * .22, 0, 0, 7); c.fill(); c.restore(); } }); rough = 1; scale = 1.3; break;
    case 'choco': fill(b); grid(5, 4, (i, j, x, y, w, h) => { const m = 8 * N / 512; c.fillStyle = a; c.beginPath(); c.roundRect(x + m, y + m, w - 2 * m, h - 2 * m, 12 * N / 512); c.fill();
      c.fillStyle = d; c.beginPath(); c.roundRect(x + m * 2.4, y + m * 2.4, w - m * 4.8, h - m * 4.8, 9 * N / 512); c.fill(); c.fillStyle = 'rgba(255,230,210,.22)'; c.beginPath(); c.roundRect(x + m * 3, y + m * 3, w * .45, h * .14, 6); c.fill(); }); rough = .25; break;
    case 'facets': grid(6, 6, (i, j, x, y, w, h) => { for (let q = 0; q < 2; q++) { c.beginPath(); c.moveTo(x, y); if (q) { c.lineTo(x + w, y); } else { c.lineTo(x, y + h); } c.lineTo(x + w, y + h); c.closePath(); c.fillStyle = a; c.fill(); c.globalAlpha = R() * .8; c.fillStyle = R() > .45 ? b : d; c.fill();
      if (R() > .8) { e.fillStyle = d; e.beginPath(); e.moveTo(x, y); e.lineTo(x + (q ? w : 0), y + (q ? 0 : h)); e.lineTo(x + w, y + h); e.fill(); } c.globalAlpha = 1; } }); glow = .7; rough = .08; metal = .35; break;
    case 'gold': grid(3, 8, (i, j, x, y, w, h) => { const o = j % 2 ? w / 2 : 0; for (const xx of [x + o, x + o - N]) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, d); g.addColorStop(.4, a); g.addColorStop(1, b); c.fillStyle = b; c.fillRect(xx, y, w, h); c.fillStyle = g; c.beginPath(); c.roundRect(xx + 4, y + 4, w - 8, h - 8, 8 * N / 512); c.fill(); } }); rough = .28; metal = .75; break;
    case 'ice': veins(22, d, 2); veins(10, b, 3); speck(500, '#fff', 2, 14, .5); rough = .06; metal = .15; scale = 2.2; break;
    case 'pancake': for (let i = 0; i < 130; i++) { c.globalAlpha = .15 + R() * .4; c.fillStyle = b; c.beginPath(); c.ellipse(R() * N, R() * N, (10 + R() * 42) * N / 512, (8 + R() * 30) * N / 512, R() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; veins(6, '#7a3b05', 16); speck(120, d, 5, 16, .9); rough = .5; break;
    case 'quilt': for (let q = -8; q < 16; q++) { line(q * N / 7, 0, q * N / 7 + N, N, b, 4); line(q * N / 7, N, q * N / 7 + N, 0, b, 4); } grid(7, 7, (i, j, x, y) => { c.fillStyle = d; c.beginPath(); c.arc(x + N / 14, y, 6 * N / 512, 0, 7); c.fill(); }); rough = .95; break;
    case 'tiles': fill(b); grid(5, 5, (i, j, x, y, w, h) => { c.fillStyle = a; c.fillRect(x + 4, y + 4, w - 8, h - 8); c.globalAlpha = R() * .22; c.fillStyle = R() > .5 ? '#fff' : '#000'; c.fillRect(x + 4, y + 4, w - 8, h - 8); c.globalAlpha = 1; if ((i * 7 + j * 3) % 11 === 0) { c.fillStyle = d; c.fillRect(x + w * .38, y + h * .38, w * .24, h * .24); } }); rough = .3; break;
    case 'keys': grid(10, 1, (i, j, x, y, w, h) => { c.fillStyle = '#9b927f'; c.fillRect(x, 0, 3 * N / 512, N); if (i % 7 !== 2 && i % 7 !== 6) { c.fillStyle = b; c.beginPath(); c.roundRect(x + w * .66, 0, w * .68, N * .58, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + w * .76, 0, w * .12, N * .52); } }); rough = .15; scale = 3.2; break;
    case 'lava': speck(1600, '#000', 3, 16, .7); speck(500, '#4a1a10', 3, 12, .6); { const s0 = seed; veins(10, b, 8); seed = s0; veins(10, b, 8, e); const s1 = seed; veins(10, d, 2.6); seed = s1; veins(10, d, 2.6, e); } glow = 1.9; rough = .95; scale = 2.4; break;
    case 'galaxy': for (let i = 0; i < 16; i++) { const x = R() * N, y = R() * N, r = (60 + R() * 150) * N / 512, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, (R() > .35 ? b : d) + 'aa'); g.addColorStop(1, b + '00'); c.fillStyle = g; c.fillRect(0, 0, N, N); }
      for (let i = 0; i < 260; i++) { e.fillStyle = c.fillStyle = R() > .3 ? '#fff' : d; const x = R() * N, y = R() * N, r = (.8 + R() * 2.4) * N / 512; for (const t of [c, e]) { t.beginPath(); t.arc(x, y, r, 0, 7); t.fill(); } } glow = 2; rough = .2; metal = .4; scale = 2.6; break;
  }
  const mk2 = (canvas, srgb) => { const t = new THREE.CanvasTexture(canvas); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; return t; };
  // Separate micro-relief from painted color: dark pigments are not deep holes.
  const relief=document.createElement('canvas');relief.width=relief.height=N;
  const rc=relief.getContext('2d'), image=rc.createImageData(N,N), source=c.getImageData(0,0,N,N).data;
  const roughness=document.createElement('canvas');roughness.width=roughness.height=N;
  const rr=roughness.getContext('2d'), ri=rr.createImageData(N,N);
  const grain=kind==='planks'||kind==='tatami', polished=rough<.4;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=(y*N+x)*4, lum=(source[i]*.2126+source[i+1]*.7152+source[i+2]*.0722)/255;
    const noise=R()-.5, fiber=grain?Math.sin(y*.65+Math.sin(x*.025)*2)*5:0;
    const h=Math.round(clamp(128+(lum-.5)*(polished?18:48)+noise*(polished?5:16)+fiber,0,255));
    const rv=Math.round(clamp(rough+(lum-.5)*.12+noise*.045,.08,1)*255);
    image.data[i]=image.data[i+1]=image.data[i+2]=h;image.data[i+3]=255;
    ri.data[i]=ri.data[i+1]=ri.data[i+2]=rv;ri.data[i+3]=255;
  }
  rc.putImageData(image,0,0);rr.putImageData(ri,0,0);
  return { map:mk2(cv,true), bump:mk2(relief,false), roughMap:LOW_POWER?null:mk2(roughness,false), emissive:glow?mk2(ev,true):null, glow, rough, metal, scale };
}
function ambStairs(A) {
  const [kind, c1, c2, c3] = A.s, T = ambSkinTex(kind, c1, c2, c3), W = STAIR_W, D = STEP_D;
  const pos = [], uv = [], col = [], idx = [];
  const quad = (y, z0, z1, bands) => {
    for (let i = 0; i < bands.length - 1; i++) {
      const b0 = pos.length / 3;
      for (const [t, v] of [bands[i], bands[i + 1]]) for (const x of [-W / 2, W / 2]) { const z = lerp(z0, z1, t); pos.push(x, y, z); uv.push(x / T.scale + .5, -z / T.scale); col.push(v, v, v); }
      idx.push(b0, b0 + 2, b0 + 1, b0 + 1, b0 + 2, b0 + 3);
    }
  };
  quad(.004, -(LAND_D + 1.75), 0, [[0, 1], [.93, 1.04], [1, 1.3]]);
  for (let k = 0; k < NUM_STEPS; k++) quad(-(k + 1) * STEP_H + .004, k * D, (k + 1) * D, [[0,.60],[.07,.82],[.22,.96],[.78,1],[.94,1.04],[1,1.12]]);
  quad(-NUM_STEPS * STEP_H + .004, BOTTOM_Z, BOTTOM_Z + FLOOR_D, [[0, .38], [.06, .85], [.15, 1], [1, 1]]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ map:T.map, bumpMap:T.bump, bumpScale:.065, roughnessMap:T.roughMap, roughness:T.roughMap?1:T.rough, metalness:T.metal, vertexColors:true, envMapIntensity:.7 });
  if (T.emissive) { m.emissive.set(0xffffff); m.emissiveMap = T.emissive; m.emissiveIntensity = T.glow; houseAnim.push((t) => { m.emissiveIntensity = T.glow * (.82 + .18 * Math.sin(t * 2.1)); }); }
  const o = mesh(g, m, 0, 0, 0, houseGroup, false); o.userData.ambSkin = true;
}
function ambSky(A) {
  if (!A.k) return;
  const [lo, hi, stars] = A.k;
  const m = new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ lo:{ value:new THREE.Color(lo) }, hi:{ value:new THREE.Color(hi) }, stars:{ value:stars }, time:{ value:0 } },
    vertexShader:'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }',
    fragmentShader:`uniform vec3 lo, hi; uniform float stars, time; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z); }
      void main(){ vec3 d = normalize(vD);
        float t = smoothstep(-.75, .05, d.y);
        vec3 c = mix(hi, lo, t);
        float cl = n(d * 3.5 + vec3(time * .015, 0, 0)) * .65 + n(d * 8.0) * .35;
        c = mix(c, mix(lo, vec3(1), .35 * (1.0 - stars)), smoothstep(.48, .8, cl) * .55);
        c += lo * pow(max(0.0, dot(d, normalize(vec3(0, -.12, 1)))), 6.0) * .55;
        vec3 q = d * 140.0; vec3 id = floor(q); float s = h(id);
        float dotp = smoothstep(.45, .1, length(fract(q) - .5));
        c += step(.982, s) * dotp * stars * (1.6 + sin(time * 2.5 + s * 90.0));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 20), m);
  o.frustumCulled = false; o.renderOrder = -10; o.userData.noAO = true; ambAdd(o);
  ambOn((t) => { m.uniforms.time.value = t; });
  if (scene.fog) scene.fog.color.set(lo).lerp(new THREE.Color(hi), .35);
}
function ambGround(A) {
  if (!A.g) return;
  let ground = null;
  houseGroup.traverse((o) => { if (!ground && o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 160) ground = o; });
  if (!ground) return;
  const [kind, a, b] = A.g, N = 256;
  const t = canvasTex(N, N, (c) => {
    c.fillStyle = a; c.fillRect(0, 0, N, N); c.fillStyle = b;
    if (kind === 'grass') for (let i = 0; i < 2600; i++) { c.globalAlpha = Math.random() * .8; c.fillStyle = Math.random() > .25 ? b : ['#ffe66b', '#ff9fc0', '#ffffff'][i % 3]; c.fillRect(Math.random() * N, Math.random() * N, 1.5, 3 + Math.random() * 5); }
    else if (kind === 'water') for (let i = 0; i < 260; i++) { c.globalAlpha = .1 + Math.random() * .5; c.fillRect(Math.random() * N, Math.random() * N, 10 + Math.random() * 40, 1.5); }
    else if (kind === 'tiles') for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); }
    else if (kind === 'sand') { for (let j = 0; j < 16; j++) { c.globalAlpha = .3; c.beginPath(); for (let x = 0; x <= N; x += 8) c.lineTo(x, j * 16 + Math.sin(x / N * 6.283 * 2 + j) * 5); c.lineTo(N, j * 16 + 6); c.lineTo(0, j * 16 + 6); c.fill(); } }
    else for (let i = 0; i < 1800; i++) { c.globalAlpha = Math.random() * .6; c.fillRect(Math.random() * N, Math.random() * N, 2 + Math.random() * 3, 2 + Math.random() * 3); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(kind === 'tiles' ? 14 : 26);
  ground.material.color.set(0xffffff); ground.material.map = t; ground.material.needsUpdate = true;
  if (kind === 'water') { ground.material.roughness = .18; ground.material.metalness = .35; houseAnim.push((s) => { t.offset.set(Math.sin(s * .15) * .15, s * .03); }); }
}
const ambPx = { value:1 };
let ambTo = null;
const ambAdd = (o) => (ambTo ? ambTo.g : houseGroup).add(o);
const ambOn = (f) => (ambTo ? ambTo.fns : houseAnim).push(f);
function ambParticles(A) {
  if (!A.p) return;
  const [kind, size, add, ...cols] = A.p, n = LOW_POWER ? 55 : 130;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), sd = new Float32Array(n), C = new THREE.Color();
  for (let i = 0; i < n; i++) {
    pos.set([rand(-7, 7), Math.random(), rand(-2.6, 15)], i * 3); C.set(cols[i % cols.length]); col.set([C.r, C.g, C.b], i * 3); sd[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('pc', new THREE.BufferAttribute(col, 3)); g.setAttribute('sd', new THREE.BufferAttribute(sd, 1));
  const mode = { fall:0, rise:1, float:2, drift:3 }[kind];
  const m = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms:{ time:{ value:0 }, size:{ value:size }, px:ambPx, md:{ value:mode }, soft:{ value:add } },
    vertexShader:`uniform float time, size, px; uniform int md; attribute vec3 pc; attribute float sd; varying vec3 vC; varying float vA; varying float vR;
      void main(){ float sp = .55 + sd; float u = position.y; vec3 p = position;
        float base = -clamp(p.z, 0.0, 7.44) * .58;
        if (md == 0) u = fract(u - time * .055 * sp);
        else if (md == 1) u = fract(u + time * .05 * sp);
        else if (md == 3) { p.x = mod(p.x + 7.0 + time * .7 * sp, 14.0) - 7.0; u = u * .65; }
        p.y = base - 1.2 + u * 5.6;
        p.x += sin(time * .7 * sp + sd * 40.0) * (md == 2 ? .55 : .28);
        p.z += cos(time * .5 * sp + sd * 23.0) * (md == 2 ? .45 : .15);
        if (md == 2) p.y += sin(time * .6 * sp + sd * 60.0) * .35;
        vA = smoothstep(0.0, .12, u) * smoothstep(1.0, .78, u);
        if (md == 2) vA = .45 + .55 * sin(time * 1.7 * sp + sd * 80.0);
        vC = pc; vR = time * sp + sd * 6.28;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(size * (.55 + sd) * px / -mv.z, 1.0, 46.0);
        vA *= smoothstep(.8, 2.2, -mv.z);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader:`uniform float soft; varying vec3 vC; varying float vA; varying float vR;
      void main(){ vec2 q = gl_PointCoord - .5; float a;
        if (soft > .5) { float r = length(q) * 2.0; a = pow(max(0.0, 1.0 - r), 2.0) * 1.3; }
        else { float s = sin(vR), c = cos(vR); q = mat2(c, -s, s, c) * q; q.y *= 1.7; a = smoothstep(.5, .36, length(q)) * .92; }
        gl_FragColor = vec4(vC * (soft > .5 ? 1.5 : 1.0), a * vA);
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.userData.noAO = true; ambAdd(o);
  ambOn((t) => { m.uniforms.time.value = t; ambPx.value = renderer.domElement.height * .9; });
}
let ambHaloTex = null;
function ambLamps(A) {
  if (!A.l) return;
  const [kind, ...cols] = A.l, W = STAIR_W, x0 = W / 2 + .06;
  const edges=openEdges(builtHouse), sides=[-1,1].filter(s=>!(s<0?edges.left:edges.right));
  if(!sides.length)return;
  ambHaloTex ||= canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const top = (z) => -clamp(z, 0, BOTTOM_Z) * STEP_H / STEP_D + .72;
  const basic = (c, k = 1.8) => new THREE.MeshBasicMaterial({ color:new THREE.Color(c).multiplyScalar(k) });
  const halos = cols.map((c) => new THREE.SpriteMaterial({ map:ambHaloTex, color:c, transparent:true, opacity:.55, depthWrite:false, blending:THREE.AdditiveBlending }));
  const pools = cols.map((c) => new THREE.MeshBasicMaterial({ map:ambHaloTex, color:c, transparent:true, opacity:.2, depthWrite:false, blending:THREE.AdditiveBlending }));
  const flick = [];
  const noAO = (o) => { o.userData.noAO = true; o.castShadow = false; return o; };
  if (kind === 'bulbs') {
    const geo = new THREE.SphereGeometry(.042, 10, 8), mats = cols.map((c) => basic(c, 2));
    let i = 0;
    for (const s of sides) for (let z = -.9; z < END_Z - .2; z += .34, i++) {
      const y = top(z) + .02 - Math.abs(Math.sin(z * 2.3)) * .2;
      noAO(mesh(geo, mats[i % cols.length], s * (x0 + .1), y, z, houseGroup, false));
      if (i % 2) { const h = new THREE.Sprite(halos[i % cols.length]); h.scale.setScalar(.42); h.position.set(s * (x0 + .1), y, z); houseGroup.add(noAO(h)); }
    }
    houseAnim.push((t) => halos.forEach((h, j) => { h.opacity = .48 + .10 * Math.sin(t * 1.1 + j * 1.9); }));
    return;
  }
  const shapes = {
    lantern:[new THREE.BoxGeometry(.15, .22, .15), new THREE.ConeGeometry(.16, .11, 4)],
    paper:[new THREE.SphereGeometry(.14, 16, 12).scale(1, 1.3, 1), new THREE.CylinderGeometry(.07, .07, .05, 12)],
    orb:[new THREE.SphereGeometry(.105, 20, 14), new THREE.CylinderGeometry(.05, .085, .07, 12)],
    torch:[new THREE.ConeGeometry(.085, .28, 9), new THREE.CylinderGeometry(.075, .045, .16, 9)]
  };
  const [body, cap] = shapes[kind], dark = std(0x1c1512, .5, .6), mats = cols.map((c) => basic(c, kind === 'torch' ? 2.4 : 1.7));
  let i = 0;
  for (const z of [.15, 2.05, 3.95, 5.85, 7.65]) for (const s of sides) {
    const k = (i + (s > 0 ? 1 : 0)) % cols.length, y = top(z) + .3, x = s * x0;
    mesh(new THREE.CylinderGeometry(.022, .022, .34, 8), dark, x, y - .2, z, houseGroup, false);
    const b = noAO(mesh(body, mats[k], x, y + .04, z, houseGroup, false));
    mesh(cap, dark, x, y + (kind === 'torch' ? -.14 : kind === 'orb' ? -.11 : .22), z, houseGroup, false);
    const h = new THREE.Sprite(halos[k]); h.scale.setScalar(1.25); h.position.set(x, y + .06, z); houseGroup.add(noAO(h));
    const step = Math.floor(clamp(z, 0, BOTTOM_Z - .01) / STEP_D), pl = noAO(mesh(new THREE.PlaneGeometry(1.5, STEP_D), pools[k], s * (W / 2 - .75), -(step + 1) * STEP_H + .012, (step + .5) * STEP_D, houseGroup, false));
    pl.rotation.x = -Math.PI / 2; pl.receiveShadow = false;
    if (kind === 'torch') flick.push([b, h, i + s]);
    i++;
  }
  if (flick.length) houseAnim.push((t) => { for (const [b, h, j] of flick) { const f = .85 + .15 * Math.sin(t * 9 + j * 2) * Math.sin(t * 5.3 + j); b.scale.set(1, f * 1.1, 1); h.scale.setScalar(1.35 * f); } });
}
function ambGrade(id) {
  const A = xtOn && HZ && !HZ.lv ? AMB_XT[HZ.look[4]] : AMB[id], u = film.uniforms;
  u.tint.value.set(A ? A.c[0] : '#ffffff'); u.sat.value = A ? A.c[1] : 1;
  if (bloom) { bloom.strength = A ? A.c[2] : .18; bloom.threshold = !A ? .98 : A.c[2] < .46 ? .97 : .88; bloom.radius = A ? .55 : .4; }
}
const AMB_XT = {
  clouds:{ p:['float',.1,1,'#ffffff','#fff3c4'], stars:0, c:['#fbfdff',1.16,.3] },
  city:{ p:['float',.09,1,'#ffdf8a','#8ab6ff'], stars:.3, c:['#f4f7ff',1.16,.5] },
  grass:{ p:['fall',.13,0,'#9fd45a','#e4c94f','#ffffff'], stars:0, c:['#fbfff0',1.18,.3] },
  water:{ p:['rise',.11,1,'#cfffff','#7fe3ff'], stars:0, c:['#eefcff',1.16,.45] },
  stars:{ p:['float',.12,1,'#ffffff','#b08cff'], stars:1, c:['#f4efff',1.22,.7] },
  lava:{ p:['rise',.14,1,'#ff5a0a','#ffb300'], stars:0, c:['#ffefe2',1.22,.7] },
  void:{ p:['rise',.1,1,'#c9a8ff','#7ff6ff'], stars:.8, c:['#f0ecff',1.2,.65] }
};
function ambXt(L, g, fns) {
  const A = AMB_XT[L.look[4]]; if (!A) return;
  const c = new THREE.Color(L.look[0]), hex = (q) => '#' + q.getHexString();
  ambTo = { g, fns };
  try {
    const fog = scene.fog && scene.fog.color.clone();
    ambSky({ k:[hex(c), hex(c.clone().multiplyScalar(.38)), A.stars] });
    if (fog) scene.fog.color.copy(fog);
    ambParticles({ p:A.p });
  } finally { ambTo = null; }
}
// Cozy art pass: static, inexpensive details outside the playable lane.
function cozyHouse(id) {
  hemi.color.lerp(new THREE.Color(0xffecd2), .28);
  hemi.groundColor.setHex(0x80624c);
  hemi.intensity = Math.max(.85, hemi.intensity);
  sun.color.lerp(new THREE.Color(0xffd6a0), .24);
  // Distinct accent palettes for every existing location, with neutral fallback.
  const cozyPalettes = {
    cabin:[0xb97b59,0x52754b,0x83965a], beach:[0xe1c59a,0x558d77,0x9dbb79],
    loft:[0x82786c,0x456b51,0x8ca37a], marble:[0xd8c7a5,0x4e765b,0x9fae7c],
    dojo:[0x9d6746,0x526d37,0xa4b56c], castle:[0x99704b,0x53684c,0x85945d],
    springfield:[0xd28e75,0x5e944d,0xa3bb68], hogwarts:[0x916446,0x49664b,0x859761],
    paris:[0xd6a49a,0x597d54,0x9caa76], tokyo:[0xb77f7c,0x537b65,0x9bb58c],
    newyork:[0x9b8170,0x496b52,0x8ea17c], egypt:[0xd4a86c,0x6e884b,0xb1b36c],
    rio:[0xe0a16c,0x397d52,0x92b45e], marrakech:[0xc77950,0x587c4b,0xa6ac62],
    versalles:[0xd7bc88,0x56754e,0x9ba86b], pirata:[0x996747,0x52775a,0x8fa771],
    maya:[0xa89568,0x41764c,0x86a65a], saloon:[0xb98250,0x687a48,0xa1a16a],
    subte:[0x99816b,0x52755e,0x91a585], nave:[0xb2b8b4,0x537e72,0x9db9a2],
    cyber:[0xa17d9c,0x568d82,0x98b9a1], ovejas:[0xd0ad80,0x6d934e,0xa9bf72],
    embrujada:[0x947065,0x596b50,0x87966b], chocolate:[0xb37d55,0x698447,0xaab76b],
    submarina:[0x85aeb0,0x458a83,0x95bca5], cristal:[0xc1b6d3,0x668e83,0xa8c1a9],
    backrooms:[0xc5ad77,0x71854e,0xa8b47c], reloj:[0xb48b5b,0x607d51,0x9ca86d],
    winxp:[0x9cb6ce,0x528c4a,0x9ec16e], pool:[0x9fc4c2,0x508d70,0xa0c38e],
    gamer:[0x9d829e,0x56866b,0x9bb68c], tron:[0x749ca7,0x4d8d85,0x92bcb0],
    medias:[0xcaa58b,0x64834f,0xa3b378]
  };
  const palette = cozyPalettes[id] || [0xb97b59,0x52754b,0x83965a];
  const pot = std(palette[0],.88), leaf = std(palette[1],.92), leaf2 = std(palette[2],.9);
  const wood = std(0x966744,.85), cream = std(0xe9d4ad,.95);
  const glow = new THREE.MeshBasicMaterial({color:0xffd69a});
  const leafGeo = new THREE.SphereGeometry(.10,7,5);
  const potGeo = new THREE.CylinderGeometry(.13,.09,.20,10);
  const g = new THREE.Group(); houseGroup.add(g);
  for (const side of [-1,1]) {
    const x = side*(STAIR_W/2+.30), z = -.65;
    mesh(potGeo,pot,x,.10,z,g,false);
    for(let j=0;j<5;j++){
      const a=j*2.399;
      const o=mesh(leafGeo,j%2?leaf:leaf2,x+Math.cos(a)*.085,.25+(j%3)*.055,z+Math.sin(a)*.085,g,false);
      o.scale.set(.65,1.35,.48); o.rotation.z=Math.cos(a)*.65;
    }
    const y=-NUM_STEPS*STEP_H, end= BOTTOM_Z+.55;
    box(.22,.30,.22,wood,x,y+.15,end,g,false);
    mesh(new THREE.CylinderGeometry(.13,.18,.17,10),cream,x,y+.43,end,g,false);
    mesh(new THREE.SphereGeometry(.065,8,6),glow,x,y+.39,end,g,false);
  }
}
// Lightweight decorative rain, outside the playable lane. One draw call.
function cozyRain(id) {
  if (!['tokyo','paris','newyork','loft'].includes(id)) return;
  const count = LOW_POWER ? 48 : 110;
  const positions = new Float32Array(count*6), seeds = [];
  for(let i=0;i<count;i++) seeds.push([(i%2?1:-1)*(STAIR_W/2+.55+Math.random()*.65),Math.random()*BOTTOM_Z,Math.random()*4, .9+Math.random()*.7]);
  const geo = new THREE.BufferGeometry();
  const attr = new THREE.BufferAttribute(positions,3); attr.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position',attr);
  const mat = new THREE.LineBasicMaterial({color:0xb7d2e2,transparent:true,opacity:.28,depthWrite:false});
  const rain = new THREE.LineSegments(geo,mat); rain.frustumCulled=false; houseGroup.add(rain);
  let last=-Infinity;
  houseAnim.push(t=>{
    if(t>=last && t-last<.05)return; last=t;
    for(let i=0;i<count;i++){
      const [x,z,phase,speed]=seeds[i], y=surfaceY(z)+.3+((phase-t*speed)%4+4)%4;
      positions.set([x,y,z,x+.035,y-.19,z+.025],i*6);
    }
    attr.needsUpdate=true;
  });
}
// Wall-side hearth accents: animated emissive flames without extra shadow passes.
function cozyHearth(id) {
  if (!['cabin','castle','hogwarts','saloon'].includes(id)) return;
  const g = new THREE.Group(); houseGroup.add(g);
  const x = -STAIR_W/2-.08, z = -.75, y = .45;
  const frame = std(0x695044,.9), back = std(0x30251e,1);
  box(.12,.56,.65,frame,x,y,z,g,false);
  box(.035,.38,.47,back,x+.07,y-.04,z,g,false);
  const flames = [], geo = new THREE.SphereGeometry(.065,8,6);
  for(let i=0;i<5;i++){
    const mat = new THREE.MeshBasicMaterial({color:i%2?0xffc36b:0xe77b32});
    const o = mesh(geo,mat,x+.105,y-.12,z+(i-2)*.075,g,false);
    flames.push(o);
  }
  houseAnim.push(t=>flames.forEach((o,i)=>{
    const h=1.15+.35*Math.sin(t*3.1+i*2.3);
    o.scale.set(.42,h,.7); o.position.y=y-.12+h*.025;
  }));
}
// Architectural depth below the playable surface. No geometry rises into the lane.
function architecturalFinish(id,A) {
  const group=new THREE.Group();houseGroup.add(group);
  const stone=std(new THREE.Color(A.s[1]).multiplyScalar(.65),.82);
  const edge=std(new THREE.Color(A.s[2]),.58);
  const detail=std(new THREE.Color(A.s[3]).multiplyScalar(.8),.66);
  const geo=new THREE.BoxGeometry(1,1,1);
  const base=new THREE.InstancedMesh(geo,stone,NUM_STEPS*2+4);
  const trim=new THREE.InstancedMesh(geo,edge,NUM_STEPS*2+4);
  const caps=new THREE.InstancedMesh(geo,detail,NUM_STEPS*2+4);
  const m=new THREE.Matrix4(), p=new THREE.Vector3(), q=new THREE.Quaternion(), sc=new THREE.Vector3();
  let n=0;
  function part(batch,x,y,z,w,h,d){
    p.set(x,y,z);sc.set(w,h,d);m.compose(p,q,sc);batch.setMatrixAt(n,m);
  }
  for(let k=0;k<NUM_STEPS;k++)for(const side of [-1,1]){
    const x=side*(STAIR_W/2+.025),y=-(k+1)*STEP_H,z=(k+.5)*STEP_D;
    part(base,x,y-.19,z,.07,.27,STEP_D-.025);
    part(trim,x,y-.055,z,.085,.045,STEP_D-.035);
    part(caps,x,y-.28,z,.09,.025,STEP_D-.04);n++;
  }
  for(const side of [-1,1])for(const z of [-LAND_D/2,BOTTOM_Z+FLOOR_D/2]){
    const landing=z>0, y=landing?-NUM_STEPS*STEP_H:0,d=landing?FLOOR_D:LAND_D;
    const x=side*(STAIR_W/2+.025);
    part(base,x,y-.15,z,.07,.23,d-.04);
    part(trim,x,y-.045,z,.085,.035,d-.04);
    part(caps,x,y-.25,z,.09,.025,d-.04);n++;
  }
  for(const batch of [base,trim,caps]){
    batch.count=n;batch.instanceMatrix.needsUpdate=true;batch.receiveShadow=true;group.add(batch);
  }
}
// Distant silhouettes add parallax and scale without touching the playable stairs.
function landscapeDepth(id,A){
  const natural=['rio','beach','ovejas','maya','cabin','dojo','egypt','pirata'];
  const urban=['tokyo','newyork','paris','cyber','loft'];
  if(!natural.includes(id)&&!urban.includes(id))return;
  const city=urban.includes(id), count=LOW_POWER?12:24;
  const tint=new THREE.Color(A.k?.[1]||A.s[2]);
  const mat=std(tint.clone().lerp(new THREE.Color(A.s[1]),.25),.94);
  const geo=city?new THREE.BoxGeometry(1,1,1):new THREE.ConeGeometry(1,1,5);
  const batch=new THREE.InstancedMesh(geo,mat,count);
  const m=new THREE.Matrix4(), p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
  for(let i=0;i<count;i++){
    const side=i%2?1:-1,j=Math.floor(i/2),z=4+j*3.1;
    const wave=.5+.5*Math.sin(i*2.399+id.length);
    const h=city?3+wave*9:2+wave*5;
    p.set(side*(10+wave*7),-10+h/2,z);
    q.setFromAxisAngle(new THREE.Vector3(0,1,0),city?0:i*.7);
    sc.set(city?1.5+wave*2:3+wave*3,h,city?2+wave*2:3+wave*3);
    m.compose(p,q,sc);batch.setMatrixAt(i,m);
  }
  batch.instanceMatrix.needsUpdate=true;houseGroup.add(batch);
}
// Stylized spectators outside the collision corridor, batched by body part.
function ambientCrowd(id){
  const venues={tokyo:{n:10,shirts:[0x34445c,0xe2ded5,0x966d88]},rock:{n:16,shirts:[0x252832,0x963c49,0x48536a]},saloon:{n:6,shirts:[0x936344,0x697c83,0xd0b18b]},paris:{n:4,shirts:[0xb9a49b,0x53677d,0x8b7772]}};
  const cfg=venues[id];if(!cfg)return;
  const count=LOW_POWER?Math.ceil(cfg.n/2):cfg.n,group=new THREE.Group();houseGroup.add(group);
  const batches=[];
  function batch(geo,n=count){const o=new THREE.InstancedMesh(geo,std(0xffffff,.85),n);o.frustumCulled=false;group.add(o);batches.push(o);return o;}
  const torso=batch(new THREE.SphereGeometry(1,12,8)),head=batch(new THREE.SphereGeometry(1,14,10)),hair=batch(new THREE.SphereGeometry(1,12,8)),eyes=batch(new THREE.SphereGeometry(1,8,6),count*2),nose=batch(new THREE.SphereGeometry(1,8,6)),mouth=batch(new THREE.SphereGeometry(1,8,6)),limbs=batch(new THREE.CylinderGeometry(1,1,1,8),count*8),hands=batch(new THREE.SphereGeometry(1,8,6),count*2),shoes=batch(new THREE.SphereGeometry(1,8,6),count*2);
  const matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),scale=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),dir=new THREE.Vector3();
  const people=[],skins=[0xe7b48f,0xa87350,0xf1c9ad,0x79513c],hairs=[0x302721,0x5a3827,0x9b7848,0x27252b];
  function color(o,i,c){o.setColorAt(i,new THREE.Color(c));}
  for(let i=0;i<count;i++){
    const side=i%2?1:-1,row=Math.floor(i/2),x=side*(STAIR_W/2+.85),z=BOTTOM_Z+.35+row*.46,y=-NUM_STEPS*STEP_H;
    const h=.91+(i%5)*.035,skin=skins[i%4],shirt=cfg.shirts[i%cfg.shirts.length];
    people.push({x,y,z,h,side});
    color(torso,i,shirt);color(head,i,skin);color(hair,i,hairs[i%4]);color(nose,i,skin);color(mouth,i,0x754a43);
    for(let j=0;j<2;j++){color(eyes,i*2+j,0x25232a);color(hands,i*2+j,skin);color(shoes,i*2+j,0x34343a);for(let k=0;k<4;k++)color(limbs,i*8+j*4+k,k<2?0x444a58:k===2?shirt:skin);}
  }
  for(const side of [-1,1])box(1.15,.18,FLOOR_D,std(0x665b50,.9),side*(STAIR_W/2+.85),-NUM_STEPS*STEP_H-.09,BOTTOM_Z+FLOOR_D/2,group,false);
  let last=-Infinity;
  houseAnim.push(t=>{
    if(t>=last&&t-last<.065)return;last=t;
    const active=state==='roll',success=state==='end'&&mode==='level'&&campaignTargetReached,broken=state==='end'&&integrity<=0;
    for(let i=0;i<count;i++){
      const {x,y,z,h,side}=people[i],tx=active&&S?S.p[0]:0,tz=active&&S?S.p[2]:BOTTOM_Z+1.5;
      const yaw=Math.atan2(tx-x,tz-z),c=Math.cos(yaw),s=Math.sin(yaw),wave=Math.sin(t*7+i*1.3),lift=success?Math.max(0,wave)*.045:0;
      function point(u,v,w){return [x+h*(u*c+w*s),y+h*v+lift,z+h*(-u*s+w*c)];}
      function shape(o,j,u,v,w,sx,sy,sz){p.set(...point(u,v,w));q.setFromAxisAngle(up,yaw);scale.set(h*sx,h*sy,h*sz);matrix.compose(p,q,scale);o.setMatrixAt(j,matrix);}
      function bone(j,a,b,r){const A=point(...a),B=point(...b);dir.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);const len=dir.length();q.setFromUnitVectors(up,dir.normalize());p.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2);scale.set(h*r,len,h*r);matrix.compose(p,q,scale);limbs.setMatrixAt(j,matrix);}
      shape(torso,i,0,.64,0,.17,.23,.10);shape(head,i,0,.94,0,.105,.135,.10);shape(hair,i,0,1.015,-.018,.111,.085,.103);
      shape(nose,i,0,.935,.101,.023,.03,.025);shape(mouth,i,0,.885,.092,success?.045:.025,.012,.009);
      for(let j=0;j<2;j++){
        const sign=j?1:-1,k=i*8+j*4;
        shape(eyes,i*2+j,sign*.043,.965,.093,.016,.012,.009);
        bone(k,[sign*.085,.46,0],[sign*.085,.24,0],.062);bone(k+1,[sign*.085,.24,0],[sign*.085,.065,0],.047);
        shape(shoes,i*2+j,sign*.085,.045,.035,.066,.045,.105);
        const shoulder=[sign*.16,.78,0],elbow=[sign*.23,success?.87:broken?.78:.60,.035],hand=success?[sign*(.075+.075*(1+wave)),.91,.20]:broken?[sign*.105,.98,.07]:[sign*.21,.43+(active?.04*Math.sin(t*3+i):0),.05];
        bone(k+2,shoulder,elbow,.045);bone(k+3,elbow,hand,.035);shape(hands,i*2+j,...hand,.045,.05,.035);
      }
    }
    for(const o of batches)o.instanceMatrix.needsUpdate=true;
  });
}
function ambBuild(id) {
  const A = AMB[id];
  ambGrade(id);
  if (!A) { cozyHouse(id); return; }
  ambHaloTex ||= canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  houseGroup.traverse((o) => { if (o.isPoints && o.material.isPointsMaterial && !o.material.map) { o.material.map = ambHaloTex; o.material.needsUpdate = true; } });
  ambStairs(A); architecturalFinish(id,A); landscapeDepth(id,A); ambSky(A); ambGround(A); ambParticles({...A,p:A.p ? [A.p[0],A.p[1]*.65,...A.p.slice(2)] : null}); ambLamps(A); cozyHouse(id); cozyRain(id); cozyHearth(id); ambientCrowd(id);
  houseAnim.forEach((f) => f(0));
}
/* ---------- pozos de la campaña ---------- */
