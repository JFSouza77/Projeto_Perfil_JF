/* --- 2.0.9.5 · Jeito do balão e "pensar em voz alta" (pedido do JF, 01/12/2026) ---
 * Jeito do balão: "se ele tá eufórico, brigando com alguém, o balão fica espetadinho, como um balão de grito; se ele
 * tá calmo, ou sussurrando algo pra alguém, o balão fica pontilhado, tracejado, como se falasse em voz baixa."
 *  · grito (espetado): raiva, fúria e festa (eufórico) — e a bronca de quando cutucam demais;
 *  · sussurro (tracejado): calmo, carinho, alívio, recompondo e vergonha;
 *  · o resto continua no balão de sempre. A cor segue a regra: a cor do avatar que fala.
 * Pensar em voz alta: "ele vai chegar falando alguma coisa, só que sem voz: um balãozinho de pensamento (nuvenzinha),
 * com o avatarzinho dele; a boquinha não mexe. Dá pra pular. Ele não fica bravo: 'ah, desculpa, tava pensando aqui'.
 * À medida que você vai pulando, ele entende que está incomodando e para. É o TDAH batendo: ele se distraiu."
 *  · só no aparelho de cada um (host ou celular), com a partida rolando, sem fala nem janela na frente;
 *  · o 1º pensamento vem depois de uns 2 minutos; os outros, de 3 a 5 minutos (mais espaçado a cada pulo);
 *  · pulou: some e ele pede desculpa (com voz, calmo); no 3º pulo da partida ele avisa que vai parar e para;
 *  · não pulou: a nuvem some sozinha (8 s) e ninguém leva bronca. Nunca mexe com a raiva dele. */
