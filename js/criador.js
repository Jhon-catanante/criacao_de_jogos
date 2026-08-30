/* ============================================================
   criador.js — "Criar Jogo"
   - Personagem: avatar 2D em camadas, estilo avatar de console,
     com classes de herói (inspiradas em quadrinhos), cabelo,
     pele, rosto, traje, poderes, acessórios e capa.
   - Mapa: editor de tiles 2D top-down.
   - Testar: joga o mapa com o avatar montado.
   ============================================================ */

function openCreate(){ document.getElementById('create-modal').classList.remove('hidden'); }

function closeModal(id){
  const el = document.getElementById(id);
  if(el) el.classList.add('hidden');
}

function showTab(name){
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('on'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('on'));
  document.getElementById('tab-' + name).classList.add('on');
  document.getElementById('tab-btn-' + name).classList.add('on');
}

function toggleCat(headEl){ headEl.parentElement.classList.toggle('open'); }

/* =========================================================
   helpers de toque (também usados por arcade.js)
   ========================================================= */
function bindHold(btn, fn){
  let timer = null;
  const start = (e) => {
    e.preventDefault();
    fn();
    clearInterval(timer);
    timer = setInterval(fn, 130);
    try{ btn.setPointerCapture(e.pointerId); }catch(_){}
  };
  const stop = () => { clearInterval(timer); timer = null; };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('lostpointercapture', stop);
}
function bindSwipe(el, handler){
  if(!el) return;
  let sx = 0, sy = 0, on = false;
  el.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; on = true;
  }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if(!on) return; on = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if(Math.hypot(dx, dy) < 24) return;
    if(Math.abs(dx) > Math.abs(dy)) handler(dx > 0 ? 'right' : 'left');
    else handler(dy > 0 ? 'down' : 'up');
  }, { passive: true });
}

/* =========================================================
   PERSONAGEM — dados
   ========================================================= */
// classes de herói (nomes e visuais originais, inspirados em arquétipos de quadrinhos)
const CLASSES = {
  sentinela: { nome:'Sentinela', c1:'#2f6fd6', c2:'#e23b3b', poder:'escudo',      emblema:'estrela', build:'forte' },
  aranha:    { nome:'Aracno',    c1:'#d23b3b', c2:'#2f4fd6', poder:'teia',        emblema:'aranha',  build:'agil'  },
  blindado:  { nome:'Blindado',  c1:'#d23b3b', c2:'#f2c14e', poder:'energia',     emblema:'reator',  build:'forte' },
  colosso:   { nome:'Colosso',   c1:'#4CAF50', c2:'#6a4bcf', poder:'forca',       emblema:'punho',   build:'bruto' },
  trovao:    { nome:'Trovão',    c1:'#9aa7b5', c2:'#c0392b', poder:'raio',        emblema:'raio',    build:'forte' },
  garras:    { nome:'Lâminas',   c1:'#e0a800', c2:'#1f6fae', poder:'garras',      emblema:'x',       build:'agil'  },
  arcano:    { nome:'Arcano',    c1:'#2f4fd6', c2:'#c0392b', poder:'magia',       emblema:'olho',    build:'normal'},
  felino:    { nome:'Felino',    c1:'#1c1c22', c2:'#6a4bcf', poder:'velocidade',  emblema:'pata',    build:'agil'  }
};
const CLASS_EMOJI = { sentinela:'🛡️', aranha:'🕷️', blindado:'🤖', colosso:'🟢', trovao:'🔨', garras:'🗡️', arcano:'🔮', felino:'🐆' };

