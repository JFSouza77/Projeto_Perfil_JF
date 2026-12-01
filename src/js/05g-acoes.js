/* ----------------------------------------------------------------------
 * 5g. AÇÕES E EVENTOS (1.7.8 · Actions and Events Update, Parte 1)
 * Toda jogada que muda a partida é uma AÇÃO com nome: sacar carta, virar, escolher número,
 * Acertou, Errou, Pulou, Absurdo, palpite, instrução especial, pausar, encerrar…
 *
 *  · FRONTEIRA: as funções do motor que os botões chamam ganham uma "casca" (como a espinha
 *    faz com o C.A.O.S.). A chamada de fora (o toque, o relógio) vira uma ação registrada;
 *    o que o motor chama por dentro não conta de novo. O jogo não muda: a casca só observa.
 *  · REVISÃO: cada ação que mudou o estado da partida sobe a revisão (partidaRevisao). Ação que
 *    não mudou nada (botão tocado fora de hora) não sobe.
 *  · LOG: as últimas ações ficam no save (acoesLog), com quem era Mestre e quem estava na vez,
 *    pelo id. É a base do "desfazer", do replay e da rede.
 *  · COMANDO: dispatchAction({ type, data, commandId, matchId, expectedRevision, actorId }) é a
 *    porta que a rede vai usar (1.7.9). Ela confere a partida, a revisão esperada, se o comando
 *    já foi aplicado (commandId repetido não aplica duas vezes) e se a ação cabe agora.
 *    Na 1.7.9 quem diz o actorId é a sessão do servidor, nunca o próprio aparelho.
 * ---------------------------------------------------------------------- */
