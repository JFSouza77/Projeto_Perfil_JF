/* ÍNDICE DO SCRIPT
  1. Configuração (constantes de regra, limites, tempos e chaves de salvamento)
  2. Estado global (variáveis da partida e do C.A.O.S.)
  3. Regras (vitória, pontos, joias, tabuleiro, baralho, equipes)
  4. Turno e rodada (sorteio de carta, dicas, acerto/erro, especiais, timers, pausa, início e fim)
  5. Tela (renderização, menus, cadastro, tutorial, painéis, efeitos)
  6. Voz, som e vibração
  7. C.A.O.S. (falas, humor, rostos, memória, decisões)
  8. Salvamento e memória (armazenamento, salvar/carregar, exportar/importar, fichas)
  9. Utilitários (texto, cores, sorteio, números)
  10. Dados (cartas, falas do C.A.O.S., rostos, rótulos, tabelas)
  11. iniciar(): monta tudo e liga a tela (roda por último)
*/
// 1.7.10 (pedido do Klaus pra Release 1.0) · BUILD: inteiro que só cresce a cada versão publicada (nunca volta).
// É ele que diz qual versão é mais nova (rede e ferramentas, versao.js). O nome que aparece pra quem joga
// ("Beta 1.7.10", "Release 1.0", no <title>) é só texto: pode até "voltar" de 1.7.x pra 1.0 sem confundir nada.
const JOGO_BUILD = 2101; // 2.0.9.9.2 (2.0.9.9.1 era 2100; ajustes da versão aberta: o build só cresce, então a próxima 2.1.0.0 usa um número maior que este): segue o padrão 1.9.7.1 = 1971 (a.b.c.d → a·1000 + b·100 + c·10 + d); tem que ser maior que o da 2.0.5.2 (2052)

/* ======================================================================
 * 1. CONFIGURAÇÃO (CONSTANTES DE REGRA, LIMITES, TEMPOS E CHAVES DE SALVAMENTO)
 * ====================================================================== */

