/* ============================================================
   arcade.js  —  Fliperama "A Aventura do Pac-Man" em tela cheia.
   4 etapas: História (slides) -> Vídeo -> Desafio (quiz) -> Jogar.
   ============================================================ */

const arcadeEl = () => document.getElementById('arcade');
let currentStage = 'historia';

/* ---------- abrir / fechar o fliperama ---------- */
function openArcade(){
  unlockAudioAndVoice();
  arcadeEl().classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  // tenta tela cheia de verdade (com queda suave se o navegador recusar)
  const root = document.documentElement;
  if(root.requestFullscreen){ root.requestFullscreen().catch(() => {}); }
  storySlide = 0;
  showStage('historia');
}

function closeArcade(){
  arcadeEl().classList.add('hidden');
  document.body.style.overflow = '';
  gameActive = false;
  clearInterval(ghostTimer);
  stopBgMusic();
  if('speechSynthesis' in window) speechSynthesis.cancel();
  if(document.fullscreenElement && document.exitFullscreen){ document.exitFullscreen().catch(() => {}); }
}

/* ---------- troca de etapa ---------- */
function showStage(name){
  currentStage = name;
  document.querySelectorAll('#arcade .stage').forEach(s => {
    s.classList.toggle('hidden', s.id !== 'stage-' + name);
  });
  document.querySelectorAll('.stage-tab').forEach(t => {
    t.classList.toggle('on', t.dataset.stage === name);
  });

  if('speechSynthesis' in window && name !== 'historia') speechSynthesis.cancel();

  const screen = document.querySelector('#arcade .cabinet-screen');
  if(screen) screen.dataset.stage = name;   // deixa o CSS tingir o fundo por etapa

  if(name === 'jogo'){
    startGame();   // startLevel() já dá play na trilha da fase atual
  } else {
    startBgMusic(name);
  }
  if(name === 'historia') goToSlide(storySlide);
  if(name === 'quiz') startQuiz();
}

/* ==========================================================
   ETAPA 1 — HISTÓRIA EM SLIDES (com narração por voz)
   ========================================================== */
let storySlide = 0;
let narrationOn = true;
let ptVoice = null;
const totalSlides = document.querySelectorAll('.story-slide').length || 9;

if('speechSynthesis' in window){
  const pickVoice = () => {
    const voices = speechSynthesis.getVoices();
    const ptVoices = voices.filter(v => v.lang === 'pt-BR' || (v.lang && v.lang.startsWith('pt')));
    // prioriza vozes de melhor qualidade (Google / Natural / Wavenet soam menos robóticas)
    ptVoice = ptVoices.find(v => /google/i.test(v.name))
      || ptVoices.find(v => /natural|wavenet|neural/i.test(v.name))
      || ptVoices.find(v => !v.localService)
      || ptVoices[0]
      || null;
  };
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
  let voiceTries = 0;
  const voicePoll = setInterval(() => {
    if(voiceTries++ > 10){ clearInterval(voicePoll); return; }
    pickVoice();
  }, 300);
}

