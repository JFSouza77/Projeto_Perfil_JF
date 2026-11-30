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
  return noCelular || !!(tela && tela.style.display !== "none");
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
      if (d.includes("absurdo")) caosAvatarMomento("chocado", 4500, "chute absurdo");
      else if (d.includes("pular")) caosAvatarMomento("pensando", 3000, "pulou");
      else caosAvatarMomento("desconfiado", 3000, "errou");
      break;
    case "acertou":
    case "palpiteAcertou":
    case "acertouNaVez":
      caosAvatarMomento(reais <= 2 ? "surpreso" : "feliz", 4000, reais <= 2 ? "acerto logo de cara" : "acerto");
      break;
    case "palpitarAgora":
      caosAvatarMomento("vidente", 4000, "palpite");
      break;
    case "descartarCarta":
      caosAvatarMomento("distraido", 3500, "carta descartada");
      break;
    case "desistirCarta":
      caosAvatarMomento("decepcionado", 4000, "desistiram da carta");
      break;
    case "tempoAcabou":
      caosAvatarMomento("lembrete", 3500, "tempo acabou");
      break;
    case "bonusAdversario":
    case "bonusMestre":
      caosAvatarMomento(Math.random() < 0.5 ? "sortudo" : "torcedor", 4000, "casa de bônus"); // 2.0.3: o Torcedor torce no duelo
      break;
  }
}
// 2.0.3: na temporada, o Anjinho vira a forma da data (Papai Noel no Natal, Abóbora no Halloween...)
function caosAvatarNatal(f) {
  const tf = typeof temporadaForma === "function" ? temporadaForma() : null;
  return f === "anjinho" && tf ? tf : f;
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
      document.body.appendChild(el);
      CaosAvatar.configurarAvatar({ menosMovimento: () => (typeof semMovimento === "function" ? semMovimento() : false) });
      caosAvatarMesa = CaosAvatar.criarAvatar(el, { tamanho: "pequeno", forma: caosAvatarForma() });
    }
    caosAvatarMesa.el.hidden = false;
    caosAvatarMesa.mostrar(caosAvatarForma());
    // boca mexendo enquanto o balão do C.A.O.S. está na tela
    caosAvatarMesa.falando(!!(typeof activeToastState !== "undefined" && activeToastState));
  } catch (e) {}
}
function caosAvatarIniciar() {
  if (caosAvatarTique) return;
  if (typeof acoesAoMudar === "function") acoesAoMudar(caosAvatarOuvirJogada); // 2.0.2: momentos da partida
  caosAvatarTique = setInterval(caosAvatarAtualizar, 700);
}
