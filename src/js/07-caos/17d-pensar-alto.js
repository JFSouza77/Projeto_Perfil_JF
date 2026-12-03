/* --- 2.0.9.5 · Jeito do balão e "pensar em voz alta" (pedido do JF, 01/12/2026) ---
 * Jeito do balão: "se ele tá eufórico, brigando com alguém, o balão fica espetadinho, como um balão de grito; se ele
 * tá calmo, ou sussurrando algo pra alguém, o balão fica pontilhado, tracejado, como se falasse em voz baixa."
 *  · grito (espetado): raiva, fúria e festa (eufórico) — e a bronca de quando cutucam demais;
 *  · sussurro (tracejado): 2.0.9.6, só a fala particular (pra um jogador só), seja qual for a emoção;
 *  · o resto continua no balão de sempre. A cor segue a regra: a cor do avatar que fala.
 * Pensar em voz alta: "ele vai chegar falando alguma coisa, só que sem voz: um balãozinho de pensamento (nuvenzinha),
 * com o avatarzinho dele; a boquinha não mexe. Dá pra pular. Ele não fica bravo: 'ah, desculpa, tava pensando aqui'.
 * À medida que você vai pulando, ele entende que está incomodando e para. É o TDAH batendo: ele se distraiu."
 *  · só no aparelho de cada um (host ou celular), com a partida rolando, sem fala nem janela na frente;
 *  · o 1º pensamento vem depois de uns 2 minutos; os outros, de 3 a 5 minutos (mais espaçado a cada pulo);
 *  · pulou: some e ele pede desculpa (com voz, calmo); no 3º pulo da partida ele avisa que vai parar e para;
 *  · não pulou: a nuvem some sozinha (8 s) e ninguém leva bronca. Nunca mexe com a raiva dele. */
