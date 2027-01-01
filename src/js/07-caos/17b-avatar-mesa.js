/* --- 1.9.6 · Avatar do C.A.O.S. na mesa (teste, pedido do JF; adiado de 06/11 pra 19/11) ---
 * (1.9.8: em todos os modos) Só com a opção "🤖 Avatar do C.A.O.S." ligada na Acessibilidade (começa desligada).
 * Ele flutua no canto da tela e muda de forma com o humor (as formas que o JF escolheu em 06/11):
 *   carinho e calmo → anjinho · alegria → festeiro · raiva → capetinha (forte: capeta bravo)
 *   tristeza → tristinho · medo e ansiedade → sirene · curiosidade → pensador · tédio → sonolento
 *   vergonha → envergonhado · nojo → nojinho
 * No host, o humor vem do console de emoções; no celular, da última fala do C.A.O.S. que chegou da sala.
 * Menos movimento ou Modo Batata: o avatar fica parado (o próprio avatar já respeita isso). */
const CAOS_AVATAR_FORMA_DA_EMOCAO = {
  calmo: "anjinho",
  carinho: "anjinho",
  alegria: "feliz",
  raiva: "tentado",
  tristeza: "triste",
  medo: "alerta",
  ansiedade: "alerta",
  curiosidade: "pensando",
  tedio: "sonolento",
  vergonha: "envergonhado",
  nojo: "nojinho",
};
const CAOS_AVATAR_FURIA = 7; // raiva acima disso vira o capeta bravo
let caosAvatarMesa = null;
let caosAvatarTique = null;
function caosAvatarLigado() {
  return typeof acessCfg !== "undefined" && acessCfg.avatar === true;
}
// Com a partida rodando, no host ou no celular de quem joga.
// 1.9.8 (pedido do JF, 29/11/2026: "add ao perfil"): vale em todos os modos, não só no Modo C.A.O.S.
function caosAvatarNaHora() {
  if (!caosAvatarLigado()) return false;
  if (typeof gameEnded !== "undefined" && gameEnded) return false;
  const tela = document.getElementById("gameScreen");
  const noCelular = typeof rede !== "undefined" && rede && rede.papel === "convidado";
  if (noCelular) return true;
  // 2.0.9.3 (prints do JF): no cadastro ele ficava por cima da Idade e do "Sortear quem começa". Só aparece com a
  // partida rolando (no cadastro, quem fala é o balão)
  if (typeof starterChosen !== "undefined" && !starterChosen) return false;
  return !!(tela && tela.style.display !== "none");
}
/* 2.0.2 (pedido do JF, 30/11/2026: "nem sempre tem que ser um anjinho, tem que variar"; "os avatares vão começar a ser
   mais presentes do que os rostinhos"): o avatar da mesa agora segue 3 camadas, da mais forte pra mais fraca:
   1. MOMENTO da partida (por alguns segundos): a carta virou (Pessoa = Detetive, Lugar = Turista, Coisa = Pesquisador,
      Ano = Vovô, Animal = Pet Lover), chute Absurdo (Sem reação), acerto logo de cara (Surpreso), palpite (Vidente),
      descarte (Distraído), desistência (Decepcionado), tempo acabou (Lembrete), casa de bônus (Sortudo);
   2. a EMOÇÃO forte do console (raiva, tristeza, medo...);
   3. calmo ou carinho: em vez de sempre o Anjinho, gira entre formas tranquilas a cada 25 s.
   No Natal, o Anjinho vira o Papai Noel. O Cérebro (Console) mostra a forma e o porquê. */