// Liga os avisos no console (o build da versão compacta troca para false).
const DEBUG = true;
// Valores de temporizador vindos do save (que pode ter sido editado à mão).
const TIMER_KINDS = ["pick", "response", "special", "turn"];
const SAVE_VERSION = 12; // 12 (1.7.7.1): jogador com id; palpite, joias da rodada, vencedor por joias, 1º Mestre e ADM principal por id
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 10; // 1.7.10.6 (pedido do JF): de 6 pra 10, em todos os modos
const CAOS_EMO_GRAVE = {
  erroEscalada: 1,
  juizMestre: 1,
  agonia15Dicas: 1,
  erroSeguido: 0.5,
  absurdo: 0.5,
  sequenciaAcertos: 1,
  joia: 1,
  vitoria: 1,
  recorde: 1,
};
const JOG_EMOS = {
  fogo: { i: "😎", t: "em chamas" },
  tilt: { i: "😡", t: "tiltado", gentil: "😤" },
  palhaco: { i: "🤡", t: "palhaçada registrada", gentil: "🙈" },
  sumido: { i: "😴", t: "sumido" },
  lider: { i: "👑", t: "folgado na liderança" },
  pressao: { i: "😰", t: "sob pressão" },
};
const PLAYER_COLORS = [
  "#e94560",
  "#4ecdc4",
  "#ffd166",
  "#a78bfa",
  "#38bdf8",
  "#fb923c",
  "#ff9ecd",
  "#8b5e3c",
  "#9ca3af",
  "#ffffff",
  "#2b2b2b",
  "#39ff14",
  "#3d8b5f",
  "#dc2626",
  "#6366f1",
  "#facc15",
  "GRAD_PESSEGO",
  "GRAD_CANDY",
  "GRAD_MINT",
  "GRAD_FIRE",
  "GRAD_ICE",
  "GRAD_GALAXY",
  "GRAD_LAVA",
  "GRAD_ROYAL",
  "GRAD_TROPICAL",
  "GRAD_ONYX",
  "RGB",
];
const GRADIENTS = {
  GRAD_SUNSET: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
  GRAD_OCEAN: "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
  GRAD_NEON: "linear-gradient(135deg, #f83600 0%, #f9d423 100%)",
  GRAD_CANDY: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  GRAD_MINT: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  GRAD_FIRE: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  GRAD_ICE: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
  GRAD_TOXIC: "linear-gradient(135deg, #b8ff00 0%, #00ff85 100%)",
  GRAD_GALAXY: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
  GRAD_LAVA: "linear-gradient(135deg, #f12711 0%, #f5af19 100%)",
  GRAD_ROYAL: "linear-gradient(135deg, #5b8def 0%, #b47cff 100%)",
  GRAD_TROPICAL: "linear-gradient(135deg, #22d3ee 0%, #a3e635 100%)",
  GRAD_PESSEGO: "linear-gradient(135deg, #ffd3a5 0%, #fd6585 100%)",
  GRAD_PRINCESA: "linear-gradient(135deg, #ff8fc7 0%, #ffc2e0 55%, #ff7eb6 100%)",
  GRAD_ONYX: "linear-gradient(135deg, #000000 0%, #2a2a3d 50%, #000000 100%)",
  // 1.7.10.6 · presentes do JF (cores exclusivas de quem testou o online com ele)
  GRAD_DIABINHO: "linear-gradient(135deg, #7e22ce 0%, #3b0764 50%, #000000 100%)",
  GRAD_SANGUE: "linear-gradient(135deg, #b10000 0%, #4a0000 55%, #000000 100%)",
  GRAD_SHINOBI: "linear-gradient(135deg, #1d4ed8 0%, #374151 55%, #0b0b0f 100%)",
  GRAD_KIRITO: "linear-gradient(135deg, #000000 0%, #1f2937 50%, #94a3b8 100%)",
  // Temporadas (item 6): as 5 cores do Natal (só aparecem na paleta durante o Natal)
  GRAD_NATAL_GORRO: "linear-gradient(135deg, #dc2626 0%, #dc2626 55%, #f8fafc 56%, #f8fafc 100%)",
  GRAD_NATAL_PINHEIRO: "linear-gradient(135deg, #14532d 0%, #16a34a 60%, #facc15 100%)",
  GRAD_NATAL_DOURADO: "linear-gradient(135deg, #b45309 0%, #fde68a 50%, #b45309 100%)",
  GRAD_NATAL_NEVE: "linear-gradient(135deg, #e0f2fe 0%, #ffffff 50%, #93c5fd 100%)",
  GRAD_NATAL_BENGALA: "repeating-linear-gradient(135deg, #dc2626 0 8px, #f8fafc 8px 16px)",
  GRAD_ANONOVO_CHAMPANHE: "linear-gradient(135deg, #a16207 0%, #fef08a 50%, #ca8a04 100%)",
  GRAD_ANONOVO_FOGOS: "radial-gradient(circle at 50% 45%, #f472b6 0 18%, #facc15 19% 34%, #38bdf8 35% 52%, #1e1b4b 53% 100%)",
  GRAD_ANONOVO_BRANCO: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #fde68a 100%)",
  GRAD_ANONOVO_MEIANOITE: "linear-gradient(135deg, #0f172a 0%, #312e81 60%, #eab308 100%)",
  GRAD_ANONOVO_CONFETE: "linear-gradient(135deg, #ef4444 0 20%, #f59e0b 20% 40%, #22c55e 40% 60%, #3b82f6 60% 80%, #a855f7 80% 100%)",
  // Temporadas (item 10): as 5 cores do aniversário do criador (2/1)
  GRAD_ANIV_BOLO: "linear-gradient(135deg, #4a2511 0%, #7c3f1d 55%, #f9a8d4 56%, #fbcfe8 100%)",
  GRAD_ANIV_BALAO: "radial-gradient(circle at 35% 30%, #fecaca 0 12%, #ef4444 13% 60%, #991b1b 100%)",
  GRAD_ANIV_VELA: "linear-gradient(180deg, #fde047 0%, #f97316 30%, #e0f2fe 31%, #60a5fa 100%)",
  GRAD_ANIV_SERPENTINA: "repeating-linear-gradient(135deg, #ec4899 0 7px, #facc15 7px 14px, #22d3ee 14px 21px)",
  GRAD_ANIV_GLACE: "linear-gradient(135deg, #fdf2f8 0%, #f9a8d4 50%, #c084fc 100%)",
  // Temporadas (item 11, 20/11/2026): as 5 cores do Carnaval
  GRAD_CARNAVAL_CONFETE: "radial-gradient(circle at 25% 30%, #facc15 0 9%, transparent 10%), radial-gradient(circle at 70% 60%, #22d3ee 0 9%, transparent 10%), radial-gradient(circle at 40% 75%, #f472b6 0 9%, transparent 10%), linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
  GRAD_CARNAVAL_SERPENTINA: "repeating-linear-gradient(135deg, #22c55e 0 7px, #facc15 7px 14px, #a855f7 14px 21px, #f97316 21px 28px)",
  GRAD_CARNAVAL_PAETE: "linear-gradient(135deg, #f59e0b 0%, #fde68a 25%, #d946ef 50%, #fde68a 75%, #0ea5e9 100%)",
  GRAD_CARNAVAL_FREVO: "conic-gradient(from 0deg, #ef4444 0 25%, #facc15 25% 50%, #22c55e 50% 75%, #3b82f6 75% 100%)",
  GRAD_CARNAVAL_MASCARA: "linear-gradient(135deg, #1e1b4b 0%, #7e22ce 50%, #facc15 100%)",
  // Temporadas (item 11, 26/11/2026): as 5 cores do Dia da Mulher (o roxo é a cor do dia; cada uma lembra uma homenagem)
  GRAD_MULHER_VIOLETA: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 50%, #c084fc 100%)",
  GRAD_MULHER_BUQUE: "radial-gradient(circle at 30% 35%, #f472b6 0 12%, transparent 13%), radial-gradient(circle at 65% 55%, #c084fc 0 12%, transparent 13%), linear-gradient(135deg, #831843, #6d28d9)",
  GRAD_MULHER_LAVANDA: "linear-gradient(135deg, #a78bfa 0%, #e9d5ff 50%, #a78bfa 100%)",
  GRAD_MULHER_PODIO: "linear-gradient(135deg, #b45309 0%, #facc15 50%, #7c3aed 100%)",
  GRAD_MULHER_AURORA: "linear-gradient(135deg, #db2777 0%, #a855f7 50%, #38bdf8 100%)",
};
// Temporadas (docs/Temporadas.md, item 6): 5 cores e 5 emojis por temporada, só na paleta durante a época.
// Jogador cadastrado que escolhe um deles recebe a pergunta "Quer usar durante a temporada?"; o estilo fica salvo só
// na temporada (TEMPORADA_ESTILO_KEY) e a ficha continua com o estilo de sempre, então ele volta sozinho no fim.
const TEMPORADA_ESTILOS = {
  natal: {
    cores: ["GRAD_NATAL_GORRO", "GRAD_NATAL_PINHEIRO", "GRAD_NATAL_DOURADO", "GRAD_NATAL_NEVE", "GRAD_NATAL_BENGALA"],
    nomesCores: ["Gorro do Noel", "Pinheiro", "Estrela dourada", "Neve", "Bengala doce"],
    emojis: ["🎅", "🤶", "🦌", "⛄", "🎄"],
  },
  anoNovo: {
    cores: ["GRAD_ANONOVO_CHAMPANHE", "GRAD_ANONOVO_FOGOS", "GRAD_ANONOVO_BRANCO", "GRAD_ANONOVO_MEIANOITE", "GRAD_ANONOVO_CONFETE"],
    nomesCores: ["Champanhe", "Fogos", "Roupa branca", "Meia-noite", "Confete"],
    emojis: ["🎆", "🥂", "🍾", "🎇", "🕛"],
  },
  aniversario: {
    cores: ["GRAD_ANIV_BOLO", "GRAD_ANIV_BALAO", "GRAD_ANIV_VELA", "GRAD_ANIV_SERPENTINA", "GRAD_ANIV_GLACE"],
    nomesCores: ["Bolo de chocolate", "Balão", "Vela acesa", "Serpentina", "Glacê"],
    emojis: ["🎂", "🧁", "🎊", "🎉", "🕯️"],
  },
  carnaval: {
    cores: ["GRAD_CARNAVAL_CONFETE", "GRAD_CARNAVAL_SERPENTINA", "GRAD_CARNAVAL_PAETE", "GRAD_CARNAVAL_FREVO", "GRAD_CARNAVAL_MASCARA"],
    nomesCores: ["Confete", "Serpentina", "Paetê", "Sombrinha de frevo", "Máscara"],
    emojis: ["🎺", "💃", "🎷", "🪘", "🎊"],
  },
  mulher: {
    cores: ["GRAD_MULHER_VIOLETA", "GRAD_MULHER_BUQUE", "GRAD_MULHER_LAVANDA", "GRAD_MULHER_PODIO", "GRAD_MULHER_AURORA"],
    nomesCores: ["Violeta", "Buquê", "Lavanda", "Pódio", "Aurora"],
    emojis: ["💐", "🌷", "🌺", "💜", "🌻"],
  },
};
const TEMPORADA_ESTILO_KEY = "perfil_jf_estilo_temporada";
const AVATARS = [
  "😎",
  "🤠",
  "👽",
  "🤖",
  "👻",
  "🦄",
  "🦁",
  "🐉",
  "🧙‍♂️",
  "🥷",
  "🕵️‍♂️",
  "👸",
  "🦸",
  "🧛",
  "🧜",
  "🧟",
  "⚽",
  "💩",
  "🍦",
  "🃏",
  "🍺",
  "👶",
  "🛸",
  "🎲",
  "🎭",
  "🔥",
  "🥸",
  "🦉",
  "🐙",
  "🍕",
];
const AVATARS_EXTRA = ["💀", "😈", "🤡", "🦈", "🐺", "🦅", "🐍", "👑", "🏆", "🎸", "🧠", "🥶", "🤑", "🦍"];
const AVATARS_KIDS = ["🐶", "🐱", "🐰", "🦊", "🐼", "🐸", "🦖", "🐢", "🦋", "🚀", "🧸", "🎈", "🍭", "🌈", "⭐", "🐧"];
// 1.7.10.6 · Presentes do JF: cor, emoji e nick exclusivos de quem testou o online com ele. O presente vale pra quem
// usa um dos nicks (do jeito que a pessoa joga). Emoji com mais de um: troca a cada carta (gira: true).
// neon = [cor do nome, cor do brilho] (o degradê é escuro: o nome aparece claro e brilhando, como o Ônix).
const PRESENTES = [
  { id: "henrique", nome: "Henrique", re: /^carro\s*pika([^a-z]|$)/, cor: "GRAD_DIABINHO", emojis: ["😈"], neon: ["#e9d5ff", "#a855f7"] },
  { id: "rafa", nome: "Rafa", re: /^bs\s*lord\s*rafa([^a-z]|$)/, cor: "GRAD_SANGUE", emojis: ["💣", "🦇"], gira: true, neon: ["#ffd7d7", "#ff1f1f"] },
  { id: "vitinho", nome: "Vitinho", re: /^(vitinho|vinefa)([^a-z]|$)/, cor: "GRAD_SHINOBI", emojis: ["🥷"], neon: ["#dbeafe", "#3b82f6"] },
  { id: "typingg", nome: "Typingg", re: /^(typingg([\s_]?kk)?|the\s*devil)([^a-z]|$)/, cor: "GRAD_KIRITO", emojis: ["⚔️"], neon: ["#f8fafc", "#94a3b8"] },
];
// no Júnior, os emojis de presente que não são de criança ficam de fora (a cor continua)
const PRESENTE_FORA_JUNIOR = ["😈", "💣", "🥷", "⚔️"];
const AVATAR_EXCLUSIVE = ["😎", "👸"].concat(...PRESENTES.map((p) => p.emojis));
const OWNER_ANNE_RE = /^an{1,2}(e|izinha|izinho)(zinha|zinho|zona)?([^a-z]|$)/;
// Conteúdo ligado à Anne (cor, emoji, falas, memória do C.A.O.S.): liga/desliga no Cérebro (aba Falas). Desligado por padrão.
const OWNER_JF_RE = /^jf([^a-z]|$)/;
const CATEGORY_LABELS = {
  ANO: "um ano",
  PESSOA: "uma pessoa",
  LUGAR: "um lugar",
  COISA: "uma coisa",
  ANIMAL: "um animal",
};
const JUNIOR_CARD_LIMIT = 200;
const CLASSICO_MIX_OS = 0.05;
const CLASSICO_MIX_JR = 0.05;
const OLDSCHOOL_META_CARTAS = 200;
const TEAM_INFO = {
  red: { label: "Vermelha", color: "#e94560", emoji: "🔴" },
  blue: { label: "Azul", color: "#38bdf8", emoji: "🔵" },
  green: { label: "Verde", color: "#10b981", emoji: "🟢" },
  // 1.7.10.6 (pedido do JF): RGB + preto e branco, 5 equipes pra sempre dar pra dividir até 10 jogadores
  black: { label: "Preta", color: "#4b5563", emoji: "⚫" },
  white: { label: "Branca", color: "#f1f5f9", emoji: "⚪" },
};
const AGE_BRACKETS = [
  { id: "crianca", label: "6-12", cor: "#22c55e" },
  { id: "pre", label: "12-16", cor: "#f97316" },
  { id: "jovem", label: "16-18", cor: "#ef4444" },
  { id: "adulto", label: "18+", cor: "#e5e7eb" },
];
// Chance de cada categoria sair no Hardcore (ANIMAL conta como COISA).
const CATEGORY_WEIGHTS_HARDCORE = { ANO: 0.3, PESSOA: 0.3, LUGAR: 0.2, COISA: 0.2 };
const BONUS_HOUSE_INTERVAL = 10;
const PALPITE_STOCK = 5;
const PICK_TIME_LIMIT = 30;
const SPECIAL_TIME_LIMIT = 15;
const PAUSA_EXPIRA_MS = 5 * 60 * 1e3;
const CAOS_FATIGUE_CHANCE = 1;
const CAOS_TEMPERAMENTOS = {
  normal: { nome: "normal", t: 0, c: 0 },
  sensivel: { nome: "sensível à demora", t: 0.5, c: 0, pac: 1.6 },
  generoso: { nome: "generoso", t: -0.5, c: 1.5 },
  rabugento: { nome: "rabugento", t: 1, c: -1.2 },
  eletrico: { nome: "elétrico", t: 0.8, c: 1, ruido: 1.8 },
};
const CAOS_MOOD_ALVO = {
  animado: { tensao: 3, calor: 8 },
  normal: { tensao: 5, calor: 5 },
  esquentou: { tensao: 6, calor: 7 },
  impaciente: { tensao: 7, calor: 4 },
  cansado: { tensao: 4.5, calor: 2 },
};
const CAOS_VOICE_MATRIZ = {
  frustrado: [1.03, 0.92],
  orgulhoso: [1.08, 1.12],
  entediado: [0.94, 0.92],
  desafiante: [1.1, 1.06],
};
const CAOS_VOICE_EMO = {
  calmo: [1, 1],
  orgulho: [1.06, 1.1],
  raiva: [1.04, 0.95],
  deboche: [1.02, 1.03],
  tedio: [0.94, 0.92],
  carinho: [0.98, 1.06],
  desafio: [1.06, 1.04],
  pensando: [0.98, 1],
  preocupado: [1.03, 1.03],
  festa: [1.1, 1.12],
  surpresa: [1.08, 1.1],
  triste: [0.93, 0.9],
  furia: [1.08, 0.92],
  julgando: [0.97, 0.97],
  espiando: [0.96, 0.98],
  recompondo: [0.97, 0.98],
  medo: [1.08, 1.1],
  ansiedade: [1.08, 1.05],
  vergonha: [0.96, 1.05],
  nojo: [0.95, 0.93],
  nostalgia: [0.94, 0.96],
  alivio: [0.97, 1],
};
const CAOS_FAMILIA_ALVO = {
  passivoAgressivo: { tensao: 7, calor: 1 },
  decepcaoProfunda: { tensao: 8, calor: 2 },
  otimismoIrritado: { tensao: 8, calor: 7 },
  alegriaAnsiosa: { tensao: 9, calor: 8 },
  tecnicoTI: { tensao: 4, calor: 1 },
  narradorEsportivo: { tensao: 8, calor: 9 },
  malandro: { tensao: 5, calor: 8 },
  irritado: { tensao: 9, calor: 4 },
  irritacaoEsquecida: { tensao: 8, calor: 4 },
  timidoAgressivo: { tensao: 8, calor: 3 },
  culpaJF: { tensao: 7, calor: 4 },
  quebraParede: { tensao: 6, calor: 5 },
  autodebate: { tensao: 6, calor: 3 },
  piadaRuim: { tensao: 6, calor: 3 },
  carinho: { tensao: 2, calor: 9 },
  carente: { tensao: 3, calor: 7 },
  cumpliceMestre: { tensao: 3, calor: 7 },
  yandere: { tensao: 4, calor: 8 },
  jfMeta: { tensao: 3, calor: 7 },
  recadoMestre: { tensao: 3, calor: 6 },
  distraido: { tensao: 4, calor: 2 },
  piadaEsquecida: { tensao: 4, calor: 2 },
  desanda: { tensao: 5, calor: 2 },
  semContexto: { tensao: 4, calor: 2 },
  autoconsciencia: { tensao: 4, calor: 3 },
  mudancaAssunto: { tensao: 4, calor: 3 },
  tristezaIrritada: { tensao: 8, calor: 2 },
  sarcasmoCarente: { tensao: 3, calor: 8 },
  confusaoOtimista: { tensao: 6, calor: 6 },
};
const CAOS_OS_FAMILIAS_BOBAS = [
  "piadaRuim",
  "piadaEsquecida",
  "semContexto",
  "desanda",
  "distraido",
  "yandere",
  "carente",
  "timidoAgressivo",
  "microMeta",
  "mudancaAssunto",
  "alegriaAnsiosa",
];
const CAOS_MARCADO_REVELA_CHANCE = 0.12;
const CAOS_CONTINUIDADE_CHANCE = { 2: 0.15, 3: 0.3 };
const CAOS_CARDMEM_KEY = "perfil5_caos_cardmem";
const CAOS_CARDMEM_ALPHA = 0.25;
const CAOS_MIN_LEITURA_MS = 2200;
const CAOS_MOOD_PIORA = ["normal", "esquentou", "impaciente", "cansado"];
const GEMS_TO_WIN = 4;
const GEM_CLUE_LIMIT = { classico: 5, hardcore: 3, express: 3, junior: 5, oldschool: 5 };
const GEM_INFO = {
  ANO: { name: "ANO", letter: "A", color: "#3b82f6" },
  PESSOA: { name: "PESSOA", letter: "P", color: "#ef4444" },
  LUGAR: { name: "LUGAR", letter: "L", color: "#10b981" },
  COISA: { name: "COISA", letter: "C", color: "#a855f7" },
  ANIMAL: { name: "ANIMAL", letter: "A", color: "#f59e0b" },
};
// Selo da categoria na carta aberta (ícone + nome, na cor da categoria).
const CAT_SELO_ICONE = { ANO: "📅", PESSOA: "🧑", LUGAR: "📍", COISA: "📦", ANIMAL: "🐾" };
const WIN_CONDITIONS = {
  casa: {
    icon: "🏠",
    label: "A Moda da Casa",
    hint: "No começo da partida o C.A.O.S. sorteia o modo da mesa: Tabuleiro, Pontos ou Joias. Vale para todo mundo.",
  },
  joias: {
    icon: "💎",
    label: "Só Joias",
    hint: "Vence quem juntar as 4 joias. O tabuleiro anda, mas chegar no fim não vence.",
  },
  pontos: {
    icon: "🔢",
    label: "Pontos",
    hint: "Vence quem somar a meta em PONTOS. Sem joias; o tabuleiro é só enfeite.",
  },
  tabuleiro: {
    icon: "🎲",
    label: "Clássico",
    hint: "Estilo Perfil de tabuleiro: vence quem chegar primeiro na casa final. Sem joias; pontos não contam.",
  },
};
const GEMS_MIN_PLAYERS = 4;
// "A Moda da Casa": no começo da partida o C.A.O.S. sorteia UM destes modos para a mesa toda.
const CASA_MODOS = ["tabuleiro", "pontos", "joias"];
// Meta de pontos da Moda da Casa (quando o sorteio cai em Pontos), por número de jogadores.
// Simulação de equilíbrio (ferramentas/simular_equilibrio.js, 10 mil partidas por mesa): 200 deixa Pontos com a mesma
// duração do Tabuleiro em qualquer mesa (a tabela 200..400 deixava Pontos até 141% mais longo).
const CASA_META_PONTOS = { 2: 200, 3: 200, 4: 200, 5: 200, 6: 200 };
// Na Moda da Casa sorteada em Joias, a joia vale com 1 dica real a mais que o limite do modo
// (Clássico: até 6). Simulação: assim Joias dura o mesmo que Tabuleiro e Pontos (diferença <= 6%).
const CASA_JOIA_DICAS_EXTRA = 1;
// Último modo sorteado (para não repetir na partida seguinte).
const CASA_ULTIMO_KEY = "perfil5_casa_ultimo";
// Visual do jogo neste aparelho: "0" = Modo Claro; sem valor ou "1" = Modo Noturno (padrão).
const NOTURNO_KEY = "perfil5_noturno";
// Risadinha do C.A.O.S. nas zoeiras: chance por fala, bancos de zoeira e as risadas.
const CAOS_RISADA_CHANCE = 0.2;
const CAOS_RISADA_BANCOS =
  /^(erro|esgotouComResposta|especialVoltou|especialPercaVez|fominha|dicaRepetida|acido|nivelZero|desistiu|implicancia|duploPadrao|bolaCristalErro|absurdo)/;
