/* --- 2.0.6 · Curiosidades do C.A.O.S. (pedido do JF, 30/11/2026) ---
 * "O C.A.O.S. vai jogar e ensinar os jogadores coisas interessantes." Depois que uma carta acaba, de vez em quando
 * ele conta uma curiosidade dela num balão. Plano: docs/Ideias_Curiosidades_e_Perfil_as_Cegas.md.
 *  · De quanto em quanto: sorteado (pra mesa não decorar). Júnior: 1 a cada 5 a 10 cartas; outros modos: 1 a cada
 *    15 a 20; Express e Corrida, mais raras (o ritmo é rápido). "Poucas" nas configurações dobra o intervalo.
 *  · De onde vem: 1) o banco escrito à mão (CURIOSIDADES, dados/08-curiosidades.js), 2) as que vieram do servidor e
 *    ficaram guardadas no aparelho (CURIOS_GUARDADAS_KEY), 3) a IA (quando a chave existir, via ia/curiosidade).
 *  · Sem repetir: cada aparelho lembra quais já ouviu de cada carta; só repete quando ouviu todas.
 *  · Carta sem curiosidade: o C.A.O.S. espera a próxima que tiver.
 *  · Respeita o C.A.O.S. calado (showToastMessage cuida) e a opção desligada. */
const CURIOS_VISTAS_KEY = "perfil_jf_curiosidades_vistas";
const CURIOS_GUARDADAS_KEY = "perfil_jf_curiosidades_guardadas";
const CURIOS_INTERVALO = { junior: [5, 10], express: [25, 30], corrida: [25, 30], _: [15, 20] };
const CURIOS_ATRASO_MS = 2500; // depois que a carta acaba, espera o resultado aparecer
const CURIOS_FIM = ["acertou", "palpiteAcertou", "acertouNaVez", "desistirCarta", "expressCartaPerdida"];
let curios = { viva: null, conta: 0, alvo: 0, serial: null };

