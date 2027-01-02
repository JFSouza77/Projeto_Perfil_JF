/* ======================================================================
 * 3. REGRAS (VITÓRIA, PONTOS, JOIAS, TABULEIRO, BARALHO, EQUIPES)
 * ====================================================================== */

// 1.9.7 (pedido do JF, 27/11/2026): o conteúdo da Anne (cor Princesa, emoji 👸, falas bonitas) fica, sem botão de
// liga/desliga e sem a pergunta das Travas ADM. Ela é tratada como os outros jogadores que o jogo conhece: o tratamento
// só vale quando o nick dela entra com o cadastro (PIN), como o JF e os amigos (isAnneName / contaNomeComDono). As
// funções antigas ficam com o mesmo nome porque a rede e os testes ainda chamam; agora não mudam nada.
let anneDaSalaValor = null;
function anneDaSala() {}
function anneLigada() {
  return true;
}
function anneLigar() {}
// 06/11/2026 (pedido do JF): quem o jogo conhece (JF, Anne, amigos com presente, família) é reconhecido pelo
// CADASTRO, não só pelo nome digitado. As versões "NomeBruto" olham só o nome (formulário do cadastro, sugestões);
// isJfName / isAnneName / presenteDe / sobrinhoInfo só dizem sim quando o dono confirmou (contaNomeComDono, 05t).
function isAnneNomeBruto(n) {
  if (!anneLigada()) return false;
  return OWNER_ANNE_RE.test(nameKeyPlain(n));
}
function isJfNomeBruto(n) {
  return OWNER_JF_RE.test(nameKeyPlain(n));
}
function presenteDoNomeBruto(n) {
  const k = nameKeyPlain(n);
  return (k && PRESENTES.find((p) => p.re.test(k))) || null;
}
function nomeComDono(n) {
  return typeof contaNomeComDono !== "function" || contaNomeComDono(n);
}
function isAnneName(n) {
  return isAnneNomeBruto(n) && nomeComDono(n);
}
function isJfName(n) {
  return isJfNomeBruto(n) && nomeComDono(n);
}
// 1.7.10.6: o presente (cor/emoji exclusivos) de quem tem este nick, ou null
function presenteDe(n) {
  const pr = presenteDoNomeBruto(n);
  return pr && nomeComDono(n) ? pr : null;
}
function presenteEmojis(pr) {
  if (!pr) return [];
  return typeof CURRENT_MODE !== "undefined" && CURRENT_MODE === "junior" ? pr.emojis.filter((e) => !PRESENTE_FORA_JUNIOR.includes(e)) : pr.emojis;
}
// Rafa (💣/🦇): o emoji troca a cada carta
function presentesGirarEmojis() {
  players.forEach((p) => {
    const pr = presenteDe(p.name), lista = presenteEmojis(pr);
    if (!pr || !pr.gira || lista.length < 2 || !lista.includes(p.avatar)) return;
    const outro = lista[(lista.indexOf(p.avatar) + 1) % lista.length];
    if (!players.some((q) => q !== p && q.avatar === outro)) p.avatar = outro;
  });
}
// Níveis de zoeira: Family friendly (só no Júnior: só carinho) < Suave (zoa um pouquinho)
// < Normal (zoa e implica no limite) < Ácido (implica, briga e fica magoado) < Nível 0 (torra
// a paciência; você que pediu). Family friendly conta como Suave em todas as travas, e ainda
// troca qualquer zoeira por incentivo (caosFamiliaTroca).
function humorFamilia(p) {
  return !!(p && !p.iniciante && p.humor === "familia" && typeof CURRENT_MODE !== "undefined" && CURRENT_MODE === "junior");
}
function humorEscolhido(p) {
  return humorFamilia(p) ? "familia" : playerHumor(p);
}
// 1.7.10.6 · Peça ao C.A.O.S.: o jogador pediu humor mais leve ou mais ácido (preferência dele, não muda regra)
function playerHumor(p) {
  // Temporadas (06/11/2026): no aniversário do criador (2/1), o C.A.O.S. pega leve com o JF (só o JF de verdade)
  if (typeof temporadaPegaLeveCom === "function" && temporadaPegaLeveCom(p)) return "suave";
  const base = playerHumorBase(p);
  const pc = p && p.pedeCaos;
  if (!pc || !pc.humor || (p && p.iniciante)) return base;
  if (pc.humor === "leve") return base === "zero" ? "zero" : "suave";
  if (pc.humor === "acido") return typeof CURRENT_MODE !== "undefined" && CURRENT_MODE === "junior" ? "normal" : "acido";
  return base;
}
function playerHumorBase(p) {
  if (p && p.iniciante) return "suave";
  // C.A.O.S. 4.3: no online, se uma parte da mesa calou ele, quem ainda ouve ganha o tratamento suave (ciúmes)
  if (typeof caosFiel === "function" && caosFiel(p)) return "suave";
  const h = p && p.humor;
  if (h === "familia") return typeof CURRENT_MODE !== "undefined" && CURRENT_MODE === "hardcore" ? "normal" : "suave";
  if (h === "suave" && typeof CURRENT_MODE !== "undefined" && CURRENT_MODE === "hardcore") return "normal";
  if (h === "zero" && typeof CURRENT_MODE !== "undefined" && CURRENT_MODE === "junior") return "normal";
  return h === "suave" || h === "acido" || h === "zero" ? h : "normal";
}
function avatarsForMode() {
  const base =
    CURRENT_MODE === "junior"
      ? AVATARS.filter((a) => !["🍺", "🧛", "🧟", "🥷"].includes(a) && !a.startsWith("🕵")).concat(AVATARS_KIDS)
      : AVATARS.concat(AVATARS_EXTRA);
  const temporada = typeof temporadaEstilo === "function" ? temporadaEstilo().emojis : [];
  return base.filter((a) => !AVATAR_EXCLUSIVE.includes(a)).concat(temporada.filter((a) => !base.includes(a)));
}
function baralhoClassicoProprio() {
  return ADULT_CARDS.filter((c) => c.classificacao === "adulto" || c.classificacao === "livre");
}
// Baralho do Clássico (e dos modos que usam ele): cartas próprias + mistura de
// Old School e Júnior. Fora do Júnior, carta ANIMAL é anunciada como "Coisa".
function baralhoClassico() {
  const proprio = baralhoClassicoProprio();
  const total = Math.round(proprio.length / (1 - CLASSICO_MIX_OS - CLASSICO_MIX_JR));
  const os = shuffle(ADULT_CARDS.filter((c) => c.classificacao === "oldschool" && !c.soExpressHardcore)).slice(
    0,
    Math.round(total * CLASSICO_MIX_OS),
  );
  const jr = shuffle(ADULT_CARDS.filter((c) => c.classificacao === "junior")).slice(
    0,
    Math.round(total * CLASSICO_MIX_JR),
  );
  return proprio.concat(os, jr);
}
// 1.7.10.9.3 (JF, 23/10): a Corrida não tem Ano. Animal vira categoria própria (como no Júnior), completada com animais
// do Júnior até ficar do tamanho da maior das outras (Pessoa, Lugar, Coisa), pra as 4 saírem parecido.
function baralhoCorrida() {
  const base = baralhoClassico().filter((c) => c.category !== "ANO");
  const ja = new Set(base);
  const conta = (cat) => base.filter((c) => c.category === cat).length;
  const alvo = Math.max(conta("PESSOA"), conta("LUGAR"), conta("COISA"));
  const extra = shuffle(ADULT_CARDS.filter((c) => c.category === "ANIMAL" && c.classificacao === "junior" && !ja.has(c))).slice(0, Math.max(0, alvo - conta("ANIMAL")));
  return base.concat(extra);
}
// modos em que Animal é categoria própria (nos outros, carta de animal é anunciada como Coisa)
function modoComAnimal(modo) {
  const m = modo || CURRENT_MODE;
  return m === "junior" || m === "corrida";
}
function baralhoHardcore() {
  return ADULT_CARDS;
}
function baralhoOldSchool() {
  return ADULT_CARDS.filter((c) => c.oldschool && c.category !== "ANIMAL");
}
// Cada carta: { cat, a: resposta, q: [20 entradas], class?, os?, xh? }.
// Entrada que começa com "*" é instrução especial (ex.: "*Volte 3 casas"); as outras são dicas.
function expandDeck(compact) {
  return compact.map((c) => ({
    id: c.id,
    category: c.cat,
    label: CATEGORY_LABELS[c.cat],
    answer: c.a,
    aceitas: Array.isArray(c.ac) ? c.ac : [], // 2.0.7: outros jeitos aceitos de dizer a resposta (Às Cegas)
    classificacao: c.class || "adulto",
    oldschool: !!c.os || c.class === "oldschool",
    soExpressHardcore: !!c.xh || c.class === "hardcore",
    // 1.7.8.4: cada dica tem id fixo (ANO-0001-C07 = 7ª entrada da carta no arquivo-fonte). A ordem
    // mostrada na partida (embaralhada) é outra coisa: o índice na carta em jogo. Regra das cartas:
    // nunca reordenar nem apagar entradas no arquivo; corrigir o texto mantém o id.
    clues: c.q.map((t, i) => {
      const id = c.id ? c.id + "-C" + String(i + 1).padStart(2, "0") : null;
      return t[0] === "*" ? { id, type: "special", text: t.slice(1) } : { id, type: "clue", text: t };
    }),
  }));
}
function rebuildCardsIndex() {
  cardsByAnswer = new Map(allCards.map((card) => [card.answer, card]));
}
// Cartas pelo id fixo (1.7.7.2). Vale pro baralho inteiro, não só o do modo atual.
let cartasPorIdMapa = null;
function cartaPorId(id) {
  if (!cartasPorIdMapa) cartasPorIdMapa = new Map(ADULT_CARDS.concat(typeof TEMPORADA_CARTAS !== "undefined" ? TEMPORADA_CARTAS : []).map((c) => [c.id, c]));
  return cartasPorIdMapa.get(id) || null;
}
// Resposta (de agora ou antiga, de save velho) → carta.
function cartaPorResposta(resp) {
  if (typeof resp !== "string") return null;
  const id = CARTAS_RESPOSTA_ANTIGA[resp];
  if (id) return cartaPorId(id);
  if (!cartasPorRespostaMapa) cartasPorRespostaMapa = new Map(ADULT_CARDS.concat(typeof TEMPORADA_CARTAS !== "undefined" ? TEMPORADA_CARTAS : []).map((c) => [c.answer, c]));
  return cartasPorRespostaMapa.get(resp) || null;
}
let cartasPorRespostaMapa = null;
// Avisos da validação de dados feita na abertura (aparecem no console com DEBUG
// e no painel Cérebro do C.A.O.S.).
function avisoDados(msg) {
  avisosDados.push(msg);
  DEBUG && console.warn("⚠️ Perfil: " + msg);
}
// Confere as falas do C.A.O.S.: família sem fala, grupo vazio e chave de
// familiasSorteio que não existe em familias.
function validarFalas() {
  const R = REACTIVE_VOICE;
  Object.keys(R.familias || {}).forEach((k) => {
    if (!Array.isArray(R.familias[k]) || !R.familias[k].length) avisoDados(`família "${k}" está sem fala.`);
  });
  (R.familiasSorteio || []).forEach((k) => {
    if (!R.familias || !Object.prototype.hasOwnProperty.call(R.familias, k))
      avisoDados(`familiasSorteio cita "${k}", que não existe em familias.`);
  });
  (function walk(o, path) {
    if (Array.isArray(o)) {
      if (!o.length && !path.startsWith("familias.")) avisoDados(`grupo de falas "${path}" está vazio.`);
      return;
    }
    if (o && typeof o === "object") Object.keys(o).forEach((k) => walk(o[k], path ? path + "." + k : k));
  })(R, "");
}
function checkCardIntegrity(cards) {
  const seen = new Map();
  const dupes = [];
  cards.forEach((c) => {
    if (seen.has(c.answer)) dupes.push(c.answer);
    else seen.set(c.answer, true);
  });
  const juniorPool = cards.filter(
    (c) => c.category !== "ANO" && (c.classificacao === "junior" || c.classificacao === "livre"),
  );
  if (juniorPool.length < JUNIOR_CARD_LIMIT)
    avisoDados(`${juniorPool.length} cartas elegíveis pro Júnior (esperado: ${JUNIOR_CARD_LIMIT}).`);
  ["ANIMAL", "PESSOA", "LUGAR", "COISA"].forEach((cat) => {
    const n = juniorPool.filter((c) => c.category === cat).length;
    if (n < JUNIOR_CARD_LIMIT / 4) avisoDados(`Júnior tem ${n} cartas de ${cat} (esperado: ${JUNIOR_CARD_LIMIT / 4}).`);
  });
  const SPECIALS_OK = [
    "perca sua vez",
    "um palpite a qualquer hora",
    "avance 1 casa",
    "avance 2 casas",
    "volte 2 casas",
    "volte 3 casas",
    "escolha um jogador para voltar 2 casas",
    "escolha um jogador para avançar 2 casas",
  ];
  cards.forEach((c) => {
    if (c.clues.length !== 20) avisoDados(`carta "${c.answer}" tem ${c.clues.length} entradas (o padrão é 20).`);
    const reais = c.clues.filter((x) => x.type === "clue").length;
    const especiais = c.clues.length - reais;
    if (especiais < 1 || especiais > 4)
      avisoDados(`carta "${c.answer}" tem ${especiais} especiais (a regra é de 1 a 4).`);
    if (c.category === "ANO")
      c.clues
        .filter((x) => x.type === "clue" && /\bentre\s+\d{3,4}\s+e\s+\d{3,4}/i.test(x.text))
        .forEach((x) => avisoDados(`carta ANO "${c.answer}" usa intervalo ("${x.text}"), o que a regra não permite.`));
    if (reais < 10) avisoDados(`carta "${c.answer}" tem só ${reais} dicas reais (o Hardcore/Express precisa de 10).`);
    c.clues
      .filter((x) => x.type === "special" && !SPECIALS_OK.includes(String(x.text).trim().toLowerCase()))
      .forEach((x) => avisoDados(`carta "${c.answer}" tem instrução especial que o motor não reconhece: "${x.text}".`));
  });
  const osPool = cards.filter((c) => c.oldschool && c.category !== "ANIMAL");
  if (osPool.length < OLDSCHOOL_META_CARTAS)
    DEBUG &&
      console.info(
        `ℹ️ Perfil: Old School tem ${osPool.length} cartas (meta: ${OLDSCHOOL_META_CARTAS}) — ` +
          ["ANO", "PESSOA", "LUGAR", "COISA"]
            .map((k) => k + " " + osPool.filter((c) => c.category === k).length)
            .join(" · "),
      );
  if (cards.some((c) => c.oldschool && c.category === "ANIMAL"))
    avisoDados("tem carta ANIMAL marcada pro Old School (o modo não usa animais).");
  if (dupes.length > 0) {
    avisoDados(
      `${dupes.length} resposta(s) duplicada(s) no baralho — isso quebra a reconstrucao do save: ${dupes.join(", ")}`,
    );
  }
}
function creditPoints(playerIdx, amount, noBonus) {
  const p = players[playerIdx];
  if (!p) return;
  const oldScore = p.score;
  p.score += amount;
  maybeShowScoreMilestone(p, oldScore, p.score);
  if (CURRENT_FORMAT === "equipe" && p.team && teams[p.team]) {
    const team = teams[p.team];
    const oldPos = team.position;
    team.position += amount;
    if (!noBonus) checkBonusLanding(p.team, oldPos, team.position);
  } else {
    const oldPos = p.position;
    p.position += amount;
    if (!noBonus) checkBonusLanding(playerIdx, oldPos, p.position);
  }
}
function formTeamsBalancedByAge(n) {
  const ids = Object.keys(TEAM_INFO).slice(0, n);
  const rosters = Object.fromEntries(ids.map((id) => [id, []]));
  let cursor = 0;
  AGE_BRACKETS.forEach((b) => {
    const group = shuffle(players.map((p, i) => i).filter((i) => players[i].ageBracket === b.id));
    group.forEach((idx) => {
      rosters[ids[cursor % n]].push(idx);
      cursor++;
    });
  });
  applyTeamRosters(ids, rosters);
}
function applyTeamRosters(ids, rosters) {
  teams = {};
  ids.forEach((id) => {
    teams[id] = { position: 0, members: shuffle(rosters[id]), memberCursor: 0, mestreCursor: 0 };
    rosters[id].forEach((idx) => {
      players[idx].team = id;
      players[idx].color = TEAM_INFO[id].color;
    });
  });
}
// 2.0.9.9.5 (pedido do JF, 02/01/2027: "avance tantas casas" no modo pontos deu briga, não tem tabuleiro pra andar):
// quando a partida vale por pontos, as especiais de casa viram pontos, 1 casa = 1 ponto (o mesmo peso do tabuleiro,
// onde cada ponto do acerto já é uma casa). Avance ganha, Volte perde (nunca abaixo de zero).
function movePorPontos() {
  return winCond() === "pontos";
}
function moveAcaoTxt(n) {
  const a = Math.abs(n);
  if (movePorPontos()) return `${n > 0 ? "Ganhar" : "Perder"} ${a} ponto${a === 1 ? "" : "s"}`;
  return `${n > 0 ? "Avançar" : "Voltar"} ${a} casa${a === 1 ? "" : "s"}`;
}
function moveMudarPontos(p, amount) {
  const antes = p.score || 0;
  p.score = Math.max(0, antes + amount);
  if (amount > 0) maybeShowScoreMilestone(p, antes, p.score);
}
function applyTeamSpecialMove(teamId, amount, wasChosenByAnother) {
  if (gameEnded || !teams[teamId]) return;
  const t = teams[teamId];
  if (movePorPontos()) {
    // 2.0.9.9.5: na equipe, o ponto vai pra quem está respondendo por ela (a soma da equipe muda igual)
    const ms = t.members && t.members.length ? t.members : players.map((p, i) => i).filter((i) => players[i].team === teamId);
    const pi = ms.length ? ms[(t.memberCursor || 0) % ms.length] : -1;
    if (players[pi]) moveMudarPontos(players[pi], amount);
    renderMiniScoreboard();
    renderScoreboard();
    if (victoryReached() && !ultimaRodadaAtiva()) {
      saveGameState();
      endGame();
      return;
    }
    maybeShowMoveSpecialFlavor("Equipe " + (TEAM_INFO[teamId] ? TEAM_INFO[teamId].label : teamId), amount, wasChosenByAnother);
    afterMoveSpecial();
    return;
  }
  t.position = Math.max(0, Math.min(Math.max(WINNING_SCORE, t.position), t.position + amount));
  renderMiniScoreboard();
  renderScoreboard();
  if (victoryReached() && !ultimaRodadaAtiva()) {
    saveGameState();
    endGame();
    return;
  }
  maybeShowMoveSpecialFlavor(
    "Equipe " + (TEAM_INFO[teamId] ? TEAM_INFO[teamId].label : teamId),
    amount,
    wasChosenByAnother,
  );
  afterMoveSpecial();
}
function entityDisplay(id) {
  if (CURRENT_FORMAT === "equipe" && TEAM_INFO[id]) {
    return { name: "Equipe " + TEAM_INFO[id].label, color: TEAM_INFO[id].color, avatar: TEAM_INFO[id].emoji };
  }
  const p = jogadorIdValido(id) ? jogadorPorId(id) : players[id];
  return p ? { name: p.name, color: p.color, avatar: p.avatar } : { name: "?", color: "#888", avatar: "" };
}
function checkBonusLanding(playerIdx, oldPosition, newPosition) {
  if (
    newPosition > oldPosition &&
    newPosition > 0 &&
    newPosition % BONUS_HOUSE_INTERVAL === 0 &&
    newPosition < WINNING_SCORE &&
    (CURRENT_FORMAT === "equipe" || players.length >= 3)
  ) {
    // 2.0.9.9.4 (pedido do JF): no máximo 2 duelos seguidos; o terceiro não abre (a casa vale como casa comum)
    if (!dueloCabeMais()) {
      caosLog("duelo", "casa de bônus sem duelo: já teve 2 seguidos");
      return;
    }
    pendingBonusQueue.push({ landerIdx: playerIdx, opponentIdx: null });
  }
}
function isWildcardSpecial(text) {
  return typeof text === "string" && /palpite|rouba a vez/i.test(text);
}
function currentGemCategories() {
  return modoComAnimal() ? ["ANIMAL", "PESSOA", "LUGAR", "COISA"] : ["ANO", "PESSOA", "LUGAR", "COISA"];
}
function winCond() {
  if (CURRENT_MODE === "express") return "express";
  if (CURRENT_MODE === "corrida") return "corrida";
  if (CURRENT_MODE === "caos") return "caos";
  if (CURRENT_MODE === "cegas") return "cegas"; // 2.0.7: Perfil às Cegas (05q2)
  const w = WIN_CONDITIONS[WIN_CONDITION] ? WIN_CONDITION : "casa";
  // Na Moda da Casa, depois do sorteio vale o comportamento do modo sorteado.
  if (w === "casa" && CASA_MODOS.includes(casaSorteado)) return casaSorteado;
  return w;
}
// Meta em pontos: na Moda da Casa sorteada em Pontos, depende do número de jogadores;
// nos outros casos é a meta normal (WINNING_SCORE).
function metaPontos() {
  if (WIN_CONDITION === "casa" && casaSorteado === "pontos" && CURRENT_MODE !== "express") {
    const n = Math.max(2, Math.min(6, players.length || 2));
    return CASA_META_PONTOS[n];
  }
  return WINNING_SCORE;
}
// Quantas dicas reais (no máximo) valem joia agora.
function gemClueLimit(mode) {
  const m = mode || CURRENT_MODE;
  const base = GEM_CLUE_LIMIT[m] || 5;
  return WIN_CONDITION === "casa" && casaSorteado === "joias" && m !== "express" ? base + CASA_JOIA_DICAS_EXTRA : base;
}
// Joias contam com trava por rodada?
function joiasComTrava() {
  return CURRENT_MODE !== "express" && winCond() === "joias";
}
function gemsAwarded() {
  const w = winCond();
  return w !== "pontos" && w !== "tabuleiro" && w !== "corrida" && w !== "caos" && w !== "cegas";
}
function gemsCountForWin() {
  const w = winCond();
  return w === "express" || w === "joias" || (w === "casa" && players.length >= GEMS_MIN_PLAYERS);
}
function boardCountsForWin() {
  const w = winCond();
  return w === "casa" || w === "tabuleiro";
}
function teamScore(id) {
  return players.filter((p) => p.team === id).reduce((s, p) => s + (p.score || 0), 0);
}
function rankValue(holder, teamId) {
  const w = winCond();
  if (w === "corrida") return teamId ? corridaRankEquipe(teamId) : corridaRank(holder); // pontos (Tempo) ou cartas; no Tempo, empate desempata por cartas
  // 2.0.9.3 · Às Cegas: score = coroas; empate em coroas desempata pelas fichas (o duelo vem antes, na partida)
  if (w === "cegas") return (holder.score || 0) + (typeof cg !== "undefined" && cg && cg.fichas ? Math.min(999, cg.fichas[holder.id] || 0) / 1000 : 0);
  if (w === "express" || w === "caos") return holder.score || 0; // Modo C.A.O.S.: score = cartas capturadas
  if (w === "pontos") return teamId ? teamScore(teamId) : holder.score || 0;
  if (w === "joias") return gemTotal(holder);
  return holder.position || 0;
}
function victoryReached() {
  if (gemWinner) return true;
  const w = winCond();
  if (w === "express" || w === "joias" || w === "corrida" || w === "caos" || w === "cegas") return false;
  const eq = CURRENT_FORMAT === "equipe";
  if (w === "pontos") {
    const meta = metaPontos();
    return eq ? Object.keys(teams).some((id) => teamScore(id) >= meta) : players.some((p) => p.score >= meta);
  }
  return eq
    ? Object.keys(teams).some((id) => teams[id].position >= WINNING_SCORE)
    : players.some((p) => p.position >= WINNING_SCORE);
}
function winCondRuleText(goal) {
  const t = winCondRuleTextBase(goal);
  if (!ultimaRodadaAtiva() || casaSorteado === "misto") return t;
  return winCond() === "casa"
    ? t + " Bateu a meta? A rodada termina pra todo mundo jogar igual, e vence quem estiver na frente."
    : t + " Quando alguém bate a meta, a rodada termina para todo mundo jogar o mesmo número de vezes.";
}
function winCondRuleTextBase(goal) {
  const g = goal || WINNING_SCORE || 200,
    w = winCond();
  if (w === "caos") return "Vence quem tiver <b>mais cartas</b> quando os 10 minutos acabarem.";
  // 2.0.9.3 (pedido do JF: definir como se vence o Às Cegas)
  if (w === "cegas") return `Vence quem chegar a <b>${CG_COROAS_VENCE} coroas</b> primeiro (acertou a carta = 1 👑). Depois de ${CG_CARTAS} cartas, vence quem tiver mais coroas; empate no topo vai pro <b>duelo</b>.`;
  if (w === "corrida")
    return `Vence quem tiver <b>mais cartas</b> quando o relógio geral (${CORRIDA_TEMPO_MS / 60e3} min, +${CORRIDA_BONUS_MS / 1e3} s por carta acertada) zerar. Empate: <b>desempate relâmpago</b>.`;
  if (w === "joias")
    return `Vence quem juntar as <b>${GEMS_TO_WIN} joias</b>. O tabuleiro anda, mas chegar na casa ${g} não vence. Máximo de <b>${JOIAS_POR_RODADA} joias por ${CURRENT_FORMAT === "equipe" ? "equipe" : "jogador"} em cada rodada</b>.`;
  if (w === "pontos")
    return `Vence quem somar <b>${metaPontos()} pontos</b> primeiro${CURRENT_FORMAT === "equipe" ? " (soma da equipe)" : ""}. Avance e Volte viram pontos: cada casa vale 1 ponto (Avance ganha, Volte perde).`;
  if (w === "tabuleiro") return `Vence quem chegar primeiro na <b>casa ${g}</b>. Sem joias; pontos não decidem nada.`;
  if (casaSorteado !== "misto")
    return `No começo da partida o C.A.O.S. gira a roleta e sorteia o modo da mesa (nunca repete o da partida anterior): <b>Tabuleiro</b> (chegar na casa ${g}), <b>Pontos</b> (somar ${CASA_META_PONTOS[Math.max(2, Math.min(6, players.length || 2))]} pontos) ou <b>Joias</b> (as ${GEMS_TO_WIN} joias, valendo com até ${(GEM_CLUE_LIMIT[CURRENT_MODE] || 5) + CASA_JOIA_DICAS_EXTRA} dicas, no máximo ${JOIAS_POR_RODADA} por rodada).`;
  return players.length && players.length < GEMS_MIN_PLAYERS
    ? `Vence quem chegar primeiro na <b>casa ${g}</b>. Com menos de ${GEMS_MIN_PLAYERS} jogadores as joias são só troféu.`
    : `Vence quem chegar primeiro na <b>casa ${g}</b> — ou quem juntar as <b>${GEMS_TO_WIN} joias</b> antes.`;
}
function gemsEnabled() {
  return gemsAwarded();
}
function gemHolder(scorerIdx) {
  if (CURRENT_FORMAT === "equipe") {
    const p = players[scorerIdx];
    return p && teams[p.team] ? teams[p.team] : null;
  }
  return players[scorerIdx] || null;
}
function gemCapFor() {
  if (CURRENT_MODE !== "express") return 1;
  const n = (expressSelectedCategories && expressSelectedCategories.length) || 1;
  return Math.max(1, Math.floor(GEMS_TO_WIN / n));
}
function gemTotal(holder) {
  const g = holder && holder.gems ? holder.gems : {};
  return currentGemCategories().reduce((s, c) => s + (g[c] || 0), 0);
}
function gemCategoryFor(cardCategory) {
  return !modoComAnimal() && cardCategory === "ANIMAL" ? "COISA" : cardCategory;
}
function awardGemIfEarned(scorerIdx, realCluesRevealed) {
  // 1.7.10.6 (JF: "vamos ser justos"): carta bônus também dá joia (antes não dava, e no Só Joias o duelo não valia nada)
  if (!gemsEnabled() || !currentCard) return null;
  const cat = gemCategoryFor(currentCard.category);
  if (!currentGemCategories().includes(cat)) return null;
  const limit = gemClueLimit();
  if (!limit || realCluesRevealed > limit) return null;
  const holder = gemHolder(scorerIdx);
  if (!holder) return null;
  holder.gems = holder.gems || {};
  if ((holder.gems[cat] || 0) >= gemCapFor()) return null;
  // chave da trava e do vencedor: a equipe, ou o id do jogador (1.7.7.1; antes era a posição)
  const key = CURRENT_FORMAT === "equipe" ? players[scorerIdx].team : players[scorerIdx].id;
  if (joiasComTrava() && (joiasRodada[String(key)] || 0) >= JOIAS_POR_RODADA) {
    joiasTravaAvisar(scorerIdx);
    return null;
  }
  holder.gems[cat] = (holder.gems[cat] || 0) + 1;
  if (joiasComTrava()) joiasRodada[String(key)] = (joiasRodada[String(key)] || 0) + 1;
  const total = gemTotal(holder);
  if (total >= GEMS_TO_WIN && gemsCountForWin() && !gemWinner)
    gemWinner = { kind: CURRENT_FORMAT === "equipe" ? "team" : "player", id: key };
  return { cat, count: holder.gems[cat], total, key, trofeu: !gemsCountForWin() };
}
function palpiteEnabled() {
  return PALPITE_MODES_OK.includes(CURRENT_MODE);
}
function palpiteParticipants() {
  return CURRENT_FORMAT === "equipe" ? teamOrder.length : players.length;
}
function palpiteAvailable() {
  if (CURRENT_MODE === "corrida" && corridaRelampago()) return true; // relâmpago: qualquer um bate na mesa
  return palpiteEnabled() && palpiteParticipants() >= 3;
}
function palpiteKeyOf(playerIdx) {
  const p = players[playerIdx];
  if (!p) return null;
  return CURRENT_FORMAT === "equipe" ? p.team : p.id;
}
function palpiteCount(key) {
  return (key !== null && key !== void 0 && palpiteHolders[key]) || 0;
}
function grantPalpite(playerIdx) {
  if (!palpiteAvailable()) return "indisponivel";
  const key = palpiteKeyOf(playerIdx);
  if (key === null) return "indisponivel";
  if (palpiteCount(key) >= 1) return "fominha";
  if (palpiteStock <= 0) return "sem-estoque";
  palpiteStock--;
  palpiteHolders[key] = palpiteCount(key) + 1;
  return "ganhou";
}
function consumePalpite(key) {
  if (CURRENT_MODE === "corrida" && corridaRelampago()) return true; // bater na mesa não gasta ficha
  if (palpiteCount(key) <= 0) return false;
  palpiteHolders[key]--;
  if (palpiteHolders[key] <= 0) delete palpiteHolders[key];
  palpiteStock++;
  return true;
}
function palpiteEligibleHolders() {
  if (!palpiteAvailable() || !currentCard) return [];
  // Corrida no relâmpago (Hardcore / Juízo Final): todo mundo menos o Mestre pode bater na mesa (no duelo, os dois)
  if (CURRENT_MODE === "corrida" && corridaRelampago())
    return players
      .filter((p, i) => i !== mestreIndex && corridaPodeResponder(i) && !(CURRENT_FORMAT === "equipe" && players[mestreIndex] && p.team === players[mestreIndex].team))
      .map((p) => p.id);
  const blocked = new Set([palpiteKeyOf(mestreIndex), palpiteKeyOf(responderIndex)]);
  let keys = Object.keys(palpiteHolders).filter((k) => palpiteHolders[k] > 0 && !blocked.has(k));
  // 1.7.10.6.1 (JF: "perdi de graça pro Henrique"): no duelo da carta bônus a ficha vale, mas só entre os dois
  // duelistas: quem tem a ficha rouba a tentativa do outro. O resto da mesa não entra no duelo.
  if (currentCard.isBonus) {
    const duelistas = [palpiteKeyOf(currentCard.bonusLanderPlayerIdx), palpiteKeyOf(currentCard.bonusOpponentPlayerIdx)].filter(Boolean);
    return keys.filter((k) => duelistas.includes(k));
  }
  return keys;
}
function palpiteEligibleScorers() {
  const keys = palpiteEligibleHolders();
  if (CURRENT_MODE === "corrida" && corridaRelampago()) return keys.map((k) => jogadorIdxPorId(k)).filter((i) => i >= 0); // ids de jogador
  if (CURRENT_FORMAT === "equipe") return players.map((p, i) => i).filter((i) => keys.includes(players[i].team));
  return keys.map((k) => jogadorIdxPorId(k)).filter((i) => i >= 0);
}
// 1.7.10.5 (pedido do JF) · Palpitar agora: quem tem a ficha toca no PRÓPRIO aparelho enquanto a dica está aberta
// e "rouba" a tentativa. O Mestre passa a julgar o palpite dessa pessoa (acertou/errou) no lugar de quem estava na
// vez. Um por vez: o primeiro toque que chega no host vale; os outros esperam o veredito. Errou: a ficha volta pro
// banco e a vez normal segue com a mesma dica aberta (o relógio não reinicia).
let palpiteVez = null; // { key, dica, carta }
function palpiteVezAtual() {
  if (!palpiteVez || palpiteVez.dica !== pendingIndex || palpiteVez.carta !== cartaSeq) return null;
  return palpiteEligibleHolders().includes(palpiteVez.key) ? palpiteVez : null;
}
function palpitarAgora(key) {
  if (pendingIndex === null || gameEnded || !currentCard) return;
  const item = currentCard.clues[pendingIndex];
  if (!item || item.type !== "clue" || !palpiteEligibleHolders().includes(key) || palpiteVezAtual()) return;
  palpiteVez = { key, dica: pendingIndex, carta: cartaSeq };
  const d = entityDisplay(key);
  caosLog("palpite", `${d.name} tocou em Palpitar agora (dica ${pendingIndex + 1})`);
  // sem balão: a área de julgamento do Mestre já troca pro palpite (JF: o host não pode virar live de notificação)
  playSfx("pick");
  render();
  redeAvisarJa();
}
// 1.7.10.6 (relato do JF: "demorava muito pra aparecer que alguém pediu a dica"): pedido de dica e Palpitar agora
// não mexem na revisão da partida, então só chegavam nos outros dispositivos na batida de 4 s. Agora vão na hora.
function redeAvisarJa() {
  try {
    if (typeof rede !== "undefined" && rede && rede.papel === "host" && typeof redeHostPublicar === "function") redeHostPublicar(true);
  } catch (e) {}
}
// 1.7.10.5 (pedido do JF) · Pedir dica de qualquer aparelho: quem está na vez toca no número e o Mestre recebe o
// pedido em destaque (quem abre continua sendo o Mestre, regra da 1.7.9.6). Agiliza com Mestre distraído.
let pedidoDica = null; // { idx, por, carta }
let dicaForcarIdx = null; // 1.7.10.5.3: número que o Mestre segurou pra abrir sem pedido (espera a confirmação)
function pedidoDicaAtual() {
  if (!pedidoDica || pedidoDica.carta !== cartaSeq || pendingIndex !== null || cardState !== "revealed") return null;
  if (revealedOrder.some((r) => r.index === pedidoDica.idx)) return null;
  return pedidoDica;
}
function pedirDica(idx) {
  if (cardState !== "revealed" || pendingIndex !== null || gameEnded || !currentCard) return;
  if (idx < 0 || idx >= currentCard.clues.length || revealedOrder.some((r) => r.index === idx)) return;
  pedidoDica = { idx, por: jogadorIdDe(responderIndex), carta: cartaSeq };
  caosLog("dica", `${(players[responderIndex] || {}).name} pediu a dica ${idx + 1}`);
  // 2.0.9.9.4 (relato do JF, partida online com o pessoal, 01/01/2027: "o pessoal escolhia uma dica, mas a dica não
  // aparecia e acabava perdendo tempo"; JF escolheu "abre na hora"): o pedido de quem está na vez abre a dica direto
  // pra todo mundo, sem esperar o Mestre confirmar. O Mestre só lê em voz alta.
  if (typeof chooseClue === "function" && (typeof dicaPodeAbrir !== "function" || dicaPodeAbrir(idx))) {
    chooseClue(idx);
    redeAvisarJa();
    return;
  }
  playSfx("pick");
  render();
  redeAvisarJa();
}
function palpiteHit(key) {
  if (pendingIndex === null || gameEnded || !palpiteEligibleHolders().includes(key)) return;
  palpiteVez = null;
  const t = CURRENT_FORMAT === "equipe" ? teams[key] : null;
  const idx = t ? (t.members && t.members.length ? t.members[t.memberCursor % t.members.length] : null) : jogadorIdxPorId(key);
  if (idx === null || idx === void 0 || idx < 0) return;
  markCorrect(idx);
}
function palpiteMiss(key) {
  if (pendingIndex === null || gameEnded || !palpiteEligibleHolders().includes(key)) return;
  palpiteVez = null;
  if (CURRENT_MODE === "corrida" && corridaRelampago()) return corridaRelampagoErrou(key);
  consumePalpite(key);
  const d = entityDisplay(key);
  showToastMessage(`🃏 ${d.name} errou o palpite — sem penalidade, a ficha voltou pro estoque.`, null, true);
  render();
  saveGameState();
}
function deckLimiteModo() {
  return DECK_LIMITE[CURRENT_MODE] || 400;
}
function buildHardcoreClueSet(shuffledClues) {
  const reals = shuffledClues.filter((c) => c.type === "clue");
  const specials = shuffledClues.filter((c) => c.type === "special");
  const specialCount = Math.min(specials.length, sorteioRegra() < 0.5 ? 1 : 2);
  const chosenSpecials = shuffle(specials).slice(0, specialCount);
  const chosenReals = shuffle(reals).slice(0, 10 - chosenSpecials.length);
  return shuffle([...chosenReals, ...chosenSpecials]);
}
// Corrida contra o Tempo: sem tabuleiro, as especiais de casa saem ("Avance/Volte N casas", "Escolha um jogador…").
// Ficam "Perca sua vez" e o palpite (que na Corrida é o "Rouba a vez"). 10 dicas, 1 ou 2 especiais (≥ 8 normais).
function especialDeCasa(item) {
  return !!item && item.type === "special" && /casa|escolha um jogador/i.test(item.text || "");
}
function buildCorridaClueSet(shuffledClues) {
  // Hardcore: as dicas abrem sozinhas, então sem especiais (só dica de verdade)
  if (corridaHardcore) return shuffle(shuffledClues.filter((c) => c.type === "clue")).slice(0, 10);
  return buildHardcoreClueSet(
    shuffledClues.filter((c) => !especialDeCasa(c)).map((c) => (c.type === "special" && isWildcardSpecial(c.text) ? { ...c, text: "Rouba a vez" } : c)),
  );
}
function isJfPlayer(p) {
  return !!p && isJfName(p.name);
}
function specialIsVoid(item) {
  if (!item || item.type !== "special" || CURRENT_MODE === "express") return false;
  if (isWildcardSpecial(item.text)) {
    const e = revealedOrder.find((r) => r.index === pendingIndex);
    return !(e && (e.palpiteResult === "ganhou" || e.palpiteResult === "fominha"));
  }
  return false;
}
// 25/10/2026 (pedido do JF): quem tirou a especial "palpite a qualquer hora" está na vez — pode responder a
// carta agora (com as dicas já abertas) em vez de só passar. Vale nos modos de tabuleiro e com pelo menos uma
// dica aberta pra chutar. (Express/Corrida têm fluxo próprio de especial; aqui fica de fora.)
function palpitePodeResponderNaVez() {
  if (pendingIndex === null || cardState !== "revealed" || !currentCard) return false;
  if (CURRENT_MODE === "express" || CURRENT_MODE === "corrida" || currentCard.isBonus) return false;
  const item = currentCard.clues[pendingIndex];
  if (!item || item.type !== "special" || !isWildcardSpecial(item.text) || specialIsVoid(item)) return false;
  return revealedOrder.some((r) => r.item && r.item.type === "clue");
}
function expressTimes() {
  return EXPRESS_TIMES[expressFlavor === "hardcore" ? "hardcore" : "classico"];
}
function expressPoints(realRevealed) {
  return Math.max(1, Math.min(10, 11 - realRevealed));
}
function applySpecialMove(targetIdx, amount) {
  if (gameEnded) return;
  if (players[targetIdx] && targetIdx !== responderIndex) caosMesaAlvo(responderIndex, targetIdx, amount);
  if (players[targetIdx] && targetIdx !== responderIndex && players[responderIndex] && amount) players[responderIndex].apoiosPartida = (players[responderIndex].apoiosPartida || 0) + 1; // Duende Ajudante
  if (players[targetIdx] && amount) {
    vibrar(amount > 0 ? "avanca" : "volta");
    fxFloat(
      `${amount > 0 ? "⬆️ +" : "⬇️ "}${amount} ${movePorPontos() ? (Math.abs(amount) === 1 ? "ponto" : "pontos") : Math.abs(amount) === 1 ? "casa" : "casas"} · ${players[targetIdx].name}`,
      amount > 0 ? "#60a5fa" : "#f87171",
    );
  }
  if (CURRENT_FORMAT === "equipe" && players[targetIdx]) {
    return applyTeamSpecialMove(players[targetIdx].team, amount, false);
  }
  if (!players[targetIdx]) return;
  const p = players[targetIdx];
  if (movePorPontos()) moveMudarPontos(p, amount); // 2.0.9.9.5: no modo pontos, casa vira ponto
  else p.position = Math.max(0, Math.min(Math.max(WINNING_SCORE, p.position), p.position + amount));
  renderMiniScoreboard();
  renderScoreboard();
  if (victoryReached() && !ultimaRodadaAtiva()) {
    saveGameState();
    endGame();
    return;
  }
  maybeShowMoveSpecialFlavor(p.name, amount, targetIdx !== responderIndex);
  afterMoveSpecial();
}
// 1.7.10.6 (até 10 jogadores, 5 equipes): quantas equipes dá pra formar com n jogadores, todas do mesmo tamanho e
// com pelo menos 2 em cada (4 → 2 · 6 → 2 ou 3 · 8 → 2 ou 4 · 9 → 3 · 10 → 2 ou 5)
function equipeQuantidadesValidas(n) {
  const max = Object.keys(TEAM_INFO).length;
  const ok = [];
  for (let k = 2; k <= max; k++) if (n % k === 0 && n / k >= 2) ok.push(k);
  return ok;
}
function isValidEquipeCount(n) {
  return equipeQuantidadesValidas(n).length > 0;
}
function hasEnoughPlayersForFormat() {
  return CURRENT_FORMAT === "equipe" ? isValidEquipeCount(players.length) : players.length >= MIN_PLAYERS;
}
function sanitizePlayerColor(name, color) {
  const solids = PLAYER_COLORS.filter((c) => c !== "RGB" && !GRADIENTS[c]);
  const used = new Set(players.map((p) => p.color));
  const pick = () => {
    const free = solids.filter((c) => !used.has(c));
    const pool = free.length ? free : solids;
    return pool[Math.floor(Math.random() * pool.length)];
  };
  let final = color || pick(); // 06/11/2026: nome conhecido sem dono confirmado não ganha a cor exclusiva
  if (isJfName(name) && !used.has("RGB")) final = "RGB";
  else if (isAnneName(name) && !used.has("GRAD_PRINCESA")) final = "GRAD_PRINCESA";
  else if (isEnigmaName(name) && !used.has("GRAD_ONYX")) final = "GRAD_ONYX";
  else if (presenteDe(name) && !used.has(presenteDe(name).cor)) final = presenteDe(name).cor;
  else if (final === "RGB" || final === "GRAD_PRINCESA" || (PRESENTES.some((p) => p.cor === final) && !(presenteDe(name) && presenteDe(name).cor === final))) final = pick();
  if (document.body.classList.contains("batata-mode") && (final === "RGB" || GRADIENTS[final]))
    final = isAnneName(name) && !used.has("#ff9ecd") ? "#ff9ecd" : pick();
  return final;
}
function sanitizePlayerAvatar(name, avatar) {
  const used = new Set(players.map((p) => p.avatar));
  if (isJfName(name) && !used.has("😎")) return "😎";
  if (isAnneName(name) && !used.has("👸")) return "👸";
  const meu = presenteEmojis(presenteDe(name));
  if (meu.length) {
    if (meu.includes(avatar) && !used.has(avatar)) return avatar;
    const livre = meu.find((e) => !used.has(e));
    if (livre) return livre;
  }
  if (AVATAR_EXCLUSIVE.includes(avatar) || !avatar) {
    const free = avatarsForMode().find((a) => !used.has(a) && !AVATAR_EXCLUSIVE.includes(a));
    return free || avatar;
  }
  return avatar;
}
function computeMvp() {
  const validHistory = history.filter((h) => typeof h.cluesUsed === "number" && h.playerName);
  if (validHistory.length === 0) return null;
  const byPlayer = {};
  validHistory.forEach((h) => {
    if (!byPlayer[h.playerName])
      byPlayer[h.playerName] = { color: h.playerColor, avatar: h.playerAvatar, totalPts: 0, count: 0 };
    byPlayer[h.playerName].totalPts += h.points;
    byPlayer[h.playerName].count += 1;
  });
  const ranked = Object.entries(byPlayer).map(([name, d]) => ({
    name,
    color: d.color,
    avatar: d.avatar,
    avg: d.totalPts / d.count,
  }));
  if (ranked.length === 0) return null;
  return ranked.reduce((a, b) => (a.avg > b.avg ? a : b));
}
function cardsForExpressCategory(cat) {
  return ADULT_CARDS.filter(
    (c) =>
      (c.category === cat || (cat === "COISA" && c.category === "ANIMAL")) &&
      (expressFlavor === "hardcore" || !c.soExpressHardcore),
  );
}
function jfPlayerIndex() {
  return players.findIndex((p) => isJfName(p.name));
}
function isEnigmaName(n) {
  return /^(o\s*)?enigmatico([^a-z]|$)/.test(nameKeyPlain(n));
}
// 1.7.7.8: cadeado no placar pra quem já levou as 2 joias desta rodada (a trava fica visível, não é surpresa).
function joiasTravaBadge(key) {
  if (!joiasComTrava() || (joiasRodada[String(key)] || 0) < JOIAS_POR_RODADA) return "";
  return ` <span class="joia-trava" title="Já ganhou ${JOIAS_POR_RODADA} joias nesta rodada: a próxima só na rodada que vem" aria-label="joias desta rodada completas">🔒</span>`;
}
// 1.7.9.8 (ideia do JF): cada joia tem o seu formato, além da cor, e elas aparecem sempre em
// ordem alfabética (Ano, Coisa, Lugar, Pessoa; no Júnior, Animal, Coisa, Lugar, Pessoa).
const JOIA_FORMA = { ANO: "hexágono", COISA: "esmeralda", LUGAR: "losango", PESSOA: "redonda", ANIMAL: "triângulo" };
function joiasEmOrdem(cats) {
  return cats.slice().sort((a, b) => GEM_INFO[a].name.localeCompare(GEM_INFO[b].name, "pt-BR"));
}
function joiaHtml(cat, cls, txt) {
  const i = GEM_INFO[cat];
  if (!i) return "";
  return `<span class="joia-f jf-${cat}${cls ? " " + cls : ""}" style="--gc:${i.color}" title="Joia de ${i.name} (${JOIA_FORMA[cat] || "joia"})">${txt === undefined ? i.letter : txt}</span>`;
}
function gemBadgesHtml(holder) {
  const g = holder && holder.gems ? holder.gems : null;
  if (!g) return "";
  return joiasEmOrdem(currentGemCategories())
    .filter((c) => g[c] > 0)
    .map((c) => ` <span class="gem">${joiaHtml(c, "joia-mini")}${g[c] > 1 ? "×" + g[c] : ""}</span>`)
    .join("");
}
// 1.7.10.5 (pedido do JF): selo amarelo (a cor da ficha no Perfil de mesa) em quem tem ficha de palpite
function palpiteBadge(key) {
  const n = palpiteCount(key);
  return n > 0 ? ` <span class="selo-palpite" title="Tem ficha de ${CURRENT_MODE === "corrida" ? "Rouba a vez" : "palpite a qualquer hora"}">🃏${n > 1 ? "×" + n : ""}</span>` : "";
}
function buildPalpiteBoxHtml() {
  // 1.7.10.5: no online, quem tem aparelho próprio na sala usa o botão Palpitar agora lá (sai daqui)
  const keys = palpiteEligibleHolders().filter(
    (k) =>
      CURRENT_FORMAT === "equipe" ||
      typeof rede === "undefined" || !rede || rede.papel !== "host" || redeNoHost(k) || !redeOnline(rede.assentos[k]),
  );
  if (keys.length === 0) return "";
  const rows = keys
    .map((k) => {
      const d = entityDisplay(k);
      const n = palpiteCount(k);
      return `<div class="palpite-row"><span>🃏 ${playerNameHtml(d.name, d.color, d.avatar)}${n > 1 ? " ×" + n : ""}</span><span><button class="btn-correct palpite-hit" data-key="${k}">✓ Acertou</button> <button class="btn-wrong palpite-miss" data-key="${k}">✕ Errou</button></span></div>`;
    })
    .join("");
  if (CURRENT_MODE === "corrida" && corridaRelampago())
    return `<div class="palpite-box cr-quem-bateu"><div class="palpite-title">✋ Quem bateu na mesa primeiro?</div>${rows}</div>`;
  return `<div class="palpite-box"><div class="palpite-title">🃏 Alguém usou ${CURRENT_MODE === "corrida" ? "o Rouba a vez" : "o palpite a qualquer hora"}? (fichas no estoque: ${palpiteStock})</div>${rows}</div>`;
}