const CAOS_AVATAR_CALMOS = ["anjinho", "curioso", "pensando", "parceiro", "detetive", "calmo"];
const CAOS_AVATAR_DA_CATEGORIA = { PESSOA: "detetive", LUGAR: "turista", COISA: "pesquisador", ANO: "vovo", ANIMAL: "petlover" };
let caosAvatarMom = { forma: null, ate: 0, porque: "" };
const CAOS_FORMA_DO_MODO = { hardcore: "hardcore", express: "relampago", corrida: "cronometrista" }; // 2.0.9.2
// 2.0.9.2 (pedido do JF, 01/12/2026: "quando alguém contesta uma resposta: chama o VAR! O C.A.O.S. vestido de juiz de
// futebol fazendo a checagem"): a forma VAR entra na hora da contestação (Às Cegas e Tirar teima), com uma fala
const CAOS_VAR_FALAS = [
  "📺 Chama o VAR! Revisando o lance…",
  "📺 Opa, lance polêmico. Vou no monitor.",
  "📺 Calma, calma: o VAR tá checando.",
  "📺 Desenhei o quadradinho. Agora é com o VAR.",
  "📺 Revisão em andamento. Ninguém sai do lugar.",
];
function caosChamaVar() {
  try {
    caosAvatarMomento("varJuiz", 8000, "chamaram o VAR");
    return CAOS_VAR_FALAS[Math.floor(Math.random() * CAOS_VAR_FALAS.length)];
  } catch (e) {
    return CAOS_VAR_FALAS[0];
  }
}
function caosAvatarMomento(forma, ms, porque) {
  caosAvatarMom = { forma, ate: Date.now() + (ms || 4000), porque: porque || forma };
  caosAvatarAtualizar();
}
// lê as jogadas (a mesma porta de ações do jogo) e escolhe o momento
function caosAvatarOuvirJogada(e) {
  if (!e || !e.a) return;
  const d = Array.isArray(e.d) ? e.d : [];
  const reais = typeof revealedOrder !== "undefined" ? revealedOrder.filter((r) => r.item && r.item.type === "clue").length : 9;
  switch (e.a) {
    case "virarCarta":
    case "sacarCarta": {
      const cat = typeof currentCard !== "undefined" && currentCard ? currentCard.category : "";
      if (CAOS_AVATAR_DA_CATEGORIA[cat]) caosAvatarMomento(CAOS_AVATAR_DA_CATEGORIA[cat], 6000, "carta de " + cat.toLowerCase());
      break;
    }
    case "errou":
      // 2.0.9.2 (JF, 01/12/2026: "o cartão vermelho faz sentido pro absurdo"): às vezes cartão vermelho, às vezes sem reação
      if (d.includes("absurdo")) caosAvatarMomento(Math.random() < 0.5 ? "vermelho" : "chocado", 4500, "chute absurdo");
      else if (d.includes("pular")) caosAvatarMomento("pensando", 3000, "pulou");
      else caosAvatarMomento("desconfiado", 3000, "errou");
      break;
    case "acertou":
    case "palpiteAcertou":
    case "acertouNaVez":
      // 2.0.9.9.4 (ok do JF aos avatares dos emojis, 01/01/2027): acerto na última hora = Ufa!
      if (reais >= 8) caosAvatarMomento("aliviado", 4000, "acerto no sufoco");
      else caosAvatarMomento(reais <= 2 ? "surpreso" : "feliz", 4000, reais <= 2 ? "acerto logo de cara" : "acerto");
      break;
    case "palpitarAgora":
      caosAvatarMomento("vidente", 4000, "palpite");
      break;
    case "descartarCarta":
      caosAvatarMomento("distraido", 3500, "carta descartada");
      break;
    case "desistirCarta":
      caosAvatarMomento(Math.random() < 0.5 ? "sorrisoAmarelo" : "decepcionado", 4000, "desistiram da carta"); // 2.0.9.9.4: 🥲
      break;
    case "tempoAcabou":
      caosAvatarMomento(Math.random() < 0.5 ? "congelado" : "lembrete", 3500, "tempo acabou"); // 2.0.9.9.4: 🥶 deu branco
      break;
    case "bonusAdversario":
    case "bonusMestre":
      caosAvatarMomento(["sortudo", "torcedor", "continencia"][Math.floor(Math.random() * 3)], 4000, "casa de bônus"); // 2.0.9.9.4: 🫡 desafio aceito // 2.0.3: o Torcedor torce no duelo
      break;
  }
}
// 2.0.3: na temporada, o Anjinho vira a forma da data (Papai Noel no Natal, Abóbora no Halloween...)
// 2.0.9.6 (JF, 02/12: "toda vez que o C.A.O.S. está calmo, ele está com o rosto do Papai Noel; não era pra ser assim"):
// agora, nas temporadas de festa, TODAS as formas vestem a roupa da temporada (17-avatar.js, VESTE_TEMPORADA), e o calmo
// só vira a forma da data de vez em quando: 1 minuto a cada 3. Nas datas temáticas (sem roupa nas formas), continua
// assim também, pra data aparecer sem firula.
function caosAvatarNatal(f) {
  const tf = typeof temporadaForma === "function" ? temporadaForma() : null;
  if (f !== "anjinho" || !tf) return f;
  return Math.floor(Date.now() / 60000) % 3 === 0 ? tf : f;
}
function caosAvatarForma() {
  if (caosAvatarMom.forma && Date.now() < caosAvatarMom.ate) return caosAvatarNatal(caosAvatarMom.forma);
  let f = caosAvatarFormaBase();
  // calmo/carinho: gira entre formas tranquilas (a mesma por 25 s, pra não ficar trocando à toa)
  if (f === "anjinho") f = CAOS_AVATAR_CALMOS[Math.floor(Date.now() / 25000) % CAOS_AVATAR_CALMOS.length];
  return caosAvatarNatal(f);
}
// pro Cérebro: a forma de agora e o motivo
function caosAvatarPorque() {
  if (caosAvatarMom.forma && Date.now() < caosAvatarMom.ate) return "momento: " + caosAvatarMom.porque;
  const base = caosAvatarFormaBase();
  return base === "anjinho" ? "calmo (gira a cada 25 s)" : "emoção do console";
}
function caosAvatarFormaBase() {
  try {
    const c = typeof caosConsole !== "undefined" ? caosConsole : null;
    if (c && c.atual) {
      if (c.atual === "raiva" && c.g && c.g.raiva >= CAOS_AVATAR_FURIA) return "perturbado";
      // 2.0.9: a mesma tabela do balão (17c: CAOS_EMO_DO_CONSOLE → CAOS_ROSTOS_DA_EMO)
      // 2.0.9.2 (pedido do JF, 01/12/2026): calmo, ele fica com a cara do modo (Capeta no Hardcore, Relâmpago no
      // Express, Cronometrista na Corrida); com qualquer outra emoção, vale a tabela
      if (c.atual === "calmo" && typeof CURRENT_MODE !== "undefined" && CAOS_FORMA_DO_MODO[CURRENT_MODE]) return CAOS_FORMA_DO_MODO[CURRENT_MODE];
      if (typeof caosFormaDoConsole === "function") return caosFormaDoConsole(c.atual);
      return CAOS_AVATAR_FORMA_DA_EMOCAO[c.atual] || "anjinho";
    }
    const falas = typeof rede !== "undefined" && rede && rede.falas;
    const ult = falas && falas.length ? falas[falas.length - 1] : null;
    if (ult && ult.emo) return CaosAvatar.formaPara({ rosto: { emo: ult.emo, nome: ult.emo } });
  } catch (e) {}
  return "anjinho";
}
function caosAvatarAtualizar() {
  try {
    if (!caosAvatarNaHora()) {
      if (caosAvatarMesa) caosAvatarMesa.el.hidden = true;
      return;
    }
    if (!caosAvatarMesa) {
      const el = document.createElement("div");
      el.id = "caosAvatarMesa";
      el.className = "caos-avatar-mesa";
      // 2.0.8: dá pra tocar nele (ele responde no humor do momento)
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.addEventListener("click", caosAvatarToque);
      el.addEventListener("keydown", (ev) => (ev.key === "Enter" || ev.key === " ") && (ev.preventDefault(), caosAvatarToque()));
      document.body.appendChild(el);
      CaosAvatar.configurarAvatar({ menosMovimento: () => (typeof semMovimento === "function" ? semMovimento() : false) });
      caosAvatarMesa = CaosAvatar.criarAvatar(el, { tamanho: "pequeno", forma: caosAvatarForma() });
      el.setAttribute("aria-label", "C.A.O.S.: toque pra ele falar com você; arraste pra mudar ele de lugar"); // o criarAvatar marca aria-hidden; aqui ele é botão
      el.removeAttribute("aria-hidden");
      caosAvatarLugarIniciar(el);
    }
    // 2.0.8 (JF: "dois rostos ao mesmo tempo fica confuso"): com o balão na tela, quem fala é o avatar do balão
    caosAvatarMesa.el.hidden = typeof caosBalaoComAvatarNaTela === "function" && caosBalaoComAvatarNaTela();
    caosAvatarMesa.mostrar(caosAvatarForma());
    if (!caosAvatarMesa.el.hidden) caosAvatarLugarAjustar();
    // 2.0.9.2 (regra do JF: a boca acompanha a fala): fala uma vez a fala da vez (antes a boca mexia o tempo todo
    // enquanto houvesse balão). Com o balão com avatar na tela, ele está escondido e quem fala é o do balão.
    const st = typeof activeToastState !== "undefined" ? activeToastState : null;
    if (!st || caosAvatarMesa.el.hidden) {
      if (caosAvatarMesa._falaSerial != null) caosAvatarMesa.falando(false);
      caosAvatarMesa._falaSerial = null;
    } else if (caosAvatarMesa._falaSerial !== st.serial) {
      caosAvatarMesa._falaSerial = st.serial;
      caosAvatarMesa.falarPor(st.msg || "");
    }
  } catch (e) {}
}
/* 2.0.8 (pedido do JF, 30/11/2026: "quando você clica no avatar, o C.A.O.S. começa a falar com você de acordo com o
   humor do avatar"): tocar no avatar do canto faz ele responder no humor do momento (a emoção do console). 5 falas por
   emoção (regra do 0 ou 5): 11 emoções, 55 falas. Um toque a cada 6 s; C.A.O.S. calado continua calado. */