const CAOS_BALAO_GRITO = new Set(["raiva", "furia", "festa"]);
// 2.0.9.6 (JF, 02/12: "nem todo balão onde a fala é calma é sussurrado; só quando realmente for sussurrar pra algum
// player, uma mensagem privada; mesmo com vergonha ele fala normal, balão cheio"): o sussurro não depende mais da
// emoção. É o balão da fala particular: a que o C.A.O.S. manda só pra um jogador (caosFalarPara com privado) e, no
// celular, a que chega marcada como particular (priv).
function caosBalaoPrivado(toast) {
  try {
    if (!toast) return false;
    if (toast.id === "redeFala") return toast.dataset.priv === "1";
    if (typeof caosUltimaFalaPrivada === "undefined" || !caosUltimaFalaPrivada) return false;
    // compara pelo texto do próprio balão (o estado da fala às vezes ainda não foi marcado quando o texto entra)
    const limpa = (t) => String(t || "").replace(/^\s*\[C\.A\.O\.S\.\]\s*/, "").trim();
    const tx = toast.querySelector(".toast-txt");
    return !!tx && limpa(tx.textContent) === limpa(caosUltimaFalaPrivada);
  } catch (e) {
    return false;
  }
}
// 2.0.9.6 (JF: "alguns podem manter o formato antigo de pílula, outros podem ser mais dinâmicos"): o oval
const CAOS_BALAO_OVAL = new Set(["pensando", "surpresa", "orgulho", "esperanca", "nostalgia"]);
// 2.0.9.5 (ajuste, JF: "os balões estão muito quadrados… um pouquinho mais arredondados, menos retangular e quadradão,
// pra dar um ar mais natural à fala"): o balão não é mais um retângulo de cantos redondos. O contorno é desenhado (svg)
// no tamanho exato de cada balão, numa forma oval "gordinha" (superelipse: redonda, mas sem apertar o texto nos cantos):
//  · normal: o oval liso;  · sussurro: o mesmo oval, tracejado;
//  · grito 🗯️: espetos desiguais em volta do oval;  · pensamento 💭: gomos de nuvem em volta do oval.
// A cor é a da forma que fala (regra do JF). O desenho refaz quando o balão muda de tamanho.
// 2.0.9.6 (JF: "grandes demais, o de raiva tá esquisito, o de pensamento cortou a frase"): só o grito e a nuvem são
// desenhados. O meio do desenho é a pílula do texto (o texto fica onde sempre ficou, centrado), e os espetos/gomos
// ficam numa faixa pequena por fora (10 px). Pílula, oval e sussurro são CSS puro.
const CAOS_BALAO_N = 6; // superelipse quase retangular, de cantos redondos (a "pílula" desenhada)
function caosBalaoPontoOval(cx, cy, a, b, t) {
  const c = Math.cos(t),
    s = Math.sin(t),
    e = 2 / CAOS_BALAO_N;
  return [cx + a * Math.sign(c) * Math.pow(Math.abs(c), e), cy + b * Math.sign(s) * Math.pow(Math.abs(s), e)];
}
const CAOS_GRITO_ESPETOS = [1, 0.45, 0.8, 0.35, 0.95, 0.55, 0.7, 0.4]; // tamanhos desiguais, como 🗯️
// pontos espalhados por igual ao longo do contorno (pelo comprimento, não pelo ângulo: pelo ângulo, o meio das bordas
// retas ficava com um vão enorme e o gomo da nuvem saía cortado)
function caosBalaoAmostras(cx, cy, a, b, passo) {
  const fino = [];
  for (let i = 0; i <= 480; i++) fino.push(caosBalaoPontoOval(cx, cy, a, b, (i / 480) * 2 * Math.PI));
  const acum = [0];
  for (let i = 1; i < fino.length; i++) acum.push(acum[i - 1] + Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]));
  const total = acum[acum.length - 1];
  const n = Math.max(12, Math.round(total / passo));
  const out = [];
  let j = 0;
  for (let k = 0; k < n * 2; k++) {
    // 2n pontos: os pares são a base, os ímpares ficam no meio (ponta do espeto)
    const alvo = (k / (n * 2)) * total;
    while (j < acum.length - 2 && acum[j + 1] < alvo) j++;
    const u = (alvo - acum[j]) / (acum[j + 1] - acum[j] || 1);
    out.push([fino[j][0] + (fino[j + 1][0] - fino[j][0]) * u, fino[j][1] + (fino[j + 1][1] - fino[j][1]) * u, fino[j], fino[j + 1]]);
  }
  return out;
}
function caosBalaoContorno(tipo, w, h) {
  const cx = w / 2,
    cy = h / 2,
    f = (n) => n.toFixed(1);
  const perim = Math.PI * (w + h) * 0.5;
  if (tipo === "grito") {
    const base = 10; // a folga do desenho em volta da pílula (CSS: margin -10px)
    const pts = caosBalaoAmostras(cx, cy, cx - base, cy - base, 19); // um espeto a cada ~38 px
    let d = "";
    pts.forEach(([x, y, p0, p1], k) => {
      if (k % 2 === 0) return void (d += (k ? "L" : "M") + f(x) + " " + f(y));
      // a ponta sai na direção pra fora do contorno (perpendicular ao trecho)
      const L = 3 + 7 * CAOS_GRITO_ESPETOS[((k - 1) / 2) % CAOS_GRITO_ESPETOS.length]; // de 5 a 10 px, desiguais
      const tx = p1[0] - p0[0],
        ty = p1[1] - p0[1],
        m = Math.hypot(tx, ty) || 1;
      d += "L" + f(x + (ty / m) * L) + " " + f(y - (tx / m) * L);
    });
    return d + "Z";
  }
  // nuvem: gomos iguais (corda de ~28 px) em volta da pílula; cada gomo sobe ~9 px, dentro da folga de 10 px
  const base = 10;
  const pts = caosBalaoAmostras(cx, cy, cx - base, cy - base, 14).filter((p, k) => k % 2 === 0);
  let d = "M" + f(pts[0][0]) + " " + f(pts[0][1]);
  for (let i = 1; i <= pts.length; i++) {
    const [x0, y0] = pts[i - 1],
      [x1, y1] = pts[i % pts.length];
    const r = Math.hypot(x1 - x0, y1 - y0) * 0.56;
    d += "A" + f(r) + " " + f(r) + " 0 0 1 " + f(x1) + " " + f(y1); // gomo pra fora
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
    if (!toast || !toast._balK || toast._balTipo !== "grito" || !toast.classList.contains("toast-av-on") || !toast.classList.contains("caos-emo")) {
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
    const sussurro = !grito && caosBalaoPrivado(toast);
    const oval = !!emo && !grito && !sussurro && CAOS_BALAO_OVAL.has(emo);
    toast.classList.toggle("bal-grito", grito);
    toast.classList.toggle("bal-sussurro", sussurro);
    toast.classList.toggle("bal-oval", oval);
    toast._balTipo = grito ? "grito" : sussurro ? "sussurro" : oval ? "oval" : "pilula";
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
