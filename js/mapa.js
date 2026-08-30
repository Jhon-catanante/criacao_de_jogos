/* ============================================================
   mapa.js — Mini-jogo estilo Mario: CAMPANHA de fases (cada fase
   com cenário próprio, encadeadas), editor de blocos estilo
   Minecraft com temas prontos, e "Testar Jogo" em TELA CHEIA com
   boneco animado, parallax e cada peça com função de verdade.
   Carrega depois de criador.js.
   ============================================================ */

/* =========================================================
   TILES  (cada peça tem uma função no jogo)
   ========================================================= */
const TILES = {
  ceu:      { emoji:'',   name:'Céu',       kind:'air' },
  nuvem:    { emoji:'☁️', name:'Nuvem',     kind:'air' },
  flor:     { emoji:'🌼', name:'Flor',      kind:'air' },
  mato:     { emoji:'🌿', name:'Mato',      kind:'air' },
  arvore:   { emoji:'🌳', name:'Árvore',    kind:'air' },
  tocha:    { emoji:'🕯️', name:'Tocha',     kind:'air' },
  cogutufo: { emoji:'🍄', name:'Cogumelos', kind:'air' },

  grama:    { emoji:'🟩', name:'Grama',      kind:'solid', css:'mc-grama' },
  terra:    { emoji:'🟫', name:'Terra',      kind:'solid', css:'mc-terra' },
  pedra:    { emoji:'🪨', name:'Pedra',      kind:'solid', css:'mc-pedra' },
  cobble:   { emoji:'🧱', name:'Pedregulho', kind:'solid', css:'mc-cobble' },
  tabua:    { emoji:'🪵', name:'Tábua',      kind:'solid', css:'mc-tabua' },
  areia:    { emoji:'🏜️', name:'Areia',      kind:'solid', css:'mc-areia' },
  neve:     { emoji:'⬜', name:'Neve',       kind:'solid', css:'mc-neve' },
  gelo:     { emoji:'🧊', name:'Gelo',       kind:'solid', css:'mc-gelo' },
  vidro:    { emoji:'🪟', name:'Vidro',      kind:'solid', css:'mc-vidro' },
  obsidiana:{ emoji:'🟪', name:'Obsidiana',  kind:'solid', css:'mc-obsidiana' },
  diamante: { emoji:'💎', name:'Minério',    kind:'solid', css:'mc-diamante' },

  lava:     { emoji:'🌋', name:'Lava',       kind:'hazard', css:'mc-lava' },
  agua:     { emoji:'💧', name:'Água',       kind:'hazard', css:'mc-agua' },
  cacto:    { emoji:'🌵', name:'Cacto',      kind:'hazard' },
  tnt:      { emoji:'🧨', name:'TNT',        kind:'hazard', tnt:true },

  escada:   { emoji:'🪜', name:'Escada',     kind:'climb' },
  mola:     { emoji:'⬆️', name:'Mola',       kind:'spring', css:'spring' },
  porta:    { emoji:'🚪', name:'Porta',      kind:'door',   css:'door' },
  chave:    { emoji:'🔑', name:'Chave',      kind:'key' },
  bandeira: { emoji:'🚩', name:'Bandeira',   kind:'checkpoint' },

  moeda:    { emoji:'🪙', name:'Moeda',      kind:'item' },
  gema:     { emoji:'💠', name:'Esmeralda',  kind:'item' },
  cogumelo: { emoji:'🍄', name:'Cogumelo ❤️', kind:'item', heal:true },

  zumbi:    { emoji:'🧟', name:'Zumbi',      kind:'enemy', hp:3, dmg:1 },
  esqueleto:{ emoji:'💀', name:'Esqueleto',  kind:'enemy', hp:2, dmg:1 },
  slime:    { emoji:'🟢', name:'Slime',      kind:'enemy', hp:1, dmg:1 },
  aranha:   { emoji:'🕷️', name:'Aranha',     kind:'enemy', hp:2, dmg:1 },

  inicio:   { emoji:'🛏️', name:'Spawn',      kind:'start', unique:true },
  objetivo: { emoji:'🧰', name:'Baú',        kind:'goal',  unique:true }
};
const PALETTE_GROUPS = [
  { label:'Blocos',      keys:['grama','terra','pedra','cobble','tabua','areia','neve','gelo','vidro','obsidiana','diamante'] },
  { label:'Perigos',     keys:['lava','agua','cacto','tnt'] },
  { label:'Interativo',  keys:['escada','mola','chave','porta','bandeira'] },
  { label:'Coletar',     keys:['moeda','gema','cogumelo'] },
  { label:'Mobs',        keys:['zumbi','esqueleto','slime','aranha'] },
  { label:'Especiais',   keys:['inicio','objetivo'] },
  { label:'Enfeite',     keys:['nuvem','flor','mato','arvore','tocha','cogutufo'] }
];
const MAP_SIZES = { P:{cols:16,rows:10}, M:{cols:24,rows:12}, G:{cols:34,rows:14} };
const BG_CLASS = { '☀️':'', '🌙':'bg-noite', '🌧️':'bg-chuva', '🌌':'bg-espaco' };
const SKY = '#d9f0ff';

const THEMES = {
  floresta: { nome:'Floresta', icon:'🌲', bg:'☀️', chao:'grama',  sub:'terra', plat:'tabua',  perigo:'agua',  decor:'arvore',   mob:'zumbi' },
  caverna:  { nome:'Caverna',  icon:'🕳️', bg:'🌌', chao:'pedra',  sub:'pedra', plat:'cobble', perigo:'lava',  decor:'diamante', mob:'aranha' },
  castelo:  { nome:'Castelo',  icon:'🏰', bg:'🌙', chao:'cobble', sub:'pedra', plat:'pedra',  perigo:'lava',  decor:'tocha',    mob:'esqueleto' },
  deserto:  { nome:'Deserto',  icon:'🏜️', bg:'☀️', chao:'areia',  sub:'areia', plat:'tabua',  perigo:'cacto', decor:'cacto',    mob:'slime' },
  neve:     { nome:'Neve',     icon:'❄️', bg:'🌧️', chao:'neve',   sub:'gelo',  plat:'gelo',   perigo:'agua',  decor:'arvore',   mob:'slime' }
};
const THEME_KEYS = Object.keys(THEMES);