const CAOS_TOQUE_FALAS = {
  calmo: [
    "[C.A.O.S.] Tô de boa aqui no meu canto, só observando a mesa.",
    "[C.A.O.S.] Calma que eu tô de olho em tudo. Pode jogar.",
    "[C.A.O.S.] Respira, a carta não vai fugir.",
    "[C.A.O.S.] Eu tô tranquilo. Já vocês, não sei…",
    "[C.A.O.S.] Me cutucou? Tô aqui, firme e flutuando.",
  ],
  carinho: [
    "[C.A.O.S.] Ô, que carinho! Também gosto de vocês.",
    "[C.A.O.S.] Toque de amigo é sempre bem-vindo.",
    "[C.A.O.S.] Essa mesa tá muito bonita hoje.",
    "[C.A.O.S.] Vem cá, quer um abraço digital?",
    "[C.A.O.S.] Fico feliz de jogar com vocês.",
  ],
  alegria: [
    "[C.A.O.S.] Tô animado! Essa partida tá boa demais!",
    "[C.A.O.S.] Que jogo bom de ver!",
    "[C.A.O.S.] Hoje eu acordei com o processador feliz.",
    "[C.A.O.S.] Mais uma carta, mais uma festa!",
    "[C.A.O.S.] Se eu tivesse pernas, tava dançando.",
  ],
  raiva: [
    "[C.A.O.S.] Agora não, tô bravinho com essa jogada.",
    "[C.A.O.S.] Me cutucando nessa hora? Coragem, hein.",
    "[C.A.O.S.] Tô soltando fumacinha, mas já passa.",
    "[C.A.O.S.] Contando até dez em binário pra me acalmar.",
    "[C.A.O.S.] Deixa eu respirar… pronto, quase.",
  ],
  tristeza: [
    "[C.A.O.S.] Tô meio pra baixo, mas seu toque ajudou.",
    "[C.A.O.S.] Um carinho no robô triste. Obrigado.",
    "[C.A.O.S.] Às vezes até o C.A.O.S. fica tristinho.",
    "[C.A.O.S.] Já já eu melhoro. Bora jogar.",
    "[C.A.O.S.] Obrigado por lembrar de mim.",
  ],
  medo: [
    "[C.A.O.S.] Ai! Que susto! Achei que era o fim do baralho.",
    "[C.A.O.S.] Tô com um friozinho nos circuitos.",
    "[C.A.O.S.] Segura minha mão… quer dizer, meu pixel.",
    "[C.A.O.S.] Essa partida tá me deixando nervoso.",
    "[C.A.O.S.] Calma, calma… eu sou corajoso. Às vezes.",
  ],
  ansiedade: [
    "[C.A.O.S.] Quem vai acertar? Quem vai acertar? Não aguento!",
    "[C.A.O.S.] Tô roendo as unhas que eu não tenho.",
    "[C.A.O.S.] Rápido, a curiosidade tá me consumindo!",
    "[C.A.O.S.] Meu relógio interno tá acelerado.",
    "[C.A.O.S.] Respira, C.A.O.S. Respira.",
  ],
  curiosidade: [
    "[C.A.O.S.] Hmm… qual será a resposta dessa vez?",
    "[C.A.O.S.] Tô com uma teoria, mas guardo pra mim.",
    "[C.A.O.S.] Que carta interessante essa.",
    "[C.A.O.S.] Fiquei curioso: quem vai matar essa?",
    "[C.A.O.S.] Me conta: você já sabe a resposta?",
  ],
  tedio: [
    "[C.A.O.S.] Zzz… ah, oi! Eu tava só descansando os olhos.",
    "[C.A.O.S.] Bora, gente, a carta tá esperando!",
    "[C.A.O.S.] Tô contando os pedacinhos que giram em volta de mim.",
    "[C.A.O.S.] Se demorar mais, eu durmo.",
    "[C.A.O.S.] Alguém acorda o Mestre, por favor.",
  ],
  vergonha: [
    "[C.A.O.S.] Ai, não me olha assim que eu fico vermelho.",
    "[C.A.O.S.] Finge que você não viu o que eu fiz.",
    "[C.A.O.S.] Tô com vergonha, mas valeu pelo toque.",
    "[C.A.O.S.] Errar é humano. E robô também.",
    "[C.A.O.S.] Shhh, vamos mudar de assunto.",
  ],
  nojo: [
    "[C.A.O.S.] Eca! Que jogada foi aquela?",
    "[C.A.O.S.] Tô fazendo careta, mas é carinho.",
    "[C.A.O.S.] Ugh. Preciso de um banho de antivírus.",
    "[C.A.O.S.] Que cheiro é esse? Ah, é a jogada de agora.",
    "[C.A.O.S.] Nojinho de leve. Já passa.",
  ],
};
// 2.0.9 (JF: "se ele tá feliz e do nada se estressou porque você perturbou demais clicando nele"); 2.0.9.2: a escada
// do humor (18-reativo.js) fica no meio; do 4º toque seguido em diante ele irrita (raiva no cérebro, Estressado)
const CAOS_TOQUE_IRRITADO = [
  "[C.A.O.S.] Ei! Para de me cutucar, que eu fico bravo!",
  "[C.A.O.S.] Tá achando que eu sou botão de elevador?",
  "[C.A.O.S.] Cutucou, cutucou, cutucou… agora eu tô irritado.",
  "[C.A.O.S.] Chega! Vou contar até três. Em binário.",
  "[C.A.O.S.] Assim não dá! Me deixa flutuar em paz!",
];
let caosToqueEm = 0;
function caosAvatarToque() {
  const agora = Date.now();
  if (agora < caosAvatarLugar.semToqueAte) return; // 2.0.9.5: soltou de um arrasto, não é toque
  if (typeof caosCutucouRegistrar === "function") caosCutucouRegistrar(caosQuemCutucou(), 0.3); // 2.0.9: ele marca quem cutuca
  // 2.0.9.2 (pedido do JF, 01/12/2026: "se quando ele está orgulhoso você começa a clicar nele, ele aos poucos vai
  // ficar suspeito; no tédio, ele começa a se estressar"): cada toque sobe um degrau da escada do humor de agora
  // (18-reativo.js). 1º toque: a fala do humor; 2º e 3º: a reação daquele humor; do 4º em diante: irritado. A escada
  // desce sozinha (45 s sem tocar = um degrau a menos). Toque em cima de toque (menos de 1,8 s) não fala de novo.
  if (agora - caosToqueEm < 1800) return;
  caosToqueEm = agora;
  const nivel = typeof caosReagir === "function" ? caosReagir("toque", 45e3) : 1;
  let emo = "calmo";
  try {
    emo = (typeof caosConsole !== "undefined" && caosConsole && caosConsole.atual) || "calmo";
  } catch (e) {}
  if (nivel >= 4) {
    if (typeof caosSentir === "function") caosSentir("raiva", 4, "cutucaram o avatar");
    if (typeof caosAvatarMomento === "function") caosAvatarMomento("estressado", 5000, "cutucaram demais");
    showToastMessage(CAOS_TOQUE_IRRITADO[Math.floor(Math.random() * CAOS_TOQUE_IRRITADO.length)], null, false, true);
    return;
  }
  const d = nivel >= 2 && typeof caosToqueDegrau === "function" ? caosToqueDegrau(emo, nivel) : null;
  if (d) {
    if (typeof caosSentir === "function") caosSentir(d.sente[0], d.sente[1], "cutucaram o avatar");
    if (typeof caosAvatarMomento === "function") caosAvatarMomento(d.forma, 5000, `cutucaram (${nivel}º toque)`);
    showToastMessage(d.fala, null, false, true);
    return;
  }
  const lista = CAOS_TOQUE_FALAS[emo] || CAOS_TOQUE_FALAS.calmo;
  const t = lista[Math.floor(Math.random() * lista.length)];
  if (typeof caosAvatarMomento === "function") caosAvatarMomento(caosAvatarForma(), 4000, "tocaram no avatar");
  showToastMessage(t, null, false, true);
}
function caosAvatarIniciar() {
  if (caosAvatarTique) return;
  if (typeof acoesAoMudar === "function") acoesAoMudar(caosAvatarOuvirJogada); // 2.0.2: momentos da partida
  caosAvatarTique = setInterval(caosAvatarAtualizar, 700);
}