const PODERES = {
  fogo:       { n:'Fogo',       e:'🔥', cor:'#ff6a2b' },
  gelo:       { n:'Gelo',       e:'❄️', cor:'#7fd4ff' },
  raio:       { n:'Raio',       e:'⚡', cor:'#ffd23b' },
  teia:       { n:'Teia',       e:'🕸️', cor:'#e8ecf2' },
  energia:    { n:'Energia',    e:'💥', cor:'#4fd0e3' },
  forca:      { n:'Força',      e:'💪', cor:'#ff8f5a' },
  voo:        { n:'Voo',        e:'🕊️', cor:'#cfe4ff' },
  garras:     { n:'Garras',     e:'✖️', cor:'#e9edf3' },
  magia:      { n:'Magia',      e:'✨', cor:'#b06bff' },
  escudo:     { n:'Escudo',     e:'🛡️', cor:'#4a90e2' },
  velocidade: { n:'Velocidade', e:'💨', cor:'#8fe1ff' },
  telecinese: { n:'Telecinese', e:'🌀', cor:'#c58bff' }
};

const HAIR_LABEL  = { careca:'Careca', curto:'Curto', espetado:'Espetado', ondulado:'Ondulado', longo:'Longo', rabo:'Rabo', coque:'Coque', moicano:'Moicano', afro:'Black power' };
const ROSTO_LABEL = { serio:'Sério', sorriso:'Sorriso', bravo:'Bravo', surpreso:'Surpreso', confiante:'Confiante' };

const HERO = {
  classe:'sentinela',
  corpo:'menino',
  cabelo:'curto', cabeloCor:'#3a2a1c',
  pele:'#f1c9a5', rosto:'confiante',
  traje:'heroi', trajeCor:'#2f6fd6',
  poder:'escudo',
  acessorio:'mascara', capa:'azul',
  nome:''
};

/* =========================================================
   PERSONAGEM — desenho do avatar (SVG em camadas)
   ========================================================= */
const HX = 50, HY = 44, HR = 23;

function shade(hex, p){
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = p < 0 ? 0 : 255, a = Math.abs(p);
  r = Math.round((t - r) * a + r);
  g = Math.round((t - g) * a + g);
  b = Math.round((t - b) * a + b);
  return '#' + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
}