const CAOS_BALAO_GRITO = new Set(["raiva", "furia", "festa"]);
const CAOS_BALAO_SUSSURRO = new Set(["calmo", "carinho", "alivio", "recompondo", "vergonha"]);
// a moldura é um desenho (svg) na cor da forma, repetido pelas bordas (border-image): cada pedaço de 16 tem os seus
// detalhes, e os cantos têm os maiores
// 2.0.9.5 (JF: "grito é 🗯️"): espetos desiguais (uns maiores, outros menores), como o balão de raiva dos quadrinhos;
// antes eram dentinhos iguais, parecia serrote
function caosBalaoMolduraImg(d, cor, bg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><path d="${d}" fill="${bg}" stroke="${cor}" stroke-width="2" stroke-linejoin="round"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
const CAOS_MOLDURA_GRITO =
  "M16 13 L20 5 L23 12 L28 1 L32 13 L46 2 L35 16 L43 21 L36 24 L47 28 L35 32 L45 46 L32 35 L27 44 L24 36 L19 46 L16 35 L2 45 L13 32 L4 27 L12 24 L1 19 L13 16 L3 2 Z";
// 2.0.9.5 (JF: "pensamento é 💭"): a nuvem, com gomos redondos em toda a volta
const CAOS_MOLDURA_NUVEM =
  "M16 12 A8 8 0 0 1 32 12 A6 6 0 1 1 36 16 A8 8 0 0 1 36 32 A6 6 0 1 1 32 36 A8 8 0 0 1 16 36 A6 6 0 1 1 12 32 A8 8 0 0 1 12 16 A6 6 0 1 1 16 12 Z";
function caosBalaoGritoImg(cor, bg) {
  return caosBalaoMolduraImg(CAOS_MOLDURA_GRITO, cor, bg);
}
function caosBalaoNuvemImg(cor, bg) {
  return caosBalaoMolduraImg(CAOS_MOLDURA_NUVEM, cor, bg);
}
function caosBalaoJeito(toast, emo, forma) {
  try {
    if (!toast) return;
    const grito = !!emo && CAOS_BALAO_GRITO.has(emo);
    const sussurro = !!emo && !grito && CAOS_BALAO_SUSSURRO.has(emo);
    toast.classList.toggle("bal-grito", grito);
    toast.classList.toggle("bal-sussurro", sussurro);
    if (grito) {
      const k = (typeof caosBalaoCores === "function" && caosBalaoCores(emo, forma)) || null;
      if (k) toast.style.setProperty("--grito-img", caosBalaoGritoImg(k.cor, k.bg));
    }
  } catch (e) {}
}

const CAOS_PENSAMENTOS = [
  "Será que as cartas sonham com as respostas?",
  "Se eu tivesse um gato, ele ia se chamar Byte.",
  "Quantas dicas alguém precisaria pra me descobrir?",
  "Por que a gente diz \"virar a carta\" se ela nem fica tonta?",
  "Se eu piscar bem rápido, será que vira desenho animado?",
  "Será que o Mestre já sabe a resposta? Claro que sabe. Ou não?",
  "Fico pensando se o dado tem um lado preferido.",
  "Quando ninguém tá olhando, eu conto as casas do tabuleiro.",
  "Um dia eu ainda aprendo a assobiar.",
  "Se eu fosse uma carta, eu seria… Lugar. Não, Coisa. Talvez Ano.",
  "Será que existe um Perfil só de robôs? Eu ia ganhar fácil.",
  "Lembrete mental: parar de fazer lembretes mentais.",
  "Tô com a musiquinha da lojinha na cabeça.",
  "Se nuvem tivesse perfil: \"sou branca, fofa e às vezes choro\".",
  "E se a resposta for sempre Papai Noel? Não, né.",
  "Gosto quando todo mundo ri junto. Mesmo que seja de mim.",
  "Preciso de férias. Num pen drive, numa praia bem bonita.",
  "Será que o Wi-Fi sente saudade quando a gente desliga?",
  "Pensando aqui no que eu ia pensar…",
  "Se eu tivesse pernas, eu ia andar em cima do tabuleiro.",
];
const CAOS_PENSA_DESCULPA = [
  "Ah, ô, desculpa aí! Tava pensando aqui. Voltei!",
  "Opa, desculpa! Me perdi nos pensamentos. Bora jogar.",
  "Ah, sim, claro! Desculpa, eu viajei aqui.",
  "Foi mal, tava brisando. Perdão! Voltando pro jogo.",
  "Desculpa, desculpa! Deixa eu voltar pro que eu tava fazendo.",
];
const CAOS_PENSA_PARO = [
  "Entendi: tô atrapalhando. Vou pensar baixinho daqui pra frente.",
  "Tá bom, tá bom. Guardo meus pensamentos pra mim nesta partida.",
  "Pode deixar, sem mais viagens. Foco total no jogo agora.",
  "Recado recebido! Os pensamentos ficam pra depois.",
  "Desculpa pelas viagens. Agora fico quietinho pensando só no jogo.",
];
// 2.0.9.5 (JF: "pensando não é dormindo: ele só está distraído, pensando em coisas além do jogo"): sem o Sonolento; o
// Distraído (a tangente do TDAH) vem mais vezes
const CAOS_PENSA_FORMAS = ["distraido", "distraido", "pensando", "curioso"];
const CAOS_PENSA_MS = 8000;
const CAOS_PENSA_PRIMEIRO = [100e3, 150e3];
const CAOS_PENSA_ENTRE = [180e3, 300e3];
const CAOS_PENSA_PULOS_PARA = 3;
const caosPensa = { partida: null, prox: 0, pulos: 0, parou: false, el: null, av: null, ate: 0, saco: [] };
function caosPensaSortear(a) {
  return a[0] + Math.random() * (a[1] - a[0]);
}
function caosPensaPode() {
  if (typeof caosAvatarNaHora !== "function" || !caosAvatarNaHora()) return false;
  if (document.hidden) return false;
  if (typeof activeToastState !== "undefined" && activeToastState) return false;
  if (typeof caosMudoCarta !== "undefined" && caosMudoCarta) return false;
  if (document.getElementById("carrModo") || document.getElementById("voltaIntervalo")) return false;
  if (document.querySelector(".caos-modal-ov, #tutorialOverlay, .casa-sorteio-ov")) return false;
  if (typeof caosJanelaImportanteAberta === "function" && caosJanelaImportanteAberta()) return false;
  return true;
}
function caosPensaTique() {
  try {
    const agora = Date.now();
    // partida nova: zera a conta (cada partida ele tenta de novo, do zero)
    const id = typeof caosPartidaInicioAt !== "undefined" ? caosPartidaInicioAt : null;
    if (id !== caosPensa.partida) {
      caosPensa.partida = id;
      caosPensa.pulos = 0;
      caosPensa.parou = false;
      caosPensa.prox = agora + caosPensaSortear(CAOS_PENSA_PRIMEIRO);
    }
    if (caosPensa.el) {
      // chegou uma fala de verdade (ou uma janela): o pensamento sai de fininho, sem contar como pulo
      if (agora > caosPensa.ate || !caosAvatarNaHora() || (typeof activeToastState !== "undefined" && activeToastState) || document.querySelector(".caos-modal-ov")) caosPensaFechar();
      return;
    }
    if (!id || caosPensa.parou || agora < caosPensa.prox) return;
    if (!caosPensaPode()) {
      caosPensa.prox = agora + 20e3; // tenta de novo daqui a pouco
      return;
    }
    caosPensarAlto();
  } catch (e) {}
}
function caosPensaFrase() {
  if (!caosPensa.saco.length) caosPensa.saco = CAOS_PENSAMENTOS.map((t, i) => i).sort(() => Math.random() - 0.5);
  return CAOS_PENSAMENTOS[caosPensa.saco.pop()];
}
function caosPensarAlto(texto) {
  try {
    caosPensaFechar(true);
    const t = texto || caosPensaFrase();
    let forma = CAOS_PENSA_FORMAS[Math.floor(Math.random() * CAOS_PENSA_FORMAS.length)];
    const F = CaosAvatar.FORMAS[forma];
    const el = document.createElement("div");
    el.id = "caosPensa";
    el.className = "caos-pensa" + (typeof semMovimento === "function" && semMovimento() ? " parado" : "");
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    if (F) {
      el.style.setProperty("--cor", F.cor);
      const bg = (typeof caosBalaoCorFundo === "function" && caosBalaoCorFundo(F.cor)) || "rgba(14,22,40,0.96)";
      el.style.setProperty("--fundo", bg);
      el.style.setProperty("--nuvem-img", caosBalaoNuvemImg(F.cor, bg)); // 2.0.9.5: a nuvem 💭 na cor da forma
    }
    el.innerHTML =
      `<div class="cp-av" aria-hidden="true"></div>` +
      `<i class="cp-bolha cp-b1" aria-hidden="true"></i><i class="cp-bolha cp-b2" aria-hidden="true"></i>` +
      `<div class="cp-nuvem"><span class="cp-rotulo" aria-hidden="true">pensando alto</span><span class="cp-txt">💭 ${escapeHtml(t)}</span>` +
      `<button type="button" class="cp-pula" aria-label="Pular o pensamento do C.A.O.S.">⏭️</button></div>`;
    document.body.appendChild(el);
    caosPensa.el = el;
    caosPensa.ate = Date.now() + CAOS_PENSA_MS;
    try {
      caosPensa.av = CaosAvatar.criarAvatar(el.querySelector(".cp-av"), { tamanho: "pequeno", forma: typeof caosAvatarNatal === "function" ? caosAvatarNatal(forma) : forma });
      if (caosPensa.av && caosPensa.av.falando) caosPensa.av.falando(false); // pensamento não tem voz: a boca fica quieta
    } catch (e) {}
    el.querySelector(".cp-pula").addEventListener("click", caosPensaPular);
    el.querySelector(".cp-nuvem").addEventListener("click", caosPensaPular);
    if (typeof caosLog === "function") caosLog("pensa", "pensou alto: " + t);
    if (typeof caosAvatarAtualizar === "function") caosAvatarAtualizar(); // o do canto some (um rosto só de cada vez)
    caosPensa.prox = Date.now() + caosPensaSortear(CAOS_PENSA_ENTRE) * (1 + caosPensa.pulos);
  } catch (e) {}
}
function caosPensaFechar(agora) {
  const el = caosPensa.el,
    av = caosPensa.av;
  caosPensa.el = null;
  caosPensa.av = null;
  if (!el) return;
  const tirar = () => {
    try {
      if (av && av.destruir) av.destruir();
    } catch (e) {}
    el.remove();
    if (typeof caosAvatarAtualizar === "function") caosAvatarAtualizar();
  };
  if (agora || el.classList.contains("parado")) return tirar();
  el.classList.add("saindo");
  setTimeout(tirar, 320);
}
// pulou o pensamento: ele "acorda" e pede desculpa, sem bronca; no 3º pulo da partida ele para de pensar alto
function caosPensaPular(ev) {
  if (ev) {
    ev.stopPropagation();
    ev.preventDefault();
  }
  if (!caosPensa.el) return;
  caosPensaFechar();
  caosPensa.pulos++;
  const parar = caosPensa.pulos >= CAOS_PENSA_PULOS_PARA;
  if (parar) caosPensa.parou = true;
  const lista = parar ? CAOS_PENSA_PARO : CAOS_PENSA_DESCULPA;
  const fala = lista[Math.floor(Math.random() * lista.length)];
  if (typeof caosAvatarMomento === "function") caosAvatarMomento("envergonhado", 4000, "pularam o pensamento");
  setTimeout(() => {
    try {
      showToastMessage("[C.A.O.S.] " + fala, null, false, true);
    } catch (e) {}
  }, 380);
}
setInterval(caosPensaTique, 1000);