const ACOES = {
  sacarCarta: { fn: "drawHidden", pode: () => acoesEmJogo() && cardState === "none" },
  virarCarta: { fn: "flipCard", pode: () => acoesEmJogo() && cardState === "hidden" },
  roletaCategoria: { fn: "startCategoryRoulette", pode: () => acoesEmJogo() && cardState === "hidden" && roletaCarta !== currentCard },
  escolherDica: { fn: "chooseClue", pode: (idx, forcar) => acoesEmJogo() && acoesDicaLivre(idx) && (typeof dicaPodeAbrir !== "function" || dicaPodeAbrir(idx, forcar)) },
  acertou: { fn: "markCorrect", pode: (idx) => acoesComDica() && (idx === undefined || !!players[idx]) },
  errou: { fn: "markWrong", pode: (tipo) => acoesComDica() && [undefined, null, "pular", "absurdo"].includes(tipo) },
  palpiteAcertou: { fn: "palpiteHit", pode: () => acoesComDica() },
  palpiteErrou: { fn: "palpiteMiss", pode: () => acoesComDica() },
  // 1.7.10.5: quem tem a ficha reivindica a tentativa no próprio aparelho; quem está na vez pede a dica
  palpitarAgora: { fn: "palpitarAgora", pode: (k) => acoesComDica() && palpiteEligibleHolders().includes(k) && !palpiteVezAtual() },
  pedirDica: { fn: "pedirDica", pode: (idx) => acoesEmJogo() && cardState === "revealed" && pendingIndex === null && acoesDicaLivre(idx) },
  especialSeguir: { fn: "continueAfterSpecial", pode: () => acoesComDica() },
  especialPerdeVez: { fn: "loseTurnAfterSpecial", pode: () => acoesComDica() },
  acertouNaVez: { fn: "acertarNaVezAposEspecial", pode: () => acoesComDica() && palpitePodeResponderNaVez() },
  // 1.7.9: mover só com a especial de mover aberta, o valor dela e um alvo permitido (antes: qualquer
  // jogador e qualquer valor, a qualquer hora)
  moverJogador: { fn: "applySpecialMove", pode: (alvo, n) => acoesMovimentoValido(alvo, n) },
  moverEquipe: { fn: "applyTeamSpecialMove", pode: (eq, n) => acoesMovimentoEquipeValido(eq, n) },
  bonusAdversario: { fn: "chooseBonusOpponent", pode: () => acoesEmJogo() && bonusFase() === "adversario" },
  bonusMestre: { fn: "chooseBonusMestre", pode: () => acoesEmJogo() && bonusFase() === "mestre" },
  // 1.7.9: a mesma regra da tela (até a 5ª dica, no máximo 2 seguidos); o "reembaralhar" saiu de vez
  descartarCarta: { fn: "discardAndDraw", pode: () => podeDescartarCarta() },
  // 1.7.9.10: a ação é a desistência de verdade (antes era só o pedido, e a confirmação da janela mudava
  // a partida fora da porta: sem revisão, sem registro). O botão continua pedindo confirmação antes.
  desistirCarta: { fn: "desistirCarta", pode: () => podeDesistirCarta() },
  expressPassar: { fn: "expressPass", pode: () => acoesEmJogo() && CURRENT_MODE === "express" },
  expressPular: { fn: "expressSkip", pode: () => acoesEmJogo() && CURRENT_MODE === "express" },
  expressInverter: { fn: "expressReverse", pode: () => acoesEmJogo() && CURRENT_MODE === "express" },
  expressMirar: { fn: "openExpressTargetPopup", pode: (tipo) => acoesComDica() && CURRENT_MODE === "express" && (tipo === "steal" || tipo === "block") },
  expressAlvo: { fn: "resolveExpressTarget", pode: (idx) => acoesEmJogo() && CURRENT_MODE === "express" && !!expressTargetAction && !!players[idx] },
  // 1.7.9: o fim do tempo da carta no Express e a saída de um jogador pelo ADM mudavam a partida fora
  // de uma ação (sem revisão, sem aviso pro telão/rede). Agora são ações. Quem pode mandar cada uma
  // (só o aparelho que hospeda, só o ADM) é a 1.7.9 que confere, pela sessão.
  expressCartaPerdida: { fn: "expressCardLost", pode: () => acoesEmJogo() && CURRENT_MODE === "express" && cardState === "revealed" && !!cardEndAt && cardSecondsLeft() <= 0 },
  admRemover: { fn: "admRemoverJogador", pode: (r) => acoesEmJogo() && CURRENT_FORMAT !== "equipe" && !!players[r] && players.length > 2 },
  tempoAcabou: { fn: "onTimerExpired", pode: () => acoesEmJogo() },
  // 1.7.10.6 · Corrida: Lojinha de Sobrevivência (comprar no intervalo, usar o item guardado na carta)
  corridaComprar: { fn: "corridaComprar", pode: (item, id) => acoesEmJogo() && corridaPodeComprar(item, id) },
  corridaUsar: { fn: "corridaUsar", pode: (item, id) => acoesEmJogo() && corridaPodeUsar(item, id) },
  corridaProxima: { fn: "corridaRelampagoProxima", pode: () => acoesComDica() && CURRENT_MODE === "corrida" && corridaRelampago() },
  // 1.7.10.6 · Modo C.A.O.S. (quem pode mandar cada um, a rede confere em mcPodeComandar)
  mcPalpitar: { fn: "mcPalpitar", pode: (id) => mcPodePalpitar(id) },
  // 2.0.7: Perfil às Cegas (05q2)
  cgDica: { fn: "cgDica", pode: (id, n) => cgPodeDica(id, n) },
  cgChutar: { fn: "cgChutar", pode: (id, txt) => cgPodeChutar(id, txt) },
  cgPassar: { fn: "cgPassar", pode: (id) => cgPodeDecidir(id) },
  cgContestar: { fn: "cgContestar", pode: (id) => cgPodeContestar(id) },
  cgVotar: { fn: "cgVotar", pode: (id, sim) => cgPodeVotar(id, sim) },
  // 2.0.9.3: a lojinha do Às Cegas (comprar e usar; a rede confere que é a própria pessoa em cgPodeComandar)
  cgComprar: { fn: "cgComprar", pode: (id, item) => cgPodeComprar(id, item) },
  cgUsar: { fn: "cgUsar", pode: (id, item) => cgPodeUsar(id, item) },
  mcVeredito: { fn: "mcVeredito", pode: (ok) => mcPodeVeredito() && typeof ok === "boolean" },
  mcDesfib: { fn: "mcUsarDesfib", pode: (id) => mcAtivo() && mc.fase === "desfibOferta" && !!mc.desfib && !!mc.desfib.oferta && mc.desfib.oferta.includes(id) },
  mcBatataPassar: { fn: "mcBatataPassar", pode: (id) => mcPodeBatata(id) },
  mcBatataSegurar: { fn: "mcBatataSegurar", pode: (id) => mcPodeBatata(id) },
  mcDesafioBater: { fn: "mcDesafioBater", pode: (id) => mcAtivo() && mc.fase === "desafio" && !!mc.desafio && mc.desafio.com === id && !mc.desafio.buzz },
  mcDesafioVeredito: { fn: "mcDesafioVeredito", pode: (ok) => mcAtivo() && mc.fase === "desafio" && !!mc.desafio && !!mc.desafio.buzz && typeof ok === "boolean" },
  mcDuelo: { fn: "mcDueloEscolher", pode: (id, v) => mcPodeEscolherDuelo(id, v) },
  mcBonusBater: { fn: "mcBonusBater", pode: (id) => mcPodeBonusBater(id) }, // 1.8: Rodada Bônus
  mcBonusVeredito: { fn: "mcBonusVeredito", pode: (ok) => mcAtivo() && mc.fase === "bonus" && !!mc.bonus && !!mc.bonus.buzz && typeof ok === "boolean" },
  mcDueloTipo: { fn: "mcDueloTipoEscolher", pode: (id, t) => mcPodeEscolherTipo(id, t) }, // 1.8: o desafiado escolhe o duelo
  mcRevanche: { fn: "mcRevanche", pode: (id) => mcPodeRevanche(id) },
  mcUsar: { fn: "mcUsar", pode: (item, id, alvo) => mcPodeUsar(item, id, alvo) },
  mcMaoLeve: { fn: "mcMaoLeve", pode: (id, alvo) => mcPodeMaoLeve(id, alvo) },
  mcComprar: { fn: "mcComprar", pode: (item, id) => mcPodeComprar(item, id) },
  mcPinata: { fn: "mcPinata", pode: (id, txt) => mcPodePinata(id, txt) },
  // 1.7.10.6 · Peça ao C.A.O.S.: preferência pessoal (falar mais/menos, humor leve/ácido); não muda regra
  pedirCaos: { fn: "pedirCaos", pode: (id, campo, valor) => !!jogadorPorId(id) && ((campo === "fala" && [-1, 0, 1].includes(valor)) || (campo === "humor" && [null, "leve", "acido"].includes(valor))) },
  pausar: { fn: "pauseGame", pode: () => acoesEmJogo() },
  continuar: { fn: "resumeGame", pode: () => starterChosen && !gameEnded },
  encerrar: { fn: "endGame", pode: () => acoesEmJogo() },
  desfazer: { fn: "desfazerUltimo", pode: () => acoesEmJogo() && !!desfazerOferta },
};
const ACOES_LOG_MAX = 300;
const ACOES_COMANDOS_MAX = 200;
let partidaRevisao = 0;
let acoesLog = [];
let acoesComandosVistos = [];
let acoesProfundidade = 0;
let acoesOrigemAtual = null; // "comando" quando a ação veio do dispatchAction
let acoesComandoAtual = null; // commandId do comando em andamento (vai pro log)
let acoesInstaladas = false;
const ACOES_POR_FN = {};
Object.keys(ACOES).forEach((t) => (ACOES_POR_FN[ACOES[t].fn] = t));

