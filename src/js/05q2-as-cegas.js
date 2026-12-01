/* --- 2.0.7 · PERFIL ÀS CEGAS (ideia do JF, 30/11/2026; plano em docs/Ideias_Curiosidades_e_Perfil_as_Cegas.md) ---
 * "Ninguém sabe a resposta, só o C.A.O.S." Só online (JF: "cada um no seu dispositivo é muito melhor"), um aparelho
 * por pessoa, cada um por si. O C.A.O.S. é o Mestre: a carta é a mesma pra todo mundo e só a CATEGORIA aparece.
 *  · Na sua vez você escolhe o número da dica; ela abre na tela de todos e VOCÊ lê em voz alta (o C.A.O.S. não lê:
 *    JF, "com a voz dele lendo tudo, cansa"). Depois: 🎯 Chutar (digita a resposta) ou ⏭️ Passar.
 *  · O C.A.O.S. julga o chute sozinho (conferirResposta, 05z4): ✅ certo, 🤏 quase, ❌ errado, 🙃 absurdo. Tolera erro
 *    de digitação e sobrenome ("Einstein" vale pra Albert Einstein). Achou injusto? 🙋 Contestar: com a IA ligada,
 *    quem decide é o Juiz da teima; sem ela, a mesa vota (maioria; empate não vale).
 *  · 2.0.9.3 (pedido do JF, 01/12/2026: "a gente nem definiu como vence; vamos montar uma lojinha"): regras completas
 *    em docs/Perfil_as_Cegas_Regras.md. Acertou = 1 👑 coroa (vence quem chegar a 3; limite de 10 cartas; empate no
 *    topo vai pro ⚔️ duelo só entre os empatados). 🪙 Fichas (moeda da lojinha): acerto dá fichas pelas dicas abertas
 *    (até 2 = 10, depois 1 a menos, mínimo 1), "quase" dá 1, toda carta que acaba dá 1 pra todos. A 5ª e a 10ª são
 *    ✨ Cartas de Ouro (fichas em dobro). 🛒 Lojinha com 5 itens; as dicas dela chegam SÓ no dispositivo de quem usou.
 *  · Abriram todas e ninguém acertou: a resposta aparece e ninguém ganha coroa. Só dicas de verdade (as instruções
 *    "*Volte 3 casas" ficam de fora, porque aqui não tem tabuleiro).
 *  · A resposta fica SÓ no host: os celulares recebem a categoria, as dicas abertas e, no fim da carta, a resposta.
 * Tudo roda no host (autoridade da sala), no mesmo desenho do Modo C.A.O.S. (05q): retrato público, painel de cada
 * um e comandos pela porta de ações. */
const CG_CARTAS = 10;
// 2.0.9.3 (pedido do JF): como se vence, as fichas, a Carta de Ouro, o duelo e a lojinha
const CG_COROAS_VENCE = 3; // primeiro a 3 coroas vence
const CG_FICHAS_INICIO = 5;
const CG_FICHA_CARTA = 1; // toda carta que acaba: +1 pra todo mundo
const CG_FICHA_QUASE = 1; // chute "quase": +1 (uma vez por carta)
const CG_OURO = [5, 10]; // Cartas de Ouro: fichas em dobro
const CG_DUELO_MAX = 3; // cartas de duelo no desempate
const CG_RELOGIO_MS = 20e3;
const CG_INV_MAX = 2; // no máximo 2 de cada item guardados
const CG_LOJA = {
  relogio: { ic: "⏳", nome: "Relógio Extra", preco: 3, desc: "+20 s pra decidir, na sua vez" },
  regua: { ic: "📏", nome: "Régua", preco: 4, desc: "quantas letras tem cada palavra da resposta (só pra você)" },
  secreta: { ic: "🕵️", nome: "Dica Secreta", preco: 5, desc: "abre uma dica fechada só pra você" },
  segunda: { ic: "🛡️", nome: "Segunda Chance", preco: 5, desc: "errou o chute? chuta de novo na mesma vez" },
  letra: { ic: "🔤", nome: "Primeira Letra", preco: 7, desc: "a primeira letra da resposta (só pra você)" },
};
const CG_ESCOLHER_MS = 25e3;
const CG_DECIDIR_MS = 45e3;
const CG_CONTESTAR_MS = 12e3;
const CG_VOTO_MS = 15e3;
const CG_REVELA_MS = 7e3;
const CG_FALAS = {
  certo: [
    "[C.A.O.S.] ✅ É isso! {nome} acertou: {resp}. 👑 +1 coroa e {fichas} fichas.",
    "[C.A.O.S.] ✅ Na mosca, {nome}! Era {resp}. Coroa na cabeça e {fichas} fichas no bolso.",
    "[C.A.O.S.] ✅ {nome} matou a charada: {resp}. 👑 e {fichas} fichas.",
    "[C.A.O.S.] ✅ Acertou, {nome}! {resp}. Eu tava torcendo em silêncio. 👑",
    "[C.A.O.S.] ✅ Isso aí, {nome}! {resp}, com {dicas} dica(s). 👑 +1 e {fichas} fichas.",
  ],
  // 2.0.9.3: Carta de Ouro, duelo e vitória por coroa
  ouro: [
    "[C.A.O.S.] ✨ Carta de Ouro! Quem acertar essa leva fichas em dobro.",
    "[C.A.O.S.] ✨ Atenção: Carta de Ouro. Vale o dobro de fichas.",
    "[C.A.O.S.] ✨ Brilhou! Essa é de Ouro: fichas em dobro pra quem acertar.",
    "[C.A.O.S.] ✨ Carta de Ouro na mesa. Hora de gastar a lojinha?",
    "[C.A.O.S.] ✨ Ouro! Acertou essa, o bolso agradece em dobro.",
  ],
  duelo: [
    "[C.A.O.S.] ⚔️ Empate em coroas! Duelo entre {nomes}. Os outros assistem.",
    "[C.A.O.S.] ⚔️ Ninguém desempatou: {nomes}, é duelo. Quem acertar leva.",
    "[C.A.O.S.] ⚔️ Duelo! {nomes} disputam a coroa final.",
    "[C.A.O.S.] ⚔️ Empatou? Então é no braço: duelo entre {nomes}.",
    "[C.A.O.S.] ⚔️ Morte súbita, {nomes}. Uma carta, uma coroa.",
  ],
  coroas: [
    "[C.A.O.S.] 👑 {nome} chegou a {n} coroas e venceu!",
    "[C.A.O.S.] 👑 {n} coroas pra {nome}. Acabou, temos realeza!",
    "[C.A.O.S.] 👑 {nome} fechou {n} coroas. Vitória!",
    "[C.A.O.S.] 👑 Coroa número {n}! {nome} leva a partida.",
    "[C.A.O.S.] 👑 {nome} completou {n} coroas. Palmas!",
  ],
  quase: [
    "[C.A.O.S.] 🤏 Acho que eu entendi onde você queria chegar, {nome}, mas não é por aí.",
    "[C.A.O.S.] 🤏 Quase, {nome}! Tá quente, mas ainda não é.",
    "[C.A.O.S.] 🤏 Chegou perto, {nome}. Perto não é dentro.",
    "[C.A.O.S.] 🤏 Hmm, {nome}… passou raspando.",
    "[C.A.O.S.] 🤏 Tá no caminho certo, {nome}. Só errou a parada.",
  ],
  errado: [
    "[C.A.O.S.] ❌ Não é, {nome}. Próximo!",
    "[C.A.O.S.] ❌ Errou, {nome}. Mas foi corajoso.",
    "[C.A.O.S.] ❌ Nada disso, {nome}. A carta segue viva.",
    "[C.A.O.S.] ❌ Não foi dessa vez, {nome}.",
    "[C.A.O.S.] ❌ Negativo, {nome}. Respira e escuta a próxima dica.",
  ],
  absurdo: [
    "[C.A.O.S.] 🙃 Ih, rapaz… aí você passou longe, hein, {nome}?",
    "[C.A.O.S.] 🙃 {nome}, isso nem é da categoria certa!",
    "[C.A.O.S.] 🙃 {nome} chutou pra outra dimensão.",
    "[C.A.O.S.] 🙃 Categoria errada, {nome}. Lê de novo o que eu falei lá em cima.",
    "[C.A.O.S.] 🙃 {nome}, com todo o respeito: nem perto.",
  ],
  ninguem: [
    "[C.A.O.S.] 🫣 Ninguém acertou! Era {resp}.",
    "[C.A.O.S.] 🫣 Acabaram as dicas. A resposta era {resp}.",
    "[C.A.O.S.] 🫣 Essa venceu a mesa: {resp}.",
    "[C.A.O.S.] 🫣 Zero acertos. Era {resp}, gente!",
    "[C.A.O.S.] 🫣 Fim das dicas. Era {resp}. Fica pra próxima.",
  ],
};
let cg = null;
let cgTique = null;

