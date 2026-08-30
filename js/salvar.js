/* ============================================================
   salvar.js — persistência + "Meus Jogos"
   - RASCUNHO (jogopolis:draft): auto-salvo o tempo todo só pra não
     perder o que está sendo editado. NÃO aparece em "Meus Jogos".
   - JOGOS SALVOS (jogopolis:games): só entram quando você aperta
     💾 Salvar (ou ao importar). Apagar remove de verdade.
   - compartilhar por código e por link (#jogo=...); link abre JOGANDO.
   Carrega depois de criador.js e mapa.js.
   ============================================================ */

const GAMES_KEY = 'jogopolis:games';
const DRAFT_KEY = 'jogopolis:draft';
const OLD_KEY   = 'jogopolis:project';
const SHARE_TAG = 'JGP1.';

let gameName = '';
const DEFAULT_HERO = { ...HERO };
const DEFAULT_COMBATE = { vida: 3, dano: 1, defesa: 0 };

function setGameName(v){ gameName = (v || '').slice(0, 40); }
function nomeJogo(){ return (gameName || '').trim() || 'Jogo sem nome'; }
function uid(){ return 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function escapeHtml(s){
  return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
}

/* ---- células em run-length ---- */
function packCells(cells){
  const out = []; let last = null, n = 0;
  for(const c of cells){
    if(c === last){ n++; }
    else { if(last !== null) out.push(last + '*' + n); last = c; n = 1; }
  }
  if(last !== null) out.push(last + '*' + n);
  return out.join(',');
}
function unpackCells(str){
  const out = [];
  if(!str) return out;
  for(const part of String(str).split(',')){
    const i = part.lastIndexOf('*');
    if(i < 0) continue;
    const id = part.slice(0, i), n = +part.slice(i + 1) || 0;
    for(let k = 0; k < n; k++) out.push(id);
  }
  return out;
}

/* ---- serialização ---- */
function serializeProject(){
  return {
    v: 1,
    nome: nomeJogo(),
    hero: { ...HERO },
    combate: { ...mapState.combate },
    levels: mapState.levels.map(l => ({
      tema: l.tema, bg: l.bg, cols: l.cols, rows: l.rows,
      cells: packCells(l.cells),
      objetivo: { tipo: l.objetivo.tipo, n: l.objetivo.n }
    }))
  };
}
function applyProject(data){
  if(!data || typeof data !== 'object') return false;
  try{
    if(data.hero && typeof data.hero === 'object') Object.assign(HERO, data.hero);
    mapState.combate = { ...DEFAULT_COMBATE, ...(data.combate || {}) };

    if(Array.isArray(data.levels) && data.levels.length){
      mapState.levels = data.levels.map(l => {
        const cols = +l.cols || 24, rows = +l.rows || 12;
        let cells = Array.isArray(l.cells) ? l.cells.slice() : unpackCells(l.cells);
        const need = cols * rows;
        if(cells.length !== need){
          const fixed = new Array(need).fill('ceu');
          for(let i = 0; i < Math.min(need, cells.length); i++) fixed[i] = cells[i] || 'ceu';
          cells = fixed;
        }
        return {
          tema: (typeof THEMES !== 'undefined' && THEMES[l.tema]) ? l.tema : 'floresta',
          bg: l.bg || '☀️',
          cols, rows, cells,
          objetivo: {
            tipo: (l.objetivo && l.objetivo.tipo) || 'chegar',
            n: (l.objetivo && +l.objetivo.n) || 3
          }
        };
      });
      mapState.cur = 0;
    }
    gameName = (data.nome || '').slice(0, 40);
    refreshAll();
    return true;
  }catch(e){
    console.warn('applyProject falhou', e);
    return false;
  }
}
function refreshAll(){
  const gn = document.getElementById('game-name');
  if(gn) gn.value = gameName;
  const ni = document.getElementById('nome-input');
  if(ni) ni.value = HERO.nome || '';
  if(typeof buildOptionGrids === 'function') buildOptionGrids();
  if(typeof renderHero === 'function') renderHero();
  if(typeof renderCombate === 'function') renderCombate();
  if(typeof loadLevelIntoEditor === 'function') loadLevelIntoEditor();
}

/* ---- rascunho (auto-save) ---- */
function persist(){
  try{
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ id: mapState.id || null, project: serializeProject() }));
    return true;
  }catch(e){ return false; }
}
function loadDraft(){
  try{ return JSON.parse(localStorage.getItem(DRAFT_KEY)) || null; }
  catch(e){ return null; }
}

