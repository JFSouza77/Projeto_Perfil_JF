/* --- 2.0.8 · Avatar no balão (pedido do JF, 30/11/2026) ---
 * "Já dá pra aposentar os rostinhos [kaomojis] e usar o avatarzinho com o balão de fala do lado: dois rostos ao
 * mesmo tempo fica confuso." Então:
 *  · no balão do C.A.O.S., o rostinho de texto sai e entra o avatar pequeno, na forma da emoção da fala;
 *  · enquanto o balão está na tela, o avatar do canto da mesa some (um rosto só de cada vez) e o do balão mexe a boca;
 *  · "vários rostinhos pra mesma emoção" (JF): o corpo fica e o ROSTO vai trocando entre os rostos de 3 formas da
 *    mesma emoção (feliz → festeiro → sortudo...), como os rostinhos faziam. Menos movimento: rosto parado.
 *  · avatar desligado na Acessibilidade: volta o rostinho de texto (ninguém fica sem rosto).
 * Na temporada, a forma calma (Anjinho) vira a da data (caosAvatarNatal), como na mesa. */
const CAOS_ROSTOS_DA_EMO = {
  calmo: ["anjinho", "calmo", "zen"],
  orgulho: ["orgulhoso", "confiante", "campeao"],
  raiva: ["perturbado", "bronca", "vermelho"],
  furia: ["perturbado", "vermelho", "bronca"],
  deboche: ["tentado", "humorista", "desconfiado"],
  tedio: ["sonolento", "distraido", "zen"],
  carinho: ["parceiro", "anjinho", "amigao"],
  desafio: ["treinador", "confiante", "tentado"],
  pensando: ["pensando", "curioso", "pesquisador"],
  preocupado: ["preocupado", "alerta", "medo"],
  festa: ["feliz", "apresentador", "sortudo"],
  surpresa: ["surpreso", "chocado", "curioso"],
  triste: ["triste", "decepcionado", "envergonhado"],
  julgando: ["desconfiado", "juiz", "auditor"],
  espiando: ["detetive", "desconfiado", "curioso"],
  recompondo: ["envergonhado", "calmo", "zen"],
  ombros: ["pensando", "distraido", "curioso"],
  medo: ["medo", "alerta", "preocupado"],
  nojo: ["nojinho", "desconfiado", "chocado"],
  ansiedade: ["alerta", "preocupado", "medo"],
  vergonha: ["envergonhado", "triste", "calmo"],
  alivio: ["anjinho", "calmo", "zen"],
  inveja: ["desconfiado", "tentado", "nojinho"],
  nostalgia: ["vovo", "pensando", "triste"],
  esperanca: ["anjinho", "curioso", "feliz"],
};
const CAOS_BALAO_ROSTO_MS = 1400;

function caosBalaoAvatarLigado() {
  return typeof caosAvatarLigado === "function" && caosAvatarLigado() && typeof CaosAvatar === "object";
}
function caosBalaoForma(emo) {
  const pool = CAOS_ROSTOS_DA_EMO[emo] || CAOS_ROSTOS_DA_EMO.calmo;
  const f = pool[0];
  return typeof caosAvatarNatal === "function" ? caosAvatarNatal(f) : f;
}
// chamado quando o balão ganha a emoção (caosToastEmo, 05-emocoes)
function caosBalaoAvatar(toast, emo) {
  try {
    if (!toast) return;
    if (!emo || !caosBalaoAvatarLigado()) return caosBalaoAvatarTirar(toast);
    // o balão reescreve o próprio conteúdo (texto, rótulo, botões): o avatar mora num elemento guardado no balão e
    // volta pro começo sempre que o conteúdo for refeito (MutationObserver), sem recriar o desenho
    let box = toast._avBox;
    if (!box) {
      box = toast._avBox = document.createElement("div");
      box.className = "toast-av";
      toast._av = null;
      try {
        new MutationObserver(() => {
          if (toast.classList.contains("toast-av-on") && toast._avBox && toast.firstChild !== toast._avBox) toast.prepend(toast._avBox);
        }).observe(toast, { childList: true });
      } catch (e) {}
    }
    if (toast.firstChild !== box) toast.prepend(box);
    const forma = caosBalaoForma(emo);
    if (!toast._av || !box.firstChild) toast._av = CaosAvatar.criarAvatar(box, { tamanho: "pequeno", forma });
    else toast._av.mostrar(forma, { imediato: true });
    toast._avEmo = emo;
    toast._avForma = forma;
    toast._avI = 0;
    toast.classList.add("toast-av-on");
    toast._av.falando(true);
    if (!toast._avTique) toast._avTique = setInterval(() => caosBalaoRostoTique(toast), CAOS_BALAO_ROSTO_MS);
  } catch (e) {}
}
function caosBalaoAvatarTirar(toast) {
  toast.classList.remove("toast-av-on");
  clearInterval(toast._avTique);
  toast._avTique = null;
  if (toast._av) toast._av.falando(false);
}
// o balão aberto: o rosto vai passando pelos rostos da mesma emoção; fechado, a boca para
function caosBalaoRostoTique(toast) {
  try {
    // (o balão é position: fixed, então offsetParent é sempre null: vale a classe "show")
    const aberto = toast.isConnected && toast.classList.contains("show") && toast.classList.contains("toast-av-on");
    if (!toast._av) return;
    if (!aberto) return toast._av.falando(false);
    if (typeof semMovimento === "function" && semMovimento()) return;
    const pool = CAOS_ROSTOS_DA_EMO[toast._avEmo] || CAOS_ROSTOS_DA_EMO.calmo;
    toast._avI = (toast._avI + 1) % pool.length;
    toast._av.rosto(toast._avI === 0 ? toast._avForma : pool[toast._avI]);
  } catch (e) {}
}
// o balão do C.A.O.S. está na tela com o avatar? (o avatar do canto some nessa hora)
function caosBalaoComAvatarNaTela() {
  try {
    const t = document.querySelector(".jf-toast-overlay.toast-av-on.show");
    return !!(t && typeof activeToastState !== "undefined" && activeToastState);
  } catch (e) {
    return false;
  }
}