function cgAtivo() {
  return CURRENT_MODE === "cegas" && !!cg && starterChosen && !gameEnded;
}
function cgAgora() {
  return relogioJogo();
}
function cgNome(id) {
  const p = jogadorPorId(id);
  return p ? p.name : "Alguém";
}
// 2.0.9.3: no duelo, a vez roda só entre os empatados
function cgOrdemVez() {
  return cg && cg.duelo ? cg.duelo.ids : cg ? cg.ordem : [];
}
function cgVezId() {
  const o = cgOrdemVez();
  return cg && o.length ? o[cg.vez % o.length] : null;
}
// quem joga a carta de agora (no duelo, só os duelistas; nos outros momentos, todo mundo)
function cgJoga(id) {
  return !!cg && (!cg.duelo || cg.duelo.ids.includes(id));
}
function cgFichasMudar(id, n) {
  if (!cg) return;
  cg.fichas[id] = Math.max(0, (cg.fichas[id] || 0) + n);
}
function cgCoroas(id) {
  return (jogadorPorId(id) || {}).score || 0;
}
// mural curto da mesa (compras e usos aparecem sem dizer o quê)
function cgMural(t) {
  if (!cg) return;
  cg.feed = (cg.feed || []).concat(t).slice(-3);
}
function cgFala(tipo, extra) {
  const lista = CG_FALAS[tipo] || [];
  let t = lista[Math.floor(Math.random() * lista.length)] || "";
  Object.entries(extra || {}).forEach(([k, v]) => (t = t.split("{" + k + "}").join(String(v))));
  try {
    caosLog("cegas", t);
  } catch (e) {}
  try {
    showToastMessage(t, null, false, true);
  } catch (e) {}
}
function cgPontos(dicas) {
  return Math.max(1, 12 - Math.max(2, dicas));
}
function cgFoto() {
  if (!cg) return "";
  return JSON.stringify([cg.cartaN, cg.fase, cg.vez, cg.abertas.length, cg.ultimo, cg.contesta && [cg.contesta.quem, Object.keys(cg.contesta.votos || {}).length]]);
}