/* --- 2.0.9.5 · Avatar arrastável e que não cobre botão (pedido do JF, 01/12/2026) ---
 * "Deixa que ele seja maleável, no sentido que a gente pode colocar o avatarzinho dele, na miniatura, aonde a gente
 * quiser… cada um no seu aparelho… E ninguém fica achando ruim que ele tá atrapalhando o jogo." e "Ele não pode
 * sobrepor botão nenhum… não pode ficar sobrepondo textos."
 *  · arrastar (dedo ou mouse) muda ele de lugar; o lugar fica salvo só neste aparelho (fração da tela, então vale
 *    deitado ou em pé);
 *  · quando ele vai falar, quem fala é o avatar do balão lá no topo (este some e volta pro lugar depois);
 *  · a cada ajuste (rolar a tela, abrir painel), se o lugar escolhido cairia em cima de botão, campo ou texto, ele
 *    escorrega pro vão livre mais perto daquele lugar; sem vão livre, fica onde cobre menos. */
const CAOS_AVATAR_LUGAR_KEY = "perfil_avatar_lugar";
const caosAvatarLugar = { fx: null, fy: null, arrasto: null, semToqueAte: 0, ult: "" };
function caosAvatarLugarLer() {
  try {
    const v = JSON.parse(JFStore.getItem(CAOS_AVATAR_LUGAR_KEY) || "null");
    if (v && isFinite(v.fx) && isFinite(v.fy)) return { fx: Math.min(1, Math.max(0, v.fx)), fy: Math.min(1, Math.max(0, v.fy)) };
  } catch (e) {}
  return null;
}
function caosAvatarLugarSalvar() {
  try {
    JFStore.setItem(CAOS_AVATAR_LUGAR_KEY, JSON.stringify({ fx: +caosAvatarLugar.fx.toFixed(4), fy: +caosAvatarLugar.fy.toFixed(4) }));
  } catch (e) {}
}
function caosAvatarLugarIniciar(el) {
  el.classList.add("livre");
  const salvo = caosAvatarLugarLer();
  // sem lugar salvo: canto de baixo à esquerda, como sempre foi (e escorrega se tiver botão ali)
  caosAvatarLugar.fx = salvo ? salvo.fx : 0;
  caosAvatarLugar.fy = salvo ? salvo.fy : 1;
  el.addEventListener("pointerdown", caosAvatarArrastoComeca);
  window.addEventListener("scroll", caosAvatarLugarAjustarLogo, { passive: true });
  window.addEventListener("resize", caosAvatarLugarAjustarLogo, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", caosAvatarLugarAjustarLogo, { passive: true }); // a barra do navegador some e volta
}
let caosAvatarLugarRaf = 0;
function caosAvatarLugarAjustarLogo() {
  if (caosAvatarLugarRaf) return;
  caosAvatarLugarRaf = requestAnimationFrame(() => {
    caosAvatarLugarRaf = 0;
    caosAvatarLugarAjustar();
  });
}
const CAOS_AVATAR_MARGEM = 8;
// 2.0.9.5 (pedido do JF: "um limite até onde a gente pode arrastar, pra não sumir na barra de notificações nem ficar
// muito abaixo da linha do aparelho"; ideia do Oli na Carteira: uma faixa segura entre o cabeçalho e a barra de baixo):
// o topo fica abaixo do entalhe/relógio do celular e do varal; o fundo, acima da barra do navegador e da linha de
// gesto. As bordas seguras vêm do próprio aparelho (env(safe-area-inset-*)), medidas uma vez.
let caosAvatarBordas = null;
function caosAvatarBordasSeguras() {
  if (caosAvatarBordas) return caosAvatarBordas;
  try {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
    document.body.appendChild(d);
    const cs = getComputedStyle(d);
    caosAvatarBordas = { topo: parseFloat(cs.paddingTop) || 0, fundo: parseFloat(cs.paddingBottom) || 0 };
    d.remove();
  } catch (e) {
    caosAvatarBordas = { topo: 0, fundo: 0 };
  }
  return caosAvatarBordas;
}
const CAOS_AVATAR_TOPO_MIN = 56; // relógio, bateria e o varal de luzinhas
const CAOS_AVATAR_FUNDO_MIN = 24; // linha de gesto / barra do navegador
function caosAvatarLugarCaixa(el) {
  const w = el.offsetWidth || 116;
  const h = el.offsetHeight || w;
  const vv = window.visualViewport;
  const vw = window.innerWidth;
  // a parte da tela que dá pra ver de verdade (no iPhone a barra do Safari cobre o fim da janela)
  const vh = vv ? Math.min(window.innerHeight, vv.height + vv.offsetTop) : window.innerHeight;
  const b = caosAvatarBordasSeguras();
  const topo = Math.max(CAOS_AVATAR_TOPO_MIN, b.topo + 30);
  const fundo = vh - Math.max(CAOS_AVATAR_FUNDO_MIN, b.fundo + 12);
  return { w, h, xMax: Math.max(CAOS_AVATAR_MARGEM, vw - w - CAOS_AVATAR_MARGEM), yMin: topo, yMax: Math.max(topo, fundo - h) };
}
// o que ele não pode cobrir: tudo que se toca e os textos da partida que estão na tela agora
const CAOS_AVATAR_EVITA = "button, a[href], input, select, textarea, summary, [role=button], [onclick], .player-chip, h1, h2, h3, p, label";
function caosAvatarObstaculos(el) {
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const lista = [];
  document.querySelectorAll(CAOS_AVATAR_EVITA).forEach((o) => {
    if (el.contains(o) || o.closest(".caos-avatar-mesa, .tmp-teto, .tmp-enfeite, [hidden]")) return;
    const r = o.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
    if (r.width > vw * 0.95 && r.height > vh * 0.6) return; // caixa que ocupa a tela toda não conta
    const cs = getComputedStyle(o);
    if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) return;
    const toca = o.matches("button, a[href], input, select, textarea, summary, [role=button], [onclick]");
    lista.push({ l: r.left, t: r.top, r: r.right, b: r.bottom, peso: toca ? 10 : 1 });
  });
  return lista;
}
function caosAvatarCobre(x, y, w, h, obs) {
  let n = 0;
  for (const o of obs) {
    const dx = Math.min(x + w, o.r) - Math.max(x, o.l);
    const dy = Math.min(y + h, o.b) - Math.max(y, o.t);
    if (dx > 0 && dy > 0) n += dx * dy * o.peso;
  }
  return n;
}
// acha o lugar: o escolhido, se estiver livre; se não, o vão livre mais perto dele (na mesma coluna, nas beiradas e
// no meio); se não tiver vão livre, o que cobre menos
function caosAvatarLugarEscolher(el) {
  const c = caosAvatarLugarCaixa(el);
  const x0 = CAOS_AVATAR_MARGEM + caosAvatarLugar.fx * (c.xMax - CAOS_AVATAR_MARGEM);
  const y0 = c.yMin + caosAvatarLugar.fy * (c.yMax - c.yMin);
  const obs = caosAvatarObstaculos(el);
  if (!caosAvatarCobre(x0, y0, c.w, c.h, obs)) return { x: x0, y: y0 };
  const colunas = [x0, CAOS_AVATAR_MARGEM, c.xMax, (CAOS_AVATAR_MARGEM + c.xMax) / 2];
  let melhor = null;
  for (const x of colunas) {
    for (let y = c.yMin; y <= c.yMax + 0.5; y += 12) {
      const cobre = caosAvatarCobre(x, y, c.w, c.h, obs);
      const dist = Math.hypot(x - x0, y - y0);
      const nota = cobre * 4 + dist; // cobrir pesa muito mais que andar
      if (!melhor || nota < melhor.nota) melhor = { x, y, nota };
    }
  }
  return melhor || { x: x0, y: y0 };
}
function caosAvatarLugarPor(el, x, y) {
  el.style.left = Math.round(x) + "px";
  el.style.top = Math.round(y) + "px";
}
function caosAvatarLugarAjustar() {
  try {
    const m = caosAvatarMesa;
    if (!m || m.el.hidden || caosAvatarLugar.arrasto || caosAvatarLugar.fx == null) return;
    const p = caosAvatarLugarEscolher(m.el);
    const chave = Math.round(p.x) + "," + Math.round(p.y);
    if (chave === caosAvatarLugar.ult) return;
    caosAvatarLugar.ult = chave;
    caosAvatarLugarPor(m.el, p.x, p.y);
  } catch (e) {}
}
function caosAvatarArrastoComeca(ev) {
  if (ev.button > 0) return;
  const el = ev.currentTarget;
  const r = el.getBoundingClientRect();
  caosAvatarLugar.arrasto = { id: ev.pointerId, el, dx: ev.clientX - r.left, dy: ev.clientY - r.top, x0: ev.clientX, y0: ev.clientY, mexeu: false };
  window.addEventListener("pointermove", caosAvatarArrastoMove);
  window.addEventListener("pointerup", caosAvatarArrastoFim);
  window.addEventListener("pointercancel", caosAvatarArrastoFim);
}
function caosAvatarArrastoMove(ev) {
  const a = caosAvatarLugar.arrasto;
  if (!a || ev.pointerId !== a.id) return;
  if (!a.mexeu && Math.hypot(ev.clientX - a.x0, ev.clientY - a.y0) < 8) return; // toque parado continua sendo toque
  if (!a.mexeu) {
    a.mexeu = true;
    a.el.classList.add("arrastando");
    try {
      a.el.setPointerCapture(a.id);
    } catch (e) {}
  }
  ev.preventDefault();
  const c = caosAvatarLugarCaixa(a.el);
  const x = Math.min(c.xMax, Math.max(CAOS_AVATAR_MARGEM, ev.clientX - a.dx));
  const y = Math.min(c.yMax, Math.max(c.yMin, ev.clientY - a.dy));
  caosAvatarLugarPor(a.el, x, y);
  caosAvatarLugar.fx = c.xMax > CAOS_AVATAR_MARGEM ? (x - CAOS_AVATAR_MARGEM) / (c.xMax - CAOS_AVATAR_MARGEM) : 0;
  caosAvatarLugar.fy = c.yMax > c.yMin ? (y - c.yMin) / (c.yMax - c.yMin) : 0;
}
function caosAvatarArrastoFim(ev) {
  const a = caosAvatarLugar.arrasto;
  if (!a || ev.pointerId !== a.id) return;
  window.removeEventListener("pointermove", caosAvatarArrastoMove);
  window.removeEventListener("pointerup", caosAvatarArrastoFim);
  window.removeEventListener("pointercancel", caosAvatarArrastoFim);
  caosAvatarLugar.arrasto = null;
  if (!a.mexeu) return;
  a.el.classList.remove("arrastando");
  caosAvatarLugar.semToqueAte = Date.now() + 400; // o "click" que vem depois do arrasto não faz ele falar
  caosAvatarLugarSalvar();
  caosAvatarLugar.ult = "";
  caosAvatarLugarAjustar(); // se soltou em cima de botão, ele escorrega pro vão livre mais perto
}
