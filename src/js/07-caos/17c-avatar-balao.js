/* --- 2.0.8 · Avatar no balão (pedido do JF, 30/11/2026) ---
 * "Já dá pra aposentar os rostinhos [kaomojis] e usar o avatarzinho com o balão de fala do lado: dois rostos ao
 * mesmo tempo fica confuso." Então:
 *  · no balão do C.A.O.S., o rostinho de texto sai e entra o avatar pequeno, na forma da emoção da fala;
 *  · enquanto o balão está na tela, o avatar do canto da mesa some (um rosto só de cada vez) e o do balão mexe a boca;
 *  · "vários rostinhos pra mesma emoção" (JF): o corpo fica e o ROSTO vai trocando entre os rostos de 3 formas da
 *    mesma emoção (feliz → festeiro → sortudo...), como os rostinhos faziam. Menos movimento: rosto parado.
 *  · avatar desligado na Acessibilidade: volta o rostinho de texto (ninguém fica sem rosto).
 * Na temporada, a forma calma (Anjinho) vira a da data (caosAvatarNatal), como na mesa. */
/* 2.0.9 (pedido do JF, 30/11/2026: "ligar os avatares aos humores e os humores ao cérebro, tudo bem organizado"):
 * UMA tabela só. O cérebro sente uma emoção (console: calmo, alegria, raiva…) → CAOS_EMO_DO_CONSOLE diz a emoção de fala
 * (festa, raiva, triste…) → CAOS_ROSTOS_DA_EMO diz a forma (a 1ª) e os rostos que ela alterna. A mesa, o balão e o
 * toque usam a mesma tabela; a 1ª forma de cada emoção do console é a que o JF escolheu em 06/11 (calmo e carinho =
 * Anjinho, alegria = Festeiro, raiva = Capetinha, tristeza = Tristinho, medo/ansiedade = Sirene, curiosidade =
 * Pensador, tédio = Sonolento, vergonha = Envergonhado, nojo = Nojinho). */
const CAOS_EMO_DO_CONSOLE = {
  calmo: "calmo",
  carinho: "carinho",
  alegria: "festa",
  raiva: "raiva",
  tristeza: "triste",
  medo: "medo",
  ansiedade: "ansiedade",
  curiosidade: "pensando",
  tedio: "tedio",
  vergonha: "vergonha",
  nojo: "nojo",
};
const CAOS_ROSTOS_DA_EMO = {
  calmo: ["anjinho", "calmo", "zen"],
  orgulho: ["todoProsa", "orgulhoso", "confiante"], // 2.0.9.2: cada humor com a sua cara (pedido do JF)
  raiva: ["tentado", "estressado", "bronca"],
  furia: ["perturbado", "vermelho", "bronca"],
  deboche: ["tentado", "humorista", "desconfiado"],
  tedio: ["entediado", "exausto", "sonolento"], // 2.0.9.9.4: avatares dos emojis (ok do JF)
  carinho: ["anjinho", "emocionado", "pidao"], // 2.0.9.9.4
  desafio: ["treinador", "continencia", "confiante"], // 2.0.9.9.4
  pensando: ["pensando", "curioso", "pesquisador"],
  preocupado: ["preocupado", "alerta", "medo"],
  festa: ["feliz", "apresentador", "sortudo"],
  surpresa: ["surpreso", "explodindo", "chocado"], // 2.0.9.9.4
  triste: ["triste", "decepcionado", "envergonhado"],
  julgando: ["desconfiado", "juiz", "auditor"],
  espiando: ["detetive", "desconfiado", "curioso"],
  recompondo: ["sorrisoAmarelo", "envergonhado", "zen"], // 2.0.9.9.4
  ombros: ["pensando", "distraido", "curioso"],
  medo: ["apavorado", "congelado", "medo"], // 2.0.9.9.4
  nojo: ["nojinho", "desconfiado", "chocado"],
  ansiedade: ["ansioso", "preocupado", "alerta"],
  vergonha: ["envergonhado", "derretendo", "triste"], // 2.0.9.9.4
  alivio: ["aliviado", "anjinho", "zen"], // 2.0.9.9.4: Ufa! tem cara própria
  inveja: ["desconfiado", "tentado", "nojinho"],
  nostalgia: ["vovo", "pensando", "triste"],
  esperanca: ["anjinho", "curioso", "feliz"],
};
// 2.0.9 (JF, 01/12/2026: "os rostinhos mudando deveriam ser mais sutis e orgânicos"): o relógio bate a cada 0,7 s, mas
// o rosto só troca depois de um tempo sorteado entre 2,4 e 3,8 s (nada de ritmo de metrônomo)
const CAOS_BALAO_ROSTO_MS = 700;
const CAOS_BALAO_ROSTO_ENTRE = [2400, 3800];
function caosBalaoRostoProximo() {
  const [a, b] = CAOS_BALAO_ROSTO_ENTRE;
  return Date.now() + a + Math.random() * (b - a);
}