/* --- começo, cartas, vezes --- */
function cgZerar() {
  clearInterval(cgTique);
  cgTique = null;
  cg = null;
}
function cgIniciar() {
  cg = {
    cartaN: 0,
    fase: "escolher",
    ordem: shuffle(players.map((p) => p.id)),
    vez: 0,
    primeiro: 0,
    carta: null,
    abertas: [],
    ate: 0,
    dur: 0,
    ultimo: null,
    contesta: null,
    usadas: [],
    // 2.0.9.3: fichas, itens guardados, efeitos da carta de agora, duelo e mural
    fichas: {},
    inv: {},
    efeito: {},
    ouro: false,
    duelo: null,
    feed: [],
    coroasDe: {}, // 2.0.9.4: as categorias de cada coroa ganha (cor e formato da coroa)
    ciclo: [], // 2.0.9.4: categorias já sorteadas nesta volta das 5
  };
  // score = coroas (o placar e a tela final contam coroas; o desempate final é por fichas, em rankValue)
  players.forEach((p) => {
    p.score = 0;
    cg.fichas[p.id] = CG_FICHAS_INICIO;
  });
  if (typeof avisoMostrar === "function")
    avisoMostrar({ ic: "🙈", titulo: "PERFIL ÀS CEGAS!", texto: `Ninguém sabe a resposta. Só eu. Acertou = 👑 coroa: o primeiro a ${CG_COROAS_VENCE} vence (até ${CG_CARTAS} cartas). Leia a dica em voz alta, chute digitando e use a 🛒 lojinha.`, botao: "Bora! 🙈" });
  cgNovaCarta();
  cgTique = cgTique || setInterval(cgTicar, 250);
}
// 2.0.9.4 (pedido do JF: "todas as categorias, ano, coisa, lugar, pessoa e animal; dá mais diversidade e mais
// dificuldade pra fechar as 3 coroas"): o sorteio roda pelas 5 categorias; nenhuma se repete até todas aparecerem
function cgSortearCarta() {
  const pool = (allCards || []).filter((c) => !cg.usadas.includes(c.id) && c.clues.filter((x) => x.type === "clue").length >= 8);
  const cats = [...new Set(pool.map((c) => c.category))];
  cg.ciclo = Array.isArray(cg.ciclo) ? cg.ciclo : [];
  let livres = cats.filter((k) => !cg.ciclo.includes(k));
  if (!livres.length) {
    cg.ciclo = [];
    livres = cats;
  }
  const cat = livres[Math.floor(Math.random() * livres.length)];
  const daCat = pool.filter((c) => c.category === cat);
  const c = daCat[Math.floor(Math.random() * daCat.length)] || pool[Math.floor(Math.random() * pool.length)] || (allCards || [])[0];
  if (c) {
    cg.usadas.push(c.id);
    if (!cg.ciclo.includes(c.category)) cg.ciclo.push(c.category);
  }
  return c;
}
// 2.0.9.4 (pedido do JF: "cada coroa poderia ter sua cor e formato, igual as joias"): a coroa leva a cor da joia da
// categoria e um formato próprio (Ano redonda, Pessoa de pontas, Lugar de castelo, Coisa diadema, Animal de orelhas)
const CG_COROA_FORMA = {
  ANO: { nome: "Coroa do Tempo", d: "M2 15 L4 5 L9 10 L12 3 L15 10 L20 5 L22 15 Z", bolas: [[4, 5], [12, 3], [20, 5]] },
  PESSOA: { nome: "Coroa Real", d: "M2 15 L3 4 L7 10 L9.5 3 L12 9 L14.5 3 L17 10 L21 4 L22 15 Z", bolas: [] },
  LUGAR: { nome: "Coroa Castelo", d: "M2 15 V5 H6 V8 H9 V5 H15 V8 H18 V5 H22 V15 Z", bolas: [] },
  COISA: { nome: "Diadema", d: "M2 15 Q12 1 22 15 Z", bolas: [], gema: true },
  ANIMAL: { nome: "Coroa Selvagem", d: "M2 15 L5 6 Q7 2 9 8 L12 4 L15 8 Q17 2 19 6 L22 15 Z", bolas: [] },
};
function cgCoroaSvg(cat, tam) {
  const f = CG_COROA_FORMA[cat] || CG_COROA_FORMA.PESSOA,
    cor = (GEM_INFO[cat] || {}).color || "#fbbf24",
    t = tam || 18;
  const bolas = f.bolas.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff8"/>`).join("");
  const gema = f.gema ? `<path d="M12 7 L14 10 L12 13 L10 10 Z" fill="#fff9"/>` : "";
  return `<svg class="cg-coroa" viewBox="0 0 24 18" width="${t}" height="${Math.round(t * 0.75)}" role="img" aria-label="${f.nome} (${escapeHtml((GEM_INFO[cat] || {}).name || cat)})"><title>${f.nome}</title><path d="${f.d}" fill="${cor}" stroke="#ffffffcc" stroke-width="1" stroke-linejoin="round"/>${bolas}${gema}<rect x="2" y="14" width="20" height="3" rx="1" fill="${cor}" stroke="#ffffffcc" stroke-width="0.8"/></svg>`;
}
function cgCoroasHtml(cats) {
  return cats && cats.length ? `<span class="cg-coroas">${cats.map((k) => cgCoroaSvg(k, 22)).join("")}</span>` : `<span class="cg-sem-coroa">👑 0</span>`;
}
// os que estão no topo das coroas (pro duelo)
function cgLideres() {
  const max = Math.max(0, ...cg.ordem.map(cgCoroas));
  return cg.ordem.filter((id) => cgCoroas(id) === max);
}
function cgNovaCarta() {
  // 2.0.9.3: alguém chegou a 3 coroas → acabou; o duelo acaba com o 1º acerto ou depois de CG_DUELO_MAX cartas
  const campeao = cg.ordem.find((id) => cgCoroas(id) >= CG_COROAS_VENCE);
  if (campeao) {
    cgFala("coroas", { nome: cgNome(campeao), n: cgCoroas(campeao) });
    return cgFim();
  }
  if (cg.duelo) {
    if (cg.duelo.vencedor || cg.duelo.n >= CG_DUELO_MAX) return cgFim();
    cg.duelo.n++;
  } else if (cg.cartaN >= CG_CARTAS) {
    const topo = cgLideres();
    if (topo.length < 2) return cgFim(); // um só no topo: venceu (empate no topo, inclusive em zero, vai pro duelo)
    cg.duelo = { ids: topo, n: 1, vencedor: null };
    cgFala("duelo", { nomes: topo.map(cgNome).join(" e ") });
  }
  const c = cgSortearCarta();
  if (!c) return cgFim();
  cg.cartaN++;
  cg.carta = { id: c.id, cat: c.category, label: c.label, resp: c.answer, aceitas: c.aceitas || [], dicas: c.clues.filter((x) => x.type === "clue").map((x) => x.text) };
  cg.abertas = [];
  cg.ultimo = null;
  cg.contesta = null;
  cg.efeito = {}; // os itens valem pra carta de agora
  cg.quase = {};
  cg.ouro = !cg.duelo && CG_OURO.includes(cg.cartaN);
  if (cg.ouro) cgFala("ouro", {});
  // quem começa cada carta roda; a vez anda a partir dele (no duelo, entre os duelistas)
  if (cg.duelo) cg.vez = (cg.duelo.n - 1) % cg.duelo.ids.length;
  else {
    cg.vez = cg.primeiro % cg.ordem.length;
    cg.primeiro++;
  }
  cgFase("escolher", CG_ESCOLHER_MS);
}
function cgFase(f, ms) {
  cg.fase = f;
  cg.dur = ms || 0;
  cg.ate = ms ? cgAgora() + ms : 0;
  cgMudou();
}
function cgProximaVez() {
  cg.vez = (cg.vez + 1) % cgOrdemVez().length;
  if (cg.abertas.length >= cg.carta.dicas.length) return cgNinguem();
  cgFase("escolher", CG_ESCOLHER_MS);
}