/* =========================================================
   ESTADO — campanha de fases
   ========================================================= */
const mapState = {
  levels: [], cur: 0,
  tool: 'paint', brush: 'grama',
  combate: { vida: 3, dano: 1, defesa: 0 }
};
const L = () => mapState.levels[mapState.cur];

function fillTemplate(lv){
  const th = THEMES[lv.tema] || THEMES.floresta;
  const { cols, rows } = lv;
  const cells = new Array(cols * rows).fill('ceu');
  const set = (r, c, v) => { if(r >= 0 && r < rows && c >= 0 && c < cols) cells[r * cols + c] = v; };

  for(let c = 0; c < cols; c++){ set(rows - 2, c, th.chao); set(rows - 1, c, th.sub); }

  const pit = Math.floor(cols * 0.44);
  for(let k = 0; k < 2; k++){ set(rows - 2, pit + k, th.perigo); set(rows - 1, pit + k, th.perigo); }

  const plats = [
    { r: rows - 5, c: 3,                       len: 3 },
    { r: rows - 7, c: 7,                       len: 3 },
    { r: rows - 5, c: Math.floor(cols * 0.56), len: 4 },
    { r: rows - 8, c: Math.floor(cols * 0.8),  len: 3 }
  ];
  plats.forEach(p => { for(let k = 0; k < p.len; k++) set(p.r, p.c + k, th.plat); });
  plats.forEach(p => { for(let k = 0; k < p.len; k++) if((p.c + k) % 2 === 0) set(p.r - 1, p.c + k, 'moeda'); });

  set(rows - 6, Math.floor(cols * 0.30), 'cogumelo');
  set(rows - 4, Math.floor(cols * 0.68), 'moeda');
  set(rows - 4, Math.floor(cols * 0.68) + 1, 'moeda');

  // peças interativas de exemplo
  set(rows - 3, Math.floor(cols * 0.38), 'mola');
  set(rows - 3, Math.floor(cols * 0.66), 'bandeira');
  set(rows - 5, Math.floor(cols * 0.5),  'chave');
  set(rows - 3, Math.floor(cols * 0.86), 'porta'); set(rows - 4, Math.floor(cols * 0.86), 'porta');
  set(rows - 3, Math.floor(cols * 0.86) + 1, 'gema');

  set(rows - 3, 4, th.decor);
  set(rows - 3, 6, 'cogutufo');
  set(rows - 3, Math.floor(cols * 0.5) + 2, 'mato');
  set(rows - 3, cols - 6, th.decor);
  set(2, 3, 'nuvem'); set(1, Math.floor(cols * 0.5), 'nuvem'); set(3, cols - 5, 'nuvem');

  set(rows - 3, Math.floor(cols * 0.55), th.mob);
  set(rows - 3, Math.floor(cols * 0.78), th.mob);

  set(rows - 3, 1, 'inicio');
  set(rows - 3, cols - 2, 'objetivo');

  lv.cells = cells;
}
function genLevel(tema){
  const cols = MAP_SIZES.M.cols, rows = MAP_SIZES.M.rows;
  const lv = { tema, bg: THEMES[tema].bg, cols, rows, cells: [], objetivo: { tipo: 'chegar', n: 3 } };
  fillTemplate(lv);
  return lv;
}

/* =========================================================
   Editor — render
   ========================================================= */