function speakSlide(i){
  if(!narrationOn || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const slide = document.querySelector(`.story-slide[data-i="${i}"]`);
  if(!slide) return;
  const title = slide.querySelector('h2')?.textContent || '';
  const text = slide.querySelector('.story-text')?.textContent || '';
  const utter = new SpeechSynthesisUtterance(title + '. ' + text);
  utter.lang = 'pt-BR';
  if(ptVoice) utter.voice = ptVoice;
  utter.rate = 0.92;
  utter.pitch = 1;
  speechSynthesis.speak(utter);
}

function toggleNarration(){
  narrationOn = !narrationOn;
  const btn = document.getElementById('narration-toggle');
  if(btn) btn.textContent = narrationOn ? '🔊' : '🔇';
  if(!narrationOn) speechSynthesis.cancel();
  else speakSlide(storySlide);
}

function goToSlide(i){
  storySlide = i;
  document.querySelectorAll('.story-slide').forEach(s => s.classList.toggle('on', +s.dataset.i === i));
  document.querySelectorAll('.story-dots .dot').forEach(d => d.classList.toggle('on', +d.dataset.i === i));
  const counter = document.getElementById('slide-counter');
  if(counter) counter.textContent = `SLIDE ${i + 1} / ${totalSlides}`;
  document.getElementById('story-next-btn').textContent = (i === totalSlides - 1) ? 'IR PRO VÍDEO 🎬' : 'PRÓXIMO ▶';
  speakSlide(i);
}

function nextSlide(){
  beep(700, 0, 0.05, 'square', 0.1);
  if(storySlide >= totalSlides - 1){
    if('speechSynthesis' in window) speechSynthesis.cancel();
    showStage('video');
    return;
  }
  goToSlide(storySlide + 1);
}

function skipStory(){
  if('speechSynthesis' in window) speechSynthesis.cancel();
  showStage('quiz');
}

/* ==========================================================
   ETAPA 3 — DESAFIO (quiz sobre a história)
   ========================================================== */
const quizData = [
  {
    q: 'Em que país o Pac-Man foi criado?',
    options: ['Estados Unidos', 'Japão', 'Brasil'],
    correct: 1,
    explica: 'O Pac-Man nasceu no Japão, feito pela empresa Namco em 1980.'
  },
  {
    q: 'Quem criou o Pac-Man?',
    options: ['Toru Iwatani', 'Mario Bros', 'Shigeru Miyamoto'],
    correct: 0,
    explica: 'Foi Toru Iwatani, que tinha só 25 anos e trabalhava na Namco.'
  },
  {
    q: 'De onde surgiu a ideia do formato do Pac-Man?',
    options: ['De uma bola de futebol', 'De uma pizza sem uma fatia', 'De uma lua cheia'],
    correct: 1,
    explica: 'A lenda diz que Iwatani se inspirou numa pizza com uma fatia faltando.'
  },
  {
    q: 'Em que processador o jogo original rodava?',
    options: ['Zilog Z80', 'Intel i9', 'Um super computador'],
    correct: 0,
    explica: 'Rodava no Zilog Z80, com memória milhares de vezes menor que a de um celular de hoje.'
  },
  {
    q: 'Que tipo de jogo era o mais popular antes do Pac-Man, e que Iwatani não queria fazer?',
    options: ['Jogos de tiro e guerra espacial', 'Jogos de corrida', 'Jogos de dança'],
    correct: 0,
    explica: 'Antes do Pac-Man, faziam muito sucesso os jogos de naves atirando e guerra espacial.'
  }
];
let quizIndex = 0, quizScore = 0;
const stageQuiz = () => document.getElementById('stage-quiz');
const quizBody = () => document.getElementById('quiz-body');
const LETTERS = ['A', 'B', 'C', 'D'];

/* bolinhas do "attract mode" que o Pac-Man come, com atraso escalonado
   pra sumirem na ordem em que ele passa */
function chaseDots(n){
  let out = '';
  for(let i = 0; i < n; i++){
    const d = (0.05 + 0.9 * (i / (n - 1))) * 3.2;
    out += `<i style="animation-delay:${d.toFixed(2)}s"></i>`;
  }
  return out;
}

function startQuiz(){
  quizIndex = 0;
  quizScore = 0;
  // camada de fundo persistente (não é reescrita a cada pergunta)
  stageQuiz().innerHTML = `
    <div class="quiz-chase" aria-hidden="true">
      <div class="chase-row top">
        <span class="chase-pac"></span><span class="chase-ghost g1"></span><span class="chase-ghost g2"></span>
        ${chaseDots(12)}
      </div>
      <div class="chase-row bottom">
        <span class="chase-pac"></span><span class="chase-ghost g3"></span>
        ${chaseDots(12)}
      </div>
    </div>
    <div id="quiz-body"></div>`;
  renderQuizQuestion();
}

function renderQuizQuestion(){
  const it = quizData[quizIndex];
  const pct = (quizIndex / quizData.length) * 100;
  quizBody().innerHTML = `
    <div class="quiz-stage">
      <div class="quiz-head">🧠 DESAFIO PAC-MAN</div>
      <div class="quiz-progress"><i style="width:${pct}%"></i></div>
      <div class="quiz-qnum">PERGUNTA ${quizIndex + 1} / ${quizData.length}</div>
      <div class="quiz-card">
        <p class="quiz-question">${it.q}</p>
        <div class="quiz-options" id="quiz-options">
          ${it.options.map((o, i) => `
            <button class="quiz-opt" data-i="${i}">
              <span class="k">${LETTERS[i]}</span><span>${o}</span>
            </button>`).join('')}
        </div>
        <p class="quiz-explica" id="quiz-explica"></p>
        <button class="arcade-pill hidden" id="quiz-next">PRÓXIMA ▶</button>
      </div>
    </div>`;
  stageQuiz().querySelectorAll('.quiz-opt').forEach(b => {
    b.addEventListener('click', () => answerQuiz(+b.dataset.i));
  });
  stageQuiz().querySelector('#quiz-next').addEventListener('click', nextQuizQuestion);
}

function answerQuiz(i){
  const it = quizData[quizIndex];
  const btns = stageQuiz().querySelectorAll('.quiz-opt');
  btns.forEach(b => b.disabled = true);

  if(i === it.correct){
    btns[i].classList.add('correct');
    quizScore++;
    playWin();
  } else {
    btns[i].classList.add('wrong');
    btns[it.correct].classList.add('correct');
    playLose();
  }
  stageQuiz().querySelector('#quiz-explica').textContent = it.explica;
  const nb = stageQuiz().querySelector('#quiz-next');
  nb.classList.remove('hidden');
  nb.textContent = quizIndex < quizData.length - 1 ? 'PRÓXIMA ▶' : 'VER RESULTADO 🏆';
}

function nextQuizQuestion(){
  quizIndex++;
  if(quizIndex < quizData.length) renderQuizQuestion();
  else showQuizResult();
}

function rankInfo(s, t){
  if(s === t) return 'MESTRE DO ARCADE! 🏆';
  if(s >= t - 1) return 'QUASE PERFEITO! ⭐';
  if(s >= Math.ceil(t / 2)) return 'MANDOU BEM! 👍';
  return 'BORA REVER A HISTÓRIA! 🔁';
}

function showQuizResult(){
  const total = quizData.length;
  const deg = Math.round((quizScore / total) * 360);
  quizBody().innerHTML = `
    <div class="quiz-stage quiz-scoreboard">
      <div class="quiz-head">🏆 RESULTADO</div>
      <div class="score-ring" style="background:conic-gradient(#4CD37B ${deg}deg, #12122a ${deg}deg)">
        <b>${quizScore}/${total}<small>ACERTOS</small></b>
      </div>
      <div class="rank-badge">${rankInfo(quizScore, total)}</div>
      <div class="quiz-options" style="max-width:280px;margin:16px auto 0;">
        <button class="arcade-pill" id="qr-play">▶ JOGAR PAC-MAN</button>
        <button class="arcade-pill" id="qr-again" style="margin-top:8px;">🔁 Refazer desafio</button>
        <button class="arcade-pill" id="qr-send" style="margin-top:8px;">📤 Enviar resultado</button>
      </div>
      <p class="quiz-feedback" id="send-feedback"></p>
    </div>`;
  stageQuiz().querySelector('#qr-play').onclick = () => showStage('jogo');
  stageQuiz().querySelector('#qr-again').onclick = startQuiz;
  stageQuiz().querySelector('#qr-send').onclick = sendQuizResult;
}

// pronto pra conectar num Google Form (link com respostas pré-preenchidas) quando tivermos o link
function sendQuizResult(){
  const feedback = document.getElementById('send-feedback');
  // TODO: quando tivermos o link do Google Form, algo assim:
  // const nome = (window.HERO && HERO.nome) || 'Aluno';
  // window.open(`https://docs.google.com/forms/d/e/FORM_ID/viewform?entry.111=${encodeURIComponent(nome)}&entry.222=${quizScore}/${quizData.length}`, '_blank');
  if(feedback) feedback.textContent = '⏳ Envio automático ainda será conectado — por enquanto, avise o organizador da sua pontuação!';
}

/* ==========================================================
   ETAPA 4 — JOGO PAC-MAN (3 fases)
   ========================================================== */
const levels = [
  [ // fase 1 - fácil, 1 fantasma
    "#############",
    "#...........#",
    "#.##.#.#.##.#",
    "#...........#",
    "#.#.#####.#.#",
    "#.#.......#.#",
    "#.#.#####.#.#",
    "#...........#",
    "#.##.#.#.##.#",
    "#..P.....G..#",
    "#############"
  ],
  [ // fase 2 - mapa maior, 1 fantasma mais rápido
    "###############",
    "#.....#.......#",
    "#.###.#.#####.#",
    "#.#...........#",
    "#.#.#####.###.#",
    "#...#...#.....#",
    "###.#.#.#.#####",
    "#...#.#.#.....#",
    "#.###.#.#####.#",
    "#..P.......G..#",
    "###############"
  ],
  [ // fase 3 - dois fantasmas
    "###############",
    "#....#....#...#",
    "#.##.#.##.#.#.#",
    "#.#.......#.#.#",
    "#.#.#####.#.#.#",
    "#.#.#...#...#.#",
    "#...#.#####.#.#",
    "#.#.#.......#.#",
    "#.#.#.#####.#.#",
    "#..P.....G.G..#",
    "###############"
  ]
];
const ghostSpeeds = [700, 520, 380];

let grid = [];
let player = { row: 0, col: 0 };
let ghosts = [];
let score = 0;
let dotsLeft = 0;
let gameActive = false;
let ghostTimer = null;
let currentLevel = 0;

function buildMaze(){
  const mazeRows = levels[currentLevel];
  const mazeEl = document.getElementById('maze');
  mazeEl.innerHTML = '';
  mazeEl.style.gridTemplateColumns = `repeat(${mazeRows[0].length}, 1fr)`;
  mazeEl.style.gridTemplateRows = `repeat(${mazeRows.length}, 1fr)`;
  grid = [];
  dotsLeft = 0;
  ghosts = [];
  for(let r = 0; r < mazeRows.length; r++){
    const rowArr = [];
    for(let c = 0; c < mazeRows[r].length; c++){
      const ch = mazeRows[r][c];
      let type = 'path';
      if(ch === '#') type = 'wall';
      else if(ch === 'P'){ type = 'path'; player = { row: r, col: c }; }
      else if(ch === 'G'){ type = 'path'; ghosts.push({ row: r, col: c }); }
      else if(ch === '.'){ type = 'dot'; dotsLeft++; }
      const cell = document.createElement('div');
      cell.className = 'cell ' + type;
      cell.style.gridColumn = c + 1;
      cell.style.gridRow = r + 1;
      if(type === 'dot'){
        const d = document.createElement('span');
        d.className = 'dot-mark';
        cell.appendChild(d);
      }
      mazeEl.appendChild(cell);
      rowArr.push({ type, el: cell });
    }
    grid.push(rowArr);
  }
  const pEl = document.createElement('div');
  pEl.id = 'pac'; pEl.className = 'pac';
  pEl.style.gridColumn = player.col + 1; pEl.style.gridRow = player.row + 1;
  mazeEl.appendChild(pEl);

  ghosts.forEach((g, i) => {
    const gEl = document.createElement('div');
    gEl.id = 'ghost-' + i; gEl.className = 'ghost';
    gEl.style.gridColumn = g.col + 1; gEl.style.gridRow = g.row + 1;
    mazeEl.appendChild(gEl);
  });

  score = 0;
  document.getElementById('level-num').textContent = currentLevel + 1;
  document.getElementById('level-total').textContent = levels.length;
  updateHUD();
}

function updateHUD(){
  document.getElementById('score').textContent = score;
  document.getElementById('dots-left').textContent = dotsLeft + ' restantes';
}

function isWalkable(r, c){
  if(r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return false;
  return grid[r][c].type !== 'wall';
}

const PAC_FACING = { right: 0, down: 90, left: 180, up: -90 };

function movePlayer(dir){
  if(!gameActive) return;
  const pEl = document.getElementById('pac');
  // vira a cabeça pro lado pressionado (mesmo batendo na parede)
  if(pEl && PAC_FACING[dir] !== undefined) pEl.style.transform = `rotate(${PAC_FACING[dir]}deg)`;

  let { row, col } = player;
  if(dir === 'up') row--;
  if(dir === 'down') row++;
  if(dir === 'left') col--;
  if(dir === 'right') col++;
  if(!isWalkable(row, col)) return;
  player = { row, col };
  pEl.style.gridColumn = col + 1; pEl.style.gridRow = row + 1;

  const cell = grid[row][col];
  if(cell.type === 'dot'){
    cell.type = 'path';
    cell.el.innerHTML = '';
    score += 10;
    dotsLeft--;
    updateHUD();
    playChomp();
    if(dotsLeft === 0){ levelComplete(); return; }
  }
  checkCollision();
}

function moveGhostsRandom(){
  if(!gameActive) return;
  ghosts.forEach((ghost, i) => {
    const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
    const options = dirs
      .map(([dr, dc]) => ({ row: ghost.row + dr, col: ghost.col + dc }))
      .filter(p => isWalkable(p.row, p.col));
    if(options.length){
      ghosts[i] = options[Math.floor(Math.random() * options.length)];
      const gEl = document.getElementById('ghost-' + i);
      gEl.style.gridColumn = ghosts[i].col + 1; gEl.style.gridRow = ghosts[i].row + 1;
    }
  });
  checkCollision();
}

function checkCollision(){
  if(ghosts.some(g => g.row === player.row && g.col === player.col)){ endGame(false); }
}

function levelComplete(){
  gameActive = false;
  clearInterval(ghostTimer);
  if(currentLevel < levels.length - 1){
    const flash = document.createElement('div');
    flash.className = 'level-clear';
    flash.innerHTML = `FASE ${currentLevel + 1} CONCLUÍDA!<br><span style="font-size:11px">preparando a próxima...</span>`;
    document.getElementById('stage-jogo').appendChild(flash);
    playWin();
    setTimeout(() => {
      flash.remove();
      currentLevel++;
      startLevel();
    }, 1500);
  } else {
    endGame(true, true);
  }
}

function endGame(won, finalWin){
  gameActive = false;
  clearInterval(ghostTimer);
  stopBgMusic();
  won ? playWin() : playLose();
  const msg = document.getElementById('game-message');
  msg.classList.remove('hidden');
  msg.innerHTML = finalWin
    ? `🏆 VOCÊ ZEROU O JOGO!<br><span>Pontos: ${score}</span><br><button class="arcade-pill" onclick="restartGame()">JOGAR DE NOVO</button>`
    : won
      ? `🎉 VOCÊ VENCEU!<br><span>Pontos: ${score}</span><br><button class="arcade-pill" onclick="restartGame()">JOGAR DE NOVO</button>`
      : `💀 FIM DE JOGO<br><span>Pontos: ${score}</span><br><button class="arcade-pill" onclick="startLevel()">TENTAR DE NOVO</button>`;
}

function startLevel(){
  document.getElementById('game-message').classList.add('hidden');
  buildMaze();
  gameActive = true;
  clearInterval(ghostTimer);
  ghostTimer = setInterval(moveGhostsRandom, ghostSpeeds[currentLevel] || 500);
  startBgMusic('jogo' + Math.min(currentLevel + 1, 3));   // trilha própria desta fase
}

function restartGame(){ currentLevel = 0; startLevel(); }

function startGame(){
  playCoinSound();
  const gs = document.getElementById('stage-jogo');
  gs.classList.remove('power-on');
  void gs.offsetWidth; // reinicia a animação
  gs.classList.add('power-on');
  currentLevel = 0;
  startLevel();
}

/* ==========================================================
   CONTROLES DO FLIPERAMA  (joystick + D-pad + botões + teclado)
   ========================================================== */
// direcionais do fliperama (joystick + D-pad): segurar repete o movimento
document.querySelectorAll('#arcade [data-dir]').forEach(btn => {
  bindHold(btn, () => movePlayer(btn.dataset.dir));
});
// deslizar no labirinto move o Pac-Man
bindSwipe(document.getElementById('maze'), movePlayer);
// deslizar na história troca de slide
bindSwipe(document.getElementById('story-track'), (dir) => {
  if(currentStage !== 'historia') return;
  if(dir === 'left') nextSlide();
  else if(dir === 'right' && storySlide > 0) goToSlide(storySlide - 1);
});

document.querySelectorAll('.stage-tab').forEach(tab => {
  tab.addEventListener('click', () => showStage(tab.dataset.stage));
});

/* botão vermelho = "avançar" conforme a etapa; azul = liga/desliga narração */
function contextNext(){
  beep(760, 0, 0.05, 'square', 0.12);
  if(currentStage === 'historia') nextSlide();
  else if(currentStage === 'video') showStage('quiz');
  else if(currentStage === 'jogo' && !gameActive) restartGame();
}
const cabStart = document.getElementById('cab-start');
const cabSound = document.getElementById('cab-sound');
if(cabStart) cabStart.addEventListener('pointerdown', (e) => { e.preventDefault(); contextNext(); });
if(cabSound) cabSound.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleNarration(); });

/* volta do app em segundo plano: retoma a trilha da etapa atual */
document.addEventListener('visibilitychange', () => {
  if(!document.hidden && !arcadeEl().classList.contains('hidden')){
    startBgMusic(currentStage === 'jogo' ? 'jogo' + Math.min(currentLevel + 1, 3) : currentStage);
  }
});

document.addEventListener('keydown', (e) => {
  if(arcadeEl().classList.contains('hidden')) return;
  if(e.key === 'Escape'){ closeArcade(); return; }
  if(currentStage !== 'jogo') return;
  const map = {
    ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right',
    w:'up', s:'down', a:'left', d:'right', W:'up', S:'down', A:'left', D:'right'
  };
  if(map[e.key]){ movePlayer(map[e.key]); e.preventDefault(); }
});