/* ---- lista de jogos salvos ---- */
function loadGames(){
  try{ return JSON.parse(localStorage.getItem(GAMES_KEY)) || {}; }
  catch(e){ return {}; }
}
function saveGames(g){
  try{ localStorage.setItem(GAMES_KEY, JSON.stringify(g)); return true; }
  catch(e){ return false; }
}
function commitToGames(){
  try{
    if(!mapState.id) mapState.id = uid();
    const g = loadGames();
    g[mapState.id] = { ...serializeProject(), id: mapState.id, updatedAt: Date.now() };
    if(!saveGames(g)) return false;
    persist();
    return true;
  }catch(e){ return false; }
}

/* ---- código / link ---- */
function encodeProject(obj){
  return SHARE_TAG + btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
}
function decodeProject(code){
  code = String(code || '').trim();
  const urlMatch = code.match(/[#?&]jogo=([^&\s]+)/);
  if(urlMatch) code = urlMatch[1];
  if(code.startsWith(SHARE_TAG)) code = code.slice(SHARE_TAG.length);
  code = code.replace(/\s+/g, '');
  return JSON.parse(decodeURIComponent(escape(atob(code))));
}
function shareLinkFrom(obj){
  return location.href.split('#')[0] + '#jogo=' + encodeProject(obj).slice(SHARE_TAG.length);
}
function shareLink(){ return shareLinkFrom(serializeProject()); }
function shareLinkFor(id){
  const g = loadGames()[id];
  return g ? shareLinkFrom(g) : location.href.split('#')[0];
}

/* ---- toast + copiar ---- */
function toast(msg){
  let t = document.getElementById('toast');
  if(!t){ t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2800);
}
function copyText(txt, okMsg){
  const done = () => toast(okMsg);
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(done).catch(() => fallbackCopy(txt, done));
  } else {
    fallbackCopy(txt, done);
  }
}
function fallbackCopy(txt, cb){
  const ta = document.createElement('textarea');
  ta.value = txt;
  ta.style.cssText = 'position:fixed;top:-9999px;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  try{ document.execCommand('copy'); }catch(e){}
  ta.remove();
  if(cb) cb();
}

/* ---- "Meus Jogos" na home ---- */
function heroThumbSVG(hero){
  try{ return (typeof avatarGame === 'function') ? avatarGame(hero || {}) : '🎮'; }
  catch(e){ return '🎮'; }
}
function renderMyGames(){
  const sec = document.getElementById('my-games-section');
  const wrap = document.getElementById('my-games');
  if(!sec || !wrap) return;
  const list = Object.values(loadGames()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  if(!list.length){ sec.hidden = true; wrap.innerHTML = ''; return; }
  sec.hidden = false;
  wrap.innerHTML = list.map(g => `
    <div class="game-card mine">
      <div class="mg-thumb">${heroThumbSVG(g.hero)}</div>
      <h3>${escapeHtml(g.nome || 'Jogo sem nome')}</h3>
      <p>${(g.levels || []).length} fase(s)${g.id === mapState.id ? ' · <b>editando</b>' : ''}</p>
      <div class="mg-actions">
        <button type="button" class="mg-play" data-play="${g.id}">▶ Jogar</button>
        <button type="button" data-edit="${g.id}">✏️ Editar</button>
        <button type="button" data-link="${g.id}">🔗 Link</button>
        <button type="button" data-del="${g.id}">🗑️</button>
      </div>
    </div>`).join('');
}

function loadGameById(id){
  const g = loadGames()[id];
  if(!g || !applyProject(g)) return false;
  mapState.id = id;
  persist();
  renderMyGames();
  return true;
}
function deleteGame(id){
  const g = loadGames();
  const nome = g[id] && g[id].nome;
  delete g[id];
  saveGames(g);
  if(mapState.id === id) mapState.id = null;   // vira rascunho não salvo (não volta pra lista)
  persist();
  renderMyGames();
  toast(`🗑️ "${nome || 'jogo'}" apagado`);
}
function newProject(){
  Object.keys(DEFAULT_HERO).forEach(k => { HERO[k] = DEFAULT_HERO[k]; });
  mapState.combate = { ...DEFAULT_COMBATE };
  mapState.levels = [ genLevel('floresta'), genLevel('caverna') ];
  mapState.cur = 0;
  mapState.id = null;      // ainda não está em "Meus Jogos"; só entra ao apertar 💾
  gameName = '';
  refreshAll();
}

/* ---- ações dos botões ---- */
function openCreate(){                       // "Criar Jogo Novo"
  newProject();
  persist();
  renderMyGames();
  document.getElementById('create-modal').classList.remove('hidden');
}
function openCreateModal(){
  document.getElementById('create-modal').classList.remove('hidden');
}
function goHome(){
  closeModal('create-modal');
  persist();
  renderMyGames();
}
function playGame(idx){
  document.getElementById('create-modal').classList.add('hidden');
  const sm = document.getElementById('share-modal'); if(sm) sm.classList.add('hidden');
  document.getElementById('play-screen').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  startPlay(idx || 0);
}
function autoName(){
  const names = new Set(Object.values(loadGames()).map(g => g.nome));
  let i = Object.keys(loadGames()).length + 1;
  let nm = 'Meu Jogo ' + i;
  while(names.has(nm)){ i++; nm = 'Meu Jogo ' + i; }
  return nm;
}
function ensureName(){
  if(gameName.trim()) return;
  gameName = autoName();
  const gn = document.getElementById('game-name');
  if(gn) gn.value = gameName;
}

function saveGame(){
  ensureName();
  const ok = commitToGames();
  renderMyGames();
  beep(900, 0, 0.05, 'square', 0.12);
  beep(1200, 0.06, 0.12, 'square', 0.12);
  toast(ok ? `💾 "${nomeJogo()}" salvo em "Meus Jogos"` : '⚠️ Não consegui salvar (armazenamento bloqueado)');
}
function openShare(){
  ensureName();
  document.getElementById('share-code').value = encodeProject(serializeProject());
  const imp = document.getElementById('import-code'); if(imp) imp.value = '';
  document.getElementById('share-modal').classList.remove('hidden');
}
function closeShare(){ document.getElementById('share-modal').classList.add('hidden'); }
function doCopyCode(){
  copyText(document.getElementById('share-code').value, '📋 Código copiado! Cole pra um amigo importar.');
}
function doCopyLink(){
  copyText(shareLink(), '🔗 Link copiado! Quem abrir já entra jogando o seu jogo.');
}
function doImport(){
  const raw = document.getElementById('import-code').value;
  if(!raw || !raw.trim()){ toast('Cole um código ou link primeiro.'); return; }
  let data;
  try{ data = decodeProject(raw); }
  catch(e){ toast('❌ Código inválido — confira se copiou tudo.'); return; }
  mapState.id = uid();
  if(applyProject(data)){
    commitToGames();
    renderMyGames();
    closeShare();
    beep(700, 0, 0.05, 'square', 0.1); beep(1000, 0.06, 0.1, 'square', 0.08);
    toast(`✅ Jogo "${nomeJogo()}" importado pra "Meus Jogos"!`);
  } else {
    toast('❌ Não consegui importar esse jogo.');
  }
}

/* botões dos cards (delegação) */
(function wireMyGames(){
  const wrap = document.getElementById('my-games');
  if(!wrap) return;
  wrap.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.play){ if(loadGameById(b.dataset.play)) playGame(0); }
    else if(b.dataset.edit){ if(loadGameById(b.dataset.edit)) openCreateModal(); }
    else if(b.dataset.link){ copyText(shareLinkFor(b.dataset.link), '🔗 Link copiado! Manda pra quem quiser jogar.'); }
    else if(b.dataset.del){ deleteGame(b.dataset.del); }
  });
})();