// C.A.O.S. 4.2 (relato da partida online: nick sexual passou): nome de jogador com termo sexual ou palavrão é
// recusado com aviso neutro. Confere sem acento, com troca de número por letra (p1k4) e letra repetida (piikaa).
// Exceção pedida pelo JF: "Carro Pika" (o nick do Henrique), só esse nome exato.
const NOME_EXCECOES = ["carro pika"];
const NOME_PROIBIDO_PALAVRA =
  /^(pica|picas|picao|picudo|picuda|pika|pikas|pikao|pikudo|pikuda|piroca|pirocao|pirocudo|rola|rolas|rolao|pau(zao|zudo)|cu|cus|cuzao|cuzinho|puta|putas|puto|putinha|putaria|foda|fodas|fode|foder|fodeu|fudendo|fuder|porra|caralho|caralhos|krl|crl|buceta|boceta|bct|xoxota|xereca|xota|xana|xavasca|perereca|grelo|siririca|punheta|bronha|boquete|gozo|gozar|gozei|gozada|tesao|tesuda|tesudo|sexo|sexy|sexual|transa|transar|anal|penis|vagina|porno|pornô|nude|nudes|xvideos|safada|safado|vadia|vagabunda|piranha|rapariga|prostituta|bundao|rabuda|peitao|peituda|mamada|chupa|chupada|chupeta|pinto|pintao|pintudo|bilau|binga|benga|jeba|cacete|caceta|trolha)$/;