function acoesEmJogo() {
  return starterChosen && !gameEnded;
}
function acoesComDica() {
  return acoesEmJogo() && cardState === "revealed" && pendingIndex !== null;
}
// Texto (minúsculo) da especial aberta agora, ou "" se a dica pendente não é especial.
function acoesEspecialTxt() {
  if (!acoesComDica() || !currentCard) return "";
  const it = currentCard.clues[pendingIndex];
  return it && it.type === "special" ? String(it.text).toLowerCase() : "";
}
// Regras únicas do descarte e do desistir: a tela mostra o botão e a porta das ações aceita o
// comando pela MESMA conta (antes a porta aceitava qualquer descarte com a partida rolando).
function podeDescartarCarta() {
  if (!acoesEmJogo() || cardState !== "revealed" || !currentCard) return false;
  const reais = revealedOrder.filter((r) => r.item.type === "clue").length;
  // no Express a 1ª dica abre sozinha: o descarte vale com a dica na tela
  const expressPode = CURRENT_MODE === "express" && pendingIndex !== null && !expressAskWho && !expressWhoFreeze;
  return (pendingIndex === null || expressPode) && reais <= 5 && consecutiveDiscards < 2;
}
function podeDesistirCarta() {
  return acoesEmJogo() && CURRENT_MODE !== "express" && cardState === "revealed" && !!currentCard && pendingIndex === null && revealedOrder.length >= 1;
}
// Mover casas: só com a especial de mover aberta, no valor dela e com um alvo que a tela ofereceria.
function acoesMovimento() {
  const t = acoesEspecialTxt();
  if (!t || CURRENT_MODE === "express") return null;
  if (t.includes("avance 1 casa")) return { n: 1, escolha: false };
  if (t.includes("avance 2 casas") && !t.includes("escolha")) return { n: 2, escolha: false };
  if (t.includes("volte 2 casas") && !t.includes("escolha")) return { n: -2, escolha: false };
  if (t.includes("volte 3 casas")) return { n: -3, escolha: false };
  if (t.includes("escolha um jogador")) return { n: t.includes("avançar") ? 2 : -2, escolha: true };
  return null;
}
function acoesMovimentoValido(alvo, n) {
  const m = acoesMovimento();
  if (!m || !Number.isInteger(alvo) || !players[alvo] || n !== m.n) return false;
  if (!m.escolha) return alvo === responderIndex;
  return CURRENT_FORMAT !== "equipe" && alvo !== responderIndex;
}
function acoesMovimentoEquipeValido(eq, n) {
  const m = acoesMovimento();
  if (!m || !m.escolha || CURRENT_FORMAT !== "equipe" || n !== m.n || !teams || !teams[eq]) return false;
  return eq !== (players[responderIndex] && players[responderIndex].team);
}
function acoesDicaLivre(idx) {
  return (
    cardState === "revealed" &&
    pendingIndex === null &&
    !!currentCard &&
    Number.isInteger(idx) &&
    idx >= 0 &&
    idx < currentCard.clues.length &&
    !revealedOrder.some((r) => r.index === idx)
  );
}
// Só dados simples vão pro log (números, textos curtos, null).
function acoesDados(args) {
  // objeto (ex.: o evento do clique, quando a função é ligada direto no botão) não é dado da ação
  return Array.prototype.slice.call(args, 0, 4).map((v) =>
    v === undefined || v === null || typeof v === "object" || typeof v === "function"
      ? null
      : typeof v === "number" || typeof v === "boolean"
        ? v
        : String(v).slice(0, 24),
  );
}
function acoesOrigem() {
  if (acoesOrigemAtual) return acoesOrigemAtual;
  try {
    const ev = window.event;
    if (ev && ev.isTrusted && /^(click|keydown|keyup|pointerup|touchend)$/.test(ev.type)) return "toque";
  } catch (e) {}
  return "sistema";
}
function acoesRegistrar(tipo, args, origem) {
  partidaRevisao++;
  acoesLog.push({
    r: partidaRevisao,
    a: tipo,
    d: acoesDados(args),
    o: origem,
    m: jogadorIdDe(mestreIndex),
    v: jogadorIdDe(responderIndex),
    t: caosPartidaInicioAt ? Math.max(0, Date.now() - caosPartidaInicioAt) : 0,
    c: acoesComandoAtual, // 1.7.9: id do comando que pediu (null = toque neste aparelho ou o próprio jogo)
  });
  if (acoesLog.length > ACOES_LOG_MAX) acoesLog.splice(0, acoesLog.length - ACOES_LOG_MAX);
  if (typeof acoesAvisar === "function") acoesAvisar(acoesLog[acoesLog.length - 1]);
}
// O que conta como "a partida mudou": a foto da espinha mais a pausa (1.7.9: pausar e voltar
// não mudavam a foto, então não subiam a revisão nem avisavam o telão).
function acoesFoto() {
  return caosEspinhaFoto() + (typeof pausedAt !== "undefined" && pausedAt ? "|pausada" : "") + acoesFotoModos();
}
// 1.7.10.6: o que muda nos modos novos sem mexer no placar (itens da Corrida, estado do Modo C.A.O.S.) também é jogada
function acoesFotoModos() {
  try {
    const pedidos = players.some((p) => p.pedeCaos) ? "|pc" + JSON.stringify(players.map((p) => p.pedeCaos || 0)) : "";
    if (pedidos && CURRENT_MODE !== "corrida" && CURRENT_MODE !== "caos" && CURRENT_MODE !== "cegas") return pedidos;
    if (CURRENT_MODE === "corrida")
      return pedidos + "|cr" + JSON.stringify([corridaItens, corridaEstoque, corridaPrecos, corridaCofrinho, corridaIma, corridaEscudo, corridaFolego, corridaCongelaMs > 0, Math.round(corridaCartaRestaMs / 1000)]);
    if (CURRENT_MODE === "caos" && typeof mcFoto === "function") return pedidos + "|mc" + mcFoto();
    if (CURRENT_MODE === "cegas" && typeof cgFoto === "function") return pedidos + "|cg" + cgFoto(); // 2.0.7
  } catch (e) {}
  return "";
}
// Casca de uma função do motor: só a chamada de fora conta como ação.
function acoesEnvolver(fnNome) {
  const orig = window[fnNome];
  if (typeof orig !== "function" || orig.__acao) return false;
  const tipo = ACOES_POR_FN[fnNome];
  const casca = function () {
    if (acoesProfundidade > 0) return orig.apply(this, arguments);
    const origem = acoesOrigem();
    const antes = acoesFoto();
    const fotoDesfazer = DESFAZER_TIPOS.includes(tipo) ? desfazerFotografar() : null;
    acoesProfundidade++;
    try {
      return orig.apply(this, arguments);
    } finally {
      acoesProfundidade--;
      try {
        if (antes !== acoesFoto()) {
          acoesRegistrar(tipo, arguments, origem);
          if (fotoDesfazer && !gameEnded) desfazerOferecer(tipo, arguments, fotoDesfazer);
          else if (tipo !== "desfazer") desfazerLimpar();
        }
      } catch (e) {}
    }
  };
  casca.__acao = true;
  try {
    window[fnNome] = casca;
  } catch (e) {
    return false;
  }
  return window[fnNome] === casca;
}
function acoesInstalar() {
  if (acoesInstaladas) return;
  let n = 0;
  Object.keys(ACOES).forEach((t) => acoesEnvolver(ACOES[t].fn) && n++);
  acoesInstaladas = true;
  try {
    caosLog("acoes", `fronteira de ações instalada em ${n} de ${Object.keys(ACOES).length} funções`);
  } catch (e) {}
}
// Partida nova: revisão e log do zero.
function acoesZerar() {
  partidaRevisao = 0;
  acoesLog = [];
  acoesComandosVistos = [];
}
function acoesRestaurar(state) {
  partidaRevisao = Number.isInteger(state.partidaRevisao) && state.partidaRevisao >= 0 ? state.partidaRevisao : 0;
  acoesLog = Array.isArray(state.acoesLog)
    ? state.acoesLog
        .filter((x) => x && typeof x === "object" && typeof x.a === "string" && ACOES[x.a] && Number.isInteger(x.r))
        .slice(-ACOES_LOG_MAX)
        .map((x) => ({
          r: x.r,
          a: x.a,
          d: Array.isArray(x.d) ? acoesDados(x.d) : [],
          o: x.o === "toque" || x.o === "comando" ? x.o : "sistema",
          m: jogadorIdValido(x.m) ? x.m : null,
          v: jogadorIdValido(x.v) ? x.v : null,
          t: typeof x.t === "number" && isFinite(x.t) ? x.t : 0,
          c: typeof x.c === "string" && x.c.length <= 64 ? x.c : null,
        }))
    : [];
  // 1.7.9: os comandos já aplicados vão no save. Antes a lista zerava ao recarregar e um comando
  // repetido podia ser aceito de novo na mesma partida.
  acoesComandosVistos = Array.isArray(state.acoesComandos)
    ? state.acoesComandos.filter((x) => typeof x === "string" && x && x.length <= 64).slice(-ACOES_COMANDOS_MAX)
    : [];
}
// A porta dos comandos (rede na 1.7.9; testes e ferramentas hoje).
function dispatchAction(cmd) {
  const c = cmd && typeof cmd === "object" ? cmd : {};
  const def = ACOES[c.type];
  if (!def) return { ok: false, motivo: "acao_desconhecida" };
  if (c.matchId !== undefined && c.matchId !== matchId) return { ok: false, motivo: "partida_errada", revisao: partidaRevisao };
  if (c.commandId !== undefined) {
    if (typeof c.commandId !== "string" || !c.commandId || c.commandId.length > 64)
      return { ok: false, motivo: "comando_invalido" };
    if (acoesComandosVistos.includes(c.commandId)) return { ok: true, duplicado: true, revisao: partidaRevisao };
  }
  if (c.expectedRevision !== undefined && c.expectedRevision !== partidaRevisao)
    return { ok: false, motivo: "revisao_obsoleta", revisao: partidaRevisao };
  const dados = Array.isArray(c.data) ? c.data : c.data === undefined ? [] : [c.data];
  let pode = false;
  try {
    pode = !!def.pode.apply(null, dados);
  } catch (e) {
    pode = false;
  }
  if (!pode) return { ok: false, motivo: "fora_de_hora", revisao: partidaRevisao };
  // 1.7.10.7: enquanto o aviso da mesa está na tela, os comandos esperam (pausar/continuar passam)
  if (typeof avisoMesaCongela === "function" && avisoMesaCongela() && !["pausar", "continuar"].includes(c.type))
    return { ok: false, motivo: "aviso_na_tela", revisao: partidaRevisao };
  const antes = partidaRevisao;
  acoesOrigemAtual = "comando";
  acoesComandoAtual = typeof c.commandId === "string" ? c.commandId : null;
  try {
    window[def.fn].apply(null, dados);
  } catch (e) {
    return { ok: false, motivo: "erro", revisao: partidaRevisao };
  } finally {
    acoesOrigemAtual = null;
    acoesComandoAtual = null;
  }
  if (c.commandId !== undefined) {
    acoesComandosVistos.push(c.commandId);
    if (acoesComandosVistos.length > ACOES_COMANDOS_MAX) acoesComandosVistos.shift();
  }
  // 1.7.10.5.3: pedir dica e palpitar agora não mexem na revisão (não entram no desfazer), mas valeram
  const marcou =
    (c.type === "pedirDica" && !!pedidoDicaAtual() && pedidoDicaAtual().idx === dados[0]) ||
    (c.type === "palpitarAgora" && !!palpiteVezAtual() && palpiteVezAtual().key === dados[0]);
  return partidaRevisao > antes || marcou ? { ok: true, revisao: partidaRevisao } : { ok: false, motivo: "sem_efeito", revisao: partidaRevisao };
}
// Resumo pro Cérebro (ADM).
function acoesResumo() {
  const ult = acoesLog
    .slice(-5)
    .reverse()
    .map((x) => `#${x.r} ${x.a}${x.d.length ? "(" + x.d.join(", ") + ")" : ""} · ${x.o}`);
  return { revisao: partidaRevisao, total: acoesLog.length, ultimas: ult };
}