const CAOS_RISADAS = [
  "HAHAHA!",
  "Hahaha.",
  "Ha!",
  "Hehehe...",
  "HA! Trouxa!",
  "Hahaha, essa foi longe.",
  "Ha, se lascou!",
];
const CAOS_RISADAS_JUNIOR = ["Hihihi!", "Hehe!", "Hahaha!", "Ops, hihi."];
// Trava de joias: no máximo esta quantidade por jogador (ou equipe) em cada rodada,
// sempre que o modo em jogo for Joias (Moda da Casa sorteada em Joias ou "Só Joias").
const JOIAS_POR_RODADA = 2;
// Última rodada: quando alguém bate a meta, a rodada termina para todos terem jogado o
// mesmo número de vezes (menos no Express). Vence quem estiver na frente no fim da rodada.
const ULTIMA_RODADA = true;
const PALPITE_MODES_OK = ["classico", "junior", "oldschool", "corrida"];
// 1.7.10.6 · Corrida contra o Tempo (regras do JF em docs/Modos_1.7.10.6.md): relógio geral de 30 min (+10 s por
// carta acertada), carta de 3:00, 25 s pra escolher a dica e 25 s pra responder (1.7.10.6.1), intervalo de 15 s congelado.
// 2.0.9.3 (JF, 01/12/2026: "acho que seria legal a Corrida ser online, dá mais motivo pra galera jogar com os amigos
// online"): a Corrida pede a sala online aberta. Chave única: false volta a Corrida no aparelho único da mesa. É "let"
// pros testes da mecânica da Corrida poderem jogar sem montar sala.
let CORRIDA_SO_ONLINE = true;
const CORRIDA_TEMPO_MS = 30 * 60e3; // regra do JF: 30 min é o tempo padrão da Corrida e não entra no balanceamento (1.7.10.9.1 desfez os 20 min)
const CORRIDA_BONUS_MS = 10e3;
const CORRIDA_CARTA_MS = 180e3; // 1.7.10.6.1 (JF: "ridiculamente rápido"): 3:00 (era 2:30), pra caber a vez mais longa
const CORRIDA_VEZ_SEG = 25; // 1.7.10.6.1 (JF): 25 s pra responder (a resposta falada não muda)
const CORRIDA_ESCOLHA_SEG = 15; // 1.7.10.9.3 (JF, 23/10): 15 s pra escolher a dica; não escolheu, uma dica abre sozinha (sem pular a vez)
const CORRIDA_INTERVALO_SEG = 20; // 1.7.10.9.3 (JF): 20 s entre as cartas (era 15), por causa da trava de 3 s da lojinha; 20 é o teto (30 estraga o ritmo)
// Eventos da Corrida (spec do JF de 17/10 à noite + balanceamento): penalidades, carta morta, bomba, duelo, Hardcore
const CORRIDA_CARTA_HC_MS = 90e3; // Hardcore: 1:30 de carta…
const CORRIDA_VEL_HC = 1.5; // …correndo 1,5×
const CORRIDA_VEL_EX = 2; // 1.8 · Extreme: tudo do Hardcore, com a carta correndo 2×
const CORRIDA_VEZ_HC_SEG = 15; // Hardcore: 15 s pra escolher e 15 pra responder (1.7.10.6.1: era 10)
const CORRIDA_JANELA_SEG = 15; // relâmpago (Hardcore / Juízo Final): a dica fica aberta 15 s esperando alguém bater (era 10)
const CORRIDA_ERRO_MS = 1e3; // errou: a carta perde 1 s
const CORRIDA_ABSURDO_MS = 3e3; // 1.7.10.6.1 (JF): resposta absurda: a carta perde 3 s
const CORRIDA_PULO_MS = 2e3; // pulou ("nem tentou"): a carta perde 2 s
const CORRIDA_MORTE_MS = 60e3; // carta que morre sem acerto: o geral perde 1 min
const CORRIDA_JUIZO_MS = 60e3; // último minuto = Juízo Final
const CORRIDA_BOMBA_ERRO_MS = 5e3; // na Bomba-Relógio, cada erro/pulo tira 5 s do geral
const CORRIDA_BOMBA_BONUS_MS = 20e3; // e desarmar dá +20 s (em vez de +10)
const CORRIDA_BOMBA_QUOTA = { normal: 2, hardcore: 4 };
const CORRIDA_EVENTO_FORA_MS = 3 * 60e3; // bomba e duelo não saem nos 3 min finais
const CORRIDA_DUELO_MAX = 2;
const CORRIDA_DUELO_VEL = 2; // no duelo a carta corre 2× e o geral congela
const CORRIDA_DUELO_ROUBO = 25; // quem vence o duelo rouba 25 pontos de quem perdeu (Tempo)
// 1.7.10.6 · Modo C.A.O.S. (handoff do JF de 17/10, docs/Modos_1.7.10.6.md): online, 16+, um dispositivo por pessoa
const MC_TEMPO_MS = 15 * 60e3; // partida (1.7.10.9.3, JF: 15 min; era 10)
const MC_RODADA_MS = 5 * 60e3; // rodada (no máximo)
const MC_JANELA_SEG = 25; // janela de palpite de cada dica (1.7.10.6.1, galera: "rápido demais": era 15)
const MC_TURBO_SEG = 8; // Modo Turbo (era 5)
const MC_DUELO_VITORIAS = 2; // 1.7.10.9.3 (JF): duelo e revanche em melhor de 3 (quem ganhar 2 rodadas leva)
const MC_PAUSA_VEZ_MS = 6000; // respiro antes da próxima vez, com o resultado na tela (1.7.10.6.1, Henrique: 1,5 → 4,5 s; 1.7.10.9.3, JF: 6 s)
const MC_INTERVALO_SEG = 20; // lobby entre rodadas (tudo congelado). 1.7.10.9.3 (JF): 20 s (era 15), por causa da trava de 3 s da lojinha; 20 é o teto
const MC_RAPIDO_MS = 5e3; // acertou nos 5 primeiros segundos da janela: bônus de PC
const MC_PC = { rodada: 10, rapido: 5, pinata: 30, batata: 50, imposto: 10, bonus: 20 };
/* Lojinha do C.A.O.S. (Pontos de Caos). 1.7.10.6 (pedido do JF): nomes próprios do modo (diferentes dos da Corrida),
   2 itens novos (Olho do C.A.O.S. e Assalto Relâmpago) e vitrine sorteada a cada intervalo: MC_VITRINE itens, 1 a 3
   de cada, preço variando ±20%. Balanceamento: ~10 a 25 PC por rodada, então item de 15–25 é toda rodada, 40+ é
   guardar 2–3 rodadas. "peso" = chance relativa de aparecer. As chaves (corte, folego…) seguem as mesmas no código. */
