/* --- 2.0.9.1 · Tela de carregamento de cada modo (pedido do JF, 01/12/2026) ---
 * "Deveria ter uma tela de carregamento pra cada modo antes de iniciar as partidas. Dá mais dinamismo e cara de
 * game sério, além de já ir aquecendo os players." A base é a da abertura (as cartas embaralhando, que o JF quer
 * manter porque "dá uma cara muito única"), com a cor, o ícone, a forma do C.A.O.S. e as frases de cada modo.
 * Cuidados:
 *  · nunca trava o jogo: a partida já começa por baixo; a tela só cobre por ~3,4 s e não pega o toque (um toque em
 *    qualquer lugar fecha na hora, e o toque segue pro jogo);
 *  · no online, o celular do convidado também mostra quando o host começa (retrato: "iniciada" virou true);
 *  · "Menos movimento": mostra parada e mais curta. */
// 2.0.9.2 (JF, 01/12/2026: "no Hardcore o cartão vermelho não faz sentido"): Hardcore, Express, Corrida e Às Cegas
// ganharam forma própria (Capeta do Hardcore, Relâmpago, Cronometrista e Vendado)
const CARREGAR_MODO = {
  classico: { forma: "crupie", frases: ["Embaralhando as 20 dicas…", "Separando o Mestre do resto da mesa…", "Clássico é clássico. Respeita.", "Aquecendo o tabuleiro…", "O Perfil de sempre nunca falha. Vai!"] },
  junior: { forma: "anjinho", frases: ["Soltando os bichinhos…", "Deixando as cartas mais fofinhas…", "Modo Júnior: aqui eu me comporto. Quase.", "Acordando a criançada…", "Escondendo as respostas atrás da árvore…"] },
  hardcore: { forma: "hardcore", frases: ["Só 10 dicas. Boa sorte.", "Tirando as rodinhas da bicicleta…", "Aqui não tem dó. Nem dica sobrando.", "Afiando o relógio…", "Pontos em dobro, choro em dobro."] },
  oldschool: { forma: "vovo", frases: ["Rebobinando a fita…", "Soprando o cartucho…", "Ligando o rádio de pilha…", "Cartas pra quem viveu a época.", "Na minha época isso aqui era tudo mato."] },
  express: { forma: "relampago", frases: ["Sem tabuleiro, sem enrolação…", "Express: piscou, passou.", "Esquentando os dedos…", "Vai rápido que eu tô com pressa.", "Pegando o atalho…"] },
  corrida: { forma: "cronometrista", frases: ["Dando corda no relógio…", "Contra o tempo ninguém ganha. Mas tenta.", "Quem acerta leva a carta.", "Zerando o cronômetro…", "3, 2, 1… quase."] },
  caos: { forma: "tentado", frases: ["Distribuindo as cartas secretas…", "Abrindo a lojinha…", "Agora é do meu jeito.", "Preparando umas surpresinhas…", "Bem-vindos ao C.A.O.S."] },
  cegas: { forma: "vendado", frases: ["Escondendo a resposta até de vocês…", "Hoje o Mestre sou eu.", "Ninguém sabe a resposta. Só eu.", "Afiando os olhos pra digitação…", "Vendando a mesa…"] },
};
const CARREGAR_MODO_MS = 3400; // abre em leque, embaralha e fecha em leque de novo (o ciclo das cartas é de 9 s)
const carrModo = { el: null, av: null, timer: null, depois: [] };
// 2.0.9.5 (pedido do JF: o sorteio espera a tela de carregamento acabar): o que é sorteio visível (roleta, som) entra
// nesta fila e roda quando a tela sai (sozinha ou com o toque); sem tela na frente, roda na hora
function carregarModoDepois(fn) {
  if (typeof fn !== "function") return;
  if (carrModo.el) carrModo.depois.push(fn);
  else fn();
}
function carregarModoRodarDepois() {
  const fila = carrModo.depois.splice(0);
  fila.forEach((fn) => {
    try {
      fn();
    } catch (e) {}
  });
}