// 2.0.9.5 (pedido do JF: "cadê a regra do as cores correspondem ao avatar? senão não faz sentido nenhum"): com o avatar
// no balão, a cor do balão (borda, brilho e fundo) é a cor da FORMA que está falando, não a da emoção da fala (antes o
// Treinador laranja falava num balão azul-piscina de "desafio"). A etiqueta continua dizendo a emoção.
function caosBalaoCorFundo(hex) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || "");
  if (!m) return null;
  const mix = (c, base) => Math.round(parseInt(c, 16) * 0.16 + base * 0.84);
  return `rgba(${mix(m[1], 12)},${mix(m[2], 16)},${mix(m[3], 32)},0.96)`;
}
function caosBalaoCores(emo, forma) {
  const E = typeof CAOS_EMOS !== "undefined" ? CAOS_EMOS[emo] : null;
  try {
    if (caosBalaoAvatarLigado()) {
      const f = forma || caosBalaoForma(emo);
      const F = CaosAvatar.FORMAS && CaosAvatar.FORMAS[f];
      const bg = F && caosBalaoCorFundo(F.cor);
      if (bg) return { cor: F.cor, bg };
    }
  } catch (e) {}
  return E ? { cor: E.cor, bg: E.bg } : null;
}
function caosBalaoAvatarLigado() {
  return typeof caosAvatarLigado === "function" && caosAvatarLigado() && typeof CaosAvatar === "object";
}
function caosBalaoForma(emo) {
  const pool = CAOS_ROSTOS_DA_EMO[emo] || CAOS_ROSTOS_DA_EMO.calmo;
  const f = pool[0];
  return typeof caosAvatarNatal === "function" ? caosAvatarNatal(f) : f;
}
// chamado quando o balão ganha a emoção (caosToastEmo, 05-emocoes)
function caosBalaoAvatar(toast, emo) {
  try {
    if (!toast) return;
    if (!emo || !caosBalaoAvatarLigado()) return caosBalaoAvatarTirar(toast);
    // o balão reescreve o próprio conteúdo (texto, rótulo, botões): o avatar mora num elemento guardado no balão e
    // volta pro começo sempre que o conteúdo for refeito (MutationObserver), sem recriar o desenho
    let box = toast._avBox;
    if (!box) {
      box = toast._avBox = document.createElement("div");
      box.className = "toast-av";
      // 2.0.9: cutucar o avatar do balão enquanto ele fala (ele reage; ver caosBalaoCutucar)
      box.addEventListener("click", caosBalaoCutucar);
      box.setAttribute("title", "Cutucar o C.A.O.S.");
      toast._av = null;
      try {
        new MutationObserver(() => {
          if (toast.classList.contains("toast-av-on") && toast._avBox && toast.firstChild !== toast._avBox) toast.prepend(toast._avBox);
        }).observe(toast, { childList: true });
      } catch (e) {}
    }
    if (toast.firstChild !== box) toast.prepend(box);
    const forma = caosBalaoForma(emo);
    if (!toast._av || !box.firstChild) toast._av = CaosAvatar.criarAvatar(box, { tamanho: "pequeno", forma });
    // 2.0.9.2 (JF: "se no meio da fala ele vai se acalmando, o rosto muda pra se adequar"): com o balão já aberto
    // (virada de emoção no meio da fala), a forma troca suave (rosto esmaece, cor passa pelo círculo das cores)
    else toast._av.mostrar(forma, { imediato: !(toast.classList.contains("toast-av-on") && toast.classList.contains("show")) });
    toast._avEmo = emo;
    toast._avForma = forma;
    toast._avI = 0;
    toast._avProx = caosBalaoRostoProximo();
    toast.classList.add("toast-av-on");
    // 2.0.9.2 (regra do JF: "a boca acompanha toda a fala"): fala pelo tamanho do texto e depois fecha a boca
    caosBalaoFalar(toast);
    if (!toast._avTique) toast._avTique = setInterval(() => caosBalaoRostoTique(toast), CAOS_BALAO_ROSTO_MS);
  } catch (e) {}
}
// 2.0.9.5 (pedido do JF: "às vezes inverter a ordem: um na esquerda, outro na direita, um em cima, outro embaixo"):
// cada fala nova sorteia onde o avatar fica (metade das vezes à esquerda, como sempre; às vezes à direita ou em cima).
// A mesma fala não troca de lado no meio (a virada de emoção repinta o balão com o mesmo texto). Nunca repete "cima" duas vezes seguidas.
const CAOS_BALAO_LADOS = [
  ["", 0.5],
  ["av-dir", 0.3],
  ["av-cima", 0.2],
];
function caosBalaoLado(toast) {
  try {
    if (toast.id !== "jfToast") return;
    // fala nova = texto novo no balão (o número da fala nem sempre muda: aviso rápido não abre uma fala nova)
    const txt = toast.querySelector(".toast-txt");
    const chave = (txt ? txt.textContent : toast.textContent) || "";
    if (!chave || toast._ladoTxt === chave) return;
    toast._ladoTxt = chave;
    let r = Math.random(),
      lado = "";
    for (const [c, p] of CAOS_BALAO_LADOS) {
      if (r < p) {
        lado = c;
        break;
      }
      r -= p;
    }
    if (lado === "av-cima" && toast._lado === "av-cima") lado = "av-dir";
    toast._lado = lado;
    toast.classList.remove("av-dir", "av-cima");
    if (lado) toast.classList.add(lado);
    if (typeof caosBalaoRedesenhar === "function") caosBalaoRedesenhar(toast); // 2.0.9.5: o desenho segue o novo tamanho
  } catch (e) {}
}
// a boca do avatar do balão acompanha o texto que está no balão agora
function caosBalaoFalar(toast) {
  try {
    if (!toast || !toast._av) return;
    // pensando ("💭 ···"): boca fechada, ele ainda não começou a falar
    if (toast.classList.contains("caos-thinking")) return toast._av.falando(false);
    // o texto do balão sem o avatar (o desenho tem palavras, como "VAR" e "PRIII!", que não são fala)
    const txt = toast.querySelector(".toast-txt, .rede-fala-txt");
    const bruto = txt ? txt.textContent : [...toast.childNodes].filter((n) => n !== toast._avBox).map((n) => n.textContent).join(" ");
    const t = String(bruto || "").replace(/^\s*\[C\.A\.O\.S\.\]\s*/, "");
    // a mesma fala de novo (a virada de emoção repinta o balão): só o rosto muda, a boca segue de onde estava
    const serial = typeof activeToastState !== "undefined" && activeToastState ? activeToastState.serial : null;
    if (toast.id === "jfToast" && toast._falaTxt === t && toast._falaSerial === serial && toast.classList.contains("toast-av-on")) return;
    toast._falaTxt = t;
    toast._falaSerial = serial;
    toast._avExtras = 0; // 2.0.9.9.2: fala nova, conta de novo as caras extras (até 2 por fala)
    if (toast._av.falarPor) toast._av.falarPor(t);
    else toast._av.falando(true);
  } catch (e) {}
}
function caosBalaoAvatarTirar(toast) {
  toast.classList.remove("toast-av-on", "av-dir", "av-cima");
  clearInterval(toast._avTique);
  toast._avTique = null;
  if (toast._av) toast._av.falando(false);
}
// o balão aberto: o rosto vai passando pelos rostos da mesma emoção; fechado, a boca para
function caosBalaoRostoTique(toast) {
  try {
    // (o balão é position: fixed, então offsetParent é sempre null: vale a classe "show")
    // (o balão do convidado, #redeFala, sai da página quando acaba; o do host fica e perde o "show")
    const aberto = toast.isConnected && (toast.id !== "jfToast" || toast.classList.contains("show")) && toast.classList.contains("toast-av-on");
    if (!toast._av) return;
    if (!aberto) return toast._av.falando(false);
    if (typeof semMovimento === "function" && semMovimento()) return;
    if (Date.now() < (toast._avProx || 0)) return;
    toast._avProx = caosBalaoRostoProximo();
    // 2.0.9.9.2 (pedido do JF, 07/12: "durante as falas ele usa de 1 a 2 carinhas dessas, bem suave, bem sutil"; caras
    // extras do Wally): em cada fala, até 2 trocas usam uma cara extra da emoção (olhos, sobrancelha e boca; corpo, cor e
    // acessório ficam). Nunca a mesma cara duas vezes seguidas. As outras trocas seguem pelos rostos das 3 formas.
    if (typeof caosAplicarCara === "function" && (toast._avExtras || 0) < 2 && Math.random() < 0.5 && caosBalaoCaraExtra(toast)) return;
    const pool = CAOS_ROSTOS_DA_EMO[toast._avEmo] || CAOS_ROSTOS_DA_EMO.calmo;
    toast._avI = (toast._avI + 1) % pool.length;
    toast._av.rosto(toast._avI === 0 ? toast._avForma : pool[toast._avI]);
  } catch (e) {}
}
// 2.0.9.9.2: sorteia uma cara extra (1 a 4) que não seja a que já está
function caosBalaoCaraEscolher(atual) {
  const livres = [1, 2, 3, 4].filter((v) => v !== Number(atual || 0));
  return livres[Math.floor(Math.random() * livres.length)];
}
// 2.0.9.9.2: põe uma cara extra (1 a 4) no avatar do balão, com o esmaecer leve; a boca de fala vai pro lugar da boca nova
function caosBalaoCaraExtra(toast) {
  const el = toast._avBox;
  const rosto = el && el.querySelector(".av-rosto");
  if (!rosto) return false;
  const v = caosBalaoCaraEscolher(el.dataset.cara);
  toast._avExtras = (toast._avExtras || 0) + 1;
  rosto.classList.add("cara-troca");
  setTimeout(() => {
    try {
      if (!toast._avBox || !toast._avBox.isConnected) return;
      caosAplicarCara(el, toast._avEmo, v);
      if (toast._av && toast._av._bocaPos && rosto.classList.contains("fala")) toast._av._bocaPos();
    } catch (e) {}
    rosto.classList.remove("cara-troca");
  }, 220);
  return true;
}
// o balão do C.A.O.S. está na tela com o avatar? (o avatar do canto some nessa hora)
function caosBalaoComAvatarNaTela() {
  try {
    const t = document.querySelector(".jf-toast-overlay.toast-av-on.show");
    if (t && typeof activeToastState !== "undefined" && activeToastState) return true;
    // 2.0.9.5: pensando em voz alta (a nuvem tem o avatar dele): o do canto também some
    if (document.getElementById("caosPensa")) return true;
    // no celular do convidado, o balão é o #redeFala (embaixo, bem onde fica o avatar do canto)
    return !!document.querySelector("#redeFala.toast-av-on");
  } catch (e) {
    return false;
  }
}