/* migração do formato antigo (1 slot) */
(function migrate(){
  try{
    if(localStorage.getItem(DRAFT_KEY) || Object.keys(loadGames()).length) return;
    const old = localStorage.getItem(OLD_KEY);
    if(!old) return;
    const data = JSON.parse(old);
    const id = uid();
    const g = {}; g[id] = { ...data, id, updatedAt: Date.now() };
    saveGames(g);
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ id, project: data }));
    localStorage.removeItem(OLD_KEY);
    localStorage.removeItem('jogopolis:lastId');
  }catch(e){}
})();

/* boot: link compartilhado (joga) > rascunho > novo */
(function boot(){
  const m = (location.hash || '').match(/[#&]jogo=([^&\s]+)/);
  if(m){
    try{
      const data = decodeProject(m[1]);
      if(applyProject(data)){
        mapState.id = uid();
        commitToGames();
        history.replaceState(null, '', location.href.split('#')[0]);
        renderMyGames();
        toast(`▶ Jogando "${nomeJogo()}" (compartilhado)`);
        playGame(0);
        return;
      }
    }catch(e){ /* cai pro fluxo normal */ }
  }
  const d = loadDraft();
  if(d && d.project && applyProject(d.project)){
    mapState.id = d.id || null;
  } else {
    mapState.id = null;
  }
  persist();
  renderMyGames();
})();

/* auto-salvar o rascunho */
setInterval(persist, 4000);
window.addEventListener('beforeunload', persist);
document.addEventListener('visibilitychange', () => { if(document.hidden) persist(); });