function cellVisual(id){
  const t = TILES[id] || TILES.ceu;
  if(t.css) return { cls: t.css, bg: '', emoji: '' };
  if(t.kind === 'air') return { cls: '', bg: SKY, emoji: t.emoji || '' };
  return { cls: '', bg: SKY, emoji: t.emoji };
}
function ensureTemplate(){
  const lv = L(), { cols, rows, cells } = lv;
  for(let c = 0; c < cols; c++){
    if(cells[(rows - 1) * cols + c] === 'ceu') cells[(rows - 1) * cols + c] = 'terra';
    if(cells[(rows - 2) * cols + c] === 'ceu') cells[(rows - 2) * cols + c] = 'grama';
  }
  if(!cells.includes('inicio'))   cells[(rows - 3) * cols + 1] = 'inicio';
  if(!cells.includes('objetivo')) cells[(rows - 3) * cols + (cols - 2)] = 'objetivo';
}
function initMap(sizeKey){
  const s = MAP_SIZES[sizeKey] || MAP_SIZES.M;
  const lv = L(), old = lv.cells, oc = lv.cols, orw = lv.rows;
  const next = new Array(s.cols * s.rows).fill('ceu');
  for(let r = 0; r < Math.min(orw, s.rows); r++)
    for(let c = 0; c < Math.min(oc, s.cols); c++)
      if(old[r * oc + c]) next[r * s.cols + c] = old[r * oc + c];
  lv.cols = s.cols; lv.rows = s.rows; lv.cells = next;
  ensureTemplate();
  buildMapGrid();
  updateMapStatus();
}
function buildPalette(){
  const pal = document.getElementById('tile-palette');
  pal.innerHTML = '';
  PALETTE_GROUPS.forEach(g => {
    const lab = document.createElement('span');
    lab.className = 'pal-label';
    lab.textContent = g.label;
    pal.appendChild(lab);
    g.keys.forEach(k => {
      const t = TILES[k];
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tile-chip' + (k === mapState.brush ? ' selected' : '');
      chip.dataset.key = k;
      chip.innerHTML = `<span class="t-emoji">${t.emoji || '⬛'}</span>${t.name}`;
      chip.addEventListener('click', () => {
        mapState.brush = k;
        mapState.tool = 'paint';
        document.querySelectorAll('.tile-chip').forEach(c => c.classList.toggle('selected', c.dataset.key === k));
        document.querySelectorAll('.map-tool[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === 'paint'));
        updateBrushLabel();
        beep(680, 0, 0.03, 'square', 0.06);
      });
      pal.appendChild(chip);
    });
  });
}
function applyMapBg(){
  const grid = document.getElementById('map-grid');
  grid.classList.remove('bg-noite', 'bg-chuva', 'bg-espaco');
  const cls = BG_CLASS[L().bg];
  if(cls) grid.classList.add(cls);
}
function cellClass(i){
  const lv = L();
  const v = cellVisual(lv.cells[i]);
  const r = Math.floor(i / lv.cols), c = i % lv.cols;
  return 'map-cell' + ((r + c) % 2 ? ' alt' : '') + (v.cls ? ' ' + v.cls : '');
}
function updateCell(i){
  const cell = document.getElementById('map-grid').children[i];
  if(!cell) return;
  const v = cellVisual(L().cells[i]);
  cell.className = cellClass(i);
  cell.style.background = v.bg;
  cell.textContent = v.emoji;
}
function buildMapGrid(){
  const lv = L();
  const grid = document.getElementById('map-grid');
  grid.style.gridTemplateColumns = `repeat(${lv.cols}, 1fr)`;
  grid.innerHTML = '';
  for(let i = 0; i < lv.cols * lv.rows; i++){
    const v = cellVisual(lv.cells[i]);
    const cell = document.createElement('div');
    cell.className = cellClass(i);
    cell.dataset.i = i;
    cell.style.background = v.bg;
    cell.textContent = v.emoji;
    grid.appendChild(cell);
  }
  applyMapBg();
}
function paintAt(i){
  const lv = L();
  if(i == null || i < 0 || i >= lv.cells.length) return;
  const id = mapState.tool === 'erase' ? 'ceu' : mapState.brush;
  if(lv.cells[i] === id) return;
  const t = TILES[id];
  if(t && t.unique){
    const prev = lv.cells.indexOf(id);
    if(prev > -1){ lv.cells[prev] = 'ceu'; updateCell(prev); }
  }
  lv.cells[i] = id;
  updateCell(i);
  updateMapStatus();
  beep(500, 0, 0.02, 'square', 0.04);
}
function updateBrushLabel(){
  const el = document.getElementById('brush-now');
  if(!el) return;
  if(mapState.tool === 'erase'){ el.textContent = 'Borracha — apaga o bloco'; return; }
  const t = TILES[mapState.brush];
  el.textContent = 'Bloco: ' + (t.emoji || '⬛') + ' ' + t.name;
}
function updateMapStatus(){
  const el = document.getElementById('map-status');
  if(!el) return;
  const cells = L().cells;
  const has = k => cells.includes(k);
  const count = kind => cells.filter(id => TILES[id] && TILES[id].kind === kind).length;
  el.innerHTML = `🛏️ Spawn: ${has('inicio') ? '✅' : '❌'} &nbsp;·&nbsp; 🧰 Baú: ${has('objetivo') ? '✅' : '❌'} &nbsp;·&nbsp; 🪙 ${count('item')} &nbsp;·&nbsp; 🧟 ${count('enemy')}`;
}

/* ---- fases ---- */
function loadLevelIntoEditor(){
  renderFases();
  renderTema();
  renderObjetivo();
  buildMapGrid();
  updateMapStatus();
  updateBrushLabel();
}
function renderFases(){
  const bar = document.getElementById('fase-bar');
  let html = mapState.levels.map((lv, i) =>
    `<button type="button" class="fase-chip${i === mapState.cur ? ' on' : ''}" data-i="${i}">${THEMES[lv.tema].icon} Fase ${i + 1}</button>`
  ).join('');
  html += `<button type="button" class="fase-chip add" data-add="1">＋ Fase</button>`;
  if(mapState.levels.length > 1) html += `<button type="button" class="fase-chip del" data-del="1">🗑️</button>`;
  bar.innerHTML = html;
  bar.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => {
    mapState.cur = +b.dataset.i; loadLevelIntoEditor(); beep(600, 0, 0.04, 'square', 0.07);
  }));
  const addB = bar.querySelector('[data-add]');
  if(addB) addB.addEventListener('click', () => {
    mapState.levels.push(genLevel(THEME_KEYS[mapState.levels.length % THEME_KEYS.length]));
    mapState.cur = mapState.levels.length - 1;
    loadLevelIntoEditor(); beep(720, 0, 0.05, 'square', 0.08);
  });
  const delB = bar.querySelector('[data-del]');
  if(delB) delB.addEventListener('click', () => {
    if(mapState.levels.length <= 1) return;
    mapState.levels.splice(mapState.cur, 1);
    mapState.cur = Math.min(mapState.cur, mapState.levels.length - 1);
    loadLevelIntoEditor(); beep(200, 0, 0.12, 'sawtooth', 0.1);
  });
}

/* ---- temas ---- */
function applyTheme(key){
  L().tema = key;
  L().bg = THEMES[key].bg;
  fillTemplate(L());
  buildMapGrid();
  updateMapStatus();
  renderFases();
  document.querySelectorAll('.seg[data-bg]').forEach(x => x.classList.toggle('on', x.dataset.bg === L().bg));
}
function renderTema(){
  const grid = document.getElementById('tema-tipos');
  grid.innerHTML = THEME_KEYS.map(k =>
    `<button type="button" class="opt-chip${L().tema === k ? ' on' : ''}" data-v="${k}"><span class="oc-emoji">${THEMES[k].icon}</span><span>${THEMES[k].nome}</span></button>`
  ).join('');
  grid.querySelectorAll('.opt-chip').forEach(ch => ch.addEventListener('click', () => {
    applyTheme(ch.dataset.v);
    renderTema();
    beep(640, 0, 0.05, 'square', 0.08);
  }));
}

