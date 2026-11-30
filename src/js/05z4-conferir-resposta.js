/* --- 2.0.7 · Conferir resposta digitada (base do Perfil às Cegas; pedido do JF, 30/11/2026) ---
 * No Às Cegas ninguém sabe a resposta: o jogador DIGITA o chute e o C.A.O.S. julga. Sem IA, com tolerância:
 *  · ignora maiúscula, acento, pontuação, hífen e "o/a/de/do/da…" ("são paulo" = "São Paulo", "beija flor" = "Beija-flor");
 *  · aceita erro de digitação pelo tamanho: até 4 letras, nenhum (senão "Pato" vira "Rato"); 5 a 7, 1; 8 a 12, 2; mais, 3;
 *  · Pessoa pelo sobrenome ("Einstein" = "Albert Einstein"); o primeiro nome sozinho é "quase";
 *  · Ano: tem que ser o número certo; errar por até 2 anos é "quase";
 *  · respostas aceitas da carta (campo "ac" na carta, quando existir: "busão" pra "Ônibus");
 *  · "absurdo": o chute é a resposta de outra carta de OUTRA categoria (disse um lugar e a carta é uma pessoa);
 *  · o chute que é EXATAMENTE a resposta de outra carta nunca conta como erro de digitação ("Cobra" não vale pra
 *    "Cabra", "Grilo" não vale pra "Grifo"): conferido em todas as 1.000 cartas (ferramentas/teste_conferir.js).
 * Devolve { v: "certo" | "quase" | "errado" | "absurdo", por } (por = o motivo, pra fala e pro teste). Quem decide de
 * verdade continua sendo a mesa: o "Contestar" chama o Juiz da teima (IA) ou a votação. */
const CONFERIR_PALAVRAS_VAZIAS = new Set(["o", "a", "os", "as", "de", "da", "do", "das", "dos", "e", "um", "uma", "the", "of", "el", "la", "los", "las"]);
// palavras que sozinhas não identificam nada ("Monte", "Torre", "Rio"...): acertar só elas não vale
const CONFERIR_GENERICAS = new Set(
  "monte torre rio lago mar ilha cidade estado pais reino praia parque ponte palacio castelo templo igreja museu estadio deserto floresta cataratas canal serra pico vale baia oceano estrela planeta jogo filme serie livro copa santo santa sao dom rei rainha principe princesa senhor dona doutor capitao".split(" "),
);
function conferirNormalizar(t) {
  return String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(" ")
    .filter((w) => w && !CONFERIR_PALAVRAS_VAZIAS.has(w));
}
function conferirJunto(t) {
  return conferirNormalizar(t).join("");
}
// distância de edição (Levenshtein), parando cedo quando passa do limite
function conferirDistancia(a, b, limite) {
  if (Math.abs(a.length - b.length) > limite) return limite + 1;
  let ant = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(ant[j] + 1, cur[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < menor) menor = cur[j];
    }
    if (menor > limite) return limite + 1;
    ant = cur;
  }
  return ant[b.length];
}
function conferirTolerancia(n) {
  return n <= 4 ? 0 : n <= 7 ? 1 : n <= 12 ? 2 : 3;
}
// o chute bate com um texto (resposta oficial ou aceita)? "igual", "perto" (erro de digitação) ou null
function conferirBate(chute, alvo) {
  const c = conferirJunto(chute),
    a = conferirJunto(alvo);
  if (!c || !a) return null;
  if (c === a) return "igual";
  const tol = conferirTolerancia(a.length);
  return tol && conferirDistancia(c, a, tol) <= tol ? "perto" : null;
}
// índice das respostas por categoria (pro "absurdo"), feito uma vez só
let conferirIndice = null;
function conferirIndiceMontar() {
  conferirIndice = new Map();
  const todas = typeof ADULT_CARDS !== "undefined" ? ADULT_CARDS : [];
  todas.forEach((c) => {
    const k = conferirJunto(c.answer);
    if (k && !conferirIndice.has(k)) conferirIndice.set(k, c.category);
  });
}
function conferirResposta(carta, chute) {
  if (!carta || !String(chute || "").trim()) return { v: "errado", por: "vazio" };
  const cat = carta.category;
  // Ano: o número
  if (cat === "ANO") {
    const n = (String(chute).match(/\d{1,4}/) || [])[0];
    const certo = (String(carta.answer).match(/\d{1,4}/) || [])[0];
    if (!n) return { v: "errado", por: "sem número" };
    if (n === certo) return { v: "certo", por: "ano" };
    return Math.abs(+n - +certo) <= 2 ? { v: "quase", por: "ano perto" } : { v: "errado", por: "ano" };
  }
  const alvos = [carta.answer].concat(Array.isArray(carta.aceitas) ? carta.aceitas : []);
  const junto = conferirJunto(chute);
  if (alvos.some((a) => conferirJunto(a) === junto)) return { v: "certo", por: conferirJunto(carta.answer) === junto ? "igual" : "aceita" };
  // é a resposta exata de outra carta: não é erro de digitação desta
  if (!conferirIndice) conferirIndiceMontar();
  const outraCat = conferirIndice.get(junto);
  if (outraCat) return outraCat !== cat ? { v: "absurdo", por: "outra categoria" } : { v: "errado", por: "outra carta" };
  for (const a of alvos) {
    if (conferirBate(chute, a)) return { v: "certo", por: "digitação" };
  }
  const palC = conferirNormalizar(chute),
    palA = conferirNormalizar(carta.answer);
  // um pedaço do nome: Pessoa pelo sobrenome vale; o resto é "quase" (a mesa pode contestar)
  if (palC.length === 1 && palA.length >= 2) {
    const w = palC[0];
    const idx = palA.findIndex((p) => p === w || (p.length >= 5 && conferirDistancia(w, p, conferirTolerancia(p.length)) <= conferirTolerancia(p.length)));
    if (idx >= 0 && w.length >= 4 && !CONFERIR_GENERICAS.has(palA[idx])) {
      if (cat === "PESSOA" && idx === palA.length - 1) return { v: "certo", por: "sobrenome" };
      return { v: "quase", por: "pedaço do nome" };
    }
  }
  // chutou mais palavras e acertou boa parte delas
  if (palC.length >= 2 && palA.length >= 2) {
    const comum = palC.filter((w) => palA.includes(w) && !CONFERIR_GENERICAS.has(w));
    if (comum.length) return { v: "quase", por: "parte do nome" };
  }
  return { v: "errado", por: "diferente" };
}
