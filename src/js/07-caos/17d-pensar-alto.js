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
// 2.0.9.5 (ajuste, JF: "os balões estão muito quadrados… um pouquinho mais arredondados, menos retangular e quadradão,
// pra dar um ar mais natural à fala"): o balão não é mais um retângulo de cantos redondos. O contorno é desenhado (svg)
// no tamanho exato de cada balão, numa forma oval "gordinha" (superelipse: redonda, mas sem apertar o texto nos cantos):
//  · normal: o oval liso;  · sussurro: o mesmo oval, tracejado;
//  · grito 🗯️: espetos desiguais em volta do oval;  · pensamento 💭: gomos de nuvem em volta do oval.
// A cor é a da forma que fala (regra do JF). O desenho refaz quando o balão muda de tamanho.
const CAOS_BALAO_N = 3; // 2 = elipse; quanto maior, mais quadrado. 3 fica oval sem cortar o texto
function caosBalaoPontoOval(cx, cy, a, b, t) {
  const c = Math.cos(t),
    s = Math.sin(t),
    e = 2 / CAOS_BALAO_N;
  return [cx + a * Math.sign(c) * Math.pow(Math.abs(c), e), cy + b * Math.sign(s) * Math.pow(Math.abs(s), e)];
}
const CAOS_GRITO_ESPETOS = [1, 0.5, 0.85, 0.4, 0.95, 0.6, 0.75, 0.45]; // tamanhos desiguais, como 🗯️
function caosBalaoContorno(tipo, w, h) {
  const cx = w / 2,
    cy = h / 2,
    f = (n) => n.toFixed(1);
  const perim = Math.PI * (w + h) * 0.5;
  if (tipo === "grito") {
    const n = Math.max(14, Math.round(perim / 30)),
      base = 15;
    let d = "";
    for (let i = 0; i < n; i++) {
      const t0 = (i / n) * 2 * Math.PI,
        t1 = ((i + 0.5) / n) * 2 * Math.PI;
      const [x0, y0] = caosBalaoPontoOval(cx, cy, cx - base, cy - base, t0);
      const L = 4 + 9 * CAOS_GRITO_ESPETOS[i % CAOS_GRITO_ESPETOS.length];
      const [x1, y1] = caosBalaoPontoOval(cx, cy, cx - base + L, cy - base + L, t1);
      d += (i ? "L" : "M") + f(x0) + " " + f(y0) + "L" + f(x1) + " " + f(y1);
    }
    return d + "Z";
  }
  if (tipo === "nuvem") {
    const n = Math.max(10, Math.round(perim / 44)),
      base = 10;
    const pts = [];
    for (let i = 0; i < n; i++) pts.push(caosBalaoPontoOval(cx, cy, cx - base, cy - base, (i / n) * 2 * Math.PI));
    let d = "M" + f(pts[0][0]) + " " + f(pts[0][1]);
    for (let i = 1; i <= n; i++) {
      const [x0, y0] = pts[i - 1],
        [x1, y1] = pts[i % n];
      const r = Math.hypot(x1 - x0, y1 - y0) * 0.58;
      d += "A" + f(r) + " " + f(r) + " 0 0 1 " + f(x1) + " " + f(y1); // gomo pra fora
    }
    return d + "Z";
  }
  let d = "";
  for (let i = 0; i < 96; i++) {
    const [x, y] = caosBalaoPontoOval(cx, cy, cx - 2, cy - 2, (i / 96) * 2 * Math.PI);
    d += (i ? "L" : "M") + f(x) + " " + f(y);
  }
  return d + "Z";
}
function caosBalaoDesenho(tipo, w, h, cor, bg) {
  const traco = tipo === "sussurro" ? ' stroke-dasharray="8 6" stroke-linecap="round"' : "";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}" width="${Math.round(w)}" height="${Math.round(h)}" preserveAspectRatio="none">` +
    `<path d="${caosBalaoContorno(tipo, w, h)}" fill="${bg}" stroke="${cor}" stroke-width="${tipo === "grito" ? 2.4 : 2.2}" stroke-linejoin="round"${traco}/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
// o balão de fala do C.A.O.S. (com avatar): guarda o jeito e a cor e desenha no tamanho do ::before
function caosBalaoRedesenhar(toast) {
  try {
    if (!toast || !toast._balK || !toast.classList.contains("toast-av-on") || !toast.classList.contains("caos-emo")) {
      if (toast) toast.classList.remove("bal-svg");
      return;
    }
    toast.classList.add("bal-svg");
    const cs = getComputedStyle(toast, "::before");
    const w = parseFloat(cs.width),
      h = parseFloat(cs.height);
    if (!(w > 20 && h > 20)) return;
    const chave = [toast._balTipo, Math.round(w), Math.round(h), toast._balK.cor].join("|");
    if (toast._balChave === chave) return;
    toast._balChave = chave;
    toast.style.setProperty("--bal-img", caosBalaoDesenho(toast._balTipo, w, h, toast._balK.cor, toast._balK.bg));
  } catch (e) {}
}
function caosBalaoVigiarTamanho(toast) {
  if (!toast || toast._balRo || typeof ResizeObserver !== "function") return;
  let raf = 0;
  toast._balRo = new ResizeObserver(() => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      caosBalaoRedesenhar(toast);
    });
  });
  toast._balRo.observe(toast);
}
function caosBalaoJeito(toast, emo, forma) {
  try {
    if (!toast) return;
    const grito = !!emo && CAOS_BALAO_GRITO.has(emo);
    const sussurro = !!emo && !grito && CAOS_BALAO_SUSSURRO.has(emo);
    toast.classList.toggle("bal-grito", grito);
    toast.classList.toggle("bal-sussurro", sussurro);
    toast._balTipo = grito ? "grito" : sussurro ? "sussurro" : "normal";
    toast._balK = emo && typeof caosBalaoCores === "function" ? caosBalaoCores(emo, forma) : null;
    caosBalaoVigiarTamanho(toast);
    caosBalaoRedesenhar(toast);
    requestAnimationFrame(() => caosBalaoRedesenhar(toast)); // o avatar entra logo depois e o tamanho final vem no quadro seguinte
  } catch (e) {}
}
// a nuvem do "pensar alto" (2.0.9.5): mesmo desenho, com gomos
function caosPensaNuvemDesenhar(el) {
  try {
    const n = el && el.querySelector(".cp-nuvem");
    if (!n) return;
    const w = n.offsetWidth,
      h = n.offsetHeight;
    if (!(w > 20 && h > 20)) return;
    const cs = getComputedStyle(el);
    const cor = cs.getPropertyValue("--cor").trim() || "#3ef0ff",
      bg = cs.getPropertyValue("--fundo").trim() || "rgba(14,22,40,0.96)";
    n.style.setProperty("--nuvem-img", caosBalaoDesenho("nuvem", w, h, cor, bg));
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
    }
    el.innerHTML =
      `<div class="cp-av" aria-hidden="true"></div>` +
      `<i class="cp-bolha cp-b1" aria-hidden="true"></i><i class="cp-bolha cp-b2" aria-hidden="true"></i>` +
      `<div class="cp-nuvem"><span class="cp-rotulo" aria-hidden="true">pensando alto</span><span class="cp-txt">💭 ${escapeHtml(t)}</span>` +
      `<button type="button" class="cp-pula" aria-label="Pular o pensamento do C.A.O.S.">⏭️</button></div>`;
    document.body.appendChild(el);
    caosPensaNuvemDesenhar(el); // 2.0.9.5: a nuvem 💭 no tamanho do texto, na cor da forma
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