const MC_LOJA = {
  corte: { ic: "✂️", nome: "Tesoura do Caos", preco: 15, peso: 3, desc: "na hora: a janela da dica cai pra 6 s (todo mundo vê o tempo voar)" },
  folego: { ic: "💖", nome: "Vida Extra", preco: 20, peso: 3, desc: "errou? uma 2ª tentativa na mesma dica" },
  mordaca: { ic: "🤐", nome: "Mordaça", preco: 30, peso: 2, desc: "trava o botão de palpite de alguém nesta dica (o Mestre não)" },
  desfib: { ic: "🧟", nome: "Ressurreição", preco: 35, peso: 2, desc: "quando a carta for hibernar: a próxima dica só pra você, tentativa solo" },
  congelar: { ic: "🥶", nome: "Era do Gelo", preco: 40, peso: 2, desc: "na hora: os outros ficam travados por 7 s e só você pode palpitar" },
  espelho: { ic: "🪞", nome: "Espelho Refletor", preco: 45, peso: 2, desc: "fica guardado: devolve a próxima agressão (roubo, mordaça, assalto, punição)" },
  kevlar: { ic: "🦺", nome: "Colete Anti-Caos", preco: 60, peso: 1, desc: "fica guardado: anula 1 roubo, assalto ou punição contra você" },
  olho: { ic: "👁️", nome: "Olho do C.A.O.S.", preco: 45, peso: 1, desc: "na janela da dica: a 1ª letra da resposta aparece só pra você" },
  assalto: { ic: "💸", nome: "Assalto Relâmpago", preco: 25, peso: 2, desc: "na hora da compra: leva 15 PC de quem tem mais PC (fora você)" },
  // Temporadas (docs/Temporadas.md, item 5): 5 itens de Natal. Só aparecem na vitrine durante o Natal, e cada um vira
  // um item de sempre na hora da compra ("base", "qtd" unidades) ou um item sorteado ("surpresa").
  natalSurpresa: { ic: "🎁", nome: "Presente Surpresa", preco: 25, peso: 2, temporada: "natal", surpresa: ["corte", "folego", "mordaca", "olho", "espelho"], desc: "um item sorteado da lojinha, embrulhado pelo C.A.O.S." },
  natalMeia: { ic: "🧦", nome: "Meia Recheada", preco: 30, peso: 2, temporada: "natal", base: "folego", qtd: 2, desc: "2 Vidas Extras de uma vez (errou? 2ª tentativa na mesma dica)" },
  natalBoneco: { ic: "⛄", nome: "Boneco de Neve", preco: 35, peso: 2, temporada: "natal", base: "congelar", desc: "uma Era do Gelo mais barata: os outros ficam travados por 7 s" },
  natalEstrela: { ic: "🌟", nome: "Estrela Guia", preco: 40, peso: 1, temporada: "natal", base: "olho", desc: "um Olho do C.A.O.S.: a 1ª letra da resposta só pra você" },
  natalGorro: { ic: "🎅", nome: "Gorro Protetor", preco: 50, peso: 1, temporada: "natal", base: "kevlar", desc: "um Colete Anti-Caos: anula 1 roubo, assalto ou punição contra você" },
  // Ano Novo (31/12 e 1/1): mais 5, do mesmo jeito
  anoNovoChampanhe: { ic: "🍾", nome: "Champanhe Surpresa", preco: 25, peso: 2, temporada: "anoNovo", surpresa: ["corte", "folego", "mordaca", "olho", "espelho"], desc: "estoura a rolha e sai um item sorteado da lojinha" },
  anoNovoLentilha: { ic: "🥣", nome: "Lentilha da Sorte", preco: 30, peso: 2, temporada: "anoNovo", base: "folego", qtd: 2, desc: "2 Vidas Extras de uma vez (errou? 2ª tentativa na mesma dica)" },
  anoNovoFogos: { ic: "🎆", nome: "Queima de Fogos", preco: 35, peso: 2, temporada: "anoNovo", base: "congelar", desc: "uma Era do Gelo mais barata: os outros ficam olhando os fogos, travados por 7 s" },
  anoNovoUvas: { ic: "🍇", nome: "12 Uvas", preco: 40, peso: 1, temporada: "anoNovo", base: "olho", desc: "um Olho do C.A.O.S.: a 1ª letra da resposta só pra você" },
  anoNovoBranco: { ic: "🤍", nome: "Roupa Branca", preco: 50, peso: 1, temporada: "anoNovo", base: "kevlar", desc: "um Colete Anti-Caos: paz no ano novo, anula 1 roubo, assalto ou punição contra você" },
  aniversarioPresente: { ic: "🎀", nome: "Presente do Aniversariante", preco: 25, peso: 2, temporada: "aniversario", surpresa: ["corte", "folego", "mordaca", "olho", "espelho"], desc: "um item sorteado da lojinha, com laço e tudo" },
  aniversarioBolo: { ic: "🎂", nome: "Fatia de Bolo", preco: 30, peso: 2, temporada: "aniversario", base: "folego", qtd: 2, desc: "2 Vidas Extras de uma vez (errou? 2ª tentativa na mesma dica)" },
  aniversarioVela: { ic: "🕯️", nome: "Assopra a Vela", preco: 35, peso: 2, temporada: "aniversario", base: "congelar", desc: "uma Era do Gelo mais barata: os outros param pra cantar parabéns, travados por 7 s" },
  aniversarioBrigadeiro: { ic: "🍫", nome: "Brigadeiro", preco: 40, peso: 1, temporada: "aniversario", base: "olho", desc: "um Olho do C.A.O.S.: a 1ª letra da resposta só pra você" },
  aniversarioChapeu: { ic: "🥳", nome: "Chapéu de Festa", preco: 50, peso: 1, temporada: "aniversario", base: "kevlar", desc: "um Colete Anti-Caos: ninguém estraga a festa, anula 1 roubo, assalto ou punição contra você" },
  // Temporadas (item 11, 20/11/2026): Carnaval na lojinha do Modo C.A.O.S.
  carnavalConfete: { ic: "🎊", nome: "Chuva de Confete", preco: 25, peso: 2, temporada: "carnaval", surpresa: ["corte", "folego", "mordaca", "olho", "espelho"], desc: "joga confete pra cima e cai um item sorteado da lojinha" },
  carnavalMarchinha: { ic: "🎺", nome: "Marchinha", preco: 30, peso: 2, temporada: "carnaval", base: "folego", qtd: 2, desc: "2 Vidas Extras de uma vez (errou? 2ª tentativa na mesma dica)" },
  carnavalTrio: { ic: "🚚", nome: "Trio Elétrico", preco: 35, peso: 2, temporada: "carnaval", base: "congelar", desc: "uma Era do Gelo mais barata: os outros param pra ver o trio passar, travados por 7 s" },
  carnavalMascara: { ic: "🎭", nome: "Máscara", preco: 40, peso: 1, temporada: "carnaval", base: "olho", desc: "um Olho do C.A.O.S.: a 1ª letra da resposta só pra você" },
  carnavalAbada: { ic: "👕", nome: "Abadá VIP", preco: 50, peso: 1, temporada: "carnaval", base: "kevlar", desc: "um Colete Anti-Caos: área VIP, anula 1 roubo, assalto ou punição contra você" },
  // Temporadas (item 11, 26/11/2026): Dia da Mulher na lojinha do Modo C.A.O.S. (temas de homenagem, sem piada)
  mulherBuque: { ic: "💐", nome: "Buquê Surpresa", preco: 25, peso: 2, temporada: "mulher", surpresa: ["corte", "folego", "mordaca", "olho", "espelho"], desc: "um buquê com um item sorteado da lojinha escondido entre as flores" },
  mulherLaboratorio: { ic: "🔬", nome: "Laboratório", preco: 30, peso: 2, temporada: "mulher", base: "folego", qtd: 2, desc: "2 Vidas Extras de uma vez: experimento que deu errado se repete (errou? 2ª tentativa na mesma dica)" },
  mulherPodio: { ic: "🏅", nome: "Pódio", preco: 35, peso: 2, temporada: "mulher", base: "congelar", desc: "uma Era do Gelo mais barata: os outros param pra aplaudir, travados por 7 s" },
  mulherLupa: { ic: "🔎", nome: "Lupa da Cientista", preco: 40, peso: 1, temporada: "mulher", base: "olho", desc: "um Olho do C.A.O.S.: a 1ª letra da resposta só pra você" },
  mulherRede: { ic: "🤝", nome: "Rede de Apoio", preco: 50, peso: 1, temporada: "mulher", base: "kevlar", desc: "um Colete Anti-Caos: ninguém fica sozinha, anula 1 roubo, assalto ou punição contra você" },
};
const MC_VITRINE = 5;
const LOJA_TRAVA_MS = 3e3; // 1.7.10.9.3 (JF): no intervalo a vitrine aparece na hora, mas os botões só liberam depois de 3 s (pra dar tempo de ler)
/* 1.7.10.9.2 · Presente do C.A.O.S. (a "Mochila" que o JF levou pro GPT em 17/10, enxugada): pra quem ficou muito pra
   trás. No intervalo, depois de 3 cartas encerradas (capturadas ou mortas), se houver um líder só e um lanterna só com
   MC_PRESENTE_DIF cartas ou mais de diferença, o lanterna ganha 1 item da lojinha. Uma vez por partida (pra mesa toda).
   Os itens são os da Mochila que já existem na lojinha: Olho (1ª letra), Vida Extra (2ª chance) e Mordaça (calar alguém
   numa dica). O "dado viciado" ficou de fora (mexe num duelo que tem que ser justo). */
const MC_PRESENTE_DIF = 2;
const MC_PRESENTE_CARTAS = 3;
const MC_PRESENTE_ITENS = ["olho", "folego", "mordaca"];
const MC_ASSALTO_PC = 15;
const MC_PINATA_PALAVRAS = ["EU QUERO", "CAOS", "ME DA", "BOOM", "PINHATA", "AGORA", "SOCORRO", "PERFIL"];
/* Lojinha de Sobrevivência: só online, só na vitória por Tempo, só no intervalo, uma só pra mesa (quem compra primeiro
   leva). 1.7.10.6 (pedido do JF): nomes próprios da Corrida (diferentes dos do Modo C.A.O.S.), catálogo maior e
   vitrine sorteada a cada intervalo: CORRIDA_VITRINE itens, 1 a 3 de cada, preço variando ±20% (de 5 em 5).
   Balanceamento: na vitória por Tempo um acerto vale ~60–140 pontos, então item barato é aposta e item caro é
   seguro. "peso" = chance relativa de aparecer na vitrine. */
