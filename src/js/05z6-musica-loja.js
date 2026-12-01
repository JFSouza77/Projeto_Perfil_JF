/* --- 2.0.9.3 · Musiquinha da lojinha (pedido do JF, 01/12/2026) ---
 * "Seria muito legal se tivéssemos uma trilhazinha sonora dentro da lojinha. Músicazinha de elevador, de loja, bem
 * fraquinha, bem tranquilinha, só pra galera matar o tempo. Eu quero botar trilha sonora no jogo, mas quero começar
 * pela lojinha."
 * A música é gerada aqui mesmo (WebAudio): nada de arquivo (não pesa o jogo, funciona offline, sem direito autoral).
 * Uma bossa de elevador em Fá, 88 bpm, 8 compassos em loop: piano elétrico fazendo a batida da bossa, contrabaixo,
 * vibrafone com a melodia (com o "tremido" do vibrafone) e um chocalhinho bem baixo.
 * Quando toca: só enquanto uma lojinha está na tela deste aparelho (Às Cegas: com a lojinha aberta; Modo C.A.O.S. e
 * Corrida: no intervalo da vitrine). Segue o 🔊 Som e o volume dos efeitos (Acessibilidade); começa e termina
 * esmaecendo; abaixa quando o C.A.O.S. fala (a voz vem primeiro); para com a aba escondida. */
const LOJA_MUSICA_BPM = 88;
const LOJA_MUSICA_NIVEL = 0.22; // volume geral: bem fraquinha (vezes o volume dos efeitos)
// a música em oitavos (64 oitavos = 8 compassos de 4 tempos). Notas em MIDI.
const LOJA_ACORDES = [
  // [tempo de início (em tempos), duração (tempos), notas do piano, baixo (fundamental), quinta do baixo]
  [0, 4, [53, 57, 60, 64], 41, 48], // Fmaj7
  [4, 2, [55, 58, 62, 65], 43, 50], // Gm7
  [6, 2, [55, 58, 60, 64], 36, 43], // C7
  [8, 4, [53, 57, 60, 64], 41, 48], // Fmaj7
  [12, 4, [53, 57, 60, 62], 38, 45], // Dm7
  [16, 4, [55, 58, 62, 65], 43, 50], // Gm7
  [20, 4, [55, 58, 60, 64], 36, 43], // C7
  [24, 2, [55, 57, 60, 64], 45, 52], // Am7
  [26, 2, [54, 57, 60, 62], 38, 45], // D7
  [28, 2, [55, 58, 62, 65], 43, 50], // Gm7
  [30, 2, [55, 58, 60, 64], 36, 43], // C7
];
// a melodia do vibrafone: [tempo, nota, duração]
const LOJA_MELODIA = [
  [0, 72, 1.5], [1.5, 69, 0.5], [2, 72, 1], [3, 76, 1],
  [4, 74, 1.5], [5.5, 70, 0.5], [6, 72, 2],
  [8, 69, 1], [9, 72, 1], [10, 77, 1.5], [11.5, 76, 0.5],
  [12, 74, 3],
  [16, 70, 1], [17, 74, 1], [18, 77, 1], [19, 74, 1],
  [20, 72, 2], [22, 70, 1], [23, 67, 1],
  [24, 72, 1.5], [25.5, 69, 0.5], [26, 66, 1], [27, 69, 1],
  [28, 67, 1], [29, 70, 1], [30, 72, 2],
];
const LOJA_LOOP_TEMPOS = 32;
const lojaMusica = { tocando: false, ctx: null, mestre: null, timer: null, proximo: 0, tempoIdx: 0, abaixada: false, vigia: null, trilha: null };

