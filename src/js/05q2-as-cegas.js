/* --- 2.0.7 · PERFIL ÀS CEGAS (ideia do JF, 30/11/2026; plano em docs/Ideias_Curiosidades_e_Perfil_as_Cegas.md) ---
 * "Ninguém sabe a resposta, só o C.A.O.S." Só online (JF: "cada um no seu dispositivo é muito melhor"), um aparelho
 * por pessoa, cada um por si. O C.A.O.S. é o Mestre: a carta é a mesma pra todo mundo e só a CATEGORIA aparece.
 *  · Na sua vez você escolhe o número da dica; ela abre na tela de todos e VOCÊ lê em voz alta (o C.A.O.S. não lê:
 *    JF, "com a voz dele lendo tudo, cansa"). Depois: 🎯 Chutar (digita a resposta) ou ⏭️ Passar.
 *  · O C.A.O.S. julga o chute sozinho (conferirResposta, 05z4): ✅ certo, 🤏 quase, ❌ errado, 🙃 absurdo. Tolera erro
 *    de digitação e sobrenome ("Einstein" vale pra Albert Einstein). Achou injusto? 🙋 Contestar: com a IA ligada,
 *    quem decide é o Juiz da teima; sem ela, a mesa vota (maioria; empate não vale).
 *  · Acertou: pontos pelas dicas abertas (até 2 dicas = 10, depois 1 a menos por dica, mínimo 1) e a carta acaba
 *    pra todos. Abriram todas e ninguém acertou: a resposta aparece e ninguém pontua.
 *  · Partida de 10 cartas; vence quem tiver mais pontos. Só dicas de verdade (as instruções "*Volte 3 casas" ficam
 *    de fora, porque aqui não tem tabuleiro).
 *  · A resposta fica SÓ no host: os celulares recebem a categoria, as dicas abertas e, no fim da carta, a resposta.
 * Tudo roda no host (autoridade da sala), no mesmo desenho do Modo C.A.O.S. (05q): retrato público, painel de cada
 * um e comandos pela porta de ações. */
