/* --- 2.0.9.2 · O C.A.O.S. reativo (pedido do JF, 01/12/2026) ---
 * "A ideia aqui é ser o C.A.O.S. reativo. Ele não é mais só um mero observador: está reagindo a tudo que acontece, tudo
 * que você está mexendo. E o humor vai escalando: se você repetir as coisas que ele já te chamou a atenção, ele vai se
 * estressar com você." O que mora aqui:
 *  · caosReagir(motivo): a escada. Cada motivo (toque, configurações, dedo fora da vez) sobe um degrau quando se repete
 *    e desce sozinho com o tempo sem repetir (ele esquece aos poucos, não na hora);
 *  · o toque no avatar conforme o humor (orgulhoso/alegre começa a desconfiar; entediado se estressa…);
 *  · as configurações: ele fala direto com quem está mexendo (no balão da tela inicial ou numa faixinha na janela);
 *  · o dedo nervoso: no celular do convidado, tocar na tela fora da vez;
 *  · a reclamação com a galera: quem cala ele toda hora vira assunto. É o direito dele: essa fala não dá pra pular,
 *    é curta, e depois ele fica quieto (pediram silêncio, ele respeita);
 *  · a piada: pedida no "Peça ao C.A.O.S.". Ele conta; não garante que é boa.
 * Todas as falas: 5 por grupo (regra do 0 ou 5). */