/* --- Retrato da partida / GameSnapshot (1.7.8.1 · Parte 2) ---
 * O que vai pros outros aparelhos no online: só o estado de regra, separado do save.
 *  · papel "mesa" (projeção pública): placar, vez, dicas JÁ ABERTAS, relógio. Nunca leva a
 *    resposta nem as dicas fechadas da carta.
 *  · papel "mestre": o mesmo, mais a resposta da carta (quem lê precisa dela).
 * Não leva fala do C.A.O.S., preferência do aparelho (tema, letra, volume) nem dado de cadastro
 * que não é de regra (idade, humor). Leva matchId e revisão: quem recebe sabe se está atrasado. */
const RETRATO_PROTOCOLO = 1;
function retratoPartida(papel) {
  const mestre = papel === "mestre";
  const eq = CURRENT_FORMAT === "equipe";
  const joias = (h) => {
    const g = (h && h.gems) || {};
    const o = {};
    Object.keys(g).forEach((c) => g[c] > 0 && (o[c] = g[c]));
    return o;
  };
  const carta = currentCard
    ? {
        // o id da carta só pro Mestre: com o catálogo dentro do jogo, o id entregaria a resposta
        ...(mestre ? { id: currentCard.id || null } : {}),
        // 1.7.10.1 (relato do JF): a categoria do jogo (Animal vira Coisa fora do Júnior), e só depois que a
        // roleta para; antes disso os celulares veem a roleta girando com as categorias da partida
        categoria: cardState !== "hidden" || (roletaCarta === currentCard && roletaPousou) ? gemCategoryFor(currentCard.category) : null,
        roleta: cardState === "hidden" ? { cats: roletaCategorias(), girando: roletaCarta === currentCard && !roletaPousou } : null,
        totalDicas: currentCard.clues.length,
        abertas: revealedOrder.map((r) => ({
          // o id da dica começa com o id da carta: só pro Mestre (no público entregaria a resposta)
          ...(mestre ? { clueId: r.item.id || null } : {}),
          pos: r.index,
          tipo: r.item.type,
          // C.A.O.S. 4.2 (relato da partida online): a dica que o Mestre acabou de abrir só aparece pra mesa
          // depois do veredito (Acertou/Errou); até lá só o número fica em destaque. O Mestre vê o texto.
          texto: !mestre && r.index === pendingIndex && CURRENT_MODE !== "express" ? null : r.item.text,
          pedidaPor: (players.find((p) => p.name === r.pickedByName) || {}).id || null,
        })),
        pendente: pendingIndex === null ? null : pendingIndex,
        ...(mestre ? { resposta: currentCard.answer } : {}),
      }
    : null;
  return {
    protocolo: RETRATO_PROTOCOLO,
    papel: mestre ? "mestre" : "mesa",
    matchId,
    revisao: partidaRevisao,
    conteudo: ADULT_CARDS.length,
    modo: CURRENT_MODE,
    formato: CURRENT_FORMAT,
    vitoria: winCond(),
    // 1.7.10.1 (relato do JF): os celulares mostram como se vence (o mesmo texto do host, sem marcação)
    objetivo: (() => {
      try {
        return String(winCondRuleText()).replace(/<[^>]*>/g, "").slice(0, 400);
      } catch (e) {
        return "";
      }
    })(),
    meta: { casa: WINNING_SCORE, pontos: typeof metaPontos === "function" ? metaPontos() : null },
    tabuleiro: CURRENT_MODE === "express" ? null : tabFormaAtual(), // 1.7.9.2: todo aparelho desenha a mesma forma
    rodada: rodadaAtual,
    ultimaRodada,
    iniciada: starterChosen,
    fim: gameEnded,
    estadoCarta: cardState,
    duelo: acoesDueloRetrato(), // 1.7.10.6: a faixa do duelo de bônus em todo dispositivo
    jogadores: players.map((p) => ({
      id: p.id,
      nome: p.name,
      cor: p.color,
      avatar: p.avatar,
      pontos: p.score,
      casa: p.position,
      bloqueado: !!p.isBlocked,
      equipe: p.team || null,
      joias: joias(p),
    })),
    equipes: eq
      ? teamOrder.map((id) => ({ id, casa: teams[id].position, joias: joias(teams[id]), membros: (teams[id].members || []).map(jogadorIdDe) }))
      : [],
    mestreId: jogadorIdDe(mestreIndex),
    vezId: jogadorIdDe(responderIndex),
    carta,
    palpites: { ...palpiteHolders },
    // 1.7.10.5: quem tocou em Palpitar agora (a tentativa é dele até o veredito) e a dica pedida pelo aparelho
    palpiteVez: (() => {
      const pv = typeof palpiteVezAtual === "function" ? palpiteVezAtual() : null;
      return pv ? pv.key : null;
    })(),
    pedidoDica: (() => {
      const pd = typeof pedidoDicaAtual === "function" ? pedidoDicaAtual() : null;
      return pd ? { pos: pd.idx, por: pd.por } : null;
    })(),
    dicaTravada: typeof dicaTravada === "function" ? dicaTravada() : false, // 1.7.10.5.3: o Mestre só abre a dica pedida
    estoquePalpite: palpiteStock,
    joiasRodada: { ...joiasRodada },
    vencedorJoias: gemWinner ? { tipo: gemWinner.kind, id: gemWinner.id } : null,
    relogio: { tipo: timerKind || null, fimEm: relogioParede(timerEndAt) || null, cartaFimEm: relogioParede(cardEndAt) || null, pausado: !!pausedAt },
    corrida: typeof corridaRetrato === "function" ? corridaRetrato() : null, // 1.7.10.6: relógios da Corrida
    mc: typeof mcRetrato === "function" ? mcRetrato() : null, // 1.7.10.6: Modo C.A.O.S. (só o público)
    cg: typeof cgRetrato === "function" ? cgRetrato() : null, // 2.0.7: Perfil às Cegas (a resposta só no fim da carta)
    // 1.7.10.5.6 (pedido do JF): resumo da partida pra T2 e pro lobby: tempo de jogo (sem pausa), cartas viradas e as
    // últimas cartas resolvidas (só carta encerrada, então a resposta pode ir)
    partida: {
      tempoMs: typeof tempoJogoMs === "number" ? Math.round(tempoJogoMs) : 0,
      cartas: stats.totalDrawn,
      acertos: cartasPartida.filter((c) => c.quem).length,
      esgotadas: cartasPartida.filter((c) => !c.quem).length,
      historico: cartasPartida.slice(-40),
    },
  };
}