function hairBack(style, col){
  if(style === 'afro')  return `<circle cx="50" cy="40" r="29" fill="${col}"/>`;
  if(style === 'longo') return `<path d="M25,42 q-2,44 6,58 h8 V44 Z M75,42 q2,44 -6,58 h-8 V44 Z" fill="${col}"/>`;
  if(style === 'rabo')  return `<path d="M68,28 q24,4 20,32 q-2,16 -14,12 q10,-24 -6,-44 Z" fill="${col}"/>`;
  if(style === 'coque') return `<circle cx="50" cy="17" r="9" fill="${col}"/>`;
  return '';
}
function hairFront(style, col){
  const cap = `<path d="M27,45 q0,-25 23,-25 q23,0 23,25 q-10,-13 -23,-13 q-13,0 -23,13 Z" fill="${col}"/>`;
  switch(style){
    case 'careca':   return `<path d="M37,30 q6,-8 15,-6" stroke="rgba(255,255,255,.25)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'curto':    return cap;
    case 'ondulado': return `<path d="M27,45 q3,-14 11,-11 q3,-13 13,-9 q6,-11 15,-3 q9,-3 7,12 q-11,-11 -26,-11 q-16,0 -27,11 Z" fill="${col}"/>`;
    case 'espetado': return `<path d="M27,46 L31,24 L37,38 L42,20 L48,36 L52,18 L58,36 L63,22 L69,38 L73,27 L73,46 Q50,34 27,46 Z" fill="${col}"/>`;
    case 'longo':    return cap;
    case 'rabo':     return cap;
    case 'coque':    return cap;
    case 'moicano':  return `<path d="M44,46 L43,15 Q50,7 57,15 L56,46 Z" fill="${col}"/>`;
    case 'afro':     return `<path d="M30,38 q20,10 40,0 q-3,9 -20,9 q-17,0 -20,-9 Z" fill="${col}"/>`;
    default:         return cap;
  }
}
function faceShape(rosto){
  const ink = '#26324a';
  const eL = 'cx="42" cy="45"', eR = 'cx="58" cy="45"';
  if(rosto === 'sorriso')
    return `<circle ${eL} r="2.6" fill="${ink}"/><circle ${eR} r="2.6" fill="${ink}"/>
            <path d="M43,54 q7,7 14,0" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  if(rosto === 'bravo')
    return `<line x1="37" y1="41" x2="46" y2="44" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
            <line x1="63" y1="41" x2="54" y2="44" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
            <circle ${eL} r="2.4" fill="${ink}"/><circle ${eR} r="2.4" fill="${ink}"/>
            <path d="M43,57 q7,-6 14,0" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  if(rosto === 'surpreso')
    return `<circle ${eL} r="3.4" fill="${ink}"/><circle ${eR} r="3.4" fill="${ink}"/>
            <circle cx="50" cy="55" r="3.2" fill="${ink}"/>`;
  if(rosto === 'confiante')
    return `<line x1="37" y1="40" x2="46" y2="39" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
            <circle ${eL} r="2.5" fill="${ink}"/><circle ${eR} r="2.5" fill="${ink}"/>
            <path d="M44,54 q7,5 12,-1" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return `<circle ${eL} r="2.5" fill="${ink}"/><circle ${eR} r="2.5" fill="${ink}"/>
          <line x1="45" y1="55" x2="55" y2="55" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;
}
function emblema(kind){
  switch(kind){
    case 'estrela': return `<path d="M50,78 l3,7 8,1 -6,6 2,8 -7,-4 -7,4 2,-8 -6,-6 8,-1Z" fill="#fff"/>`;
    case 'aranha':  return `<circle cx="50" cy="86" r="4" fill="#fff"/><g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M46,85 l-8,-4 M46,88 l-8,3 M54,85 l8,-4 M54,88 l8,3"/></g>`;
    case 'reator':  return `<circle cx="50" cy="86" r="6" fill="none" stroke="#fff" stroke-width="2"/><circle cx="50" cy="86" r="2.4" fill="#fff"/>`;
    case 'punho':   return `<rect x="45" y="81" width="10" height="10" rx="2" fill="#fff"/>`;
    case 'raio':    return `<path d="M53,78 l-9,11 5,0 -3,10 10,-13 -5,0 3,-8Z" fill="#fff"/>`;
    case 'x':       return `<g stroke="#fff" stroke-width="3.4" stroke-linecap="round"><line x1="45" y1="81" x2="55" y2="91"/><line x1="55" y1="81" x2="45" y2="91"/></g>`;
    case 'olho':    return `<ellipse cx="50" cy="86" rx="7" ry="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="50" cy="86" r="2.2" fill="#fff"/>`;
    case 'pata':    return `<g fill="#fff"><circle cx="50" cy="88" r="3.6"/><circle cx="45" cy="83" r="1.8"/><circle cx="50" cy="81" r="1.8"/><circle cx="55" cy="83" r="1.8"/></g>`;
    default:        return '';
  }
}
function accessory(kind, c2){
  switch(kind){
    case 'mascara':  return `<path d="M31,43 q19,-9 38,0 q-1,7 -6,9 q-13,-5 -26,0 q-5,-2 -6,-9 Z" fill="${c2}"/>
      <path d="M36,45 q5,-3 9,0 q-4,4 -9,0 Z" fill="#fff"/><path d="M55,45 q4,-3 9,0 q-5,4 -9,0 Z" fill="#fff"/>`;
    case 'viseira':  return `<rect x="30" y="39" width="40" height="10" rx="5" fill="#1b2333"/><rect x="32" y="41" width="36" height="3.5" rx="2" fill="#7fd4ff"/>`;
    case 'capacete': return `<path d="M26,47 q0,-27 24,-27 q24,0 24,27 q-10,-15 -24,-15 q-14,0 -24,15 Z" fill="${c2}"/><rect x="37" y="40" width="26" height="8" rx="3" fill="#1b2333"/>`;
    case 'bandana':  return `<path d="M27,37 q23,-9 46,0 v6 q-23,-8 -46,0 Z" fill="${c2}"/><path d="M71,39 l13,3 -11,5 z" fill="${c2}"/>`;
    case 'oculos':   return `<g fill="none" stroke="#1b2333" stroke-width="2"><circle cx="42" cy="45" r="5.5"/><circle cx="58" cy="45" r="5.5"/><line x1="47.5" y1="45" x2="52.5" y2="45"/></g>`;
    default:         return '';
  }
}
function powerFX(pkey){
  if(pkey === 'garras'){
    const claw = (x, d) => `<g stroke="#eef2f7" stroke-width="2.4" stroke-linecap="round">
      <line x1="${x}" y1="112" x2="${x + d * 3}" y2="101"/>
      <line x1="${x}" y1="113" x2="${x + d * 5}" y2="108"/>
      <line x1="${x}" y1="115" x2="${x + d * 3}" y2="123"/></g>`;
    return claw(21, -1) + claw(79, 1);
  }
  const col = (PODERES[pkey] || PODERES.energia).cor;
  const orb = x => `<g class="av-fx"><circle cx="${x}" cy="112" r="10" fill="${col}" opacity=".45"/><circle cx="${x}" cy="112" r="5" fill="#fff" opacity=".7"/></g>`;
  return orb(21) + orb(79);
}