// forma do avatar pra uma emoção do console (a mesa usa; o balão usa CAOS_ROSTOS_DA_EMO direto)
function caosFormaDoConsole(emoConsole) {
  const pool = CAOS_ROSTOS_DA_EMO[CAOS_EMO_DO_CONSOLE[emoConsole]];
  return pool ? pool[0] : "anjinho";
}

/* --- 2.0.9 · Cutucar o C.A.O.S. enquanto ele fala (pedido do JF, 30/11/2026) ---
 * "Agora ele é interativo. Se alguém clica nele enquanto ele está falando, ele vira pra pessoa: 'Ei, dá pra parar de
 * cutucar? Deixa eu terminar minha fala. Obrigado.' E volta. Se clicar mais de 3 vezes, interrompe, ativa o TDAH dele,
 * ele esquece o que ia falar e fica bravo; só volta quando lembra."
 *  · toques 1 a 3 no avatar do balão: ele para, muda de cara (bronca), dá o recado (sobe um degrau a cada toque) e volta
 *    pra fala, com a cara e a cor de antes; o balão fica mais tempo na tela pra fala não se perder;
 *  · 4º toque: esqueceu (forma Perturbado, raiva no cérebro), fica uns segundos bravo e "Ah! Lembrei!" e termina a fala;
 *  · depois disso, mais toques nessa fala ele ignora (não vira loop). Cada lista tem 5 falas (regra do 0 ou 5). */
