/* --- 2.0 · Tela inicial nova (pedido do JF, 30/11/2026: "essa tela inicial já deu, precisa de uma nova cara") ---
   Não reinventa a roda: os mesmos botões e o mesmo recado do C.A.O.S., com cara nova.
   · O C.A.O.S. de corpo inteiro: o avatar animado (o mesmo da Carteira, sem fundo) muda de forma com o recado, e o
     balão pega a cor da forma (JF: "as cores do balão têm que acompanhar as cores do avatar").
   · Carrossel dos modos: um modo de cada vez, com uma frase curta do que ele tem de diferente (JF: "um carrossel
     passando os modos, com uma frase bem simples"). Passa sozinho; com Menos movimento ou Batata, só pelos pontinhos.
   · Sua mesa: o maior campeão e o sniper da 1ª dica, tirados das fichas que o jogo já guarda (some se não tiver).
   Quem chama: iniciar() em 11-iniciar.js (telaInicialIniciar). O recado chama telaInicialRecado (06-humanizacao). */
const TELA_INICIAL_MODOS = [
  { id: "classico", ic: "🃏", nome: "Clássico", cor: "#34d399", frase: "O Perfil de sempre: 20 dicas por carta." },
  { id: "junior", ic: "🧒", nome: "Júnior", cor: "#38bdf8", frase: "Cartas pra criançada, com bichos e C.A.O.S. mais leve." },
  { id: "hardcore", ic: "💀", nome: "Hardcore", cor: "#f87171", frase: "Só 10 dicas, menos tempo e pontos em dobro." },
  { id: "oldschool", ic: "📻", nome: "Old School", cor: "#d6a15e", frase: "Cartas pra quem viveu a época." },
  { id: "express", ic: "🔥", nome: "Express", cor: "#f97316", frase: "Rápido e sem tabuleiro." },
  { id: "corrida", ic: "⏱️", nome: "Corrida contra o Tempo", cor: "#22d3ee", frase: "Contra o relógio: quem acerta fica com a carta. Online." }, // 2.0.9.3: só online
  { id: "caos", ic: "🌀", nome: "Modo C.A.O.S.", cor: "#e879f9", frase: "Cada um com a sua carta secreta, lojinha e o C.A.O.S. aprontando." },
  { id: "cegas", ic: "🙈", nome: "Perfil às Cegas", cor: "#a5b4fc", frase: "Ninguém sabe a resposta, só o C.A.O.S. Coroas, lojinha e duelo. Online." }, // 2.0.7; 2.0.9.3
];
// recado do C.A.O.S. (emoção da frase) → forma do avatar; o resto vem do formaPara do avatar
// 2.0.2 (JF, 30/11/2026: "nem sempre tem que ser um anjinho, tem que variar"): cada emoção tem um punhado de formas
// e o recado sorteia uma; assim a tela inicial não abre sempre com a mesma cara.
const TELA_INICIAL_FORMA_DA_EMO = {
  carinho: ["anjinho", "parceiro", "feliz", "amigao", "calmo"],
  desafio: ["tentado", "treinador", "confiante"],
  espiando: ["detetive", "desconfiado", "curioso"],
  orgulho: ["orgulhoso", "confiante", "apresentador"],
  festa: ["feliz", "apresentador", "gamer"],
  julgando: ["desconfiado", "professor"],
  ombros: ["pensando", "distraido"],
  tedio: ["sonolento"],
};
const telaIni = { av: null, modo: 0, timer: null, pausado: false };