const CG_CARTAS = 10;
const CG_ESCOLHER_MS = 25e3;
const CG_DECIDIR_MS = 45e3;
const CG_CONTESTAR_MS = 12e3;
const CG_VOTO_MS = 15e3;
const CG_REVELA_MS = 7e3;
const CG_FALAS = {
  certo: [
    "[C.A.O.S.] ✅ É isso! {nome} acertou: {resp}. Ganhou {pts} pontos.",
    "[C.A.O.S.] ✅ Na mosca, {nome}! Era {resp}. +{pts}.",
    "[C.A.O.S.] ✅ {nome} matou a charada: {resp}. {pts} pontos na conta.",
    "[C.A.O.S.] ✅ Acertou, {nome}! {resp}. Eu tava torcendo em silêncio.",
    "[C.A.O.S.] ✅ Isso aí, {nome}! {resp}, com {dicas} dica(s). +{pts}.",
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
function cgVezId() {
  return cg && cg.ordem[cg.vez % cg.ordem.length];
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
  };
  players.forEach((p) => (p.score = 0));
  if (typeof avisoMostrar === "function")
    avisoMostrar({ ic: "🙈", titulo: "PERFIL ÀS CEGAS!", texto: `Ninguém sabe a resposta. Só eu. ${CG_CARTAS} cartas: leia a dica em voz alta e chute digitando.`, botao: "Bora! 🙈" });
  cgNovaCarta();
  cgTique = cgTique || setInterval(cgTicar, 250);
}
function cgSortearCarta() {
  const pool = (allCards || []).filter((c) => !cg.usadas.includes(c.id) && c.clues.filter((x) => x.type === "clue").length >= 8);
  const c = pool[Math.floor(Math.random() * pool.length)] || (allCards || [])[0];
  if (c) cg.usadas.push(c.id);
  return c;
}
function cgNovaCarta() {
  if (cg.cartaN >= CG_CARTAS) return cgFim();
  const c = cgSortearCarta();
  if (!c) return cgFim();
  cg.cartaN++;
  cg.carta = { id: c.id, cat: c.category, label: c.label, resp: c.answer, aceitas: c.aceitas || [], dicas: c.clues.filter((x) => x.type === "clue").map((x) => x.text) };
  cg.abertas = [];
  cg.ultimo = null;
  cg.contesta = null;
  // quem começa cada carta roda; a vez anda a partir dele
  cg.vez = cg.primeiro % cg.ordem.length;
  cg.primeiro++;
  cgFase("escolher", CG_ESCOLHER_MS);
}
function cgFase(f, ms) {
  cg.fase = f;
  cg.dur = ms || 0;
  cg.ate = ms ? cgAgora() + ms : 0;
  cgMudou();
}
function cgProximaVez() {
  cg.vez = (cg.vez + 1) % cg.ordem.length;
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
  cgFala(r.v, { nome: cgNome(id) });
  // errou: dá um tempinho pra contestar antes da vez andar
  cg.contesta = { quem: id, txt: chute, votos: null, juiz: false };
  cgFase("contestar", CG_CONTESTAR_MS);
}
function cgAcertou(id, porContestacao) {
  const pts = cgPontos(cg.abertas.length);
  const p = jogadorPorId(id);
  if (p) p.score = (p.score || 0) + pts;
  cg.contesta = null;
  cg.ultimo = { ...(cg.ultimo || {}), quem: id, v: "certo", pts, contestou: !!porContestacao };
  cgFala("certo", { nome: cgNome(id), resp: cg.carta.resp, pts, dicas: cg.abertas.length });
  cgRevelar(id);
}
function cgNinguem() {
  cgFala("ninguem", { resp: cg.carta.resp });
  cgRevelar(null);
}
function cgRevelar(quem) {
  cg.revelou = { resp: cg.carta.resp, quem };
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
    placar: cg.ordem.map((id) => ({ id, pts: (jogadorPorId(id) || {}).score || 0 })),
    pontosAgora: c ? cgPontos(cg.abertas.length + (cg.fase === "escolher" ? 1 : 0)) : 0,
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
  add("pausar", [], "⏸️ Pausar");
  return op;
}
function cgPodeComandar(acao, jid, dados) {
  return !!dados && dados[0] === jid;
}

/* --- tela (a mesma pro host e pros convidados) --- */
const CG_COR = { ANO: "#3b82f6", PESSOA: "#ef4444", LUGAR: "#10b981", COISA: "#a855f7", ANIMAL: "#f59e0b" };
function cgTelaHtml(r, eu, opcoes) {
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
        ? `<p class="cg-vez">📢 <b>Leia a dica em voz alta</b> e chute, se souber (${G.pontosAgora} pontos agora).</p><form class="cg-chute-form"><input type="text" class="cg-chute-txt" maxlength="60" autocomplete="off" placeholder="Eu acho que é…" aria-label="Seu chute"><button type="submit">🎯 Chutar</button></form>`
        : `<p class="cg-vez">📢 ${nome(G.vez)} lê a dica e decide se chuta.</p>`
    }`;
  } else if (G.fase === "contestar" && G.contesta) {
    centro = `<p class="cg-vez">${G.contesta.juiz ? "⚖️ O Juiz está pensando…" : `${nome(G.contesta.quem)} chutou <b>"${escapeHtml(G.contesta.txt)}"</b>. Dá pra contestar.`}</p>`;
  } else if (G.fase === "votacao" && G.contesta) {
    centro = `<p class="cg-vez">🗳️ ${nome(G.contesta.quem)} disse <b>"${escapeHtml(G.contesta.txt)}"</b>. Vale? (${(G.contesta.votaram || []).length} votaram)</p>`;
  }
  const ult = G.ultimo && G.ultimo.txt && G.fase !== "revela" ? `<p class="cg-ultimo">${nome(G.ultimo.quem)}: "${escapeHtml(G.ultimo.txt)}" ${{ certo: "✅", quase: "🤏", errado: "❌", absurdo: "🙃" }[G.ultimo.v] || ""}</p>` : "";
  const placar = G.placar
    .slice()
    .sort((a, b) => b.pts - a.pts)
    .map((p) => `<li${p.id === G.vez ? ' class="cg-davez"' : ""}>${nome(p.id)} <b>${p.pts}</b></li>`)
    .join("");
  const btn = (o, i) => `<button type="button" data-op="${i}" class="${o.a === "cgDica" ? "cg-num" : "rede-btn" + (o.c === "ok" ? " rede-ok" : o.c === "nao" ? " rede-nao" : "")}">${escapeHtml(o.t)}</button>`;
  const nums = (opcoes || []).map((o, i) => (o.a === "cgDica" ? btn(o, i) : "")).join("");
  const outros = (opcoes || []).map((o, i) => (o.a !== "cgDica" ? btn(o, i) : "")).join("");
  const botoes = (nums ? `<div class="cg-nums">${nums}</div>` : "") + (outros ? `<div class="cg-botoes">${outros}</div>` : "");
  const grupo = (opcoes || []).find((o) => o.g && o.a !== "pausar");
  return `<div class="cg-tela" style="--cg:${cor}">
    <div class="cg-topo">🙈 <b>Perfil às Cegas</b> · carta ${G.cartaN} de ${G.total}</div>
    <div class="cg-carta"><div class="cg-cat">É ${escapeHtml(G.label || G.cat || "")}</div><div class="cg-sub">Ninguém sabe a resposta. Só o C.A.O.S.</div></div>
    ${barra}${centro}${ult}
    ${dicas ? `<ol class="cg-dicas">${dicas}</ol>` : ""}
    ${botoes ? `<div class="cg-ops">${grupo ? `<div class="cg-ops-tit">${escapeHtml(grupo.g)}</div>` : ""}${botoes}</div>` : ""}
    <ul class="cg-placar">${placar}</ul>
  </div>`;
}
function cgLigar(box, ops, mandar) {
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
  box.innerHTML = cgTelaHtml(r, eu, ops);
  cgLigar(box, ops, (a, d) => dispatchAction({ type: a, data: a === "cgChutar" ? [eu, d[1]] : d }));
  cgFocoVoltar(box, foco);
  cgContagens();
}
// convidado: no lugar do telão de sempre
function cgDesenharConvidado(box) {
  const r = rede.retrato;
  const ops = (rede.painel && rede.painel.opcoes) || [];
  const foco = cgFocoGuardar();
  box.innerHTML = `<div class="rede-sala">🌐 Sala <b>${escapeHtml(rede.sala || "")}</b></div>${r.fim ? '<div class="telao-espera">🏁 Fim de partida</div>' : ""}${cgTelaHtml(r, rede.eu, ops)}${redeSairHtml()}`;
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
  const li = [
    "🙈 <b>Perfil às Cegas:</b> só online, um dispositivo por pessoa, cada um por si. <b>Ninguém sabe a resposta, só o C.A.O.S.</b>",
    "🃏 <b>A carta é a mesma pra todo mundo</b> e só aparece a categoria (Pessoa, Lugar, Coisa ou Ano).",
    `🔢 <b>Na sua vez:</b> escolha o número da dica (${CG_ESCOLHER_MS / 1e3} s). Ela abre na tela de todos e <b>você lê em voz alta</b>. Depois: 🎯 <b>Chutar</b> (digite a resposta) ou ⏭️ <b>Passar</b>.`,
    "🤖 <b>O C.A.O.S. julga:</b> aceita erro de digitação, acento e o sobrenome (\"Einstein\" vale pra Albert Einstein). Achou injusto? 🙋 <b>Contestar</b>: com a IA ligada, decide o Juiz; sem ela, a mesa vota.",
    `🏆 <b>Pontos:</b> acertou com até 2 dicas, 10 pontos; depois, 1 a menos por dica (mínimo 1). Partida de <b>${CG_CARTAS} cartas</b>: vence quem tiver mais pontos.`,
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