/* --- jogadas (comandos) --- */
function cgPodeDica(id, n) {
  return cgAtivo() && cg.fase === "escolher" && cgVezId() === id && Number.isInteger(n) && n >= 0 && n < cg.carta.dicas.length && !cg.abertas.includes(n);
}
function cgDica(id, n) {
  if (!cgPodeDica(id, n)) return;
  cg.abertas.push(n);
  cg.ultimo = null;
  cgFase("decidir", CG_DECIDIR_MS);
}
function cgPodeDecidir(id) {
  return cgAtivo() && cg.fase === "decidir" && cgVezId() === id;
}
function cgPassar(id) {
  if (!cgPodeDecidir(id)) return;
  cg.ultimo = { quem: id, txt: null, v: "passou" };
  cgProximaVez();
}
function cgPodeChutar(id, txt) {
  return cgPodeDecidir(id) && typeof txt === "string" && !!txt.trim() && txt.length <= 60;
}
function cgChutar(id, txt) {
  if (!cgPodeChutar(id, txt)) return;
  const chute = txt.trim().slice(0, 60);
  const r = conferirResposta({ answer: cg.carta.resp, category: cg.carta.cat, aceitas: cg.carta.aceitas }, chute);
  cg.ultimo = { quem: id, txt: chute, v: r.v, por: r.por };
  if (r.v === "certo") return cgAcertou(id);
  // 2.0.9.3: "quase" dá 1 ficha de consolação (uma vez por carta)
  if (r.v === "quase" && !cg.quase[id]) {
    cg.quase[id] = true;
    cgFichasMudar(id, CG_FICHA_QUASE);
  }
  // 🛡️ Segunda Chance armada: o erro não passa a vez, chuta de novo (sem janela de contestar desse chute)
  const ef = cg.efeito[id];
  if (ef && ef.segundaArmada) {
    ef.segundaArmada = false;
    cgFala(r.v, { nome: cgNome(id) });
    cgMural(`🛡️ ${cgNome(id)} usou a Segunda Chance e chuta de novo`);
    return cgFase("decidir", Math.max(15e3, cg.ate - cgAgora()));
  }
  cgFala(r.v, { nome: cgNome(id) });
  // errou: dá um tempinho pra contestar antes da vez andar
  cg.contesta = { quem: id, txt: chute, votos: null, juiz: false };
  cgFase("contestar", CG_CONTESTAR_MS);
}
// 2.0.9.3: acertou = 1 coroa (score) + fichas pelas dicas abertas (dobro na Carta de Ouro)
function cgAcertou(id, porContestacao) {
  const fichas = cgPontos(cg.abertas.length) * (cg.ouro ? 2 : 1);
  const p = jogadorPorId(id);
  if (p) p.score = (p.score || 0) + 1;
  (cg.coroasDe[id] = cg.coroasDe[id] || []).push(cg.carta.cat); // 2.0.9.4: a coroa é da categoria da carta
  try {
    playSfx("coroa"); // 2.0.9.4 (pedido do JF): som de conquista
  } catch (e) {}
  cgFichasMudar(id, fichas);
  if (cg.duelo) cg.duelo.vencedor = id;
  cg.contesta = null;
  cg.ultimo = { ...(cg.ultimo || {}), quem: id, v: "certo", fichas, contestou: !!porContestacao };
  cgFala("certo", { nome: cgNome(id), resp: cg.carta.resp, fichas, dicas: cg.abertas.length });
  cgRevelar(id);
}
function cgNinguem() {
  cgFala("ninguem", { resp: cg.carta.resp });
  cgRevelar(null);
}
function cgRevelar(quem) {
  cg.revelou = { resp: cg.carta.resp, quem };
  // 2.0.9.3: toda carta que acaba dá 1 ficha pra todo mundo (quem está atrás também consegue comprar)
  cg.ordem.forEach((id) => cgFichasMudar(id, CG_FICHA_CARTA));
  cgFase("revela", CG_REVELA_MS);
  // 2.0.6: as curiosidades também valem aqui (a carta acabou e a resposta já é de todos)
  try {
    if (typeof curiosCartaAcabou === "function") curiosCartaAcabou({ id: cg.carta.id, category: cg.carta.cat, answer: cg.carta.resp });
  } catch (e) {}
}
// 🙋 Contestar: IA (Juiz da teima) se estiver ligada; senão, a mesa vota
function cgPodeContestar(id) {
  return cgAtivo() && cg.fase === "contestar" && !!cg.contesta && cg.contesta.quem === id && !cg.contesta.votos && !cg.contesta.juiz;
}
function cgContestar(id) {
  if (!cgPodeContestar(id)) return;
  const c = cg.contesta;
  // 2.0.9.2 (pedido do JF): contestou, chama o VAR
  const varFala = typeof caosChamaVar === "function" ? caosChamaVar() : "";
  if (typeof iaOnlinePronta === "function" && iaOnlinePronta()) {
    c.juiz = true;
    if (varFala) showToastMessage("[C.A.O.S.] " + varFala, null, false, true);
    cgFase("contestar", 25e3);
    const cat = cg.carta.cat,
      resp = cg.carta.resp,
      n = cg.cartaN;
    iaOnlinePedir("/ia/juiz", { resposta: resp, palpite: c.txt, categoria: cat })
      .then((v) => {
        if (!cgAtivo() || cg.cartaN !== n || cg.fase !== "contestar") return;
        if (typeof caosAvatarMomento === "function") caosAvatarMomento(v && v.vale ? "juiz" : "vermelho", 4500, "veredito do VAR"); // 2.0.9.2
        showToastMessage(`[C.A.O.S.] 📺 ${v && v.motivo ? v.motivo : "Decidi."}`, null, false, true);
        if (v && v.vale) cgAcertou(c.quem, true);
        else cgProximaVez();
      })
      .catch(() => cgAbrirVotacao());
    cgMudou();
    return;
  }
  cgAbrirVotacao();
}
function cgAbrirVotacao() {
  if (!cg || !cg.contesta) return;
  cg.contesta.juiz = false;
  cg.contesta.votos = {};
  // 2.0.9.2: o VAR (o próprio C.A.O.S. na forma de juiz de futebol) chama a mesa pra decidir
  if (typeof caosAvatarMomento === "function") caosAvatarMomento("varJuiz", 8000, "VAR com a mesa");
  showToastMessage(`[C.A.O.S.] 📺 ${cgNome(cg.contesta.quem)} contestou "${cg.contesta.txt}". VAR aberto: a mesa decide, vale ou não vale?`, null, false, true);
  cgFase("votacao", CG_VOTO_MS);
}
function cgPodeVotar(id, sim) {
  return cgAtivo() && cg.fase === "votacao" && !!cg.contesta && cg.contesta.votos && cg.contesta.quem !== id && !!jogadorPorId(id) && !(id in cg.contesta.votos) && typeof sim === "boolean";
}
function cgVotar(id, sim) {
  if (!cgPodeVotar(id, sim)) return;
  cg.contesta.votos[id] = sim;
  const eleitores = cg.ordem.filter((x) => x !== cg.contesta.quem);
  if (eleitores.every((x) => x in cg.contesta.votos)) return cgContarVotos();
  cgMudou();
}
function cgContarVotos() {
  const v = Object.values(cg.contesta.votos || {});
  const sim = v.filter(Boolean).length,
    nao = v.length - sim;
  if (sim > nao) {
    showToastMessage(`[C.A.O.S.] 🗳️ A mesa aceitou (${sim} a ${nao}). Quem sou eu pra discordar.`, null, false, true);
    return cgAcertou(cg.contesta.quem, true);
  }
  showToastMessage(`[C.A.O.S.] 🗳️ A mesa não aceitou (${sim} a ${nao}). Segue o jogo.`, null, false, true);
  cg.contesta = null;
  cgProximaVez();
}

/* --- 2.0.9.3 · 🛒 Lojinha (pedido do JF: "itens que favoreçam o jogador, que deem alguma dica") ---
   Compra a qualquer hora da carta (a mesa só vê "comprou alguma coisa"); cada item: até CG_INV_MAX guardados e 1 uso
   por carta. As dicas dos itens vão SÓ pro dispositivo de quem usou (cgPrivado): a resposta continua só no host. */