// 1.7.10.6 (pedido do JF): o duelo de bônus pra mesa toda: quem caiu, contra quem, quem é o Mestre e a fase
function acoesDueloRetrato() {
  const id = (i) => (CURRENT_FORMAT === "equipe" ? null : jogadorIdDe(i));
  const nomeEnt = (k) => (k === null || k === void 0 ? null : entityDisplay(k).name);
  if (cardState === "bonusChoice" && pendingBonusQueue[0]) {
    const e = pendingBonusQueue[0];
    return { fase: bonusFase(), quem: nomeEnt(e.landerIdx), quemId: id(e.landerIdx), contra: nomeEnt(e.opponentIdx), equipe: CURRENT_FORMAT === "equipe" };
  }
  if (currentCard && currentCard.isBonus && cardState !== "none") {
    const n = (i) => (players[i] ? players[i].name : null);
    const pid = (i) => (players[i] ? players[i].id : null);
    // 1.7.10.7: os ids vão junto pra quem está fora do duelo poder espectar (ver a resposta)
    return { fase: "duelo", quem: n(currentCard.bonusLanderPlayerIdx), contra: n(currentCard.bonusOpponentPlayerIdx), mestre: n(mestreIndex), equipe: CURRENT_FORMAT === "equipe", ids: [pid(currentCard.bonusLanderPlayerIdx), pid(currentCard.bonusOpponentPlayerIdx), pid(mestreIndex)], seq: stats.totalDrawn }; // seq: número da carta na partida (vai no save; o cartaSeq zera ao recarregar)
  }
  return null;
}