function curiosNivel() {
  // 0 = desligadas, 1 = poucas, 2 = normal
  const n = typeof acessCfg !== "undefined" ? acessCfg.curiosidades : 2;
  return [0, 1, 2].includes(n) ? n : 2;
}
function curiosSortearAlvo() {
  const modo = typeof CURRENT_MODE !== "undefined" ? CURRENT_MODE : "_";
  const [a, b] = CURIOS_INTERVALO[modo] || CURIOS_INTERVALO._;
  const n = a + Math.floor(Math.random() * (b - a + 1));
  return curiosNivel() === 1 ? n * 2 : n;
}
function curiosLer(chave) {
  try {
    const o = JSON.parse(JFStore.getItem(chave) || "{}");
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch (e) {
    return {};
  }
}
function curiosGravar(chave, o) {
  try {
    JFStore.setItem(chave, JSON.stringify(o));
  } catch (e) {}
}
// Todas as curiosidades conhecidas de uma carta: as escritas à mão primeiro, depois as que vieram do servidor.
function curiosDaCarta(id) {
  const mao = (typeof CURIOSIDADES !== "undefined" && CURIOSIDADES[id]) || [];
  const guard = curiosLer(CURIOS_GUARDADAS_KEY)[id];
  const extra = Array.isArray(guard) ? guard.filter((t) => typeof t === "string" && t.length > 8 && t.length < 400) : [];
  return mao.concat(extra.filter((t) => !mao.includes(t)));
}
// Escolhe uma que este aparelho ainda não ouviu; ouviu todas, recomeça (sem repetir a última).
function curiosEscolher(id) {
  const lista = curiosDaCarta(id);
  if (!lista.length) return null;
  const vistas = curiosLer(CURIOS_VISTAS_KEY);
  let ja = Array.isArray(vistas[id]) ? vistas[id].filter((t) => lista.includes(t)) : [];
  let livres = lista.filter((t) => !ja.includes(t));
  if (!livres.length) {
    const ultima = ja[ja.length - 1];
    ja = [];
    livres = lista.filter((t) => t !== ultima);
    if (!livres.length) livres = lista;
  }
  const t = livres[Math.floor(Math.random() * livres.length)];
  vistas[id] = ja.concat(t);
  curiosGravar(CURIOS_VISTAS_KEY, vistas);
  return t;
}
// Guarda no aparelho o que veio do servidor (pra repetir sem gastar IA e sem internet)
function curiosGuardar(id, textos) {
  if (!id || !Array.isArray(textos)) return;
  const o = curiosLer(CURIOS_GUARDADAS_KEY);
  const atual = Array.isArray(o[id]) ? o[id] : [];
  textos.forEach((t) => {
    if (typeof t === "string" && t.length > 8 && t.length < 400 && !atual.includes(t)) atual.push(t);
  });
  o[id] = atual.slice(-10); // até 10 por carta (JF: "de 5 a 10 curiosidades por carta")
  curiosGravar(CURIOS_GUARDADAS_KEY, o);
}
function curiosFalar(carta, texto) {
  const cat = carta.category;
  const forma = typeof CAOS_AVATAR_DA_CATEGORIA !== "undefined" ? CAOS_AVATAR_DA_CATEGORIA[cat] : null;
  if (typeof caosAvatarMomento === "function") caosAvatarMomento(forma || "professor", 9000, "curiosidade da carta");
  const msg = `[C.A.O.S.] 🧠 Curiosidade sobre ${carta.answer}: ${texto}`;
  if (typeof caosToastAtrasado === "function") caosToastAtrasado(() => showToastMessage(msg, null, false, true), CURIOS_ATRASO_MS);
  else setTimeout(() => showToastMessage(msg, null, false, true), CURIOS_ATRASO_MS);
  try {
    caosLog("curiosidade", carta.id + ": " + texto);
  } catch (e) {}
}
// Uma carta acabou: conta e, se chegou a vez, fala (do banco; senão, pergunta ao servidor e fala se vier rápido)
function curiosCartaAcabou(carta) {
  if (!carta || !carta.id || carta.isBonus || curiosNivel() === 0) return;
  // partida nova: a contagem recomeça
  const ser = typeof caosPartidaSerial !== "undefined" ? caosPartidaSerial : null;
  if (curios.serial !== ser) curios = { viva: null, conta: 0, alvo: 0, serial: ser };
  if (!curios.alvo) curios.alvo = curiosSortearAlvo();
  curios.conta++;
  if (curios.conta < curios.alvo) return;
  const t = curiosEscolher(carta.id);
  if (t) {
    curios.conta = 0;
    curios.alvo = curiosSortearAlvo();
    curiosFalar(carta, t);
    curiosPedirMais(carta); // a IA completa o banco em segundo plano (só quando a chave estiver ligada)
    return;
  }
  // sem nenhuma guardada: tenta a IA; se não vier, espera a próxima carta
  curiosPedirMais(carta, (novas) => {
    const t2 = novas && novas.length ? curiosEscolher(carta.id) : null;
    if (!t2) return;
    curios.conta = 0;
    curios.alvo = curiosSortearAlvo();
    curiosFalar(carta, t2);
  });
}
// Pede ao servidor (memória compartilhada + IA). Sem chave ou offline, não faz nada.
function curiosPedirMais(carta, depois) {
  try {
    if (typeof iaOnlinePronta !== "function" || !iaOnlinePronta() || typeof iaCuriosidade !== "function") return;
    const ja = curiosDaCarta(carta.id);
    if (ja.length >= 10) return;
    iaCuriosidade(carta, ja).then((novas) => {
      if (Array.isArray(novas) && novas.length) curiosGuardar(carta.id, novas);
      if (typeof depois === "function") depois(novas);
    }).catch(() => {});
  } catch (e) {}
}
// Ouve as jogadas (a mesma porta que o avatar da mesa usa)
function curiosOuvir(e) {
  if (!e || !e.a) return;
  // só quem roda a partida (o host ou o aparelho da mesa); o celular do convidado recebe a fala pela sala
  if (typeof rede !== "undefined" && rede && rede.papel === "convidado") return;
  if (e.a === "virarCarta" || e.a === "sacarCarta") {
    curios.viva = typeof currentCard !== "undefined" ? currentCard : null;
    return;
  }
  if (CURIOS_FIM.includes(e.a) && curios.viva) {
    const c = curios.viva;
    curios.viva = null;
    curiosCartaAcabou(c);
  }
}
function curiosIniciar() {
  if (curiosIniciar.ok) return;
  curiosIniciar.ok = true;
  if (typeof acoesAoMudar === "function") acoesAoMudar(curiosOuvir);
}