function buildAvatarSVG(h){
  const C = CLASSES[h.classe];
  const suit = h.trajeCor || C.c1;
  const c2 = C.c2;
  const pele = h.pele;
  const pkey = h.poder || C.poder;

  const tw = ({ agil:36, normal:42, forte:47, bruto:53 })[C.build] || 42;
  const tx = 50 - tw / 2;
  const armW = C.build === 'agil' ? 10 : (C.build === 'bruto' ? 15 : 12);
  const armLX = tx - armW + 3, armRX = tx + tw - 3;
  const legW = tw * 0.34, legGap = tw * 0.10;
  const legLX = 50 - legGap / 2 - legW, legRX = 50 + legGap / 2;

  const capeCol = { nenhuma:null, vermelha:'#d23b3b', azul:'#2f6fd6', dourada:'#f2c14e', roxa:'#7a4bcf' }[h.capa];
  const cape = capeCol
    ? `<g class="av-cape"><path d="M${tx + 5},70 C${tx - 10},108 ${tx - 4},142 44,144 L56,144 C${tx + tw + 4},142 ${tx + tw + 10},108 ${tx + tw - 5},70 Z" fill="${capeCol}"/></g>`
    : '';

  const trajeExtra =
      h.traje === 'armadura' ? `<rect x="${tx + 3}" y="72" width="${tw - 6}" height="7" rx="3" fill="${shade(suit, -0.18)}"/><rect x="${tx + 3}" y="98" width="${tw - 6}" height="7" rx="3" fill="${shade(suit, -0.18)}"/>`
    : h.traje === 'tunica'   ? `<path d="M${tx},110 h${tw} l-4,10 h-${tw - 8} Z" fill="${shade(suit, -0.12)}"/>`
    : h.traje === 'casual'   ? `<path d="M44,68 l6,9 6,-9" fill="none" stroke="${shade(suit, -0.22)}" stroke-width="2"/>`
    : '';

  return `<svg viewBox="0 0 100 152" class="avatar-svg" xmlns="http://www.w3.org/2000/svg">
    <g class="av-idle">
      ${cape}
      <rect x="${legLX}" y="116" width="${legW}" height="34" rx="7" fill="${suit}"/>
      <rect x="${legRX}" y="116" width="${legW}" height="34" rx="7" fill="${suit}"/>
      <rect x="${legLX}" y="140" width="${legW}" height="10" rx="4" fill="${c2}"/>
      <rect x="${legRX}" y="140" width="${legW}" height="10" rx="4" fill="${c2}"/>
      <rect x="${armLX}" y="70" width="${armW}" height="40" rx="${armW / 2}" fill="${suit}"/>
      <rect x="${armRX}" y="70" width="${armW}" height="40" rx="${armW / 2}" fill="${suit}"/>
      <circle cx="${armLX + armW / 2}" cy="112" r="6.5" fill="${c2}"/>
      <circle cx="${armRX + armW / 2}" cy="112" r="6.5" fill="${c2}"/>
      <rect x="${tx}" y="66" width="${tw}" height="53" rx="12" fill="${suit}"/>
      ${trajeExtra}
      ${h.corpo === 'menina' ? `<path d="M${tx + 2},112 L${tx + tw - 2},112 L${tx + tw + 5},131 L${tx - 5},131 Z" fill="${suit}"/>` : ''}
      ${emblema(C.emblema)}
      <rect x="46" y="60" width="8" height="10" fill="${pele}"/>
      ${hairBack(h.cabelo, h.cabeloCor)}
      <circle cx="41" cy="46" r="4" fill="${pele}"/><circle cx="59" cy="46" r="4" fill="${pele}"/>
      <circle cx="${HX}" cy="${HY}" r="${HR}" fill="${pele}"/>
      ${faceShape(h.rosto)}
      ${h.corpo === 'menina' ? `<g stroke="#26324a" stroke-width="1.6" stroke-linecap="round"><line x1="38.5" y1="43" x2="35.5" y2="41"/><line x1="61.5" y1="43" x2="64.5" y2="41"/></g>` : ''}
      ${hairFront(h.cabelo, h.cabeloCor)}
      ${accessory(h.acessorio, c2)}
      ${powerFX(pkey)}
    </g>
  </svg>`;
}

