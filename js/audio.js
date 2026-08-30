/* ============================================================
   audio.js  —  som retrô gerado na hora (sem arquivos externos)
   Funções globais usadas por criador.js e arcade.js
   ============================================================ */

let audioCtx = null;
function getAudioCtx(){
  if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if(audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function beep(freq, start, dur, type = 'square', vol = 0.18){
  const ctx = getAudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur);
}

function playCoinSound(){
  // clássico "ficha inserida" de fliperama: dois bipes subindo
  beep(988, 0, 0.09);
  beep(1319, 0.09, 0.18);
}
function playChomp(){ beep(220, 0, 0.05, 'square', 0.08); }
function playWin(){ [523, 659, 784, 1047].forEach((f, i) => beep(f, i * 0.12, 0.16)); }
function playLose(){ beep(180, 0, 0.12, 'sawtooth', 0.15); beep(120, 0.12, 0.3, 'sawtooth', 0.15); }

/* trilhas 8-bit, uma por etapa, geradas na hora (sem arquivos). 0 = pausa. */
const bgTracks = {
  historia: { riff: [440, 523, 587, 523, 349, 440, 523, 392],        step: 300, type: 'triangle', vol: 0.05 },
  video:    { riff: [392, 0, 494, 587, 0, 494, 440, 0],              step: 300, type: 'sine',     vol: 0.05 },
  quiz:     { riff: [523, 0, 659, 0, 784, 659, 587, 0],              step: 230, type: 'square',   vol: 0.05 },
  // uma trilha por fase do Pac-Man — troca quando o player passa de fase
  // fase 1: tema clássico da abertura, mais calmo
  jogo1:    { riff: [493.88, 987.77, 739.99, 622.25, 987.77, 739.99, 622.25, 0,
                     523.25, 1046.5, 783.99, 659.25, 1046.5, 783.99, 659.25, 0], step: 160, type: 'square',   vol: 0.05 },
  // fase 2: mais rápida e saltitante
  jogo2:    { riff: [587.33, 587.33, 880, 587.33, 698.46, 587.33, 440, 0,
                     523.25, 523.25, 784, 523.25, 659.25, 523.25, 392, 0],       step: 132, type: 'square',   vol: 0.05 },
  // fase 3: tensa, quase uma sirene
  jogo3:    { riff: [659.25, 622.25, 659.25, 622.25, 659.25, 493.88, 587.33, 523.25,
                     440, 466.16, 493.88, 523.25, 493.88, 466.16, 440, 0],       step: 108, type: 'sawtooth', vol: 0.045 }
};
let bgStep = 0, bgTimer = null, bgCurrent = null;
function startBgMusic(name = 'historia'){
  const track = bgTracks[name] || bgTracks.historia;
  if(bgTimer && bgCurrent === name) return;   // essa trilha já está tocando
  stopBgMusic();
  bgCurrent = name;
  bgStep = 0;
  bgTimer = setInterval(() => {
    const note = track.riff[bgStep % track.riff.length];
    if(note) beep(note, 0, (track.step / 1000) * 0.9, track.type, track.vol);
    bgStep++;
  }, track.step);
}
function stopBgMusic(){ clearInterval(bgTimer); bgTimer = null; bgCurrent = null; }

/* desbloqueia áudio/voz no primeiro toque — necessário no Chrome Android/iOS,
   que só liberam som depois de um gesto direto do usuário */
let audioUnlocked = false;
function unlockAudioAndVoice(){
  if(audioUnlocked) return;
  audioUnlocked = true;
  getAudioCtx();
  if('speechSynthesis' in window){
    const warmup = new SpeechSynthesisUtterance(' ');
    warmup.volume = 0;
    speechSynthesis.speak(warmup);
  }
}
document.addEventListener('click', unlockAudioAndVoice, { once: true });
document.addEventListener('touchstart', unlockAudioAndVoice, { once: true });

/* se o celular travar em segundo plano, para a música pra não tocar escondida */
document.addEventListener('visibilitychange', () => {
  if(document.hidden) stopBgMusic();
});