const CORRIDA_LOJA = {
  congelar: { ic: "⏸️", nome: "Pausa Dramática", preco: 30, peso: 3, max: 1, desc: "o relógio geral para 15 s na próxima carta (vale pra mesa toda)" },
  folego: { ic: "🌬️", nome: "Segundo Fôlego", preco: 25, peso: 3, desc: "+15 s em cada vez sua na próxima carta" },
  escudo: { ic: "🧯", nome: "Seguro do Relógio", preco: 40, peso: 2, desc: "se a próxima carta morrer, a mesa não perde 1 min" },
  corte: { ic: "🎟️", nome: "Passe Livre", preco: 15, peso: 3, desc: "guarda: pula a sua vez sem gastar dica e sem os −2 s" },
  desfib: { ic: "⚡", nome: "Choque de Tempo", preco: 30, peso: 2, desc: "guarda: +15 s no relógio da carta, na hora que quiser" },
  cofrinho: { ic: "🐷", nome: "Cofrinho", preco: 25, peso: 2, desc: "a sua próxima carta acertada vale +40 pontos (dura até você acertar)" },
  ampulheta: { ic: "⏳", nome: "Ampulheta Extra", preco: 35, peso: 1, max: 1, desc: "+30 s no relógio geral na hora (bom pra quem está atrás; no Juízo Final não sai)" },
  ima: { ic: "🧲", nome: "Ímã de Pontos", preco: 20, peso: 2, desc: "se outro jogador acertar a próxima carta, você leva 20% do valor dela" },
  // Temporadas (item 5): 5 itens de Natal, só na vitrine durante o Natal (viram um item de sempre na compra)
  natalSurpresa: { ic: "🎁", nome: "Presente Surpresa", preco: 20, peso: 2, temporada: "natal", surpresa: ["corte", "desfib", "cofrinho"], desc: "um item sorteado (Passe Livre, Choque de Tempo ou Cofrinho)" },
  natalMeia: { ic: "🧦", nome: "Meia Recheada", preco: 25, peso: 2, temporada: "natal", base: "corte", qtd: 2, desc: "2 Passes Livres de uma vez (pula a sua vez sem gastar dica)" },
  natalBoneco: { ic: "⛄", nome: "Boneco de Neve", preco: 25, peso: 2, temporada: "natal", base: "congelar", max: 1, desc: "uma Pausa Dramática mais barata: o relógio geral para 15 s na próxima carta" },
  natalEstrela: { ic: "🌟", nome: "Estrela Guia", preco: 20, peso: 1, temporada: "natal", base: "cofrinho", desc: "um Cofrinho: a sua próxima carta acertada vale +40 pontos" },
  natalTreno: { ic: "🦌", nome: "Trenó do Noel", preco: 25, peso: 1, temporada: "natal", base: "desfib", desc: "um Choque de Tempo: +15 s no relógio da carta, na hora que quiser" },
  anoNovoChampanhe: { ic: "🍾", nome: "Champanhe Surpresa", preco: 20, peso: 2, temporada: "anoNovo", surpresa: ["corte", "desfib", "cofrinho"], desc: "um item sorteado (Passe Livre, Choque de Tempo ou Cofrinho)" },
  anoNovoOndas: { ic: "🌊", nome: "Sete Ondas", preco: 25, peso: 2, temporada: "anoNovo", base: "corte", qtd: 2, desc: "2 Passes Livres de uma vez (pula a sua vez sem gastar dica)" },
  anoNovoFogos: { ic: "🎆", nome: "Queima de Fogos", preco: 25, peso: 2, temporada: "anoNovo", base: "congelar", max: 1, desc: "uma Pausa Dramática mais barata: o relógio geral para 15 s na próxima carta" },
  anoNovoLentilha: { ic: "🥣", nome: "Lentilha da Sorte", preco: 20, peso: 1, temporada: "anoNovo", base: "cofrinho", desc: "um Cofrinho: a sua próxima carta acertada vale +40 pontos" },
  anoNovoContagem: { ic: "🕛", nome: "Contagem Regressiva", preco: 25, peso: 1, temporada: "anoNovo", base: "desfib", desc: "um Choque de Tempo: +15 s no relógio da carta, na hora que quiser" },
  aniversarioPresente: { ic: "🎀", nome: "Presente do Aniversariante", preco: 20, peso: 2, temporada: "aniversario", surpresa: ["corte", "desfib", "cofrinho"], desc: "um item sorteado (Passe Livre, Choque de Tempo ou Cofrinho)" },
  aniversarioBalao: { ic: "🎈", nome: "Balões", preco: 25, peso: 2, temporada: "aniversario", base: "corte", qtd: 2, desc: "2 Passes Livres de uma vez (pula a sua vez sem gastar dica)" },
  aniversarioParabens: { ic: "🎶", nome: "Parabéns pra Você", preco: 25, peso: 2, temporada: "aniversario", base: "congelar", max: 1, desc: "uma Pausa Dramática mais barata: o relógio geral para 15 s na próxima carta, todo mundo cantando" },
  aniversarioBrigadeiro: { ic: "🍫", nome: "Brigadeiro", preco: 20, peso: 1, temporada: "aniversario", base: "cofrinho", desc: "um Cofrinho: a sua próxima carta acertada vale +40 pontos" },
  aniversarioLingua: { ic: "🪅", nome: "Língua de Sogra", preco: 25, peso: 1, temporada: "aniversario", base: "desfib", desc: "um Choque de Tempo: +15 s no relógio da carta, na hora que quiser" },
  // Temporadas (item 11, 20/11/2026): Carnaval na lojinha da Corrida
  carnavalConfete: { ic: "🎊", nome: "Chuva de Confete", preco: 20, peso: 2, temporada: "carnaval", surpresa: ["corte", "desfib", "cofrinho"], desc: "um item sorteado (Passe Livre, Choque de Tempo ou Cofrinho)" },
  carnavalBloco: { ic: "🥁", nome: "Bloco de Rua", preco: 25, peso: 2, temporada: "carnaval", base: "corte", qtd: 2, desc: "2 Passes Livres de uma vez (pula a sua vez sem gastar dica)" },
  carnavalTrio: { ic: "🚚", nome: "Trio Elétrico", preco: 25, peso: 2, temporada: "carnaval", base: "congelar", max: 1, desc: "uma Pausa Dramática mais barata: o relógio geral para 15 s na próxima carta" },
  carnavalFantasia: { ic: "🎭", nome: "Fantasia Premiada", preco: 20, peso: 1, temporada: "carnaval", base: "cofrinho", desc: "um Cofrinho: a sua próxima carta acertada vale +40 pontos" },
  carnavalFrevo: { ic: "☂️", nome: "Passo de Frevo", preco: 25, peso: 1, temporada: "carnaval", base: "desfib", desc: "um Choque de Tempo: +15 s no relógio da carta, na hora que quiser" },
  // Temporadas (item 11, 26/11/2026): Dia da Mulher na lojinha da Corrida
  mulherBuque: { ic: "💐", nome: "Buquê Surpresa", preco: 20, peso: 2, temporada: "mulher", surpresa: ["corte", "desfib", "cofrinho"], desc: "um item sorteado (Passe Livre, Choque de Tempo ou Cofrinho)" },
  mulherCaminho: { ic: "🛤️", nome: "Caminho Aberto", preco: 25, peso: 2, temporada: "mulher", base: "corte", qtd: 2, desc: "2 Passes Livres de uma vez (pula a sua vez sem gastar dica)" },
  mulherPodio: { ic: "🏅", nome: "Pódio", preco: 25, peso: 2, temporada: "mulher", base: "congelar", max: 1, desc: "uma Pausa Dramática mais barata: o relógio geral para 15 s na próxima carta, todo mundo aplaudindo" },
  mulherNobel: { ic: "🏆", nome: "Prêmio Nobel", preco: 20, peso: 1, temporada: "mulher", base: "cofrinho", desc: "um Cofrinho: a sua próxima carta acertada vale +40 pontos" },
  mulherRecorde: { ic: "⏱️", nome: "Recorde Olímpico", preco: 25, peso: 1, temporada: "mulher", base: "desfib", desc: "um Choque de Tempo: +15 s no relógio da carta, na hora que quiser" },
};
const LOJA_TEMPORADA_VITRINE = 2; // itens da temporada que entram na vitrine, além dos de sempre
const CORRIDA_VITRINE = 4;
const CORRIDA_COFRINHO_PTS = 40;
const CORRIDA_IMA_FRACAO = 0.2;
// Emblema do verso da carta: anéis neon, losangos dourados, o "P" dentro do "?" e o olho do C.A.O.S.
const VERSO_EMBLEMA_SVG = `<svg class="back-icon verso-emblema" viewBox="0 0 160 160" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="vsGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c084fc"/><stop offset="0.55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#e879f9"/></linearGradient>
    <linearGradient id="vsOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#d4a017"/></linearGradient>
  </defs>
  <circle cx="80" cy="80" r="66" fill="none" stroke="#8b5cf6" stroke-opacity=".6" stroke-width="1.5"/>
  <circle cx="80" cy="80" r="57" fill="none" stroke="#e9c46a" stroke-opacity=".5" stroke-width="1"/>
  <path d="M80 2 l5 9 -5 9 -5 -9z M80 140 l5 9 -5 9 -5 -9z M2 80 l9 -5 9 5 -9 5z M140 80 l9 -5 9 5 -9 5z" fill="url(#vsOuro)"/>
  <path d="M55 60 A26 26 0 1 1 92 83 Q81 90 81 102" fill="none" stroke="url(#vsGrad)" stroke-width="12" stroke-linecap="round"/>
  <path d="M55 60 A26 26 0 1 1 92 83 Q81 90 81 102" fill="none" stroke="#fde68a" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/>
  <text class="vs-p" fill="#7c3aed" x="80" y="70" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="700">P</text>
  <g transform="translate(81 121)"><ellipse rx="11" ry="7" fill="url(#vsGrad)"/><ellipse rx="11" ry="7" fill="none" stroke="#fde68a" stroke-opacity=".7" stroke-width="1"/><circle r="3" fill="#fde68a"/></g>
</svg>`;
const DECK_LIMITE = { classico: 400, hardcore: 300, oldschool: 240, junior: 250, express: 50, corrida: 400, caos: 400 };
const CAOS_VOICE_OK =
  typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
const CAOS_MASTER_RE =
  /\bmestre\b[^.!?]*?(?:^|[\s,])(?:l[eê]|leia|ler|lendo|diga|dizer|diz|fale|fala|repita|repete|passe|entregue|mostre|avise|conte)(?=[\s,.!?…]|$)|n[aã]o (?:leia|l[eê])[^.!?]*voz alta|(?:^|[\s,])(?:leia|l[eê]|ler|lendo|lido|fale|diga|repita|anuncie)\s[^.!?]{0,40}em voz alta/i;
// Vozes masculinas conhecidas (iPhone: Felipe, Eddy, Reed, Rocko, Grandpa; Windows: Daniel, Antonio...).
const CAOS_MALE_VOICE_RE =
  /felipe|ant[oô]nio|daniel|ricardo|jorge|cristiano|donato|humberto|j[uú]lio|val[eé]rio|luciano|rodrigo|f[aá]bio|eddy|\breed\b|rocko|grandpa|masculin|\bmale\b/i;
// Vozes femininas conhecidas: perdem pontos na escolha automática.
const CAOS_FEMALE_VOICE_RE =
  /luciana|joana|catarina|francisca|thalita|maria|vit[oó]ria|let[ií]cia|raquel|\bflo\b|grandma|sandy|shelley|google portugu|female|feminin/i;
const CAOS_VOICE_STYLE = {
  animado: [1.06, 1.05],
  esquentou: [1.04, 1.04],
  normal: [1, 1],
  impaciente: [1, 0.98],
  cansado: [0.98, 0.97],
};
const CAOS_HIST_KEY = "perfil200_caos_hist";
const CAOS_JUNIOR_BLOCK_RE =
  /embaixo da cama|puxar o p[ée]|dane-se|burrinh|\bsons[ao]\b|fuzil|tiro foi|dilma|presidenta|mulher sapiens|mandioca|estocar vento|pacto com o al[ée]m|invocar uma entidade|sangue nos olhos|m[áa]rcia sensitiva|processo bonito|exposed|\binss\b|pneu queimado|casos de fam[íi]lia|tela azul da morte|lado sombrio|shinigami|round 6|black mirror|john wick|bodega|cagad/i;