function cgPodeComprar(id, item) {
  const it = Object.prototype.hasOwnProperty.call(CG_LOJA, item) ? CG_LOJA[item] : null;
  return cgAtivo() && cg.fase !== "fim" && !!it && !!jogadorPorId(id) && (cg.fichas[id] || 0) >= it.preco && ((cg.inv[id] || {})[item] || 0) < CG_INV_MAX;
}
function cgComprar(id, item) {
  if (!cgPodeComprar(id, item)) return;
  cgFichasMudar(id, -CG_LOJA[item].preco);
  cg.inv[id] = cg.inv[id] || {};
  cg.inv[id][item] = (cg.inv[id][item] || 0) + 1;
  try {
    playSfx("joia");
  } catch (e) {}
  cgMural(`🛒 ${cgNome(id)} comprou alguma coisa…`); // o que foi é segredo
  cgMudou();
}
function cgEfeito(id) {
  return (cg.efeito[id] = cg.efeito[id] || { usou: {}, secretas: [] });
}
// dicas que ainda estão fechadas pra essa pessoa (nem abertas pra mesa, nem já espiadas por ela)
function cgDicasFechadas(id) {
  const sec = (cg.efeito[id] && cg.efeito[id].secretas) || [];
  return cg.carta ? cg.carta.dicas.map((_, i) => i).filter((i) => !cg.abertas.includes(i) && !sec.includes(i)) : [];
}
function cgPodeUsar(id, item) {
  if (!cgAtivo() || !Object.prototype.hasOwnProperty.call(CG_LOJA, item) || !jogadorPorId(id) || !cgJoga(id) || !cg.carta) return false;
  if (((cg.inv[id] || {})[item] || 0) <= 0) return false;
  const ef = cg.efeito[id];
  if (ef && ef.usou[item]) return false; // 1 uso de cada item por carta
  const naCarta = ["escolher", "decidir", "contestar", "votacao"].includes(cg.fase);
  if (item === "relogio" || item === "segunda") return cg.fase === "decidir" && cgVezId() === id;
  if (item === "secreta") return naCarta && cgDicasFechadas(id).length > 0;
  return naCarta; // regua, letra
}
function cgUsar(id, item) {
  if (!cgPodeUsar(id, item)) return;
  cg.inv[id][item]--;
  const ef = cgEfeito(id);
  ef.usou[item] = true;
  if (item === "relogio") {
    cg.ate += CG_RELOGIO_MS;
    cg.dur += CG_RELOGIO_MS;
    cgMural(`⏳ ${cgNome(id)} ganhou +${CG_RELOGIO_MS / 1e3} s pra pensar`);
  } else {
    if (item === "segunda") ef.segundaArmada = true;
    if (item === "regua") ef.regua = true;
    if (item === "letra") ef.letra = true;
    if (item === "secreta") {
      const l = cgDicasFechadas(id);
      ef.secretas.push(l[Math.floor(Math.random() * l.length)]);
    }
    cgMural(`🎒 ${cgNome(id)} usou alguma coisa…`);
  }
  cgMudou();
}
// 📏 quantas letras tem cada palavra ("_ _ _ _ _   _ _ _")
function cgRegua(resp) {
  const pal = String(resp || "")
    .split(/[\s-]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
  return { padrao: pal.map((w) => "_ ".repeat(w.length).trim()).join("   "), letras: pal.map((w) => w.length), numero: pal.every((w) => /^\d+$/.test(w)) }; // numero: carta de Ano ("dígitos")
}
// só pro dispositivo de "id": fichas, itens e o que os itens mostraram (nunca a resposta)
function cgPrivado(id) {
  if (CURRENT_MODE !== "cegas" || !cg || !jogadorPorId(id)) return null;
  const naCarta = !!cg.carta && !["revela", "fim"].includes(cg.fase);
  const ef = cg.efeito[id] || {};
  return {
    fichas: cg.fichas[id] || 0,
    inv: { ...(cg.inv[id] || {}) },
    regua: naCarta && ef.regua ? cgRegua(cg.carta.resp) : null,
    letra: naCarta && ef.letra ? (String(cg.carta.resp).match(/[\p{L}\p{N}]/u) || ["?"])[0].toUpperCase() : null,
    secretas: naCarta ? (ef.secretas || []).map((n) => ({ n, t: cg.carta.dicas[n] })) : [],
    segunda: !!ef.segundaArmada,
  };
}

/* --- tique (prazos) --- */
function cgTicar() {
  if (!cgAtivo()) return;
  if ((typeof avisoMesaCongela === "function" && avisoMesaCongela()) || pausedAt) return cgContagens();
  cgContagens();
  if (!cg.ate || cgAgora() < cg.ate) return;
  if (cg.fase === "escolher") {
    // não escolheu a tempo: o C.A.O.S. abre uma dica sorteada pra ele
    const livres = cg.carta.dicas.map((_, i) => i).filter((i) => !cg.abertas.includes(i));
    return cgDica(cgVezId(), livres[Math.floor(Math.random() * livres.length)]);
  }
  if (cg.fase === "decidir") return cgPassar(cgVezId());
  if (cg.fase === "contestar") {
    cg.contesta = null;
    return cgProximaVez();
  }
  if (cg.fase === "votacao") return cgContarVotos();
  if (cg.fase === "revela") {
    cg.revelou = null;
    return cgNovaCarta();
  }
}
function cgFim() {
  if (!cg || gameEnded) return;
  cg.fase = "fim";
  clearInterval(cgTique);
  cgTique = null;
  endGame();
}
function cgMudou() {
  if (!cg) return;
  try {
    cgDesenharHost();
  } catch (e) {}
  try {
    saveGameState();
  } catch (e) {}
  if (typeof redeHostPublicar === "function") redeHostPublicar(true);
}

/* --- retrato público e painel de cada um --- */
function cgRetrato() {
  if (CURRENT_MODE !== "cegas" || !cg) return null;
  const c = cg.carta;
  return {
    cartaN: cg.cartaN,
    total: CG_CARTAS,
    fase: cg.fase,
    vez: cgVezId(),
    cat: c ? c.cat : null,
    label: c ? c.label : null,
    nDicas: c ? c.dicas.length : 0,
    abertas: c ? cg.abertas.map((n) => ({ n, t: c.dicas[n] })) : [],
    ate: cg.ate ? relogioParede(cg.ate) : 0,
    dur: cg.dur,
    ultimo: cg.ultimo,
    contesta: cg.contesta ? { quem: cg.contesta.quem, txt: cg.contesta.txt, juiz: !!cg.contesta.juiz, votaram: cg.contesta.votos ? Object.keys(cg.contesta.votos) : null } : null,
    revelou: cg.fase === "revela" || cg.fase === "fim" ? cg.revelou : null, // a resposta só sai quando a carta acaba
    placar: cg.ordem.map((id) => ({ id, pts: (jogadorPorId(id) || {}).score || 0, cats: (cg.coroasDe && cg.coroasDe[id]) || [] })), // pts = coroas; cats = categoria de cada uma (2.0.9.4)
    // 2.0.9.3: fichas que um acerto vale agora (dobro na Carta de Ouro), a meta, o duelo e o mural
    pontosAgora: c ? cgPontos(cg.abertas.length + (cg.fase === "escolher" ? 1 : 0)) * (cg.ouro ? 2 : 1) : 0,
    meta: CG_COROAS_VENCE,
    ouro: !!cg.ouro,
    duelo: cg.duelo ? { ids: cg.duelo.ids.slice(), n: cg.duelo.n, max: CG_DUELO_MAX } : null,
    feed: (cg.feed || []).slice(-3),
  };
}
function cgOpcoes(id) {
  const op = [];
  const add = (a, d, t, c, g) => op.push({ a, d: d || [], t, ...(c ? { c } : {}), ...(g ? { g } : {}) });
  if (!cgAtivo() || !jogadorPorId(id)) return op;
  if (pausedAt) {
    add("continuar", [], "▶️ Continuar");
    return op;
  }
  if (cg.fase === "escolher" && cgVezId() === id) cg.carta.dicas.forEach((_, n) => !cg.abertas.includes(n) && add("cgDica", [id, n], String(n + 1), "", "🔢 Sua vez: escolha a dica"));
  if (cgPodeDecidir(id)) add("cgPassar", [id], "⏭️ Passar", "", "📢 Leia a dica em voz alta");
  if (cgPodeContestar(id)) add("cgContestar", [id], "🙋 Contestar", "", "Achou injusto?");
  if (cg.fase === "votacao" && cg.contesta && cgPodeVotar(id, true)) {
    add("cgVotar", [id, true], `✅ Vale "${cg.contesta.txt}"`, "ok", "🗳️ A mesa decide");
    add("cgVotar", [id, false], "❌ Não vale", "nao", "🗳️ A mesa decide");
  }
  // 2.0.9.3: lojinha (comprar) e itens guardados (usar)
  Object.keys(CG_LOJA).forEach((k) => cgPodeUsar(id, k) && add("cgUsar", [id, k], `Usar ${CG_LOJA[k].ic} ${CG_LOJA[k].nome}`, "ok", "🎒 Seus itens"));
  Object.keys(CG_LOJA).forEach((k) => cgPodeComprar(id, k) && add("cgComprar", [id, k], `${CG_LOJA[k].ic} ${CG_LOJA[k].preco}🪙`, "", "🛒 Lojinha"));
  add("pausar", [], "⏸️ Pausar");
  return op;
}
function cgPodeComandar(acao, jid, dados) {
  return !!dados && dados[0] === jid;
}

/* --- tela (a mesma pro host e pros convidados) --- */
const CG_COR = { ANO: "#3b82f6", PESSOA: "#ef4444", LUGAR: "#10b981", COISA: "#a855f7", ANIMAL: "#f59e0b" };
let cgLojaAberta = false; // a lojinha aberta/fechada sobrevive ao redesenho da tela
// priv: o que é só desta pessoa (fichas, itens e o que eles mostraram), vindo de cgPrivado
function cgTelaHtml(r, eu, opcoes, priv) {
  const G = r && r.cg;
  if (!G) return "";
  const jog = (id) => (r.jogadores || []).find((j) => j.id === id);
  const nome = (id) => {
    const j = jog(id);
    return j ? escapeHtml((j.avatar ? j.avatar + " " : "") + j.nome) : "Alguém";
  };
  const minha = G.vez === eu;
  const cor = CG_COR[G.cat] || "#e879f9";
  const barra = G.ate ? `<div class="cg-barra" data-fim="${G.ate}" data-dur="${G.dur}"><i></i></div>` : "";
  // a dica que acabou de abrir já está em destaque lá em cima: a lista mostra só as anteriores (a mais nova primeiro)
  const dicas = (G.fase === "decidir" ? G.abertas.slice(0, -1) : G.abertas)
    .slice()
    .reverse()
    .map((d) => `<li><b>${d.n + 1}</b> ${escapeHtml(d.t)}</li>`)
    .join("");
  let centro = "";
  if (G.fase === "revela" || G.fase === "fim") {
    centro = `<div class="cg-revela"><div class="cg-rot">A resposta era</div><div class="cg-resp">${escapeHtml((G.revelou && G.revelou.resp) || "?")}</div>${G.revelou && G.revelou.quem ? `<div>🏆 ${nome(G.revelou.quem)} acertou</div>` : "<div>🫣 Ninguém acertou</div>"}</div>`;
  } else if (G.fase === "escolher") {
    centro = minha ? `<p class="cg-vez">🔢 <b>Sua vez!</b> Escolha o número da dica nos botões.</p>` : `<p class="cg-vez">🔢 ${nome(G.vez)} está escolhendo a dica…</p>`;
  } else if (G.fase === "decidir") {
    const ult = G.abertas[G.abertas.length - 1];
    centro = `<div class="cg-dica-nova"><div class="cg-rot">Dica ${ult ? ult.n + 1 : ""}</div><div class="cg-dica-txt">${ult ? escapeHtml(ult.t) : ""}</div></div>${
      minha
        ? `<p class="cg-vez">📢 <b>Leia a dica em voz alta</b> e chute, se souber (acertando agora: 👑 + ${G.pontosAgora} 🪙).</p><form class="cg-chute-form"><input type="text" class="cg-chute-txt" maxlength="60" autocomplete="off" placeholder="Eu acho que é…" aria-label="Seu chute"><button type="submit">🎯 Chutar</button></form>`
        : `<p class="cg-vez">📢 ${nome(G.vez)} lê a dica e decide se chuta.</p>`
    }`;
  } else if (G.fase === "contestar" && G.contesta) {
    centro = `<p class="cg-vez">${G.contesta.juiz ? "⚖️ O Juiz está pensando…" : `${nome(G.contesta.quem)} chutou <b>"${escapeHtml(G.contesta.txt)}"</b>. Dá pra contestar.`}</p>`;
  } else if (G.fase === "votacao" && G.contesta) {
    centro = `<p class="cg-vez">🗳️ ${nome(G.contesta.quem)} disse <b>"${escapeHtml(G.contesta.txt)}"</b>. Vale? (${(G.contesta.votaram || []).length} votaram)</p>`;
  }
  const ult = G.ultimo && G.ultimo.txt && G.fase !== "revela" ? `<p class="cg-ultimo">${nome(G.ultimo.quem)}: "${escapeHtml(G.ultimo.txt)}" ${{ certo: "✅", quase: "🤏", errado: "❌", absurdo: "🙃" }[G.ultimo.v] || ""}</p>` : "";
  // 2.0.9.3: placar em coroas (👑); no duelo, os duelistas aparecem marcados
  const duelistas = (G.duelo && G.duelo.ids) || [];
  const placar = G.placar
    .slice()
    .sort((a, b) => b.pts - a.pts)
    .map((p) => `<li class="${[p.id === G.vez ? "cg-davez" : "", duelistas.includes(p.id) ? "cg-duelista" : ""].join(" ").trim()}">${nome(p.id)} <b>${cgCoroasHtml(p.cats)}</b></li>`)
    .join("");
  const ehLoja = (o) => o.a === "cgComprar" || o.a === "cgUsar";
  const btn = (o, i) => `<button type="button" data-op="${i}" class="${o.a === "cgDica" ? "cg-num" : "rede-btn" + (o.c === "ok" ? " rede-ok" : o.c === "nao" ? " rede-nao" : "")}">${escapeHtml(o.t)}</button>`;
  const nums = (opcoes || []).map((o, i) => (o.a === "cgDica" ? btn(o, i) : "")).join("");
  const outros = (opcoes || []).map((o, i) => (o.a !== "cgDica" && !ehLoja(o) ? btn(o, i) : "")).join("");
  const usar = (opcoes || []).map((o, i) => (o.a === "cgUsar" ? btn(o, i) : "")).join("");
  const botoes = (nums ? `<div class="cg-nums">${nums}</div>` : "") + (outros ? `<div class="cg-botoes">${outros}</div>` : "");
  const grupo = (opcoes || []).find((o) => o.g && o.a !== "pausar" && !ehLoja(o));
  // o que é só seu: fichas e o que os itens mostraram
  let meu = "";
  if (priv) {
    const L = [];
    if (priv.regua) L.push(`<div class="cg-priv-l">📏 <b>${escapeHtml(priv.regua.padrao)}</b> <span>(${priv.regua.letras.join(" + ")} ${priv.regua.numero ? "dígitos" : "letras"})</span></div>`);
    if (priv.letra) L.push(`<div class="cg-priv-l">🔤 Começa com <b>${escapeHtml(priv.letra)}</b></div>`);
    (priv.secretas || []).forEach((d) => L.push(`<div class="cg-priv-l">🕵️ Dica ${d.n + 1} (só você vê): ${escapeHtml(d.t)}</div>`));
    if (priv.segunda) L.push(`<div class="cg-priv-l">🛡️ Segunda Chance armada: se errar, chuta de novo</div>`);
    meu = `<div class="cg-priv"><div class="cg-priv-topo">🪙 <b>${priv.fichas}</b> ficha${priv.fichas === 1 ? "" : "s"} <span>· só você vê</span></div>${L.join("")}${usar ? `<div class="cg-usar">${usar}</div>` : ""}</div>`;
  }
  // a lojinha: a vitrine é a mesma pra todos (CG_LOJA); o botão de comprar só aparece pra quem pode
  const vitrine = Object.keys(CG_LOJA)
    .map((k) => {
      const it = CG_LOJA[k];
      const i = (opcoes || []).findIndex((o) => o.a === "cgComprar" && o.d[1] === k);
      const tem = priv && priv.inv ? priv.inv[k] || 0 : 0;
      return `<li><span class="cg-loja-nome">${it.ic} <b>${escapeHtml(it.nome)}</b>${tem ? ` <i>(tem ${tem})</i>` : ""}<small>${escapeHtml(it.desc)}</small></span>${i >= 0 ? `<button type="button" data-op="${i}" class="rede-btn">${it.preco}🪙</button>` : `<button type="button" class="rede-btn" disabled>${it.preco}🪙</button>`}</li>`;
    })
    .join("");
  const loja = priv ? `<details class="cg-loja"${cgLojaAberta ? " open" : ""}><summary>🛒 Lojinha</summary><ul>${vitrine}</ul></details>` : "";
  const topo = G.duelo ? `⚔️ <b>Duelo</b> · carta ${G.duelo.n} de ${G.duelo.max}` : `🙈 <b>Perfil às Cegas</b> · carta ${G.cartaN} de ${G.total}`;
  const feed = (G.feed || []).length ? `<ul class="cg-feed">${G.feed.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : "";
  return `<div class="cg-tela${G.ouro ? " cg-ouro" : ""}${G.duelo ? " cg-em-duelo" : ""}" style="--cg:${cor}">
    <div class="cg-topo">${topo}${G.ouro ? ` <span class="cg-selo-ouro">✨ Carta de Ouro</span>` : ""}</div>
    <div class="cg-meta">👑 Primeiro a ${G.meta || 3} coroas vence</div>
    <div class="cg-carta"><div class="cg-cat">É ${escapeHtml(G.label || G.cat || "")}</div><div class="cg-sub">Ninguém sabe a resposta. Só o C.A.O.S.</div>${G.cat && CG_COROA_FORMA[G.cat] ? `<div class="cg-em-jogo">Em jogo: ${cgCoroaSvg(G.cat, 24)} ${CG_COROA_FORMA[G.cat].nome}</div>` : ""}</div>
    ${barra}${centro}${ult}
    ${meu}
    ${dicas ? `<ol class="cg-dicas">${dicas}</ol>` : ""}
    ${botoes ? `<div class="cg-ops">${grupo ? `<div class="cg-ops-tit">${escapeHtml(grupo.g)}</div>` : ""}${botoes}</div>` : ""}
    ${loja}${feed}
    <ul class="cg-placar">${placar}</ul>
  </div>`;
}
function cgLigar(box, ops, mandar) {
  const lj = box.querySelector(".cg-loja");
  if (lj) lj.addEventListener("toggle", () => (cgLojaAberta = lj.open));
  box.querySelectorAll("[data-op]").forEach((b) =>
    b.addEventListener("click", () => {
      const o = ops[+b.dataset.op];
      if (o) mandar(o.a, o.d);
    }),
  );
  const f = box.querySelector(".cg-chute-form");
  if (f)
    f.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const i = f.querySelector(".cg-chute-txt");
      const t = i && i.value.trim();
      if (t) mandar("cgChutar", [null, t.slice(0, 60)]);
      if (i) i.value = "";
    });
}
function cgDesenharHost() {
  if (CURRENT_MODE !== "cegas" || !cg) return;
  let box = document.getElementById("cgTela");
  const gs = document.getElementById("gameScreen");
  if (!box && gs) {
    box = document.createElement("section");
    box.id = "cgTela";
    gs.prepend(box);
  }
  if (!box) return;
  ["cardArea", "drawControls", "miniScoreboard", "boardTrack", "deckInfo", "corridaRelogios"].forEach((id) => {
    const e = document.getElementById(id);
    if (e) e.style.display = "none";
  });
  const eu = typeof rede !== "undefined" && rede && rede.hostEu ? rede.hostEu : players[0] && players[0].id;
  const foco = cgFocoGuardar();
  const r = retratoPartida("mesa");
  const ops = cgOpcoes(eu);
  box.innerHTML = cgTelaHtml(r, eu, ops, cgPrivado(eu));
  cgLigar(box, ops, (a, d) => dispatchAction({ type: a, data: a === "cgChutar" ? [eu, d[1]] : d }));
  cgFocoVoltar(box, foco);
  cgContagens();
}
// convidado: no lugar do telão de sempre
function cgDesenharConvidado(box) {
  const r = rede.retrato;
  const ops = (rede.painel && rede.painel.opcoes) || [];
  const foco = cgFocoGuardar();
  box.innerHTML = `<div class="rede-sala">🌐 Sala <b>${escapeHtml(rede.sala || "")}</b></div>${r.fim ? '<div class="telao-espera">🏁 Fim de partida</div>' : ""}${cgTelaHtml(r, rede.eu, ops, (rede.painel && rede.painel.extra) || null)}${redeSairHtml()}`;
  cgLigar(box, ops, (a, d) => (a === "cgChutar" ? redeMandar(a, rede.eu, d[1]) : redeMandar(a, ...d)));
  cgFocoVoltar(box, foco);
  cgContagens();
}
// a tela redesenha toda hora: guarda o que a pessoa está digitando no chute
function cgFocoGuardar() {
  const a = document.activeElement;
  return a && a.classList && a.classList.contains("cg-chute-txt") ? a.value : null;
}
function cgFocoVoltar(box, v) {
  if (v === null) return;
  const i = box.querySelector(".cg-chute-txt");
  if (i) {
    i.value = v;
    i.focus();
  }
}
// barra de prazo: encolhe com transform (regra da casa: animar só transform/opacity)
function cgContagens() {
  const agora = typeof rede !== "undefined" && rede && rede.papel === "convidado" && typeof redeAgora === "function" ? redeAgora() : Date.now();
  document.querySelectorAll(".cg-barra[data-fim]").forEach((el) => {
    const f = Math.max(0, Math.min(1, (+el.dataset.fim - agora) / (+el.dataset.dur || 1)));
    const i = el.querySelector("i");
    if (i) i.style.transform = `scaleX(${f.toFixed(3)})`;
    el.classList.toggle("cg-barra-fim", f < 0.3);
  });
}
function cgRetomar(s) {
  cgZerar();
  if (CURRENT_MODE !== "cegas" || !s || typeof s !== "object" || !s.carta) return;
  cg = s;
  // 2.0.9.3: partida salva antes da lojinha (sem fichas, itens, efeitos)
  cg.fichas = cg.fichas || {};
  cg.inv = cg.inv || {};
  cg.efeito = cg.efeito || {};
  cg.quase = cg.quase || {};
  cg.feed = cg.feed || [];
  cg.coroasDe = cg.coroasDe || {}; // 2.0.9.4: partida salva antes das coroas coloridas
  cg.ciclo = cg.ciclo || [];
  if (cg.duelo === undefined) cg.duelo = null;
  // prazos: recomeçam a contar a partir de agora
  if (cg.fase !== "fim") {
    cg.dur = cg.dur || CG_ESCOLHER_MS;
    cg.ate = cgAgora() + cg.dur;
  }
  if (starterChosen && !gameEnded) cgTique = setInterval(cgTicar, 250);
}
function cgSalvar() {
  return cg ? JSON.parse(JSON.stringify(cg)) : null;
}

/* --- regras e começo --- */
function cgRegrasHtml() {
  // 2.0.9.3 (pedido do JF): como se vence, fichas, Carta de Ouro, duelo e lojinha (docs/Perfil_as_Cegas_Regras.md)
  const li = [
    "🙈 <b>Perfil às Cegas:</b> só online, um dispositivo por pessoa, cada um por si. <b>Ninguém sabe a resposta, só o C.A.O.S.</b> A carta é a mesma pra todo mundo e só aparece a categoria.",
    `🔢 <b>Na sua vez:</b> escolha o número da dica (${CG_ESCOLHER_MS / 1e3} s). Ela abre na tela de todos e <b>você lê em voz alta</b>. Depois: 🎯 <b>Chutar</b> (digite) ou ⏭️ <b>Passar</b>. O C.A.O.S. julga (aceita erro de digitação e sobrenome); achou injusto, 🙋 <b>Contestar</b>.`,
    `👑 <b>Acertou = 1 coroa</b>, com a cor e o formato da categoria da carta (as cartas rodam por Ano, Pessoa, Lugar, Coisa e Animal). Vence quem chegar a <b>${CG_COROAS_VENCE} coroas</b> primeiro. Limite de ${CG_CARTAS} cartas: aí vence quem tiver mais coroas, e empate no topo vai pro ⚔️ <b>duelo</b> (só os empatados jogam; até ${CG_DUELO_MAX} cartas; depois, mais fichas).`,
    `🪙 <b>Fichas:</b> começa com ${CG_FICHAS_INICIO}. Acertou com até 2 dicas, 10 fichas (1 a menos por dica, mínimo 1); "quase" dá 1; toda carta que acaba dá 1 pra todos. A ${CG_OURO.join("ª e a ")}ª carta são ✨ <b>Cartas de Ouro</b>: fichas em dobro.`,
    `🛒 <b>Lojinha:</b> ${Object.values(CG_LOJA).map((it) => `${it.ic} ${it.nome} (${it.preco}🪙)`).join(", ")}. O que você compra e o que os itens mostram é só seu.`,
  ];
  return li.map((t) => "<li>" + t + "</li>").join("");
}
function cgPodeComecar() {
  const avisar = (t) => {
    const ors = document.getElementById("orderRevealSection"),
      pp = document.getElementById("playerPanel");
    if (ors) ors.style.display = "none";
    if (pp) pp.style.display = "block";
    showToastMessage(`🙈 ${t}`, null, true);
    return false;
  };
  if (typeof salaOnlineAberta !== "function" || !salaOnlineAberta()) return avisar("O Perfil às Cegas é só online: abra a sala (🌐) e chame a galera, cada um no seu dispositivo.");
  if (players.length < 2) return avisar("O Perfil às Cegas precisa de pelo menos 2 jogadores.");
  const semAparelho = players.filter((p) => p.id !== rede.hostEu && !redeOnline(rede.assentos[p.id]));
  if (semAparelho.length) return avisar(`No Perfil às Cegas cada um joga no próprio dispositivo. Falta entrar: ${semAparelho.map((p) => p.name).join(", ")}.`);
  return true;
}