// versão mini pro token do jogador no mundo de teste
function avatarMini(h, face){
  const suit = h.trajeCor || CLASSES[h.classe].c1;
  const pc = (PODERES[h.poder] || PODERES.energia).cor;
  const skirt = h.corpo === 'menina' ? `<path d="M7,24 L25,24 L27,31 L5,31 Z" fill="${suit}"/>` : '';
  const inner = `
    <ellipse cx="16" cy="23" rx="8" ry="8" fill="${suit}"/>
    ${skirt}
    <circle cx="16" cy="12" r="7" fill="${h.pele}"/>
    <path d="M9,12 a7,7 0 0,1 14,0 q-7,-5 -14,0Z" fill="${h.cabeloCor}"/>
    <circle cx="13.5" cy="12.5" r="1.1" fill="#22314A"/><circle cx="18.5" cy="12.5" r="1.1" fill="#22314A"/>
    <circle cx="24" cy="21" r="2.3" fill="${pc}"/>`;
  return `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">${
    face === 'left' ? `<g transform="translate(32,0) scale(-1,1)">${inner}</g>` : inner
  }</svg>`;
}

/* =========================================================
   PERSONAGEM — grades de opções (montadas por JS)
   ========================================================= */
function hairThumb(style){
  return `<svg viewBox="22 10 56 56" class="oc-face" xmlns="http://www.w3.org/2000/svg">
    ${hairBack(style, '#3a2a1c')}
    <circle cx="50" cy="44" r="19" fill="#f1c9a5"/>
    ${hairFront(style, '#3a2a1c')}
    <circle cx="43" cy="45" r="1.9" fill="#22314A"/><circle cx="57" cy="45" r="1.9" fill="#22314A"/>
  </svg>`;
}
function faceThumb(rosto){
  return `<svg viewBox="26 26 48 40" class="oc-face" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="44" r="19" fill="#f1c9a5"/>${faceShape(rosto)}
  </svg>`;
}