const CAOS_RATINGS_KEY = "perfil5_caos_avaliacoes";
const CAOS_MATCHLOG_MAX = 150;
// Quantas avaliações (👍/👎 das falas) ficam guardadas no aparelho.
const CAOS_RATINGS_MAX = 500;
const CAOS_PALAVROES = [
  "porra",
  "caralh\\w*",
  "cu",
  "cuzao",
  "fdp",
  "pqp",
  "vsf",
  "vtnc",
  "tnc",
  "krl",
  "puta",
  "puto",
  "putaria",
  "arrombad[oa]s?",
  "buceta",
  "bosta",
  "merda",
  "foda-se",
  "fodid[oa]s?",
  "foder",
  "fodeu",
  "fode",
  "viad[oa]s?",
  "piranha",
  "cachorra",
  "cavala",
  "vagabund[oa]s?",
  "escrot[oa]s?",
  "fuck\\w*",
  "motherfuck\\w*",
  "bitch\\w*",
  "shit",
  "shits",
  "shitty",
  "asshole",
  "pussy",
  "whore",
  "slut",
];
const CAOS_EMOJIS = {
  erro: ["😬", "🫠", "🙃", "🤦", "😵‍💫", "🥴", "😮‍💨", "🫣", "🤨"],
  acerto: ["🎯", "🔥", "👏", "🤯", "💪", "🙌", "🥳", "⚡"],
  tempo: ["⏳", "⏰", "🐌", "☕", "😴", "🍿", "🥱"],
  apresentacao: ["🤖", "👋", "🧠", "🎙️", "👀", "📡"],
  espontaneo: ["💬", "🤔", "🎈", "👀", "🫥"],
  carinho: ["🥰", "💖", "🫶", "😳"],
  geral: ["🤖", "💬", "😏", "👀"],
};
const CAOS_EMOJI_FAMILIA = {
  distraido: ["🦋", "🤔", "🫥"],
  mudancaAssunto: ["🌀", "🤪"],
  hiperfoco: ["🔍", "🧐"],
  timido: ["🥺", "😳", "👉👈"],
  timidoAgressivo: ["😤", "🥺"],
  irritado: ["😠", "😤", "💢"],
  irritacaoEsquecida: ["🤷", "😅"],
  matematica: ["🧮", "➕", "🤯"],
  piadaEsquecida: ["🫥", "🤡"],
  desanda: ["🌀", "😵‍💫"],
  absurdo: ["🥔", "🚗", "🦫", "🐧", "🦆"],
  pseudoCiencia: ["🔬", "📊", "🧪"],
  nerd: ["🎮", "🧙", "🕹️"],
  cozinha: ["🍿", "🍰", "☕", "🥪"],
  memeBrasil: ["🇧🇷", "📺", "🎭"],
  internetAntiga: ["💾", "📼", "🖥️"],
  giriasAntigas: ["🕺", "📻", "💿"],
  microMeta: ["👀", "🫢"],
  trabalho: ["💼", "🏖️", "📎"],
  carinho: ["💖", "🥹", "🫶"],
  carente: ["🥲", "🫥"],
  yandere: ["👁️", "💘"],
  jfMeta: ["👨‍💻", "🫡"],
  culpaJF: ["👉", "👨‍💻"],
  quebraParede: ["🎙️", "🎭"],
  cumpliceMestre: ["🤝", "🤫"],
  recadoMestre: ["🤫", "✉️"],
  leituraConsciente: ["👁️", "📖"],
  protocolo: ["🚨", "📋"],
  autodebate: ["🗣️", "🤦"],
  semContexto: ["❓", "🫠"],
  metaBanco: ["📚", "🔁"],
  piadaRuim: ["🤖", "😏"],
  dilma: ["🎤", "🌬️", "🥔"],
  cinema: ["🎬", "🍿", "🎞️"],
  series: ["📺", "🍿", "📼"],
  anime: ["🍥", "⚡", "🌸"],
  games: ["🎮", "🕹️", "🎲"],
  musicaInternacional: ["🎸", "🎤", "🎧"],
  mpb: ["🎶", "🥁", "🇧🇷"],
  referenciaObscura: ["🧠", "🕵️", "🔮"],
  autoconsciencia: ["🔁", "🤔"],
};
const CAOS_GIRIAS = [
  "aura",
  "gag",
  "cringe",
  "mood",
  "crush",
  "random",
  "npc",
  "skill issue",
  "main character",
  "red flag",
  "plot twist",
  "vibe",
  "vibes",
  "delulu",
  "rizz",
  "sigma",
  "brainrot",
  "camp",
  "f no chat",
  "farmar",
];
// Falas do C.A.O.S. Formato de cada entrada:
//   "texto"            -> fala simples; o prefixo "[C.A.O.S.] " é colocado na hora (caosFalasMontar).
//   "texto {nome}"     -> {nome} vira o 1º argumento (normalmente o nome do jogador).
//   (a, b) => `...`    -> fala com lógica ou vários argumentos: usada como está (já traz o prefixo).
// Exceção: os grupos listados em CAOS_FALAS_LITERAIS guardam texto pronto e são usados como estão.
const CAOS_PREFIXO = "[C.A.O.S.] ";
const CAOS_FALAS_LITERAIS = [
  "transicaoPiorando",
  "transicaoMelhorando",
  "familiasSorteio",
  "pausaExpirada.continuou",
  "pausaExpirada.recomecou",
  "oldSchool.nostalgia",
  "naoCurti",
  "silencio",
  "iniciante.fimDasDicas",
  "caosCortado.semNome",
];
const CAOS_BIP = {
  raiva: [330, 277],
  furia: [262, 220],
  festa: [988, 1319],
  orgulho: [880, 1175],
  triste: [523, 440],
  carinho: [784, 988],
  surpresa: [659, 1047],
  preocupado: [587, 554],
  tedio: [440, 415],
  deboche: [698, 622],
  julgando: [494, 494],
  pensando: [622, 698],
  desafio: [740, 988],
  medo: [784, 740],
  nojo: [392, 370],
  ansiedade: [698, 740],
  vergonha: [659, 587],
  alivio: [587, 659],
  inveja: [415, 392],
  nostalgia: [494, 440],
  esperanca: [698, 880],
};
const CAOS_BALAO_MIN_MS = 2500;
const CAOS_BALAO_POS_VOZ_MS = 600;
// C.A.O.S. 4.2 (partida online de 4 pessoas: "o C.A.O.S. estava insuportável", todo mundo calou ele) tinha
// cortado pra 2 comentários por carta com 20 s entre eles. C.A.O.S. 4.3 (JF): falar bastante não é o
// problema (5 a 10 comentários por carta tudo bem); o problema era falar MUITO em POUCO tempo, uma fala
// atropelando a outra. Agora: até 10 comentários por carta, e o próximo só começa depois que o anterior
// TERMINOU, com um respiro. "Ouvido interno": se ele falou muito no último minuto, o respiro aumenta; se
// falou muito nas últimas 3 cartas, dobra. Avisos, regras e falas importantes não entram nessa conta.
// C.A.O.S. 4.4.2 (JF, 16/10: "ainda tá falando demais"): 10 → 6 comentários por carta; 18 → 12 em 3 cartas.
const CAOS_FALAS_POR_CARTA = 6;
const CAOS_RESPIRO_MS = 3500; // silêncio mínimo depois que a fala anterior terminou
const CAOS_RESPIRO_RAJADA_MS = 9000; // respiro quando ele já falou CAOS_RAJADA_FALAS vezes no último minuto
const CAOS_RAJADA_FALAS = 6;
const CAOS_FALA_INICIO_MIN_MS = 6000; // entre o começo de uma fala e o da próxima (fala curtinha não vira metralhadora)
const CAOS_FALAS_3_CARTAS = 12; // passou disso nas últimas 3 cartas: respiro em dobro
const CAOS_COLOR_NAMES = {
  "#dc2626": "vermelho-sangue",
  "#6366f1": "índigo",
  "#facc15": "amarelo-ouro",
  "#e94560": "vermelho",
  "#4ecdc4": "turquesa",
  "#ffd166": "amarelo",
  "#a78bfa": "roxo",
  "#38bdf8": "azul",
  "#fb923c": "laranja",
  "#ff9ecd": "rosa",
  "#8b5e3c": "marrom",
  "#9ca3af": "cinza",
  "#ffffff": "branco",
  "#2b2b2b": "preto",
  RGB: "arco-íris",
  "#39ff14": "verde neon",
  "#3d8b5f": "verde",
  GRAD_SUNSET: "pôr do sol",
  GRAD_OCEAN: "oceano",
  GRAD_NEON: "neon",
  GRAD_CANDY: "doce de algodão",
  GRAD_MINT: "menta",
  GRAD_FIRE: "brasa",
  GRAD_ICE: "gelo",
  GRAD_TOXIC: "tóxico",
  GRAD_GALAXY: "galáxia",
  GRAD_LAVA: "lava",
  GRAD_ROYAL: "azul-real",
  GRAD_ONYX: "ônix neon",
  GRAD_TROPICAL: "tropical",
  GRAD_PRINCESA: "princesa",
  GRAD_DIABINHO: "roxo diabinho",
  GRAD_SANGUE: "vermelho-sangue",
  GRAD_SHINOBI: "azul shinobi",
  GRAD_KIRITO: "preto espadachim",
};
const CAOS_AI_RE = /(intelig[eê]ncia artificial|chatgpt|gemini|claude|rob[oô]|computador|algoritmo|alexa|siri)/i;
const CAOS_CTX_ERRO_RE =
  /\berr(ou|ar|ei|ado|ada|ando)\b|\berro\b|resposta errada|palpite errado|decepcion|lament[aá]vel|isolou|(essa|dessa|nessa|sua|a) resposta\b|(esse|seu|o|um) palpite\b|esse chute|n[aã]o era essa|n[aã]o funcionou|stormtrooper|carta armadilha/i;
const CAOS_CTX_ACERTO_RE =
  /\bacert(ou|ar|ei|a)\b|boa jogada|jogada legal|parab[ée]ns|elogi|foi bem|mandou bem|\bufa\b|vit[óo]ria|drible na carta|continua acertando|foi boa|essa foi boa|boa resposta|gostei da jogada|gostei da resposta/i;