function lojaMidiHz(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}
// Monta os instrumentos num contexto (o de verdade ou um OfflineAudioContext, pra gerar a prévia) e devolve quem
// agenda os oitavos. Tudo vai pra "destino".
function lojaTrilhaCriar(ctx, destino) {
  const ruido = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.06), ctx.sampleRate);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  // vibrafone: um tremido único (LFO) no grupo todo
  const vibes = ctx.createGain();
  vibes.gain.value = 1;
  const lfo = ctx.createOscillator(),
    lfoG = ctx.createGain();
  lfo.frequency.value = 5.2;
  lfoG.gain.value = 0.25;
  lfo.connect(lfoG).connect(vibes.gain);
  lfo.start();
  vibes.connect(destino);
  const filtroPiano = ctx.createBiquadFilter();
  filtroPiano.type = "lowpass";
  filtroPiano.frequency.value = 2200;
  filtroPiano.connect(destino);
  const filtroBaixo = ctx.createBiquadFilter();
  filtroBaixo.type = "lowpass";
  filtroBaixo.frequency.value = 650;
  filtroBaixo.connect(destino);
  const env = (g, t, pico, ataque, fim) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pico, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, fim);
  };
  // piano elétrico: seno com um brilho de oitava, ataque curto e decaimento suave
  const piano = (m, t, dur) => {
    const f = lojaMidiHz(m),
      g = ctx.createGain();
    env(g, t, 0.05, 0.012, t + dur * 0.95 + 0.25);
    [
      [f, "sine", 1],
      [f * 2, "triangle", 0.12],
    ].forEach(([hz, tipo, nv]) => {
      const o = ctx.createOscillator(),
        og = ctx.createGain();
      o.type = tipo;
      o.frequency.value = hz;
      o.detune.value = tipo === "sine" ? 3 : -4;
      og.gain.value = nv;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.4);
    });
    g.connect(filtroPiano);
  };
  const baixo = (m, t, dur) => {
    const g = ctx.createGain();
    env(g, t, 0.16, 0.015, t + dur * 0.9 + 0.08);
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = lojaMidiHz(m);
    o.connect(g).connect(filtroBaixo);
    o.start(t);
    o.stop(t + dur + 0.2);
  };
  const vibra = (m, t, dur) => {
    const f = lojaMidiHz(m),
      g = ctx.createGain();
    env(g, t, 0.07, 0.006, t + Math.max(0.6, dur * 1.6));
    [
      [f, 1],
      [f * 4, 0.1],
    ].forEach(([hz, nv]) => {
      const o = ctx.createOscillator(),
        og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = hz;
      og.gain.value = nv;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + Math.max(0.7, dur * 1.7));
    });
    g.connect(vibes);
  };
  const chocalho = (t, forte) => {
    const s = ctx.createBufferSource(),
      bp = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = ruido;
    bp.type = "bandpass";
    bp.frequency.value = 7000;
    bp.Q.value = 0.8;
    g.gain.value = forte ? 0.035 : 0.018;
    s.connect(bp).connect(g).connect(destino);
    s.start(t);
  };
  // agenda o oitavo "o" (0 a 63) começando em "t" (segundos), com "seg" segundos por tempo
  const oitavo = (o, t, seg) => {
    const tempo = o / 2;
    for (const [ini, dur, notas, raiz, quinta] of LOJA_ACORDES) {
      const rel = tempo - ini;
      if (rel < 0 || rel >= dur) continue;
      // a batida da bossa no piano: 1, "e" do 2, 4 (acorde de 2 tempos: 1 e "e" do 2)
      if (dur === 4 ? [0, 1.5, 3].includes(rel) : [0, 1.5].includes(rel)) notas.forEach((n) => piano(n, t, (rel === 0 ? 1.2 : 0.8) * seg));
      // o baixo: fundamental no 1 e no 3, quinta no "e" do 2 e do 4
      if (rel === 0 || rel === 2) baixo(raiz, t, 1.3 * seg);
      if (rel === 1.5 || rel === 3.5) baixo(quinta, t, 0.45 * seg);
    }
    for (const [ini, nota, dur] of LOJA_MELODIA) if (ini === tempo) vibra(nota, t, dur * seg);
    chocalho(t, o % 2 === 1);
  };
  return { oitavo, parar: () => lfo.stop() };
}
function lojaMusicaVolume() {
  const v = typeof acessVolSom === "function" ? acessVolSom() : 1;
  return LOJA_MUSICA_NIVEL * (typeof v === "number" ? v : 1) * (lojaMusica.abaixada ? 0.35 : 1);
}
function lojaMusicaTocar() {
  if (lojaMusica.tocando) return;
  try {
    const ctx = audioContexto();
    audioRetomar(ctx);
    const mestre = ctx.createGain();
    mestre.gain.value = 0.0001;
    mestre.connect(ctx.destination);
    lojaMusica.ctx = ctx;
    lojaMusica.mestre = mestre;
    lojaMusica.trilha = lojaTrilhaCriar(ctx, mestre);
    lojaMusica.tocando = true;
    lojaMusica.proximo = ctx.currentTime + 0.12;
    lojaMusica.tempoIdx = 0;
    mestre.gain.setTargetAtTime(lojaMusicaVolume(), ctx.currentTime, 0.6); // entra esmaecendo
    const seg = 60 / LOJA_MUSICA_BPM;
    // agenda um pouco à frente (o jeito certo de tocar no tempo com o WebAudio)
    lojaMusica.timer = setInterval(() => {
      if (!lojaMusica.tocando) return;
      while (lojaMusica.proximo < ctx.currentTime + 0.4) {
        lojaMusica.trilha.oitavo(lojaMusica.tempoIdx, lojaMusica.proximo, seg);
        lojaMusica.proximo += seg / 2;
        lojaMusica.tempoIdx = (lojaMusica.tempoIdx + 1) % (LOJA_LOOP_TEMPOS * 2);
      }
    }, 100);
  } catch (e) {
    lojaMusica.tocando = false;
  }
}
function lojaMusicaParar() {
  if (!lojaMusica.tocando) return;
  lojaMusica.tocando = false;
  clearInterval(lojaMusica.timer);
  const { ctx, mestre, trilha } = lojaMusica;
  try {
    mestre.gain.cancelScheduledValues(ctx.currentTime);
    mestre.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25); // sai esmaecendo
    setTimeout(() => {
      try {
        mestre.disconnect();
        trilha.parar();
      } catch (e) {}
    }, 1500);
  } catch (e) {}
}
// tem lojinha na tela deste aparelho? (Às Cegas aberta, vitrine do Modo C.A.O.S., lojinha da Corrida)
function lojaNaTela() {
  try {
    return [...document.querySelectorAll(".cg-loja[open], .mc-vitrine, .cr-loja")].some((e) => e.getClientRects().length > 0);
  } catch (e) {
    return false;
  }
}
function lojaMusicaVigiar() {
  const deve = !!soundOn && !document.hidden && lojaNaTela();
  if (deve && !lojaMusica.tocando) lojaMusicaTocar();
  else if (!deve && lojaMusica.tocando) lojaMusicaParar();
  else if (deve && lojaMusica.mestre) lojaMusica.mestre.gain.setTargetAtTime(lojaMusicaVolume(), lojaMusica.ctx.currentTime, 0.3);
}
if (typeof window !== "undefined") {
  lojaMusica.vigia = setInterval(lojaMusicaVigiar, 500);
  // a voz do C.A.O.S. vem primeiro: enquanto ele fala, a música abaixa
  window.addEventListener("caos-voz", (ev) => {
    const f = ev.detail && ev.detail.fase;
    if (f !== "inicio" && f !== "fim") return;
    lojaMusica.abaixada = f === "inicio";
    if (lojaMusica.tocando && lojaMusica.mestre) lojaMusica.mestre.gain.setTargetAtTime(lojaMusicaVolume(), lojaMusica.ctx.currentTime, 0.15);
  });
}
// Prévia (pro JF ouvir e pro teste): gera "seg" segundos da música num OfflineAudioContext e devolve o áudio pronto
async function lojaMusicaPrevia(seg = 22) {
  const sr = 44100;
  const ctx = new OfflineAudioContext(1, Math.floor(sr * seg), sr);
  const mestre = ctx.createGain();
  mestre.gain.value = LOJA_MUSICA_NIVEL * 3; // um pouco mais alto que no jogo, só pra ouvir a prévia
  mestre.connect(ctx.destination);
  const t = lojaTrilhaCriar(ctx, mestre);
  const s = 60 / LOJA_MUSICA_BPM;
  for (let i = 0, tm = 0.05; tm < seg - 0.5; i++, tm += s / 2) t.oitavo(i % (LOJA_LOOP_TEMPOS * 2), tm, s);
  return ctx.startRendering();
}