/* ---- objetivo ---- */
const OBJ_TIPOS = [
  { v:'chegar',        emoji:'🏁', label:'Chegar no 🧰' },
  { v:'moedas',        emoji:'🪙', label:'Pegar tudo + 🧰' },
  { v:'moedas_chegar', emoji:'🎯', label:'N itens + 🧰' },
  { v:'derrotar',      emoji:'⚔️', label:'Derrotar mobs + 🧰' },
  { v:'sobreviver',    emoji:'⏱️', label:'Sobreviver N seg' }
];
function objetivoTexto(){
  const o = L().objetivo;
  if(o.tipo === 'chegar')        return 'Chegar no baú 🧰';
  if(o.tipo === 'moedas')        return 'Pegar todos os itens e abrir o baú 🧰';
  if(o.tipo === 'moedas_chegar') return `Pegar ${o.n} itens e abrir o baú 🧰`;
  if(o.tipo === 'derrotar')      return 'Derrotar todos os mobs 🧟 e abrir o baú 🧰';
  if(o.tipo === 'sobreviver')    return `Sobreviver ${o.n} segundos ⏱️`;
  return '';
}
function renderObjetivo(){
  const grid = document.getElementById('obj-tipos');
  grid.innerHTML = OBJ_TIPOS.map(o =>
    `<button type="button" class="opt-chip${L().objetivo.tipo === o.v ? ' on' : ''}" data-v="${o.v}"><span class="oc-emoji">${o.emoji}</span><span>${o.label}</span></button>`
  ).join('');
  grid.querySelectorAll('.opt-chip').forEach(ch => ch.addEventListener('click', () => {
    L().objetivo.tipo = ch.dataset.v;
    renderObjetivo();
    beep(620, 0, 0.04, 'square', 0.07);
  }));
  const needsN = L().objetivo.tipo === 'moedas_chegar' || L().objetivo.tipo === 'sobreviver';
  document.getElementById('obj-num').hidden = !needsN;
  document.getElementById('obj-n').textContent = L().objetivo.n;
  document.getElementById('obj-preview').textContent = 'Objetivo: ' + objetivoTexto();
}

/* ---- combate ---- */
const COMBAT_OPTS = { vida:[1,3,5,8], dano:[1,2,3], defesa:[0,1,2] };
const COMBAT_ICON = { vida:'❤️', dano:'⚔️', defesa:'🛡️' };
function renderCombate(){
  Object.keys(COMBAT_OPTS).forEach(cfg => {
    const grid = document.querySelector(`.opt-grid[data-cfg="${cfg}"]`);
    if(!grid) return;
    grid.innerHTML = COMBAT_OPTS[cfg].map(v =>
      `<button type="button" class="opt-chip${mapState.combate[cfg] === v ? ' on' : ''}" data-v="${v}"><span class="oc-emoji">${COMBAT_ICON[cfg]}</span><span>${v}</span></button>`
    ).join('');
    grid.querySelectorAll('.opt-chip').forEach(ch => ch.addEventListener('click', () => {
      mapState.combate[cfg] = +ch.dataset.v;
      renderCombate();
      beep(600, 0, 0.04, 'square', 0.07);
    }));
  });
}

let mapPainting = false;
(function wireMapEditor(){
  mapState.levels = [ genLevel('floresta'), genLevel('caverna') ];
  mapState.cur = 0;

  buildPalette();
  renderCombate();
  loadLevelIntoEditor();

  const grid = document.getElementById('map-grid');
  grid.addEventListener('pointerdown', (e) => {
    const cell = e.target.closest('.map-cell'); if(!cell) return;
    e.preventDefault();
    mapPainting = true;
    try{ grid.setPointerCapture(e.pointerId); }catch(_){}
    paintAt(+cell.dataset.i);
  });
  grid.addEventListener('pointermove', (e) => {
    if(!mapPainting) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cell = el && el.closest ? el.closest('.map-cell') : null;
    if(cell) paintAt(+cell.dataset.i);
  });
  const stopPaint = () => { mapPainting = false; };
  grid.addEventListener('pointerup', stopPaint);
  grid.addEventListener('pointercancel', stopPaint);

  document.querySelectorAll('.map-tool[data-tool]').forEach(b => {
    b.addEventListener('click', () => {
      mapState.tool = b.dataset.tool;
      document.querySelectorAll('.map-tool[data-tool]').forEach(x => x.classList.toggle('on', x === b));
      updateBrushLabel();
    });
  });
  document.getElementById('map-clear').addEventListener('click', () => {
    L().cells = L().cells.map(() => 'ceu');
    ensureTemplate();
    buildMapGrid();
    updateMapStatus();
    beep(200, 0, 0.15, 'sawtooth', 0.1);
  });
  document.querySelectorAll('.seg[data-size]').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.seg[data-size]').forEach(x => x.classList.toggle('on', x === b));
      initMap(b.dataset.size);
    });
  });
  document.querySelectorAll('.seg[data-bg]').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.seg[data-bg]').forEach(x => x.classList.toggle('on', x === b));
      L().bg = b.dataset.bg;
      applyMapBg();
    });
  });
  document.querySelectorAll('#obj-num .seg[data-num]').forEach(b => {
    b.addEventListener('click', () => {
      L().objetivo.n = Math.max(1, Math.min(60, L().objetivo.n + (+b.dataset.num)));
      renderObjetivo();
    });
  });
})();

/* =========================================================
   JOGAR — campanha em tela cheia
   ========================================================= */
const CS = 40;
const GRAV = 0.9, MOVE_SPD = 3.9, JUMP_V = 14.6, MAX_FALL = 17, CLIMB_SPD = 3.6;
const ATK_FRAMES = 13, ATK_CD = 20, INV_FRAMES = 48;

let pl = null;
const keyInput = { left:false, right:false, jump:false, jumpEdge:false, attack:false, attackEdge:false };