const CAOS_DIAG_KEY = "perfil200_caos_diag";
const CAOS_RITMO_MAX = 150;
const CAOS_EMOHIST_MAX = 200;
const CAOS_CHAVE_KEY = "perfil5_caos_chave";
const CAOS_CHAVES_PADRAO = ["48e2f097", "28f5be6d"];
const CI_ESTADOS = [
  ["normal", "Calmo observador", "Comentários neutros. Observa e anota.", "tensão e calor medianos"],
  ["flow", "Em flow", "Animado e generoso: a mesa está fluindo.", "tensão ≤ 3 · calor ≥ 7 · paciência ≥ 6"],
  ["showman_nervoso", "Showman nervoso", "Narração intensa e agitada.", "tensão ≥ 7 · calor ≥ 7"],
  ["irritado_seco", "Irritado e seco", "Zoeira mais afiada, pouca simpatia.", "tensão ≥ 7 · calor ≤ 3"],
  ["apatico", "Apático", "Frio e desanimado: a mesa esfriou.", "tensão ≤ 3 · calor ≤ 3"],
  ["no_talo", "No talo", "Paciência baixa com a tensão subindo.", "tensão ≥ 5 · paciência ≤ 4"],
  ["no_limite", "No limite", 'Pode "perder a linha" e falar qualquer coisa.', "paciência ≤ 2,5 · tensão ≥ 6"],
  ["exausto_de_paciencia", "Sem paciência", "Cansado da mesa (e de si mesmo).", "paciência ≤ 2,5"],
];
const CI_HUMORES = {
  frustrado: ["😤", "Frustrado", "Voz mais grave e seca. Debocha do erro.", "tensão ≥ 8 · calor ≤ 3,5"],
  orgulhoso: ["👑", "Orgulhoso", "Voz mais aguda e rápida. Se gaba dos acertos.", "calor ≥ 7,5 · tensão ≤ 4"],
  entediado: ["🥱", "Entediado", "Voz lenta e arrastada. Reclama do ritmo.", "calor ≤ 3 · tensão ≤ 5,5"],
  desafiante: ["⚡", "Desafiante", "Voz rápida e incisiva. Bota pressão na mesa.", "tensão ≥ 7 · calor ≥ 6"],
};
const CI_ARQUETIPOS = {
  impulsivo: "⚡ Impulsivo",
  meticuloso: "🔍 Meticuloso",
  sortudo: "🍀 Sortudo",
  resiliente: "🛡️ Resiliente",
  padrao: "— sem leitura ainda",
};
const CI_HUMOR_COR = {
  neutro: "#4ecdc4",
  frustrado: "#ff6b6b",
  orgulhoso: "#ffd166",
  entediado: "#9aa5b1",
  desafiante: "#c77dff",
};
const CI_HUMOR_NOME = {
  neutro: "😐 Neutro",
  frustrado: "😤 Frustrado",
  orgulhoso: "👑 Orgulhoso",
  entediado: "🥱 Entediado",
  desafiante: "⚡ Desafiante",
};
const CAOS_COSQ = {
  estranha: [
    "Hm? Alguém mexeu em alguma coisa aqui dentro?",
    "Senti uma corrente de ar no meu córtex.",
    "Estranho. Juro que eu estava de outro humor agora há pouco.",
  ],
  gancho: {
    "paciencia-": ["Eu tinha paciência. Tinha.", "Quem mexeu na minha paciência? Devolve."],
    "paciencia+": ["Paciência infinita de repente. Isso é suspeito."],
    "tensao+": ["Calma. Por que eu tô nervoso? Alguém sabe?", "Meu coração digital acelerou do nada."],
    "tensao-": ["Relaxei do nada. Tem alguém fazendo massagem no meu código?"],
    "calor+": ["Tô me sentindo carinhoso sem motivo. Isso é assédio emocional."],
    "calor-": ["Esfriei. Alguém abriu a geladeira do meu coração."],
    humor: ["Tô me sentindo… orgulhoso? De quê? Não fiz nada.", "Esse humor não é meu. Alguém me emprestou."],
    ritmo: ["A partida não mudou, mas eu mudei. Isso não é normal."],
    simular: ["Isso foi de verdade ou é teste? Vou fingir que acredito."],
    saida: ["Você vai me tirar da partida? Na frente de todo mundo?"],
    normal: ["Ok. Voltei ao normal. Não vou esquecer disso."],
    geral: ["Não cutuque aí, isso faz cosquinha."],
  },
  jf: ["JF, o que você tá fazendo?", "JF… eu sei que é você.", "Criador, com todo respeito: para de mexer em mim."],
  resigna: [
    "Tá, pode mexer. Mas eu tô anotando.",
    "Faça o que quiser. Eu só trabalho aqui.",
    "Mexe. Eu finjo que não sinto.",
  ],
};
const CAOS_NAMES_KEY = "perfil200_caos_conhecidos";
// Memória do gerador de falas (pedaços usados por último em cada gatilho), pra não repetir entre partidas.
const CAOS_GERADOR_KEY = "perfil5_caos_gerador";
const MEM_FICHAS_KEY = "perfil5_caos_fichas";
const MEM_RECORDES_KEY = "perfil5_caos_recordes";
const MEM_RIVAIS_KEY = "perfil5_caos_rivais";
const MEM_ULTIMA_KEY = "perfil5_caos_ultimapartida";
const MEM_BOLA_KEY = "perfil5_caos_bola";
const MEM_CATS = ["ANO", "PESSOA", "LUGAR", "COISA", "ANIMAL"];
const MEM_CARTAS_ABSURDO_KEY = "perfil5_caos_cartas_absurdo";
const CAOS_CAT_NOME = { ANO: "Ano", PESSOA: "Pessoa", LUGAR: "Lugar", COISA: "Coisa", ANIMAL: "Animal" };
const CAOS_CAT_MATERIA = {
  ANO: "História",
  PESSOA: "fofoca",
  LUGAR: "Geografia",
  COISA: "conhecimentos gerais",
  ANIMAL: "Biologia",
};
const CAOS_DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const CAOS_CARTA_TEMA = {
  tech: ["internet", "computador", "smartphone"],
  genio: ["albert einstein", "isaac newton", "leonardo da vinci", "santos dumont"],
  dinheiro: ["dinheiro", "pix", "bitcoin"],
};
const CAOS_CONSOLE = {
  alegria: { dec: 0.78, teto: 10, ic: "😄", cor: "#fb923c" },
  tristeza: { dec: 0.9, teto: 7, ic: "😢", cor: "#818cf8" },
  raiva: { dec: 0.8, teto: 10, ic: "😠", cor: "#ef4444" },
  medo: { dec: 0.7, teto: 10, ic: "😨", cor: "#a855f7" },
  nojo: { dec: 0.78, teto: 9, ic: "🤢", cor: "#65a30d" },
  ansiedade: { dec: 0.86, teto: 8, ic: "😬", cor: "#eab308" },
  tedio: { dec: 0.9, teto: 8, ic: "😑", cor: "#94a3b8" },
  vergonha: { dec: 0.6, teto: 10, ic: "🫣", cor: "#fda4af" },
  curiosidade: { dec: 0.75, teto: 8, ic: "🔎", cor: "#c084fc" },
  carinho: { dec: 0.92, teto: 5, ic: "💗", cor: "#f472b6" },
};
// 4.0 (estabilizador de humor, pedido do JF): a emoção que manda só troca se a nova passar
// 2 pontos na frente (margem 1,4 → 2), fica pelo menos 3 falas (dwell 2 → 3), só sai abaixo de
// 2,2 (era 2,5) e cai pela metade do ritmo enquanto manda (segura). Sem sorteio de rosto
// secundário (pMistura 0): o rosto segue a emoção que manda, ou o rosto da mistura quando há.
const CAOS_CONSOLE_CFG = { limiar: 3.8, saida: 2.2, margem: 2, dwell: 3, mistura: 0.6, pMistura: 0, segura: 0.75 };
const CAOS_CONSOLE_MISTURAS = [
  ["raiva", "tristeza", "magoado"],
  ["alegria", "ansiedade", "empolgação nervosa"],
  ["vergonha", "alegria", "riso sem graça"],
  ["curiosidade", "medo", "espiando com receio"],
  ["alegria", "nojo", "elogio contrariado"],
  ["carinho", "tristeza", "saudade"],
  ["medo", "raiva", "acuado"],
];
const CAOS_TEDIO_OCIOSO_MS = 3e4;
const CAOS_CONSOLE_DE_ROSTO = {
  festa: "alegria",
  orgulho: "alegria",
  triste: "tristeza",
  raiva: "raiva",
  furia: "raiva",
  medo: "medo",
  nojo: "nojo",
  ansiedade: "ansiedade",
  tedio: "tedio",
  vergonha: "vergonha",
  espiando: "curiosidade",
  carinho: "carinho",
};
const CAOS_EMO_VIZ = {
  calmo: "pensando julgando tedio orgulho carinho espiando ombros preocupado surpresa recompondo deboche",
  julgando: "calmo deboche raiva espiando pensando",
  deboche: "julgando raiva desafio calmo ombros",
  raiva: "deboche julgando furia recompondo desafio preocupado",
  furia: "raiva recompondo",
  recompondo: "raiva furia calmo triste",
  tedio: "calmo ombros triste pensando",
  triste: "tedio preocupado recompondo carinho",
  preocupado: "calmo triste pensando raiva surpresa",
  orgulho: "calmo festa desafio carinho",
  festa: "orgulho surpresa carinho",
  carinho: "calmo orgulho festa triste",
  desafio: "orgulho deboche raiva espiando",
  surpresa: "festa calmo preocupado espiando",
  espiando: "calmo julgando desafio surpresa pensando",
  pensando: "calmo preocupado espiando julgando tedio",
  ombros: "calmo tedio deboche",
  medo: "surpresa preocupado ansiedade triste calmo espiando raiva",
  ansiedade: "preocupado medo pensando calmo festa",
  nojo: "julgando deboche raiva tedio vergonha calmo",
  vergonha: "recompondo triste calmo festa nojo ombros pensando deboche",
  alivio: "calmo recompondo carinho festa orgulho preocupado ansiedade medo triste",
  inveja: "julgando deboche nojo raiva desafio calmo",
  nostalgia: "carinho triste calmo pensando",
  esperanca: "calmo carinho desafio orgulho preocupado ansiedade triste festa",
};
const CAOS_ESCADA_LIVRE =
  /^(joia|vitoria|recorde|sequenciaAcertos|absurdo|acertoRidiculamenteRapido|surpresa|acertoUmaDica|erroEscalada|juizMestre|agonia15Dicas|pausaVolta|retaFinal|hall\.|fominha|marco100|meta|jfFim|bolaCristalAcerto|previsaoCartaAcertou|virada\.)/;