function carregarModoInfo(modo) {
  const base = (typeof TELA_INICIAL_MODOS !== "undefined" && TELA_INICIAL_MODOS.find((m) => m.id === modo)) || null;
  // o modo pode vir da rede (retrato do host): só aceita os que estão na lista
  const extra = Object.prototype.hasOwnProperty.call(CARREGAR_MODO, modo) ? CARREGAR_MODO[modo] : null;
  if (!base || !extra) return null;
  return { id: modo, ic: base.ic, nome: base.nome, cor: base.cor, forma: extra.forma, frases: extra.frases };
}
function carregarModoMostrar(modo) {
  try {
    const m = carregarModoInfo(modo);
    if (!m || !document.body) return;
    carregarModoFechar(true);
    const parado = typeof semMovimento === "function" && semMovimento();
    const el = document.createElement("div");
    el.id = "carrModo";
    el.className = "carr-modo" + (parado ? " parado" : "");
    el.style.setProperty("--mc", m.cor);
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    const frase = m.frases[Math.floor(Math.random() * m.frases.length)];
    // as mesmas 4 cartas da abertura (A, P, L, C), embaralhando
    // 2.0.9.5 (pedido do JF: "no Júnior não tem ano, o Júnior é animal; em vez do A azul de ano, o A amarelo de
    // animal"): o A pega a cor da categoria que existe no modo
    const corA = m.id === "junior" ? GEM_INFO.ANIMAL.color : "#3b82f6";
    el.innerHTML =
      `<div class="carr-modo-av" aria-hidden="true"></div>` +
      `<div class="carr-cartas" aria-hidden="true"><i style="--c:${corA};--x:-66px;--r:-14deg">A</i><i style="--c:#ef4444;--x:-22px;--r:-5deg">P</i><i style="--c:#10b981;--x:22px;--r:5deg">L</i><i style="--c:#a855f7;--x:66px;--r:14deg">C</i></div>` +
      `<div class="carr-modo-nome"><span aria-hidden="true">${m.ic}</span> ${escapeHtml(m.nome)}</div>` +
      `<div class="carr-modo-frase">${escapeHtml(frase)}</div>` +
      `<div class="carr-modo-barra" aria-hidden="true"><i></i></div>` +
      `<div class="carr-modo-pula" aria-hidden="true">toque pra pular</div>`;
    document.body.appendChild(el);
    carrModo.el = el;
    try {
      carrModo.av = CaosAvatar.criarAvatar(el.querySelector(".carr-modo-av"), { tamanho: "medio", forma: m.forma });
      // 2.0.9.2 (regra do JF: a boca acompanha toda a fala): ele "diz" a frase da tela
      if (carrModo.av.falarPor) setTimeout(() => carrModo.av && carrModo.av.falarPor(frase), 250);
    } catch (e) {}
    if (typeof playSfx === "function") playSfx("transicao"); // 2.0.9.4 (pedido do JF): som de transição
    // qualquer toque fecha (e segue pro jogo: a tela não pega o toque)
    document.addEventListener("pointerdown", carregarModoPular, true);
    document.addEventListener("keydown", carregarModoPular, true);
    carrModo.timer = setTimeout(() => carregarModoFechar(), parado ? 1600 : CARREGAR_MODO_MS);
  } catch (e) {}
}
function carregarModoPular() {
  carregarModoFechar();
}
function carregarModoFechar(agora) {
  clearTimeout(carrModo.timer);
  document.removeEventListener("pointerdown", carregarModoPular, true);
  document.removeEventListener("keydown", carregarModoPular, true);
  const el = carrModo.el;
  const av = carrModo.av;
  carrModo.el = null;
  carrModo.av = null;
  if (!el) return carregarModoRodarDepois();
  const tirar = () => {
    try {
      if (av && av.destruir) av.destruir();
    } catch (e) {}
    el.remove();
    carregarModoRodarDepois();
  };
  if (agora || el.classList.contains("parado")) return tirar();
  el.classList.add("saindo");
  setTimeout(tirar, 380);
}

/* --- 2.0.9.4 · Volta do intervalo (pedido do JF, 01/12/2026) ---
 * "Quando a partida for iniciar depois do intervalo, poderia ter uma telinha de carregamento mais tranquilinha. Só
 * pra não fazer um corte seco, como sempre foi." Uma cortina leve (fundo escurecido, o C.A.O.S. pequeno na forma do
 * modo e "Voltando pra partida…") que entra e sai sozinha em ~1,6 s. Não pega o toque (a partida já está rolando por
 * baixo), não aparece no fim da partida, e no "Menos movimento" é só um esmaecer curto. */
const VOLTA_INTERVALO_MS = 1600;
const VOLTA_FRASES = ["Voltando pra partida…", "Intervalo acabou. Bora!", "Todo mundo de volta na mesa…", "Respira. Lá vamos nós de novo.", "Próxima carta chegando…"];
let voltaIntervalo = { el: null, av: null, timer: null };
function voltaIntervaloMostrar(modo) {
  try {
    if (!document.body || (typeof gameEnded !== "undefined" && gameEnded)) return;
    voltaIntervaloTirar();
    const m = carregarModoInfo(modo || (typeof CURRENT_MODE !== "undefined" ? CURRENT_MODE : "classico"));
    const parado = typeof semMovimento === "function" && semMovimento();
    const frase = VOLTA_FRASES[Math.floor(Math.random() * VOLTA_FRASES.length)];
    const el = document.createElement("div");
    el.id = "voltaIntervalo";
    el.className = "volta-intervalo" + (parado ? " parado" : "");
    if (m) el.style.setProperty("--mc", m.cor);
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.innerHTML = `<div class="volta-caixa"><div class="volta-av" aria-hidden="true"></div><div class="volta-frase">${escapeHtml(frase)}</div><div class="volta-pontos" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
    document.body.appendChild(el);
    voltaIntervalo.el = el;
    try {
      voltaIntervalo.av = CaosAvatar.criarAvatar(el.querySelector(".volta-av"), { tamanho: "medio", forma: (m && m.forma) || "calmo" });
      if (voltaIntervalo.av.falarPor) setTimeout(() => voltaIntervalo.av && voltaIntervalo.av.falarPor(frase), 200);
    } catch (e) {}
    if (typeof playSfx === "function") playSfx("transicao"); // 2.0.9.4: som de transição
    voltaIntervalo.timer = setTimeout(voltaIntervaloSair, parado ? 900 : VOLTA_INTERVALO_MS);
  } catch (e) {}
}
function voltaIntervaloSair() {
  const el = voltaIntervalo.el;
  if (!el) return;
  el.classList.add("saindo");
  setTimeout(voltaIntervaloTirar, 450);
}
function voltaIntervaloTirar() {
  clearTimeout(voltaIntervalo.timer);
  const { el, av } = voltaIntervalo;
  voltaIntervalo = { el: null, av: null, timer: null };
  try {
    if (av && av.destruir) av.destruir();
  } catch (e) {}
  if (el) el.remove();
}