const CAOS_CUTUCADA_FALAS = {
  1: ["Ei, dá pra parar de cutucar? Deixa eu terminar minha fala.", "Opa! Calma, eu tô falando. Só um segundinho.", "Psiu! Deixa eu terminar, por favor.", "Tô no meio de uma frase aqui, hein!", "Ei, ei! Já te dou atenção, deixa eu acabar."],
  2: ["De novo? Deixa eu terminar minha fala, por favor!", "Cutucou de novo… eu tô vendo, viu?", "Assim eu perco o fio da meada!", "Paciência de robô também acaba, tá?", "Segunda vez! Deixa eu falar!"],
  3: ["Mais uma e eu esqueço o que ia falar, hein!", "Última chance: mais um toque e já era a minha fala.", "Tô contando: essa foi a terceira!", "Para, para, para! Tô quase perdendo a linha!", "Se cutucar mais uma vez, eu travo."],
  esqueceu: ["…pronto. Esqueci o que eu ia falar. Satisfeito?", "Ahh, não! Fugiu da minha cabeça! Viu o que você fez?", "Esqueci. ESQUECI! Era uma coisa tão boa…", "Pronto, meu TDAH venceu. Perdi a frase.", "Travei. Não lembro mais nada. Obrigado, hein."],
  lembrou: ["Ah! Lembrei! Era isso:", "Lembrei, lembrei! Então:", "Ufa, voltou! Como eu ia dizendo:", "Peraí… achei! Era assim:", "Voltou a memória! Bom, como eu dizia:"],
};
const CAOS_CUTUCADA_MS = 2600;
const CAOS_ESQUECEU_MS = 4200;
function caosCutucadaFala(nivel) {
  const l = CAOS_CUTUCADA_FALAS[nivel] || CAOS_CUTUCADA_FALAS[1];
  return l[Math.floor(Math.random() * l.length)];
}
// o balão fica mais tempo na tela (a fala não pode sumir no meio da bronca)
function caosBalaoEsticar(ms) {
  try {
    if (!activeToastState) return;
    const ser = activeToastState.serial;
    if (toastTimeoutRef) clearTimeout(toastTimeoutRef);
    toastTimeoutRef = setTimeout(() => {
      if (activeToastState && activeToastState.serial === ser) closeActiveToast();
    }, ms);
  } catch (e) {}
}
// troca o texto do balão por um tempo e depois devolve a fala (com a cara de antes)
// a emoção de cada degrau da bronca (a etiqueta e a cor do balão acompanham, trocando suave)
const CAOS_CUTUCADA_EMO = { 1: "julgando", 2: "desafio", 3: "raiva", esqueceu: "furia" };
function caosBalaoHumor(toast, emo, forma) {
  const E = typeof CAOS_EMOS !== "undefined" && CAOS_EMOS[emo];
  if (!E) return;
  const rt = toast.querySelector(".toast-rotulo");
  if (rt) rt.textContent = E.nome;
  const k = caosBalaoCores(emo, forma) || E; // 2.0.9.5: a cor é a da forma que está na tela
  if (CaosAvatar.trocarCor) CaosAvatar.trocarCor(toast, "--emo-cor", k.cor, 380);
  toast.style.setProperty("--emo-bg", k.bg);
  if (typeof caosBalaoJeito === "function") caosBalaoJeito(toast, emo, forma); // 2.0.9.5: a bronca vira grito
}
function caosBalaoInterromper(toast, texto, forma, ms, depois, emo) {
  const txt = toast.querySelector(".toast-txt");
  if (!txt) return;
  if (toast._cutOriginal == null) {
    toast._cutOriginal = txt.innerHTML;
    const rt = toast.querySelector(".toast-rotulo");
    toast._cutRotulo = rt ? rt.textContent : null;
    toast._cutCor = toast.style.getPropertyValue("--emo-cor");
    toast._cutBg = toast.style.getPropertyValue("--emo-bg");
  }
  if (emo) caosBalaoHumor(toast, emo, forma);
  const ser = activeToastState && activeToastState.serial;
  txt.textContent = texto;
  caosBalaoFalar(toast); // 2.0.9.2: a boca acompanha a reclamação
  toast.classList.add("toast-cutucado");
  if (toast._av) toast._av.mostrar(forma);
  caosBalaoEsticar(ms + 6000);
  setTimeout(() => activeToastState && activeToastState.serial === ser && caosBalaoEsticar(ms + 6000), 80); // a voz cortada agenda o fechamento: estica de novo
  clearTimeout(toast._cutTimer);
  toast._cutTimer = setTimeout(() => {
    if (!activeToastState || activeToastState.serial !== ser) return;
    if (typeof depois === "function") return depois();
    caosBalaoVoltar(toast, "");
  }, ms);
}
function caosBalaoVoltar(toast, prefixo) {
  const txt = toast.querySelector(".toast-txt");
  if (txt && toast._cutOriginal != null) txt.innerHTML = (prefixo ? prefixo + " " : "") + toast._cutOriginal;
  caosBalaoFalar(toast); // 2.0.9.2: voltou pra fala: a boca volta a acompanhar
  toast._cutOriginal = null;
  toast.classList.remove("toast-cutucado");
  // volta a etiqueta e a cor da fala (a cor volta suave, pelo círculo das cores)
  const rt = toast.querySelector(".toast-rotulo");
  if (rt && toast._cutRotulo) rt.textContent = toast._cutRotulo;
  const E = caosBalaoCores(toast._avEmo, toast._avForma); // 2.0.9.5: volta pra cor da forma da fala
  if (E && CaosAvatar.trocarCor) CaosAvatar.trocarCor(toast, "--emo-cor", E.cor, 380);
  if (toast._cutBg) toast.style.setProperty("--emo-bg", toast._cutBg);
  if (typeof caosBalaoJeito === "function") caosBalaoJeito(toast, toast._avEmo, toast._avForma); // 2.0.9.5: volta o jeito da fala
  if (toast._av && toast._avForma) toast._av.mostrar(toast._avForma);
}
function caosBalaoCutucar(ev) {
  if (ev) {
    ev.stopPropagation();
    ev.preventDefault();
  }
  try {
    const toast = document.getElementById("jfToast");
    if (!toast || !activeToastState || !toast.classList.contains("show") || toast.classList.contains("caos-thinking")) return;
    if (toast._cutSerial !== activeToastState.serial) {
      toast._cutSerial = activeToastState.serial;
      toast._cut = 0;
      toast._cutOriginal = null;
    }
    if (toast._cut >= 4) return; // já esqueceu e lembrou nesta fala: agora ignora
    toast._cut++;
    // 2.0.9: cutucar no meio da fala pesa mais (e o 4º, que faz ele esquecer, pesa bem mais)
    if (typeof caosCutucouRegistrar === "function") caosCutucouRegistrar(caosQuemCutucou(), toast._cut >= 4 ? 1.5 : 0.6);
    if (typeof caosVoiceCancel === "function") caosVoiceCancel();
    if (toast._cut <= 3) {
      if (typeof caosSentir === "function") caosSentir("raiva", 1.5 * toast._cut, "cutucada");
      return caosBalaoInterromper(toast, caosCutucadaFala(toast._cut), toast._cut === 3 ? "bronca" : "desconfiado", CAOS_CUTUCADA_MS, null, CAOS_CUTUCADA_EMO[toast._cut]);
    }
    // 4º toque: o TDAH ganhou. Esquece, fica bravo e só volta quando lembra.
    if (typeof caosSentir === "function") caosSentir("raiva", 6, "cutucada demais");
    caosBalaoInterromper(
      toast,
      caosCutucadaFala("esqueceu"),
      "perturbado",
      CAOS_ESQUECEU_MS,
      () => {
        caosBalaoVoltar(toast, caosCutucadaFala("lembrou"));
        caosBalaoEsticar(6000);
      },
      CAOS_CUTUCADA_EMO.esqueceu,
    );
  } catch (e) {}
}