const NOME_PROIBIDO_TRECHO = /(piroc|bucet|bocet|xoxot|xerec|punhet|siriric|boquet|caralh|putari|porno|xvideo|pornhub|onlyfans|chupaper|chupapic|mamapic|pikaz|picaz)/;
function nomeNormalizarFiltro(n) {
  return String(n || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t")
    .replace(/@/g, "a").replace(/\$/g, "s").replace(/!/g, "i")
    .replace(/[^a-z\s]/g, " ")
    .replace(/(.)\1+/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
function nomeImproprio(n) {
  const base = String(n || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  if (NOME_EXCECOES.includes(base)) return false;
  const t = nomeNormalizarFiltro(n);
  if (!t) return false;
  const palavras = t.split(" ");
  // a palavra sozinha ("Pika"), e também colada no resto ("CarroPika" vira "carro pika" só se tiver espaço)
  if (palavras.some((w) => NOME_PROIBIDO_PALAVRA.test(w) || NOME_PROIBIDO_PALAVRA.test(w.replace(/(.)\1+/g, "$1")))) return true;
  return NOME_PROIBIDO_TRECHO.test(t.replace(/ /g, ""));
}
function equipeDicaTxt() {
  return "Dá certo com: 4 (2 equipes), 6 (2 ou 3), 8 (2 ou 4), 9 (3) e 10 (2 ou 5).";
}