const OPTS = {
  classe:    Object.keys(CLASSES).map(k => ({ v:k, label:CLASSES[k].nome, emoji:CLASS_EMOJI[k] })),
  corpo:     [['menino','Menino','👦'],['menina','Menina','👧'],['neutro','Neutro','🧒']]
               .map(([v, label, emoji]) => ({ v, label, emoji })),
  cabelo:    ['careca','curto','espetado','ondulado','longo','rabo','coque','moicano','afro']
               .map(k => ({ v:k, label:HAIR_LABEL[k], thumb:hairThumb(k) })),
  cabeloCor: ['#1c1c22','#3a2a1c','#7a4a22','#c9861f','#e8b84b','#ededed','#4a90e2','#e05fa8','#57c96b']
               .map(c => ({ v:c, swatch:c })),
  pele:      ['#ffe0bd','#f1c9a5','#e0ac7e','#c68642','#8d5524','#5b3a1a','#a3d977','#9ab7ff']
               .map(c => ({ v:c, swatch:c })),
  rosto:     ['serio','sorriso','bravo','surpreso','confiante']
               .map(k => ({ v:k, label:ROSTO_LABEL[k], thumb:faceThumb(k) })),
  traje:     [['heroi','Herói','🦸'],['armadura','Armadura','⚙️'],['tunica','Túnica','🧙'],['casual','Casual','👕']]
               .map(([v, label, emoji]) => ({ v, label, emoji })),
  trajeCor:  ['#2f6fd6','#d23b3b','#4CAF50','#f2c14e','#7a4bcf','#1c1c22','#e05fa8','#ff6a2b','#9aa7b5']
               .map(c => ({ v:c, swatch:c })),
  poder:     Object.keys(PODERES).map(k => ({ v:k, label:PODERES[k].n, emoji:PODERES[k].e })),
  acessorio: [['nenhum','Nenhum','—'],['mascara','Máscara','🎭'],['viseira','Viseira','🕶️'],['capacete','Capacete','⛑️'],['bandana','Bandana','🎀'],['oculos','Óculos','👓']]
               .map(([v, label, emoji]) => ({ v, label, emoji })),
  capa:      [['nenhuma','Nenhuma','—'],['vermelha','Vermelha','🟥'],['azul','Azul','🟦'],['dourada','Dourada','🟨'],['roxa','Roxa','🟪']]
               .map(([v, label, emoji]) => ({ v, label, emoji }))
};

function optChip(opt, o){
  const on = String(HERO[opt]) === String(o.v) ? ' on' : '';
  let inner;
  if(o.swatch)     inner = `<span class="sw" style="background:${o.swatch}"></span>`;
  else if(o.thumb) inner = `${o.thumb}<span>${o.label}</span>`;
  else             inner = `<span class="oc-emoji">${o.emoji || ''}</span><span>${o.label}</span>`;
  return `<button type="button" class="opt-chip${on}" data-v="${o.v}">${inner}</button>`;
}
function markOn(opt){
  document.querySelectorAll(`.opt-grid[data-opt="${opt}"] .opt-chip`).forEach(c =>
    c.classList.toggle('on', String(c.dataset.v) === String(HERO[opt])));
}
function applyClass(k){
  const C = CLASSES[k];
  HERO.classe = k;
  HERO.trajeCor = C.c1;
  HERO.poder = C.poder;
  markOn('classe'); markOn('trajeCor'); markOn('poder');
  renderHero();
}
function buildOptionGrids(){
  document.querySelectorAll('.opt-grid[data-opt]').forEach(grid => {
    const opt = grid.dataset.opt;
    grid.innerHTML = OPTS[opt].map(o => optChip(opt, o)).join('');
    grid.querySelectorAll('.opt-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const v = chip.dataset.v;
        if(opt === 'classe'){ applyClass(v); }
        else { HERO[opt] = v; markOn(opt); renderHero(); }
        beep(600, 0, 0.04, 'square', 0.07);
      });
    });
  });
}

function renderHero(){
  document.getElementById('char-stage').innerHTML = buildAvatarSVG(HERO);
  document.getElementById('pv-nome').textContent = HERO.nome || 'Seu Herói';
  const C = CLASSES[HERO.classe], P = PODERES[HERO.poder] || PODERES.energia;
  document.getElementById('pv-sub').textContent = `Classe: ${C.nome} · Poder: ${P.n} ${P.e}`;
}
function setName(v){
  HERO.nome = v.trim();
  document.getElementById('pv-nome').textContent = HERO.nome || 'Seu Herói';
}

buildOptionGrids();
renderHero();

function saveGame(){
  beep(900, 0, 0.05, 'square', 0.12);
  beep(1200, 0.06, 0.12, 'square', 0.12);
  alert('Jogo salvo: ' + (HERO.nome || 'Seu Herói') + ' — ' + CLASSES[HERO.classe].nome + '! (protótipo — aqui entra o armazenamento de verdade)');
}