function avatarGame(h){
  const suit = h.trajeCor || CLASSES[h.classe].c1;
  const c2 = CLASSES[h.classe].c2;
  const sk = h.pele, hair = h.cabeloCor;
  const skirt = h.corpo === 'menina' ? `<path d="M3.5,24 H20.5 L22.5,31 H1.5 Z" fill="${suit}"/>` : '';
  return `<svg viewBox="0 0 24 44" xmlns="http://www.w3.org/2000/svg">
    <g class="pv-armB"><rect x="4.4" y="15" width="3.4" height="12.5" rx="1.6" fill="${suit}" opacity=".78"/></g>
    <g class="pv-legB"><rect x="9" y="27" width="3.6" height="15" rx="1.7" fill="${c2}" opacity=".82"/></g>
    <g class="pv-torso">
      <rect x="6" y="13.5" width="12" height="14.5" rx="3.6" fill="${suit}"/>
      ${skirt}
      <circle cx="12" cy="8" r="6.4" fill="${sk}"/>
      <path d="M5.6,8 a6.4,6.4 0 0,1 12.8,0 q-6.4,-4.4 -12.8,0Z" fill="${hair}"/>
      <circle cx="9.7" cy="8" r="1.1" fill="#22314a"/><circle cx="14.3" cy="8" r="1.1" fill="#22314a"/>
    </g>
    <g class="pv-legF"><rect x="11.4" y="27" width="3.6" height="15" rx="1.7" fill="${c2}"/></g>
    <g class="pv-armF"><rect x="16.2" y="15" width="3.4" height="12.5" rx="1.6" fill="${suit}"/></g>
  </svg>`;
}