function telaInicialMovimento() {
  return !(typeof semMovimento === "function" && semMovimento());
}
// 2.0.3 (pedido do JF, 30/11/2026: formas de temporada): a forma do C.A.O.S. em cada data. Ela entra no lugar do
// Anjinho (tela inicial e mesa) e abre a tela inicial. Datas sem forma própria usam a de sempre.
const TEMPORADA_FORMA = {
  natal: "noel",
  anoNovo: "anoNovo",
  aniversario: "aniversario",
  aniversarioJogo: "aniversarioJogo", // 2.0.5: o aniversário do Perfil ganhou forma própria
  aniversarioCaos: "aniversarioCaos", // 2.0.4 (pedido do JF, 30/11/2026): o aniversário do C.A.O.S. ganhou forma própria
  carnaval: "carnaval",
  mulher: "maes",
  maes: "maes",
  namorados: "namorados",
  junina: "junina",
  pais: "pais",
  criancas: "criancas",
  halloween: "halloween",
  // 2.0.4 (pedido do JF, 30/11/2026: lote extra de temporada): datas do calendário que estavam sem roupa
  pascoa: "pascoa",
  folclore: "folclore",
  independencia: "independencia",
  blackfriday: "blackfriday",
  // 2.0.5 (pedido do JF, 30/11/2026: datas pontuais): as 3 datas novas e o aniversário do Perfil com forma própria
  indigenas: "indigenas",
  professores: "professores",
  nerd: "nerd",
};
function temporadaForma() {
  try {
    const t = typeof temporadaAtual === "function" ? temporadaAtual() : null;
    return (t && TEMPORADA_FORMA[t.id]) || temporadaFormaDiscreta() || null;
  } catch (e) {
    return null;
  }
}
// 2.0.5 (pedido do JF, 30/11/2026): o Dia da Consciência Negra (20/11) não vira temporada (sem festa, sem "Edição").
// JF: "evitar polêmicas e deixar normal, só dando alguma característica... nada escrachado". O C.A.O.S. fica igual,
// só com o broche Sankofa (forma "consciencia" = Anjinho + broche).
function temporadaFormaDiscreta(data) {
  const d = data instanceof Date ? data : new Date();
  return d.getMonth() === 10 && d.getDate() === 20 ? "consciencia" : null;
}
function telaInicialNatal() {
  return temporadaForma() === "noel";
}
function telaInicialIniciar() {
  try {
    const caixa = document.getElementById("splashAvatar");
    if (caixa && typeof CaosAvatar === "object" && !telaIni.av) {
      CaosAvatar.configurarAvatar({ menosMovimento: () => !telaInicialMovimento() });
      telaIni.av = CaosAvatar.criarAvatar(caixa, { tamanho: "grande", forma: "anjinho" });
      const recado = document.getElementById("splashCaos");
      if (recado && recado.dataset.emo) telaInicialRecado(recado.dataset.emo);
    }
  } catch (e) {}
  telaInicialModos();
  telaInicialMesa();
  const nov = document.getElementById("splashNovosModos");
  if (nov && !nov._ok) {
    nov._ok = true;
    nov.addEventListener("click", () => document.getElementById("btnNovidades")?.click());
  }
}
// chamado a cada recado novo: troca a forma do avatar e pinta o balão com a cor dela; a boca mexe enquanto o balão "fala"
function telaInicialRecado(emo) {
  const av = telaIni.av;
  if (!av) return;
  const opcoes = TELA_INICIAL_FORMA_DA_EMO[emo];
  let forma = opcoes ? opcoes[Math.floor(Math.random() * opcoes.length)] : null;
  try {
    if (!forma) forma = CaosAvatar.formaPara({ rosto: { emo, nome: emo } });
  } catch (e) {
    forma = "calmo";
  }
  // 2.0.3: na temporada, o Anjinho vira a forma da data, e o 1º recado já abre com ela
  const tf = temporadaForma();
  if (tf && (forma === "anjinho" || !telaIni.jaAbriu)) forma = tf;
  telaIni.jaAbriu = true;
  av.mostrar(forma);
  const cor = ((CaosAvatar.FORMAS || {})[forma] || {}).cor || "#3ef0ff";
  const heroi = document.getElementById("splashHeroi");
  if (heroi) heroi.style.setProperty("--av-cor", cor);
  if (telaInicialMovimento()) {
    // 2.0.9.2 (regra do JF: a boca acompanha toda a fala): fala pelo tamanho do recado
    if (av.falarPor) av.falarPor(heroi ? heroi.textContent : 1600);
    else av.falando(true);
  }
  telaInicialFalar();
}
// 2.0.9.4 (JF: "na tela inicial o avatar se mexe, mas não tem som"): com a voz do C.A.O.S. ligada, o recado é dito de
// verdade (a boca segue a voz). Sem virar falatório: na hora quando a pessoa toca pra trocar a frase ou quando ele
// reage (telaIni.falarJa); o recado que gira sozinho, no máximo a cada 30 s. Só depois do 1º toque na página (antes
// disso o navegador não deixa sair som)
const TELA_INICIAL_FALA_MS = 30e3;
function telaInicialFalar() {
  try {
    const ja = telaIni.falarJa;
    telaIni.falarJa = false;
    if (typeof caosVoiceOn === "undefined" || !caosVoiceOn || typeof caosSpeak !== "function") return;
    if (typeof navigator !== "undefined" && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    const tela = document.getElementById("splashScreen");
    if (!tela || tela.style.display === "none") return;
    const agora = Date.now();
    if (!ja && agora - (telaIni.falouEm || 0) < TELA_INICIAL_FALA_MS) return;
    const t = document.querySelector("#splashCaos .sc-txt");
    const txt = t ? t.textContent.trim() : "";
    if (!txt) return;
    telaIni.falouEm = agora;
    caosSpeak("[C.A.O.S.] " + txt);
  } catch (e) {}
}
function telaInicialModos() {
  const palco = document.getElementById("splashModosPalco"),
    pontos = document.getElementById("splashModosPontos");
  if (!palco || !pontos || palco._ok) return;
  palco._ok = true;
  palco.innerHTML = TELA_INICIAL_MODOS.map(
    (m, i) =>
      `<div class="ini-modo${i ? "" : " on"}" style="--c:${m.cor};" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${TELA_INICIAL_MODOS.length}: ${escapeHtml(m.nome)}"${i ? ' aria-hidden="true"' : ""}><span class="ini-modo-ic" aria-hidden="true">${m.ic}</span><span class="ini-modo-tx"><b data-ic="${m.ic}">${escapeHtml(m.nome)}</b><span>${escapeHtml(m.frase)}</span></span></div>`,
  ).join("");
  pontos.innerHTML = TELA_INICIAL_MODOS.map(
    (m, i) => `<button type="button" class="ini-ponto" style="--c:${m.cor};" aria-label="Ver ${escapeHtml(m.nome)}" aria-pressed="${i === 0}"></button>`,
  ).join("");
  document.getElementById("splashModos").style.setProperty("--c", TELA_INICIAL_MODOS[0].cor);
  pontos.querySelectorAll(".ini-ponto").forEach((b, i) =>
    b.addEventListener("click", () => {
      telaInicialModoIr(i);
      telaInicialModosAgendar(); // tocar reinicia a contagem
    }),
  );
  // tocar no modo abre o Jogar (a escolha do modo continua na tela de modos)
  palco.addEventListener("click", () => document.getElementById("goToRulesBtn")?.click());
  const caixa = document.getElementById("splashModos");
  caixa.addEventListener("pointerenter", () => (telaIni.pausado = true));
  caixa.addEventListener("pointerleave", () => (telaIni.pausado = false));
  caixa.addEventListener("focusin", () => (telaIni.pausado = true));
  caixa.addEventListener("focusout", () => (telaIni.pausado = false));
  telaInicialModosAgendar();
}
function telaInicialModosAgendar() {
  clearInterval(telaIni.timer);
  telaIni.timer = setInterval(() => {
    const tela = document.getElementById("splashScreen");
    if (telaIni.pausado || !telaInicialMovimento() || document.hidden || !tela || tela.style.display === "none") return;
    telaInicialModoIr((telaIni.modo + 1) % TELA_INICIAL_MODOS.length);
  }, 3500);
}
function telaInicialModoIr(i) {
  telaIni.modo = i;
  document.getElementById("splashModos")?.style.setProperty("--c", TELA_INICIAL_MODOS[i].cor);
  document.querySelectorAll("#splashModosPalco .ini-modo").forEach((el, k) => {
    el.classList.toggle("on", k === i);
    if (k === i) el.removeAttribute("aria-hidden");
    else el.setAttribute("aria-hidden", "true");
  });
  document.querySelectorAll("#splashModosPontos .ini-ponto").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
}
// Sua mesa (como na proposta que o JF aprovou): o último campeão e quando foi; sem partida ainda, some.
// Vem da última partida guardada (MEM_ULTIMA_KEY); se a última não teve campeão único, usa o maior campeão das fichas.
function telaInicialMesa() {
  const el = document.getElementById("splashMesa");
  if (!el) return;
  let u = null,
    fichas = [];
  try {
    u = memLer(MEM_ULTIMA_KEY, null);
    fichas = Object.values(fichasTodas()).map((f) => fichaLimpa(f));
  } catch (e) {}
  const quando = (t) => {
    const d = Math.floor((Date.now() - t) / 864e5);
    return d <= 0 ? "hoje" : d === 1 ? "ontem" : d < 30 ? `há ${d} dias` : "faz tempo";
  };
  let html = "";
  // 2.0.2 (JF, 30/11/2026: "mais evidente, pra mostrar que o jogo tem memória do dispositivo"): cartão dourado com o
  // nome grande e a frase dizendo que é deste aparelho
  const cartao = (tit, nome, det) =>
    `<span class="ini-mesa-tit">${tit}</span><b class="ini-mesa-nome">${escapeHtml(nome)}</b><span class="ini-mesa-det">${det}</span>`;
  if (u && u.vencedor) html = cartao("🏆 Neste aparelho, o último campeão foi", u.vencedor, `${escapeHtml(quando(memNum(u.data, Date.now())))} · o C.A.O.S. não esquece`);
  else {
    const c = fichas.filter((f) => f.vitorias > 0).sort((a, b) => b.vitorias - a.vitorias || a.partidas - b.partidas)[0];
    if (c) html = cartao("🏆 Neste aparelho, quem mais venceu foi", c.nome, `${c.vitorias} ${c.vitorias === 1 ? "vitória" : "vitórias"} · o C.A.O.S. não esquece`);
  }
  el.innerHTML = html;
  el.hidden = !html;
}

/* --- 2.0 · Tutorial com o C.A.O.S. explicando (pedido do JF, 30/11/2026: "os avatares do C.A.O.S. ajudarem no
   tutorial") --- cada passo mostra a forma do avatar que combina com o assunto, no lugar do emoji. Passo sem forma
   (tutorial rápido, passos da vitória) usa o Guia. Sem o avatar (erro ao carregar), volta o emoji de sempre. */
const TUT_FORMA_DO_TITULO = {
  "O que é o Perfil?": "guia",
  "O que vale em cada categoria": "professor",
  "O caminho até a partida": "guia",
  "Versus ou Equipe?": "amigao",
  "Os modos (e as idades)": "gamer",
  "Seu nick": "curioso",
  "Avatar e cor": "feliz",
  "Nível de zoeira": "tentado",
  "Primeira vez? Modo iniciante": "anjinho",
  "Idade e tempo extra": "vovo",
  "Quem começa?": "crupie", // 2.0: forma nova do Perfil
  "O Mestre": "apresentador", // 2.0: forma nova do Perfil
  "1. Anuncie a categoria": "apresentador",
  "2. A resposta (só pro Mestre)": "detetive",
  "3. Quem está na vez escolhe um número": "pensando",
  "4. Um palpite só": "vidente",
  "Bilhete só pro Mestre": "desconfiado",
  "5. Instruções especiais": "surpreso",
  "Ficha de palpite": "vidente",
  "Pontos e tabuleiro": "treinador",
  "A Moda da Casa": "confiante",
  "Última rodada": "medo",
  "Casa de bônus": "sortudo",
  Joias: "orgulhoso",
  "Carta difícil demais?": "decepcionado",
  "E o Express?": "treinador",
  "Quem é o C.A.O.S.?": "feliz",
  "Como calar (ou silenciar) o C.A.O.S.": "sonolento",
  "O humor dele (e o seu)": "tentado",
  "Como ler o humor do C.A.O.S.": "pensando",
  "Ele tem memória": "detetive",
  "Pausa (e o ADM)": "zen",
  "Save de Bolso": "lembrete",
  "Ajustes do aparelho": "pensando",
  "Fim de jogo": "orgulhoso",
  "Jogar online: como funciona": "guia",
  "Abrir uma sala (no aparelho do host)": "professor",
  "Entrar na sala (no seu dispositivo)": "curioso",
  "Quem toca o quê": "professor",
  "Se a conexão cair": "recalculando",
  "Pronto!": "feliz",
};
let tutAvatar = null;
// devolve true quando desenhou o avatar (aí o emoji não aparece)
function tutAvatarMostrar(el, passo) {
  try {
    if (!el || typeof CaosAvatar !== "object") return false;
    const forma = (passo && (passo.forma || TUT_FORMA_DO_TITULO[passo.title])) || "guia";
    if (!tutAvatar || !tutAvatar.el.isConnected || tutAvatar.el !== el) {
      el.textContent = "";
      el.classList.add("tut-av");
      CaosAvatar.configurarAvatar({ menosMovimento: () => !telaInicialMovimento() });
      tutAvatar = CaosAvatar.criarAvatar(el, { tamanho: "medio", forma });
    }
    tutAvatar.mostrar(forma);
    if (telaInicialMovimento()) {
      // 2.0.9.2 (regra do JF): fala pelo tamanho da explicação do passo
      const ov = document.getElementById("tutorialOverlay");
      if (tutAvatar.falarPor) tutAvatar.falarPor(ov ? ov.textContent : 2500);
      else tutAvatar.falando(true);
    }
    return true;
  } catch (e) {
    return false;
  }
}