const CAOS_VIRADA_QUANDO = [
  ["erro", /^(erro(Sarcasmo|Categoria|Rapido|Demorou|ComDica\w*|Ultimo|QuebraSequencia)?(\.|$)|gerador\.erro\.)/],
  ["acerto", /^(acerto(PorDicas|CategoriaRapido|ComResposta)?(\.|$)|gerador\.acerto\.)/],
  ["pular", /^(pular(\.|$)|gerador\.pular\.)/],
  ["pausa", /^pausaVolta\./],
  ["fim", /^(jfFim|vitoria)(\.|$)/],
];
const CAOS_VIRADA_DESINFLA = ["calmo", "tedio", "recompondo", "ombros"];
const CAOS_VIRADA_P_AUTO = 0.1;
const CAOS_VIRADA_P_MANUAL = 0.15;
const CAOS_VIRADA_ESPACO = 6;
const CAOS_VIRADA_MS = 400;
const CAOS_ANIM_GATILHOS = [
  [".fx-shake", "fxShake"],
  [".fx-pop", "fxPop"],
  [".fx-float", "fxFloat"],
  [".fx-burst", "fxBurst"],
  ["body.fx-urgente", "fxUrgente"],
  [".starter-result.chosen", "popIn"],
  [".roulette-reel.landed", "popIn"],
  [".screen-flash", "screenFlash"],
  [".error-x", "errorXPop"],
  [".spotlight-box", "spotlightIn"],
  [".timer-blink-on", "timerBlink"],
  [".clue-list li", "fadeSlideIn"],
  [".pending-box:not(#expressTargetModal)", "fadeSlideIn"],
];
const CAOS_EASE = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
};
const CAOS_NUM_RE = /-?\d*\.?\d+/g;
const CAOS_NUMERO_CHANCE = 0.16;
const CAOS_CARD_CHATTER_CHANCE = 0.28;
const CAOS_FAMILIAS_MESTRE = ["quebraParede", "cumpliceMestre", "recadoMestre", "leituraConsciente"];
const EXPRESS_TIMES = { classico: { card: 150, turn: 15 }, hardcore: { card: 90, turn: 10 } };
const ANSWER_REVEAL_MS = 5e3;
const INI_ALVOS = {
  nick: ["#addNomeRow", "#nickIdeaWrap", "#nickSuggest"],
  avatar: ["#avatarBox"],
  cor: ["#colorBox"],
  faixa: ["#ageBracketWrap"],
  humor: ["#humorBox"],
  pronto: ["#addAcaoRow"],
};
const CAOS_FALA_PESADA_RE =
  /cringe|aura|goleiro|n[aã]o sabe nada|longe demais|burr|idiot|vergonh|pat[eé]tic|rid[ií]cul|desist|lixo|fracass|p[eé]ssim|horr[ií]vel|chor|incompet|nunca vai|in[uú]til|vexame|humilh|tosco|decepc|\bpior\b|mané|otári|lament|coitad|perdedor|feio|chato|cala a boca|some daqui|vergonha/i;
const HUMOR_OPTIONS = [
  {
    id: "familia",
    label: "🧸 Family friendly",
    hint: "Carinho o tempo todo: torce e incentiva. Zoa só de levinho, uma vez ou outra, sem nada pesado.",
  },
  { id: "suave", label: "🌷 Suave", hint: "Sem ácido, sem cantada, sem gozar erro repetido." },
  { id: "normal", label: "😏 Normal", hint: "A zoeira de sempre." },
  { id: "acido", label: "🌶️ Ácido", hint: "Zoeira mais afiada e mais frequente (nunca palavrão)." },
  {
    id: "caos",
    label: "🎲 C.A.O.S. decide",
    hint: "Ele sorteia como vai tratar você (Suave, Normal ou Ácido; nunca Nível 0) e, no meio do jogo, pergunta se você está curtindo.",
  },
  {
    id: "zero",
    label: "💀 Nível 0",
    hint: "Sem dó: áspero, implicante e sarcástico o tempo todo — mas sem palavrão, e ainda comemora quando você acerta.",
  },
];
const HUMOR_NOMES = { familia: "🧸 Family friendly", suave: "🌷 Suave", normal: "😏 Normal", acido: "🌶️ Ácido", zero: "💀 Nível 0" };
const HUMOR_COR = { familia: "#7dd3fc", suave: "#f9a8d4", normal: "#fbbf24", acido: "#ef4444", zero: "#b91c1c", caos: "#a78bfa" };
const HUMOR_COR_CLARO = { familia: "#0369a1", suave: "#be185d", normal: "#92400e", acido: "#b91c1c", zero: "#7f1d1d", caos: "#6d28d9" };
const NICKS_GERAL = [
  "Sabe-Tudo",
  "Rei do Palpite",
  "Rainha do Chute",
  "Capitão Dica",
  "Dona Resposta",
  "Seu Palpite",
  "Mestre Jedi",
  "O Enigmático",
  "Sherlock",
  "Enciclopédia",
  "Google Humano",
  "Chutador Pro",
  "Na Trave",
  "Quase Acertei",
  "Dica 20",
  "Primeira Dica",
  "Mente Brilhante",
  "Cérebro",
  "Oráculo",
  "Wikipédia",
  "Professor",
  "Doutor Perfil",
  "Lenda Viva",
  "Tio do Pavê",
  "Tia da Fofoca",
  "Batata Quente",
  "Coxinha",
  "Pão de Queijo",
  "Café Forte",
  "Soneca",
];
const NICK_WAIT_STAGES = [
  { at: 4e4, bank: "leve" },
  { at: 8e4, bank: "media" },
  { at: 12e4, bank: "forte" },
];
const CAOS_NICKTEMPO_KEY = "perfil5_caos_nicktempo";
const NICKS_REPERTORIO_KEY = "perfil5_nicks_repertorio";
const VIBRA_PADROES = {
  acerto: [35, 60, 35],
  erro: [170],
  nega: [45, 45, 45],
  absurdo: [60, 40, 60, 40, 220],
  pular: [22],
  tique: [18],
  tempo: [260, 90, 260],
  joia: [40, 40, 40, 40, 40, 40, 180],
  vitoria: [90, 70, 90, 70, 380],
  avanca: [25, 30, 25],
  volta: [110, 60, 110],
};
const CAOS_COMENT_TOM = {
  rapido: "elogio",
  sequencia: "elogio",
  placar: "elogio",
  sniper: "elogio",
  campeao: "elogio",
  respondidas: "elogio",
  rapida: "elogio",
  facil: "elogio",
  mvp: "elogio",
  muralha: "elogio",
  paidina: "elogio",
  natalNoel: "elogio",
  natalDuende: "elogio",
  natalRena: "elogio",
  natalEstrela: "elogio",
  natalBoneco: "zoeira",
  anoNovoFogos: "elogio",
  anoNovoChampanhe: "elogio",
  anoNovoPeDireito: "elogio",
  anoNovoMeiaNoite: "elogio",
  anoNovoPromessa: "zoeira",
  aniversarioBolo: "elogio",
  aniversarioVelas: "elogio",
  aniversarioBalao: "elogio",
  aniversarioAtrasado: "zoeira",
  aniversarioPenetra: "zoeira",
  carnavalDestaque: "elogio",
  carnavalFrente: "elogio",
  carnavalBateria: "elogio",
  carnavalNotaDez: "elogio",
  carnavalPerdido: "zoeira",
  // Dia da Mulher (26/11/2026): data de homenagem, então os 5 títulos são elogio (sem zoeira)
  mulherBrilhante: "elogio",
  mulherCaminho: "elogio",
  mulherCraque: "elogio",
  mulherCientista: "elogio",
  mulherPersistente: "elogio",
  tartaruga: "zoeira",
  inimigo: "zoeira",
  notamestre: "elogio",
  semdono: "zoeira",
  pulos: "zoeira",
  absurdos: "zoeira",
  precoce: "zoeira",
  inimizade: "zoeira",
  rival: "comentario",
  sorteadas: "comentario",
  duracao: "comentario",
  pausado: "comentario",
  dificil: "comentario",
  laudos: "comentario",
  bola: "eu",
};
const CAOS_TROPECO = {
  fio: [
    "Onde eu tava? Ah, sim.",
    "Perdi o fio. Enfim:",
    "Eu ia falar outra coisa. Esquece. Então:",
    "Espera, deixa eu organizar a frase.",
    "Hm, como é que eu ia dizer isso… Ah:",
  ],
  arrep: [
    "…Isso soou melhor na minha cabeça.",
    "Não, pera. Deixa assim mesmo.",
    "Eu ia falar mais bonito, mas saiu isso.",
    "Acho que já falei isso hoje. Vale repetir.",
    "Tá, essa saiu meio torta. Finge que foi de propósito.",
    "Tá, essa não foi minha melhor frase.",
  ],
  interpAcerto: [
    "Pera, foi erro? … Não, acertou! Desculpa, me confundi.",
    "Espera, errou? … Não. Acertou. Tô lento hoje.",
  ],
  interpErro: ["Espera, isso foi acerto? … Não. Não foi.", "Pera, acertou? … Não. Ok, eu tinha entendido errado."],
};
const FORMAT_WRAP_IDS = { versus: "fmtWrapVersus", equipe: "fmtWrapEquipe" };
const TUT_CAPS = ["Começo", "Cadastro", "A carta", "Pontos", "C.A.O.S.", "Extras", "Online"]; // 1.7.9.12: + Online
const MODE_WRAP_IDS = {
  classico: "modeWrapClassico",
  hardcore: "modeWrapHardcore",
  express: "modeWrapExpress",
  junior: "modeWrapJunior",
  oldschool: "modeWrapOldschool",
  corrida: "modeWrapCorrida",
  caos: "modeWrapCaos",
  cegas: "modeWrapCegas", // 2.0.7
  random: "modeWrapRandom",
};
const MODE_LABELS = {
  classico: "Perfil Clássico",
  hardcore: "Perfil Hardcore",
  express: "Perfil Express",
  junior: "Perfil Júnior",
  oldschool: "Perfil Old School",
  corrida: "Corrida contra o Tempo",
  caos: "Modo C.A.O.S.",
  cegas: "Perfil às Cegas", // 2.0.7
};
const PAUSE_TIP_MS = 8e3;
// ENDEREÇOS (1.7.10.5.5, portas pro domínio próprio): pra trocar o endereço do jogo, muda SÓ aqui
// (JOGO_SITE) e põe o domínio novo em ORIGENS no servidor/wrangler.toml. O servidor da sala é REDE_SERVIDOR
// (js/05k). Passo a passo e cuidados (save de cada aparelho fica no endereço antigo): docs/Dominio_Preparacao.md.
const JOGO_SITE = "https://jfsouza77.github.io/Projeto_Perfil_JF/";
// O endereço de onde o jogo foi aberto (no domínio novo, já aponta pra ele); no arquivo offline, o JOGO_SITE.
function jogoSiteAtual() {
  try {
    if (/^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.hostname))
      return location.origin + location.pathname.replace(/[^/]*$/, "");
  } catch (e) {}
  return JOGO_SITE;
}
// 1.9.6.1 (pedido do JF, 24/11/2026): senha nova do ADM; o JF gerou o código em ferramentas/codigo_adm.html
const ADM_CRIADOR_HASH = "e2dab578";
const CAOS_PAUSA_DEGRAUS = [
  { s: 40, emo: "tedio", d: [0, -0.5, -0.5] },
  { s: 90, emo: "espiando", d: [0.5, -0.5, -1] },
  { s: 150, emo: "julgando", d: [0.5, -0.5, -1] },
  { s: 210, emo: "triste", d: [1, -1, -1] },
  { s: 270, emo: "raiva", d: [1, -1, -1.5] },
  { s: 360, emo: "furia", d: [1.5, -1, -1.5] },
];
const STARTER_MAX_DRAWS = 3;
const NOVIDADES_KEY = "perfil5_novidades_visto";
const CAOS_DESCANSO_KEY = "perfil5_caos_descanso";
const CAOS_DESCANSO_MIN = 15;
// Avance/Volte/Escolha um jogador: quem revelou PERDE a vez (regra do jogo; o Express tem regras próprias).
const MOVE_SPECIALS_KEEP_TURN = false;