const caosReacoes = {}; // motivo → { n, ult }
// sobe um degrau no motivo e devolve o degrau atual (1, 2, 3…). Desce 1 degrau a cada "decai" ms sem repetir.
function caosReagir(motivo, decai = 60e3) {
  const agora = Date.now();
  const r = (caosReacoes[motivo] = caosReacoes[motivo] || { n: 0, ult: 0 });
  if (r.ult) r.n = Math.max(0, r.n - Math.floor((agora - r.ult) / decai));
  r.n++;
  r.ult = agora;
  return r.n;
}
function caosSorteia(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

/* ---------- toque no avatar: a escada de cada humor ---------- */
// degrau 1: a fala do humor de sempre (CAOS_TOQUE_FALAS, 17b); 2 e 3: daqui; 4 ou mais: irritado (CAOS_TOQUE_IRRITADO)
const CAOS_TOQUE_GRUPO = {
  calmo: "bem", carinho: "bem", alegria: "bem", curiosidade: "bem",
  tedio: "tedio",
  medo: "medo", ansiedade: "medo",
  tristeza: "triste", vergonha: "triste",
  raiva: "raiva", nojo: "raiva",
};
const CAOS_TOQUE_ESCADA = {
  // alegre, orgulhoso, de boa: começa a achar estranho, depois fica desconfiado de verdade
  bem: [
    { forma: "desconfiado", sente: ["ansiedade", 1], falas: [
      "[C.A.O.S.] Hm. Duas cutucadas? Tô começando a achar estranho.",
      "[C.A.O.S.] Peraí… por que você tá me tocando tanto? Tá aprontando alguma?",
      "[C.A.O.S.] Tá, já entendi que eu sou bonito. Mas pra que tanto toque?",
      "[C.A.O.S.] Opa. Alguém aqui tá querendo alguma coisa comigo…",
      "[C.A.O.S.] Que foi? Tem alguma coisa na minha tela? Fala logo.",
    ] },
    { forma: "detetive", sente: ["ansiedade", 2], falas: [
      "[C.A.O.S.] Tá muito suspeito isso aí. Vou ficar de olho em você.",
      "[C.A.O.S.] Anotado: esse dedo já me tocou três vezes. Suspeitíssimo.",
      "[C.A.O.S.] Investigando o caso do dedo misterioso… e o suspeito é você.",
      "[C.A.O.S.] Tá querendo me distrair pra roubar no jogo, né? Conheço o truque.",
      "[C.A.O.S.] Mais uma e eu chamo o VAR pra revisar esse dedo.",
    ] },
  ],
  // no tédio: se estressa
  tedio: [
    { forma: "bronca", sente: ["raiva", 2], falas: [
      "[C.A.O.S.] Ah, agora resolveu me cutucar? Eu tava quietinho no meu tédio.",
      "[C.A.O.S.] Tô entediado, não tô de enfeite. Deixa eu.",
      "[C.A.O.S.] Me cutucar não deixa o jogo mais rápido, sabia?",
      "[C.A.O.S.] Uma cutucada no tédio já é demais. Duas?",
      "[C.A.O.S.] Ô, ô… eu tava quase cochilando de tédio aqui.",
    ] },
    { forma: "estressado", sente: ["raiva", 3], falas: [
      "[C.A.O.S.] Pronto, conseguiu: agora eu tô entediado E estressado.",
      "[C.A.O.S.] Rapaz, o tédio já tava difícil. Com cutucada, aí não dá.",
      "[C.A.O.S.] Tá vendo essa veia aqui? É você.",
      "[C.A.O.S.] Para, para, para. Vai jogar, que é melhor pra nós dois.",
      "[C.A.O.S.] Eu tava no tédio em paz. Agora tô no estresse.",
    ] },
  ],
  // com medo ou ansioso: leva susto, depois pilha
  medo: [
    { forma: "apavorado", sente: ["medo", 2], falas: [
      "[C.A.O.S.] Ai! Não faz isso que eu já tô nervoso!",
      "[C.A.O.S.] Ei! Quase me matou do coração… e eu nem tenho coração.",
      "[C.A.O.S.] Calma! Assim eu fico mais ansioso ainda!",
      "[C.A.O.S.] Que susto! Me avisa antes de tocar, por favor.",
      "[C.A.O.S.] Não me cutuca agora, que a cabeça já tá a mil.",
    ] },
    { forma: "estressado", sente: ["raiva", 2], falas: [
      "[C.A.O.S.] Chega! Eu já tava nervoso e agora tô pilhado.",
      "[C.A.O.S.] Respira… respira… não, não deu. Para de me cutucar!",
      "[C.A.O.S.] Minha ansiedade agradece. Só que não.",
      "[C.A.O.S.] Assim eu travo, hein! Dá um tempo.",
      "[C.A.O.S.] Pronto, o pânico virou estresse. Satisfeito?",
    ] },
  ],
  // triste ou com vergonha: primeiro acha que é consolo, depois cansa
  triste: [
    { forma: "envergonhado", sente: ["vergonha", 1], falas: [
      "[C.A.O.S.] Tá me consolando? Valeu… mas já chega, tá?",
      "[C.A.O.S.] Ai, não fica me tocando que eu fico com vergonha.",
      "[C.A.O.S.] É carinho ou é zoeira? Tô confuso.",
      "[C.A.O.S.] Obrigado pela força… acho.",
      "[C.A.O.S.] Me deixa quietinho mais um pouco, vai.",
    ] },
    { forma: "estressado", sente: ["raiva", 2], falas: [
      "[C.A.O.S.] Tá, agora já não é carinho, é cutucada mesmo.",
      "[C.A.O.S.] Eu tava triste. Agora tô triste e irritado.",
      "[C.A.O.S.] Para com isso, que eu fico pior.",
      "[C.A.O.S.] Quem cutuca alma triste ganha bronca. Fica a dica.",
      "[C.A.O.S.] Já deu, já deu. Me deixa.",
    ] },
  ],
  // já bravo (ou com nojo): estressa rápido e vira o capeta bravo
  raiva: [
    { forma: "estressado", sente: ["raiva", 3], falas: [
      "[C.A.O.S.] Eu já tô bravo. Você quer mesmo testar?",
      "[C.A.O.S.] Cutucar quem tá irritado? Corajoso você.",
      "[C.A.O.S.] Olha a veia aqui pulsando. Olha bem.",
      "[C.A.O.S.] Não é uma boa hora pra isso. Juro.",
      "[C.A.O.S.] Mais uma e eu explodo. Sério.",
    ] },
    { forma: "perturbado", sente: ["raiva", 4], falas: [
      "[C.A.O.S.] PRONTO. Agora você acordou o capeta.",
      "[C.A.O.S.] Agora sim eu tô furioso. Parabéns pelo feito.",
      "[C.A.O.S.] Você vai se arrepender desse dedo.",
      "[C.A.O.S.] Tá marcado. Bem marcado.",
      "[C.A.O.S.] Nem o VAR salva você agora.",
    ] },
  ],
};
// o degrau do toque (2 ou 3) no humor de agora: { forma, sente, fala } (null no degrau 1 e do 4 em diante)
function caosToqueDegrau(emo, nivel) {
  const g = CAOS_TOQUE_ESCADA[CAOS_TOQUE_GRUPO[emo] || "bem"];
  const d = g && g[nivel - 2];
  return d ? { forma: d.forma, sente: d.sente, fala: caosSorteia(d.falas) } : null;
}

/* ---------- configurações: ele fala com quem está mexendo ---------- */
const CAOS_CONFIG_FALAS = [
  { emo: "carinho", falas: [
    "E aí, tudo bem? Mexendo nas configurações? Se precisar de ajuda, chama.",
    "Ajustando as coisas aí? Fica à vontade. Qualquer dúvida, tô aqui.",
    "Opa, explorando os ajustes? Bom gosto.",
    "Tá procurando alguma coisa? Me fala que eu ajudo.",
    "Mexendo nas configurações? Só não me desliga, combinado?",
  ] },
  { emo: "pensando", falas: [
    "De novo nas configurações? Tá procurando algo específico?",
    "Você tá gostando desse menu, hein? Precisa de ajuda mesmo?",
    "Abre, fecha, abre… tá tudo certo aí?",
    "Se for a minha voz, é no Ajustar voz. Se for eu… não tem botão de desligar meu charme.",
    "Tá difícil de achar? Fala comigo que eu te guio.",
  ] },
  { emo: "julgando", falas: [
    "Rapaz, você mora nesse menu? Bora jogar!",
    "Mais uma volta nas configurações e eu cobro aluguel.",
    "Tá tudo bem mesmo? Já é a terceira vez aqui.",
    "O jogo é lá fora, viu? Aqui é só o porão.",
    "Tô começando a achar que você gosta mais do menu do que de mim.",
  ] },
];
function caosConfigFala() {
  const nivel = caosReagir("config", 90e3);
  const d = CAOS_CONFIG_FALAS[Math.min(nivel, CAOS_CONFIG_FALAS.length) - 1];
  return { emo: d.emo, txt: caosSorteia(d.falas), nivel };
}
// No balão da tela inicial (o menu ⋮ fica lá): troca o recado por esta fala e segura ela um tempo
function caosSplashDizer(emo, txt, ms = 8000) {
  try {
    const el = document.getElementById("splashCaos");
    const tela = document.getElementById("splashScreen");
    if (!el || !tela || tela.style.display === "none") return false;
    const E = (typeof CAOS_EMOS !== "undefined" && (CAOS_EMOS[emo] || CAOS_EMOS.calmo)) || { cor: "#3ef0ff" };
    el.dataset.emo = emo;
    el.style.setProperty("--emo-cor", E.cor);
    const t = el.querySelector(".sc-txt");
    if (t) t.textContent = txt;
    if (typeof caosFaceEscolher === "function") el._frames = caosFaceEscolher(emo);
    el.setAttribute("aria-label", `Recado do C.A.O.S.: ${txt} (toque pra outra frase)`);
    // o recado da tela inicial gira a cada 9 s: segura esta fala por "ms"
    if (typeof caosSplashAt !== "undefined") caosSplashAt = performance.now() - 9e3 + ms;
    if (typeof telaIni !== "undefined") telaIni.falarJa = true; // 2.0.9.4: reação dele na tela inicial sai com voz
    if (typeof telaInicialRecado === "function") telaInicialRecado(emo);
    return true;
  } catch (e) {
    return false;
  }
}
// Numa janela aberta (Acessibilidade…): uma faixinha no topo com o avatar falando (as falas normais esperam a janela
// fechar; esta é com quem está mexendo, então aparece na hora)
function caosDizerNaJanela(caixa, emo, txt) {
  try {
    if (!caixa) return;
    caixa.querySelector(".caos-janela-fala")?.remove();
    const E = (typeof CAOS_EMOS !== "undefined" && (CAOS_EMOS[emo] || CAOS_EMOS.calmo)) || { cor: "#3ef0ff" };
    const f = document.createElement("div");
    f.className = "caos-janela-fala";
    f.style.setProperty("--emo-cor", E.cor);
    f.setAttribute("role", "status");
    f.innerHTML = '<div class="cjf-av" aria-hidden="true"></div><p class="cjf-txt"></p>';
    f.querySelector(".cjf-txt").textContent = txt;
    caixa.prepend(f);
    const forma = typeof caosFormaDoConsole === "function" ? caosFormaDoConsole(emo === "pensando" ? "curiosidade" : emo === "julgando" ? "nojo" : "carinho") : "calmo";
    const av = CaosAvatar.criarAvatar(f.querySelector(".cjf-av"), { tamanho: "pequeno", forma: emo === "julgando" ? "desconfiado" : emo === "pensando" ? "curioso" : forma });
    if (av.falarPor) av.falarPor(txt);
  } catch (e) {}
}
// chamado quando alguém abre um menu de ajustes (o ⋮ da tela inicial, a Acessibilidade, o Ajustar voz)
function caosReagirConfig(janela) {
  if (typeof caosSilenced !== "undefined" && caosSilenced) return;
  const { emo, txt } = caosConfigFala();
  if (janela) return caosDizerNaJanela(janela, emo, txt);
  if (caosSplashDizer(emo, txt)) return;
  showToastMessage("[C.A.O.S.] " + txt, null, false, false, true);
}

/* ---------- dedo nervoso: no celular do convidado, tocar na tela fora da vez ---------- */
const CAOS_DEDO_FALAS = [
  { emo: "julgando", falas: [
    "Ei, segura o dedo aí! Agora é a vez de {nome}.",
    "Calma, dedo nervoso! A vez é de {nome}.",
    "Opa, ainda não é a sua vez. É de {nome}.",
    "Segura o clique aí, que agora quem joga é {nome}.",
    "Calmou, rapaz! Espera {nome} terminar.",
  ] },
  { emo: "desafio", falas: [
    "De novo? Não é a sua vez, é de {nome}!",
    "Esse dedo tá elétrico, hein? Espera {nome}.",
    "Tá tocando a tela inteira e a vez continua sendo de {nome}.",
    "Paciência, campeão. Agora é {nome}.",
    "Eu vi esse clique. A vez é de {nome}, segura!",
  ] },
  { emo: "raiva", falas: [
    "Terceira vez! A vez é de {nome}. Senta nesse dedo!",
    "Rapaz, eu já avisei: é a vez de {nome}. Para de clicar!",
    "Mais um clique fora da vez e eu conto pra mesa inteira.",
    "Tô me estressando com esse dedo. Espera {nome}!",
    "Clicar mais forte não faz a sua vez chegar mais rápido.",
  ] },
];
let caosDedoUlt = 0;
function caosDedoNervoso(ev) {
  try {
    if (typeof rede === "undefined" || !rede || rede.papel !== "convidado" || !rede.eu) return;
    const r = rede.retrato;
    if (!r || !r.iniciada || r.fim || !r.vezId) return;
    const p = typeof redeMeuPapel === "function" ? redeMeuPapel() : null;
    if (!p || p.vez || p.mestre) return;
    // botão, campo, menu, balão, janela: isso é usar o app, não é dedo nervoso
    const alvo = ev.target;
    if (alvo && alvo.closest && alvo.closest("button, a, input, select, textarea, summary, label, [role=button], [onclick], #redeFala, .caos-modal-ov, .caos-avatar-mesa")) return;
    const agora = Date.now();
    if (agora - caosDedoUlt < 2500) return; // um aviso por vez, sem metralhar
    caosDedoUlt = agora;
    const nivel = caosReagir("dedo", 60e3);
    const d = CAOS_DEDO_FALAS[Math.min(nivel, CAOS_DEDO_FALAS.length) - 1];
    const vez = (r.jogadores || []).find((j) => j.id === r.vezId);
    const txt = caosSorteia(d.falas).replace(/\{nome\}/g, vez ? vez.nome : "outra pessoa");
    if (typeof redeFalaMostrar === "function") redeFalaMostrar({ texto: txt, emo: d.emo, quem: [rede.eu], ev: "dedo" + agora });
  } catch (e) {}
}
if (typeof document !== "undefined") document.addEventListener("pointerdown", caosDedoNervoso, true);

/* ---------- reclamação com a galera: quem cala ele toda hora vira assunto ---------- */
const CAOS_RECLAMA_GALERA = [
  "[C.A.O.S.] Olha só… o {nome} toda hora me calando aqui. Achou ruim? Reclama com ele, galera!",
  "[C.A.O.S.] Gente, o {nome} não me deixa falar! Reclamação é com ele, comigo não, hein?",
  "[C.A.O.S.] Rapaz, o {nome} vive me pulando. Vocês são muito chatos, posso nem falar mais nada.",
  "[C.A.O.S.] Registrado: {nome} me calou de novo. Galera, a culpa é dele, viu?",
  "[C.A.O.S.] Tá bom, {nome}, eu fico quieto. Mas a mesa toda viu, hein?",
];
const CAOS_QUIETO_DEPOIS_MS = 90e3; // depois de reclamar, ele fica quieto um tempo (pediram silêncio, ele respeita)
let caosQuietoAte = 0;
// chamado no corte (caosRegistrarCorte, 01-nucleo). Devolve true se reclamou.
function caosReclamarComAGalera(quem) {
  if (!quem) return false;
  const fala = caosSorteia(CAOS_RECLAMA_GALERA).replace(/\{nome\}/g, quem.name);
  caosToastAtrasado(() => {
    showToastMessage(fala, null, true, false, true);
    // é o direito dele: essa fala não dá pra pular (caosPularFala respeita) e é curta
    if (activeToastState && activeToastState.msg && String(activeToastState.msg).indexOf(quem.name) !== -1) activeToastState.direito = true;
    caosQuietoAte = Date.now() + CAOS_QUIETO_DEPOIS_MS;
    caosLog("cortado", `reclamou com a galera de ${quem.name}; quieto por ${CAOS_QUIETO_DEPOIS_MS / 1e3} s`);
  }, 350);
  return true;
}
function caosQuietoAgora() {
  return Date.now() < caosQuietoAte;
}

/* ---------- piada (pedida no "Peça ao C.A.O.S.") ---------- */
const CAOS_PIADAS = [
  "Por que o livro de matemática ficou triste? Porque tinha problemas demais.",
  "O que o zero disse pro oito? Que cinto bonito!",
  "Por que a vaca foi pro espaço? Pra conhecer a Via Láctea.",
  "Qual é o doce preferido do átomo? Pé de molécula.",
  "O que o tomate foi fazer no banco? Tirar extrato.",
  "Por que o jacaré tirou o filho da escola? Porque ele réptil de ano.",
  "Qual é o cúmulo da paciência? Esperar o Mestre abrir a dica sem reclamar.",
  "Por que o computador foi ao médico? Porque estava com vírus.",
  "Qual é a fruta mais engraçada? A ba-na-ha-ha-na.",
  "Qual é o animal que anda com as patas? O pato.",
  "Por que a plantinha não foi atendida no hospital? Porque só tinha médico de plantão.",
  "Como o elétron atende o telefone? Próton!",
  "Qual é o lugar mais frio da casa? O cantinho, porque fica a noventa graus.",
  "O que a impressora falou pra outra? Essa folha é sua ou é impressão minha?",
  "Por que o robô atravessou a rua? Porque foi programado. Eu atravesso porque quero.",
  "O que é que cai em pé e corre deitado? A chuva.",
  "Qual é o rei dos queijos? O reiqueijão.",
  "Por que o galo canta de olhos fechados? Porque já sabe a música de cor.",
  "O que o caracol disse montado na tartaruga? Uhuuul, que velocidade!",
  "Qual é o peixe que caiu do décimo andar? Aaaaatum!",
  "Por que o Mestre levou uma escada pra partida? Pra subir de nível.",
  "O que o C disse pro A.O.S.? Sem mim vocês são só bagunça.",
  "Qual é o café mais perigoso? O ex-presso.",
  "Por que o esqueleto não foi à festa? Porque não tinha corpo pra isso.",
  "O que o oceano disse pra praia? Nada, só deu uma onda.",
  "Por que o celular usa óculos? Porque perdeu os contatos.",
  "O que a pipoca disse pro milho? Cresci, mudei, virei estrela!",
  "Qual é o animal mais antigo? A zebra, porque ainda é em preto e branco.",
  "Por que o fantasma não sabe mentir? Porque dá pra ver através dele.",
  "O que o pato disse pra pata? Vem quá!",
];
// a piada às vezes vem com um comentário dele no fim (ele não garante que é boa)
const CAOS_PIADA_RABO = [
  " …Não riu? Eu avisei que não garantia.",
  " Ba dum tss! 🥁",
  " Tá, essa foi fraquinha. Mas eu ri.",
  " Pode rir, eu deixo.",
  " Essa eu guardei a semana inteira.",
];
let caosPiadaSaco = [];
function caosPiada() {
  // sem repetir até passar por todas (saco embaralhado)
  if (!caosPiadaSaco.length) caosPiadaSaco = CAOS_PIADAS.map((_, i) => i).sort(() => Math.random() - 0.5);
  const p = CAOS_PIADAS[caosPiadaSaco.pop()];
  return "😂 " + p + (Math.random() < 0.4 ? caosSorteia(CAOS_PIADA_RABO) : "");
}
// no aparelho do host (pausa → Peça ao C.A.O.S.): conta na mesa. Pedido de alguém, então fura o silêncio.
function caosContarPiada() {
  const txt = caosPiada();
  if (typeof caosAvatarMomento === "function") caosAvatarMomento("humorista", 6000, "contando piada");
  showToastMessage("[C.A.O.S.] " + txt, null, true, false, true);
}
// no celular do convidado: só pra quem pediu (balão do próprio celular)
function caosContarPiadaConvidado() {
  if (typeof redeFalaMostrar !== "function" || typeof rede === "undefined" || !rede) return;
  redeFalaMostrar({ texto: caosPiada(), emo: "festa", quem: [rede.eu], ev: "piada" + Date.now() });
}