function openTestWorld(){
  document.getElementById('create-modal').classList.add('hidden');
  document.getElementById('play-screen').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  startPlay(mapState.cur);
}
function closePlay(){
  platStop();
  document.getElementById('play-screen').classList.add('hidden');
  document.body.style.overflow = '';
  if(typeof persist === 'function') persist();
  if(typeof renderMyGames === 'function') renderMyGames();
}
function platStop(){
  if(pl){ pl.active = false; if(pl.raf) cancelAnimationFrame(pl.raf); }
  keyInput.left = keyInput.right = keyInput.jump = keyInput.jumpEdge = keyInput.attack = keyInput.attackEdge = false;
}
function aabb(a, b){
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function updateHearts(){
  const el = document.getElementById('play-hp');
  if(!el || !pl) return;
  let s = '';
  for(let i = 0; i < pl.maxHp; i++) s += i < pl.hp ? '❤️' : '🖤';
  el.textContent = s;
}
function playFlash(txt){
  const stage = document.getElementById('play-stage');
  const f = document.createElement('div');
  f.className = 'play-flash'; f.textContent = txt;
  stage.appendChild(f);
  setTimeout(() => f.remove(), 1200);
}
function playBoom(){
  const stage = document.getElementById('play-stage');
  const b = document.createElement('div');
  b.className = 'play-boom';
  stage.appendChild(b);
  setTimeout(() => b.remove(), 420);
}

function startPlay(levelIdx){
  platStop();
  levelIdx = Math.max(0, Math.min(levelIdx | 0, mapState.levels.length - 1));
  const lv = mapState.levels[levelIdx];
  const { cols, rows, cells } = lv;

  const stage = document.getElementById('play-stage');
  stage.className = 'play-stage ' + (BG_CLASS[lv.bg] || '') + ' tema-' + lv.tema;
  stage.innerHTML = '';

  const bgFar = document.createElement('div'); bgFar.className = 'bg-far';
  const bgMid = document.createElement('div'); bgMid.className = 'bg-mid';
  stage.appendChild(bgFar); stage.appendChild(bgMid);

  const world = document.createElement('div');
  world.className = 'plat-world';
  world.style.width = cols * CS + 'px';
  world.style.height = rows * CS + 'px';
  stage.appendChild(world);

  const solid   = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const springSet = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const iceSet  = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const items = [], enemies = [], hazards = [], climbs = [], doors = [], checkpoints = [];
  let goal = null, start = null;

  const put = (cls, x, y, emoji, fs) => {
    const d = document.createElement('div');
    d.className = 'pt ' + cls;
    d.style.cssText = `left:${x}px;top:${y}px;width:${CS}px;height:${CS}px` + (fs ? `;font-size:${fs}px` : '');
    if(emoji){ d.classList.add('emoji'); d.textContent = emoji; }
    world.appendChild(d);
    return d;
  };

  for(let i = 0; i < cells.length; i++){
    const id = cells[i], t = TILES[id]; if(!t) continue;
    const r = Math.floor(i / cols), c = i % cols;
    const x = c * CS, y = r * CS;

    if(t.kind === 'solid'){
      solid[r][c] = true;
      if(id === 'gelo') iceSet[r][c] = true;
      put(t.css || 'solid', x, y);
    } else if(t.kind === 'spring'){
      solid[r][c] = true; springSet[r][c] = true;
      put('spring', x, y);
    } else if(t.kind === 'door'){
      solid[r][c] = true;
      doors.push({ r, c, el: put('door', x, y) });
    } else if(t.kind === 'hazard'){
      hazards.push({ x: x + 4, y: y + 4, w: CS - 8, h: CS - 8, tnt: !!t.tnt });
      put(t.css || 'emoji', x, y, t.css ? '' : t.emoji, CS * 0.7);
    } else if(t.kind === 'climb'){
      climbs.push({ x, y, w: CS, h: CS });
      put('mc-escada', x, y);
    } else if(t.kind === 'checkpoint'){
      const el = put('emoji checkpoint', x, y, '🚩', CS * 0.72);
      checkpoints.push({ x: x + 4, y: y, w: CS - 8, h: CS, el, used: false });
    } else if(t.kind === 'key'){
      const el = put('emoji key', x, y, '🔑', CS * 0.56);
      items.push({ x: x + CS / 2, y: y + CS / 2, el, got: false, key: true });
    } else if(t.kind === 'item'){
      const el = put('emoji coin', x, y, t.emoji, CS * 0.58);
      items.push({ x: x + CS / 2, y: y + CS / 2, el, got: false, heal: !!t.heal });
    } else if(t.kind === 'enemy'){
      const el = document.createElement('div');
      el.className = 'pt emoji enemy';
      el.style.cssText = `left:0;top:0;width:${CS}px;height:${CS}px;font-size:${CS * 0.72}px;transform:translate(${x}px,${y}px)`;
      el.textContent = t.emoji;
      world.appendChild(el);
      enemies.push({ x, y, w: CS * 0.78, h: CS * 0.82, vx: 1.3, el, dead: false, hp: t.hp || 1, dmg: t.dmg || 1, hitCd: 0 });
    } else if(t.kind === 'goal'){
      goal = { x: x + 2, y: y + 2, w: CS - 4, h: CS - 4 };
      put('emoji goal', x, y, '🧰', CS * 0.8);
    } else if(t.kind === 'start'){
      start = { x: x + CS * 0.15, y: y + CS * 0.02 };
    } else if(id === 'nuvem'){    put('emoji', x, y, '☁️', CS * 0.8).style.opacity = '.9';
    } else if(id === 'flor'){     put('emoji', x, y + CS * 0.16, '🌼', CS * 0.6);
    } else if(id === 'mato'){     put('emoji', x, y + CS * 0.14, '🌿', CS * 0.66);
    } else if(id === 'cogutufo'){ put('emoji', x, y + CS * 0.14, '🍄', CS * 0.6);
    } else if(id === 'arvore'){   put('emoji', x, y - CS * 0.35, '🌳', CS * 1.2);
    } else if(id === 'tocha'){    put('emoji', x, y, '🕯️', CS * 0.7); }
  }
  if(!start) start = { x: CS, y: (rows - 3) * CS };

  const pw = CS * 0.5, ph = CS * 0.94;
  const spH = ph * 1.1, spW = spH * 0.545;
  const player = document.createElement('div');
  player.className = 'plat-player';
  player.style.width = spW + 'px';
  player.style.height = spH + 'px';
  player.innerHTML = avatarGame(HERO);
  world.appendChild(player);

  const slashEl = document.createElement('div');
  slashEl.className = 'slash';
  slashEl.style.display = 'none';
  world.appendChild(slashEl);

  const cb = mapState.combate;
  pl = {
    active: true, raf: 0, levelIdx, total: mapState.levels.length,
    world, stage, bgFar, bgMid, player, slashEl,
    solid, springSet, iceSet, items, enemies, hazards, climbs, doors, checkpoints, goal,
    cols, rows, x: start.x, y: start.y, vx: 0, vy: 0, onGround: false, face: 1,
    pw, ph, spW, spH, spawn: { x: start.x, y: start.y },
    coins: 0, coinsTotal: items.filter(i => !i.heal && !i.key).length, enemiesTotal: enemies.length,
    keys: 0, keysTotal: items.filter(i => i.key).length, doorsOpen: false,
    hp: cb.vida, maxHp: cb.vida, dano: cb.dano, def: cb.defesa, inv: 0, atk: 0, atkCd: 0,
    t0: performance.now(), objetivo: { tipo: lv.objetivo.tipo, n: lv.objetivo.n }
  };

  document.getElementById('play-coins').textContent = '0';
  document.getElementById('play-fase').textContent = `Fase ${levelIdx + 1}/${pl.total}`;
  document.getElementById('play-obj').textContent = objetivoTexto();
  document.getElementById('play-message').classList.add('hidden');
  updateHearts();
  keyInput.jumpEdge = keyInput.attackEdge = false;
  pl.raf = requestAnimationFrame(platLoop);
}

function pSolidCell(r, c){
  if(c < 0 || c >= pl.cols) return true;
  if(r < 0 || r >= pl.rows) return false;
  return pl.solid[r][c];
}
function hurtPlayer(dmg, ex){
  const d = Math.max(1, dmg - pl.def);
  pl.hp -= d;
  pl.inv = INV_FRAMES;
  const dir = pl.x < ex ? -1 : 1;
  pl.vx = dir * 6.5; pl.vy = -6;
  beep(170, 0, 0.12, 'sawtooth', 0.15);
  updateHearts();
  if(pl.hp <= 0){ pl.hp = 0; updateHearts(); platDie('enemy'); }
}
function respawn(){
  if(!pl) return;
  pl.x = pl.spawn.x; pl.y = pl.spawn.y; pl.vx = 0; pl.vy = 0;
  pl.hp = pl.maxHp; pl.inv = 32; updateHearts();
  document.getElementById('play-message').classList.add('hidden');
  pl.active = true;
  pl.raf = requestAnimationFrame(platLoop);
}

function platLoop(){
  if(!pl || !pl.active) return;
  const p = pl;

  // gelo escorrega
  const fr = Math.floor((p.y + p.ph + 1) / CS), fc = Math.floor((p.x + p.pw / 2) / CS);
  const onIce = p.onGround && p.iceSet[fr] && p.iceSet[fr][fc];
  const damp = onIce ? 0.07 : 0.35;

  const tgt = (keyInput.right ? MOVE_SPD : 0) - (keyInput.left ? MOVE_SPD : 0);
  p.vx += (tgt - p.vx) * damp;
  if(Math.abs(p.vx) < 0.04 && !onIce) p.vx = 0;

  const pbox0 = { x: p.x, y: p.y, w: p.pw, h: p.ph };
  const onLadder = p.climbs.length > 0 && p.climbs.some(cl => aabb(pbox0, cl));

  if(keyInput.jumpEdge && p.onGround && !onLadder){ p.vy = -JUMP_V; p.onGround = false; beep(660, 0, 0.06, 'square', 0.1); }
  keyInput.jumpEdge = false;

  if(onLadder) p.vy = keyInput.jump ? -CLIMB_SPD : ((keyInput.left || keyInput.right) ? 0 : 1.4);
  else p.vy = Math.min(p.vy + GRAV, MAX_FALL);

  if(keyInput.attackEdge && p.atkCd <= 0){ p.atk = ATK_FRAMES; p.atkCd = ATK_CD; beep(300, 0, 0.07, 'sawtooth', 0.12); }
  keyInput.attackEdge = false;
  if(p.atk > 0) p.atk--;
  if(p.atkCd > 0) p.atkCd--;
  if(p.inv > 0) p.inv--;

  // move X
  p.x += p.vx;
  {
    const top = Math.floor(p.y / CS), bot = Math.floor((p.y + p.ph - 1) / CS);
    if(p.vx > 0){
      const c = Math.floor((p.x + p.pw) / CS);
      for(let r = top; r <= bot; r++) if(pSolidCell(r, c)){ p.x = c * CS - p.pw; p.vx = 0; break; }
    } else if(p.vx < 0){
      const c = Math.floor(p.x / CS);
      for(let r = top; r <= bot; r++) if(pSolidCell(r, c)){ p.x = (c + 1) * CS; p.vx = 0; break; }
    }
  }
  // move Y
  p.y += p.vy;
  p.onGround = false;
  {
    const lft = Math.floor((p.x + 2) / CS), rgt = Math.floor((p.x + p.pw - 2) / CS);
    if(p.vy > 0){
      const r = Math.floor((p.y + p.ph) / CS);
      for(let c = lft; c <= rgt; c++) if(pSolidCell(r, c)){
        p.y = r * CS - p.ph; p.vy = 0; p.onGround = true;
        if(p.springSet[r] && p.springSet[r][c]){
          p.vy = -JUMP_V * 1.85; p.onGround = false;
          beep(520, 0, 0.09, 'square', 0.14); beep(900, 0.07, 0.12, 'square', 0.1);
        }
        break;
      }
    } else if(p.vy < 0){
      const r = Math.floor(p.y / CS);
      for(let c = lft; c <= rgt; c++) if(pSolidCell(r, c)){ p.y = (r + 1) * CS; p.vy = 0; break; }
    }
  }
  if(onLadder) p.onGround = true;
  if(p.vx > 0.4) p.face = 1; else if(p.vx < -0.4) p.face = -1;

  if(!onLadder && p.y > p.rows * CS + 160) return platDie('fall');

  const hitbox = { x: p.x, y: p.y, w: p.pw, h: p.ph };
  for(const hz of p.hazards) if(aabb(hitbox, hz)){
    if(hz.tnt){ playBoom(); p.hp = 0; updateHearts(); return platDie('tnt'); }
    return platDie('hazard');
  }

  // checkpoints
  for(const cp of p.checkpoints){
    if(cp.used) continue;
    if(aabb(hitbox, cp)){
      cp.used = true; cp.el.classList.add('raised');
      p.spawn = { x: cp.x, y: cp.y };
      beep(700, 0, 0.06, 'square', 0.1); beep(980, 0.06, 0.1, 'square', 0.08);
    }
  }

  // ataque
  const attacking = p.atk > 0;
  const atkBox = attacking ? {
    x: p.face > 0 ? p.x + p.pw - 4 : p.x - CS * 0.62 + 4,
    y: p.y + 4, w: CS * 0.62, h: p.ph - 8
  } : null;
  if(p.slashEl){
    p.slashEl.style.display = attacking ? 'block' : 'none';
    if(attacking){
      p.slashEl.style.left = atkBox.x + 'px';
      p.slashEl.style.top = atkBox.y + 'px';
      p.slashEl.style.width = atkBox.w + 'px';
      p.slashEl.style.height = atkBox.h + 'px';
      p.slashEl.style.transform = `scaleX(${p.face})`;
    }
  }

  // coletar
  for(const it of p.items){
    if(it.got) continue;
    if(Math.abs((p.x + p.pw / 2) - it.x) < CS * 0.55 && Math.abs((p.y + p.ph / 2) - it.y) < CS * 0.62){
      it.got = true; it.el.style.display = 'none';
      if(it.key){
        p.keys++;
        beep(900, 0, 0.07, 'square', 0.12); beep(1250, 0.07, 0.1, 'square', 0.1);
        if(!p.doorsOpen && p.keysTotal > 0 && p.keys >= p.keysTotal){
          p.doorsOpen = true;
          p.doors.forEach(d => { p.solid[d.r][d.c] = false; d.el.classList.add('open'); setTimeout(() => d.el.remove(), 250); });
          beep(600, 0, 0.16, 'square', 0.12);
        }
      } else if(it.heal){
        if(p.hp < p.maxHp){ p.hp++; updateHearts(); }
        beep(880, 0, 0.08, 'square', 0.12); beep(1180, 0.08, 0.12, 'square', 0.1);
      } else {
        p.coins++; document.getElementById('play-coins').textContent = p.coins; playChomp();
      }
    }
  }

  // mobs
  for(const e of p.enemies){
    if(e.dead) continue;
    if(e.hitCd > 0) e.hitCd--;
    e.x += e.vx;
    const footR = Math.floor((e.y + e.h + 3) / CS);
    const aheadC = Math.floor((e.x + (e.vx > 0 ? e.w + 1 : -1)) / CS);
    const midR = Math.floor((e.y + e.h / 2) / CS);
    if(pSolidCell(midR, aheadC) || !pSolidCell(footR, aheadC)) e.vx *= -1;
    e.el.style.transform = `translate(${e.x}px,${e.y}px) scaleX(${e.vx > 0 ? 1 : -1})`;

    if(attacking && e.hitCd <= 0 && aabb(atkBox, e)){
      e.hp -= p.dano; e.hitCd = ATK_FRAMES + 6;
      e.x += p.face * 8;
      e.el.classList.add('hurt');
      setTimeout(() => e.el && e.el.classList.remove('hurt'), 120);
      playChomp();
      if(e.hp <= 0){ e.dead = true; e.el.style.display = 'none'; playWin(); continue; }
    }
    if(aabb(hitbox, e)){
      if(p.vy > 1 && (p.y + p.ph) - e.y < CS * 0.6){
        e.dead = true; e.el.style.display = 'none'; p.vy = -JUMP_V * 0.6; playWin();
      } else if(p.inv <= 0){
        hurtPlayer(e.dmg || 1, e.x);
        if(!pl || !pl.active) return;
      }
    }
  }

  const atGoal = p.goal && aabb(hitbox, p.goal);
  const secs = (performance.now() - p.t0) / 1000;
  const allCoins = p.coinsTotal === 0 || p.coins >= p.coinsTotal;
  const allDead  = p.enemiesTotal === 0 || p.enemies.every(e => e.dead);
  let done = false;
  switch(p.objetivo.tipo){
    case 'chegar':        done = !!atGoal; break;
    case 'moedas':        done = allCoins && atGoal; break;
    case 'moedas_chegar': done = p.coins >= p.objetivo.n && atGoal; break;
    case 'derrotar':      done = allDead && (p.goal ? !!atGoal : true); break;
    case 'sobreviver':    done = secs >= p.objetivo.n; break;
  }
  if(done) return platWin();

  // animação + render
  const moving = Math.abs(p.vx) > 0.6 && p.onGround && !onLadder;
  p.player.classList.toggle('walk', moving);
  p.player.classList.toggle('jump', !p.onGround && !onLadder);
  p.player.classList.toggle('attack', p.atk > ATK_FRAMES - 8);
  p.player.style.opacity = (p.inv > 0 && Math.floor(p.inv / 4) % 2) ? '0.35' : '1';
  p.player.style.transform = `translate(${p.x - (p.spW - p.pw) / 2}px,${p.y + (p.ph - p.spH)}px) scaleX(${p.face})`;

  const sw = p.stage.clientWidth, sh = p.stage.clientHeight;
  const worldW = p.cols * CS, worldH = p.rows * CS;
  // horizontal: centraliza quando a fase cabe na tela, senão segue o herói
  const camX = worldW <= sw
    ? (worldW - sw) / 2
    : Math.max(0, Math.min(p.x + p.pw / 2 - sw / 2, worldW - sw));
  // vertical: se a fase inteira cabe, encosta o chão logo acima dos controles;
  // senão segue o herói mantendo mais céu à vista
  const camY = worldH <= sh
    ? Math.min(0, worldH - sh + 76)
    : Math.max(0, Math.min(p.y + p.ph / 2 - sh * 0.62, worldH - sh));
  p.world.style.transform = `translate(${(-camX) | 0}px,${(-camY) | 0}px)`;
  if(p.bgFar) p.bgFar.style.transform = `translate(${(-camX * 0.22) | 0}px,${(-camY * 0.15) | 0}px)`;
  if(p.bgMid) p.bgMid.style.transform = `translate(${(-camX * 0.5) | 0}px,${(-camY * 0.3) | 0}px)`;

  p.raf = requestAnimationFrame(platLoop);
}

function platDie(reason){
  if(!pl) return;
  pl.active = false;
  cancelAnimationFrame(pl.raf);
  playLose();
  const txt = reason === 'tnt' ? '💥 BOOM! A TNT explodiu e você perdeu tudo!'
    : reason === 'enemy' ? '💀 Você foi derrotado pelos mobs!'
    : '💥 Você caiu / encostou em perigo!';
  const msg = document.getElementById('play-message');
  msg.classList.remove('hidden');
  msg.innerHTML = `<div class="pm-card">${txt}<br><span>Fase ${pl.levelIdx + 1} · Itens: ${pl.coins}</span><br><button class="arcade-pill" onclick="respawn()">TENTAR DE NOVO</button> <button class="arcade-pill ghost" onclick="closePlay()">Voltar a criar</button></div>`;
}
function platWin(){
  if(!pl) return;
  pl.active = false;
  cancelAnimationFrame(pl.raf);
  playWin();
  if(pl.levelIdx + 1 < pl.total){
    playFlash(`FASE ${pl.levelIdx + 2}!`);
    const nxt = pl.levelIdx + 1;
    setTimeout(() => { if(!document.getElementById('play-screen').classList.contains('hidden')) startPlay(nxt); }, 1200);
    return;
  }
  const msg = document.getElementById('play-message');
  msg.classList.remove('hidden');
  const nome = (typeof nomeJogo === 'function') ? nomeJogo() : 'o jogo';
  msg.innerHTML = `<div class="pm-card"><div class="win-hero">${buildAvatarSVG(HERO)}</div>🏆 Você zerou "${nome}"!<br><span>${pl.total} fase(s) · ${pl.coins} itens</span><br><button class="arcade-pill" onclick="startPlay(0)">JOGAR DE NOVO</button> <button class="arcade-pill ghost" onclick="closePlay()">Voltar a criar</button></div>`;
}

/* ---- controles ---- */
function setInput(k, v){
  if(k === 'jump'){ if(v && !keyInput.jump) keyInput.jumpEdge = true; keyInput.jump = v; return; }
  if(k === 'attack'){ if(v && !keyInput.attack) keyInput.attackEdge = true; keyInput.attack = v; return; }
  keyInput[k] = v;
}
document.querySelectorAll('.pad-btn[data-move]').forEach(btn => {
  const k = btn.dataset.move;
  const down = (e) => { e.preventDefault(); setInput(k, true); try{ btn.setPointerCapture(e.pointerId); }catch(_){} };
  const up   = (e) => { if(e && e.preventDefault) e.preventDefault(); setInput(k, false); };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('lostpointercapture', up);
});
bindSwipe(document.getElementById('play-stage'), (dir) => {
  if(dir === 'up'){ setInput('jump', true); setTimeout(() => setInput('jump', false), 90); }
});

document.querySelectorAll('.close-btn[data-modal]').forEach(btn => {
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); closeModal(btn.dataset.modal); });
});

const KEYMAP = {
  ArrowLeft:'left', a:'left', A:'left', ArrowRight:'right', d:'right', D:'right',
  ArrowUp:'jump', w:'jump', W:'jump', ' ':'jump',
  j:'attack', J:'attack', k:'attack', K:'attack', x:'attack', X:'attack'
};
document.addEventListener('keydown', (e) => {
  const ps = document.getElementById('play-screen');
  if(!ps || ps.classList.contains('hidden')) return;
  if(e.key === 'Escape'){ closePlay(); return; }
  const k = KEYMAP[e.key]; if(!k) return;
  setInput(k, true); e.preventDefault();
});
document.addEventListener('keyup', (e) => {
  const k = KEYMAP[e.key]; if(k) setInput(k, false);
});