/* --- Avisos de mudança (pro ensaio em duas abas da Parte 4 e, depois, pra rede) --- */
const acoesOuvintes = [];
function acoesAoMudar(fn) {
  if (typeof fn === "function") acoesOuvintes.push(fn);
}
function acoesAvisar(entrada) {
  acoesOuvintes.forEach((fn) => {
    try {
      fn(entrada);
    } catch (e) {}
  });
}

/* --- Desfazer o último veredito (1.7.8.2 · Parte 3) ---
 * Tocou Acertou em vez de Errou? Por 8 segundos aparece "↩️ Desfazer". Ele devolve o estado de regra
 * de antes do veredito: pontos, casas, joias, palpites, vez, Mestre, carta, dicas, baralho, histórico,
 * estatísticas e relógio (com o tempo que faltava). Só o último veredito; qualquer outra jogada fecha
 * a janela. Não aparece se o veredito acabou a partida. O que o C.A.O.S. falou não volta (ele lembra).
 * O desfazer é uma ação também: a revisão sobe e o registro mostra "desfazer". */
const DESFAZER_TIPOS = ["acertou", "errou", "palpiteAcertou", "palpiteErrou"];
const DESFAZER_MS = 8000;
let desfazerOferta = null;
let desfazerTimer = null;
const desfazerCopia = (v) => (v === undefined || v === null ? v : JSON.parse(JSON.stringify(v)));
function desfazerFotografar() {
  const agora = relogioJogo(); // 25/10/2026: prazos no tempo de jogo (02d)
  return {
    players: desfazerCopia(players),
    teams: desfazerCopia(teams),
    teamOrder: [...teamOrder],
    teamRoundIndex,
    ffaCandidateQueue: desfazerCopia(ffaCandidateQueue),
    ffaWrongCount,
    mestreIndex,
    responderIndex,
    playDirection,
    currentCard: currentCard ? { ...currentCard, clues: [...currentCard.clues] } : null,
    deck: [...deck],
    revealedOrder: revealedOrder.map((r) => ({ ...r })),
    pendingIndex,
    cardState,
    pendingBonusQueue: desfazerCopia(pendingBonusQueue),
    palpiteHolders: desfazerCopia(palpiteHolders),
    palpiteStock,
    joiasRodada: desfazerCopia(joiasRodada),
    gemWinner: desfazerCopia(gemWinner),
    history: desfazerCopia(history),
    cartasPartida: desfazerCopia(cartasPartida),
    stats: desfazerCopia(stats),
    rodadaAtual,
    primeiroMestreId,
    ultimaRodada,
    ultimaRodadaQuem,
    mercyEventUsed,
    consecutiveDiscards,
    consecutiveExhausted,
    streakScorerIdx,
    streakCount,
    cardWrongCount,
    expressAskWho,
    expressStealSavedResponder,
    expressWhoFreeze: desfazerCopia(expressWhoFreeze),
    expressTargetAction,
    bonusOrigMestreIdx,
    usedAtLeastOnce,
    timerKind,
    timerResta: timerEndAt ? Math.max(1000, timerEndAt - agora) : null,
    cartaResta: cardEndAt ? Math.max(1000, cardEndAt - agora) : null,
    corrida: typeof corridaSalvar === "function" ? corridaSalvar() : null, // 1.7.10.6: o +10 s do acerto desfeito sai
    caos: desfazerCaosFoto(),
  };
}
// 1.7.8.6 (feedback): o C.A.O.S. também volta. Antes ele lembrava do acerto desfeito (humor, vínculos,
// memória da carta) e terminava a fala sobre um veredito que não valeu mais.
function desfazerCaosFoto() {
  try {
    const resp = currentCard && currentCard.answer;
    if (!caosCardMem && typeof caosCardMemLoad === "function") caosCardMemLoad();
    const pc = resp && caosCardMem && caosCardMem.porCarta ? caosCardMem.porCarta[resp] : undefined;
    return {
      extra: desfazerCopia(caosExtraSalvar()),
      resp,
      carta: pc === undefined ? undefined : desfazerCopia(pc),
      logs: { m: caosMatchLog.length, r: caosRitmoLog.length, e: caosEmoHist.length },
    };
  } catch (e) {
    return null;
  }
}
function desfazerCaosAplicar(c) {
  try {
    if (typeof caosVoiceCancel === "function") caosVoiceCancel();
  } catch (e) {}
  if (!c) return;
  try {
    if (c.extra) caosExtraRestaurar(c.extra);
    if (c.resp && caosCardMem && caosCardMem.porCarta) {
      if (c.carta === undefined) delete caosCardMem.porCarta[c.resp];
      else caosCardMem.porCarta[c.resp] = c.carta;
      caosCardMemSave();
    }
    if (caosMatchLog.length > c.logs.m) caosMatchLog.length = c.logs.m;
    if (caosRitmoLog.length > c.logs.r) caosRitmoLog.length = c.logs.r;
    if (caosEmoHist.length > c.logs.e) caosEmoHist.length = c.logs.e;
  } catch (e) {}
}
function desfazerAplicar(f) {
  tabLobbyDesfeito(); // 1.7.9.4: o veredito voltou, o lobby do tabuleiro fecha
  players = f.players;
  teams = f.teams;
  teamOrder = f.teamOrder;
  teamRoundIndex = f.teamRoundIndex;
  ffaCandidateQueue = f.ffaCandidateQueue;
  ffaWrongCount = f.ffaWrongCount;
  mestreIndex = f.mestreIndex;
  responderIndex = f.responderIndex;
  playDirection = f.playDirection;
  currentCard = f.currentCard;
  deck = f.deck;
  revealedOrder = f.revealedOrder;
  pendingIndex = f.pendingIndex;
  cardState = f.cardState;
  pendingBonusQueue = f.pendingBonusQueue;
  palpiteHolders = f.palpiteHolders;
  palpiteStock = f.palpiteStock;
  joiasRodada = f.joiasRodada;
  gemWinner = f.gemWinner;
  history = f.history;
  cartasPartida = f.cartasPartida || [];
  stats = f.stats;
  rodadaAtual = f.rodadaAtual;
  primeiroMestreId = f.primeiroMestreId;
  ultimaRodada = f.ultimaRodada;
  ultimaRodadaQuem = f.ultimaRodadaQuem;
  mercyEventUsed = f.mercyEventUsed;
  consecutiveDiscards = f.consecutiveDiscards;
  consecutiveExhausted = f.consecutiveExhausted;
  streakScorerIdx = f.streakScorerIdx;
  streakCount = f.streakCount;
  cardWrongCount = f.cardWrongCount;
  expressAskWho = f.expressAskWho;
  expressStealSavedResponder = f.expressStealSavedResponder;
  expressWhoFreeze = f.expressWhoFreeze;
  expressTargetAction = f.expressTargetAction;
  bonusOrigMestreIdx = f.bonusOrigMestreIdx;
  usedAtLeastOnce = f.usedAtLeastOnce;
  // relógio: volta com o tempo que faltava na hora do veredito
  clearTimer();
  if (f.timerKind && f.timerResta) {
    timerKind = f.timerKind;
    timerEndAt = relogioJogo() + f.timerResta;
    resumeTimerInterval();
  }
  cardEndAt = f.cartaResta ? relogioJogo() + f.cartaResta : null;
  pendingStartTime = Date.now();
  // o que o veredito deixou agendado (ex.: seguir depois do balão) não vale mais
  cartaSeq++;
  if (f.corrida && typeof corridaRetomar === "function") {
    corridaIntervaloFechar();
    corridaRetomar(f.corrida); // depois do cartaSeq++: o relógio da carta continua de onde estava
  }
  desfazerCaosAplicar(f.caos);
}
function desfazerNome(tipo, args) {
  if (tipo === "acertou") {
    const p = players[args && args[0] !== undefined ? args[0] : responderIndex];
    return "Acertou" + (p ? " (" + p.name + ")" : "");
  }
  if (tipo === "errou") return args && args[0] === "pular" ? "Pulou" : args && args[0] === "absurdo" ? "Absurdo" : "Errou";
  if (tipo === "palpiteAcertou") return "Palpite certo";
  return "Palpite errado";
}
function desfazerOferecer(tipo, args, foto) {
  desfazerLimpar();
  // quem respondeu é o da foto (de antes do veredito): depois dele a vez já andou pro próximo
  const vez = foto && Number.isInteger(foto.responderIndex) ? foto.responderIndex : responderIndex;
  const idx = args && args[0] !== undefined && args[0] !== null ? args[0] : vez;
  const quem = tipo === "acertou" ? (players[idx] || {}).name || null : null;
  desfazerOferta = { tipo, foto, nome: tipo === "acertou" ? "Acertou" + (quem ? " (" + quem + ")" : "") : desfazerNome(tipo, args), quem, ate: Date.now() + DESFAZER_MS };
  try {
    const b = document.createElement("button");
    b.type = "button";
    b.id = "desfazerBtn";
    b.className = "desfazer-btn";
    b.textContent = "↩️ Desfazer: " + desfazerOferta.nome;
    b.setAttribute("aria-label", "Desfazer o último veredito: " + desfazerOferta.nome);
    b.addEventListener("click", () => desfazerUltimo());
    document.body.appendChild(b);
  } catch (e) {}
  desfazerTimer = setTimeout(desfazerLimpar, DESFAZER_MS);
}
function desfazerLimpar() {
  desfazerOferta = null;
  if (desfazerTimer) clearTimeout(desfazerTimer);
  desfazerTimer = null;
  try {
    const b = document.getElementById("desfazerBtn");
    if (b) b.remove();
  } catch (e) {}
}
function desfazerUltimo() {
  const o = desfazerOferta;
  if (!o || gameEnded || Date.now() > o.ate) {
    desfazerLimpar();
    return false;
  }
  desfazerLimpar();
  try {
    if (typeof activeToastState !== "undefined" && activeToastState) closeActiveToast();
  } catch (e) {}
  desfazerAplicar(o.foto);
  try {
    caosLog("acoes", "desfeito: " + o.nome);
  } catch (e) {}
  render();
  renderScoreboard();
  renderMiniScoreboard();
  updateDeckInfo();
  updateDrawAvailability();
  saveGameState();
  showToastMessage(desfazerFalaVar(o), null, true, null, true);
  return true;
}
// 1.7.9.9 (ideia do JF): o C.A.O.S. narra o Desfazer como o VAR do futebol. Calado, só o aviso.
function desfazerFalaVar(o) {
  const simples = "↩️ Desfeito: " + o.nome + ". Pode marcar de novo.";
  try {
    if (caosSilenced || !REACTIVE_VOICE.var) return simples;
    const banco = o.tipo === "acertou" ? REACTIVE_VOICE.var.acerto : o.tipo === "errou" ? REACTIVE_VOICE.var.erro : REACTIVE_VOICE.var.palpite;
    const m = (players[mestreIndex] || {}).name || "O Mestre";
    const fala = getRandomReaction(banco, m, o.quem || "alguém", o.nome);
    return fala ? fala + " ↩️ Pode marcar de novo." : simples;
  } catch (e) {
    return simples;
  }
}
