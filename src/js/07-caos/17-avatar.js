/* --- 1.9.6 · Avatar do C.A.O.S. (teste, pedido do JF; ok em 06/11, adiado pra 19/11) ---
 * Veio da Carteira (js/avatar.js do Wally, que nasceu do rascunho caos-formas.html mandado ao Perfil em 06/11).
 * O C.A.O.S. é uma telinha neon que flutua, com os pedacinhos do "caos" em volta, e muda de FORMA com o humor.
 * Por quê aqui: o núcleo é um só (C.A.O.S. único); o corpo dele é o mesmo nas duas casas.
 * Tudo dentro de uma função, pra nenhum nome da Carteira (FORMAS, quadro, NS...) bater com um nome do jogo.
 * Quem usa: 17b-avatar-mesa.js (só no Modo C.A.O.S., com a opção ligada na Acessibilidade). */
const CaosAvatar = (() => {
// Avatar animado do C.A.O.S. (pedido do JF, 13/11: "cadê os avatares?").
// Veio do rascunho do Wally de 06/11 (caos-formas.html, mandado ao Perfil no PR #208), com as 44 formas: o C.A.O.S. é
// uma telinha neon que flutua, com pedacinhos do "caos" girando em volta; cada humor, momento ou reação vira uma FORMA
// (cor, acessórios, jeito do corpo, rosto e como os pedacinhos se mexem).
//
// Camada "navegador": só desenha. Quem decide a forma é o app (formaPara, logo abaixo, é função pura e tem teste).
// Cuidados do Code (13/11): um SVG só por lugar, trocando classes (não recria a cada fala); pausa quando a tela
// está escondida ou o avatar não aparece (bateria); "menos movimento" = parado. Um laço de animação só pra todos.


// ---------- Que forma combina com o momento (função pura) ----------
// rosto do C.A.O.S. (emo dos rostinhos) → forma do avatar
const POR_ROSTO = Object.freeze({
  calmo: 'calmo', pensando: 'pensando', espiando: 'detetive', julgando: 'desconfiado', deboche: 'tentado',
  raiva: 'perturbado', recompondo: 'envergonhado', tedio: 'sonolento', ombros: 'pensando', preocupado: 'preocupado',
  triste: 'triste', orgulho: 'orgulhoso', festa: 'feliz', carinho: 'parceiro', surpresa: 'surpreso', alivio: 'anjinho',
  espantado: 'surpreso', analista: 'detetive',
  // misturas
  acuado: 'medo', 'riso sem graça': 'envergonhado', 'elogio contrariado': 'orgulhoso',
});
// o assunto pesa mais que a emoção: dica = professor, piada = humorista, conta vencendo = despertador…
const POR_ASSUNTO = Object.freeze({
  piada: 'humorista', dica: 'professor', tutorial: 'professor', ajuda: 'professor', explicar_melhor: 'professor',
  limites: 'anjinho', como_funciona: 'pensando', previsao: 'vidente', onde_mais: 'detetive', maiores_gastos: 'detetive',
  comparar_ofertas: 'simulador', oferta_unica: 'simulador', porcentagem: 'contador', vale_parcelar: 'simulador',
  a_receber: 'cobrador', ofensiva: 'treinador', meta_ritmo: 'amigao', mes_verde: 'feliz', mes_negativo: 'triste',
  categoria_estourada: 'bronca', orcamento_80: 'preocupado', cartao_limite: 'alerta', conta_negativa: 'recalculando',
  cartao_vence: 'lembrete', compromisso_vence: 'lembrete', compromisso_atrasado: 'alerta', delivery_repetido: 'chef',
  ritmo_alto: 'medo', fechamento: 'contador', resumo_mes: 'contador', meus_investimentos: 'investidor', mercado: 'investidor',
  investir: 'investidor', salario_caiu: 'rico', boas_vindas: 'anjinho',
  // paciência (13/11): firme → decepcionado → cartão vermelho → sem reação (quietinho) → de volta
  xingamento: 'parceiro', xingamento_2: 'desconfiado', xingamento_3: 'decepcionado', xingamento_3_forte: 'decepcionado',
  xingamento_fim: 'chocado', xingamento_fim_forte: 'vermelho', silencio: 'chocado', passou_raiva: 'anjinho', desculpa_aceita: 'parceiro',
  moeda_jogo: 'gamer',
  consumo_carro: 'frentista', energia: 'faztudo', // 2.3.4.4 (JF): luz e energia de casa são do Faz-Tudo
  // 2.1.9.3 (JF): km por litro e kWh // 15/11 (JF): moedas de jogo
  combustivel: 'frentista', etanol_ou_gasolina: 'frentista', // 17/11 (JF): combustível
  plano_pet: 'petlover', plano_moradia: 'corretor', plano_viagem: 'turista', plano_transporte: 'frentista', plano_economizar: 'economista', plano_produto: 'pesquisador', plano_lazer: 'cinefilo', plano_ram: 'ti', plano_peca: 'ti', plano_tech: 'ti', // 2.3.4.6
  shopping_vago: 'guia', plano_eletro: 'faztudo', plano_academia: 'treinador', limites_pesquisa: 'anjinho', ilicito: 'bronca', politica: 'zen', previsao_fora: 'vidente', absurdo_animal: 'chocado', tabaco_pergunta: 'preocupado', brinquedo: 'guia', // 2.3.5.2 // 2.3.4.8 / 2.3.4.9: eletro com o Faz-Tudo: o guia turístico do shopping
  motivacao: 'treinador', frase_do_dia: 'treinador', ditado: 'vovo', curiosidade_fin: 'professor', // 17/11 (JF)
  formiguinha: 'formiga', curiosidade: 'curioso', tangente: 'distraido', pesquisa_compra: 'pesquisador', // 16 e 17/11 (JF): avatares próprios
  // 2.3.4.3 (JF, 17/11): sem resposta → Recalculando (GPS); saúde pesando → Farmacêutico; conserto → Faz-Tudo;
  // compra demais → Sacoleiro; loteria e fezinha → Sortudo; trabalho e salário → Colega de Trabalho
  nao_entendi: 'recalculando', texto_longo: 'recalculando', ia_acordando: 'recalculando', fora_do_foco: 'recalculando',
  cuidado_saude: 'farmaceutico', cuidado_pet: 'farmaceutico', faz_tudo: 'faztudo', compras_demais: 'sacoleiro',
  loteria: 'sortudo', apostas_maneirar: 'alerta', piso_salarial: 'trabalhador', trabalho: 'trabalhador', sair_dividas: 'salvavidas',
  // 2.3.4.4 (JF): estudo, lazer, tecnologia, mercado e aperto ganham avatar próprio
  estudante: 'estudante', cinefilo: 'cinefilo', ti: 'ti', feirante: 'feirante', aperto: 'salvavidas', salvavidas: 'salvavidas',
  desabafo: 'parceiro', limite_investido: 'banqueiro', bancos: 'investidor', conta: 'contador', glossario: 'professor', privacidade: 'anjinho', como_esta: 'calmo',
});

// forma do avatar → rostinho de texto que combina com ela (o balão mostra o rostinho, não emoji; JF, 13/11 à noite)
const EMO_DA_FORMA = Object.freeze({
  calmo: 'calmo', anjinho: 'carinho', feliz: 'festa', orgulhoso: 'orgulho', pensando: 'pensando', triste: 'triste',
  tentado: 'deboche', perturbado: 'raiva', alerta: 'preocupado', professor: 'pensando', parceiro: 'carinho', bronca: 'julgando',
  lembrete: 'preocupado', chocado: 'ombros', economista: 'orgulho', rico: 'festa', decepcionado: 'triste', nojinho: 'julgando',
  medo: 'preocupado', desconfiado: 'espiando', amigao: 'carinho', humorista: 'festa', gerente: 'pensando', investidor: 'pensando',
  preocupado: 'preocupado', vidente: 'espiando', zen: 'alivio', detetive: 'analista', sobrevivente: 'ombros', desnorteado: 'surpresa',
  recalculando: 'preocupado', sonolento: 'tedio', envergonhado: 'recompondo', contador: 'analista', banqueiro: 'orgulho',
  ferias: 'alivio', simulador: 'analista', auditor: 'julgando', cobrador: 'julgando', surpreso: 'espantado', confiante: 'orgulho',
  vermelho: 'raiva', treinador: 'festa', vovo: 'ombros', gamer: 'festa',
  guia: 'carinho', curioso: 'pensando', distraido: 'surpresa', formiga: 'preocupado', pesquisador: 'analista',
  frentista: 'calmo', petlover: 'carinho', corretor: 'orgulho', turista: 'festa', chef: 'festa',
  farmaceutico: 'carinho', faztudo: 'pensando', sacoleiro: 'preocupado', sortudo: 'festa', trabalhador: 'orgulho', // 2.3.4.3
  estudante: 'pensando', cinefilo: 'festa', ti: 'analista', feirante: 'calmo', salvavidas: 'carinho', // 2.3.4.4
  juiz: 'julgando', crupie: 'festa', apresentador: 'festa', noel: 'carinho', // 2.0 (Perfil, 30/11/2026)
  campeao: 'orgulho', torcedor: 'festa', anoNovo: 'festa', aniversario: 'festa', carnaval: 'festa', maes: 'carinho', namorados: 'carinho', junina: 'festa', pais: 'carinho', criancas: 'festa', halloween: 'deboche', // 2.0.3 (Perfil)
  pascoa: 'festa', folclore: 'pensando', independencia: 'festa', blackfriday: 'deboche', aniversarioCaos: 'festa', // 2.0.4 (Perfil, 30/11)
  indigenas: 'calmo', professores: 'carinho', nerd: 'festa', consciencia: 'calmo', aniversarioJogo: 'festa', // 2.0.5 (Perfil, 30/11)
  hardcore: 'deboche', varJuiz: 'julgando', vendado: 'deboche', cronometrista: 'pensando', relampago: 'festa', // 2.0.9.2 (Perfil, 01/12)
  todoProsa: 'orgulho', apavorado: 'medo', ansioso: 'preocupado', entediado: 'ombros', estressado: 'raiva', // 2.0.9.2 (humores)
  aliviado: 'alivio', continencia: 'desafio', sorrisoAmarelo: 'recompondo', emocionado: 'carinho', pidao: 'carinho', // 2.1.0 (pedido do JF, 11/12/2026: "novas ideias de avatares com base nos emojis")
  exausto: 'tedio', congelado: 'medo', explodindo: 'surpresa', derretendo: 'vergonha', bocaDeSiri: 'calmo',
});

// 2.1.3.2 (JF, 16/11: "os rostinhos não acompanham os avatares; avatar pensador com rostinho tímido não dá"):
// o AVATAR manda. Cada forma que não tinha um rostinho que combinasse ganhou o seu (2 quadros, que se alternam).
// As formas que ficam fora daqui usam o rostinho da emoção de EMO_DA_FORMA, que já combina com elas.
const KAOMOJI_DA_FORMA = Object.freeze({
  anjinho: ['(◕‿◕✿)', '(◕ᴗ◕✿) ♡'],
  alerta: ['(⊙_⊙)!!', '(⊙△⊙)!!'],
  professor: ['(•_•)☝', '(•ᴗ•)☝ ✎'],
  parceiro: ['(っ◕‿◕)っ', '(っ◕ᴗ◕)っ♡'],
  bronca: ['(¬_¬)ノ▮', '(¬_¬)ノ▮ !'],
  lembrete: ['(•o•)⏰', '(•ᴗ•)⏰ !'],
  chocado: ['(・_・)', '( ・_・)'],
  economista: ['(•‿•)📈', '(•ᴗ•)📈 ✧'],
  rico: ['($‿$)', '($ᴗ$) ✧'],
  decepcionado: ['(-_-;)', '(-_-;) ...'],
  nojinho: ['(¬﹏¬)', '(¬﹏¬) ~'],
  medo: ['(((ﾟДﾟ;)))', '(((;ﾟДﾟ)))'],
  desconfiado: ['(¬_¬)', '(¬_¬ ) ?'],
  amigao: ['(•‿•)ゞ', '(•ᴗ•)👍'],
  humorista: ['(≧▽≦)', '(≧▽≦)ノ🎤'],
  gerente: ['(•_•)📋', '(•ᴗ•)📋'],
  investidor: ['(•‿•)💡', '(•ᴗ•)💡 ✧'],
  vidente: ['(☆_☆)🔮', '(✧_✧)🔮'],
  zen: ['(︶‿︶)', '(︶ᴗ︶) ~'],
  sobrevivente: ['(×_×)', '(×_×) ...'],
  desnorteado: ['(@_@)', '(@_@) ?!'],
  recalculando: ['(•_•)🧭', '(•_•) ↻'],
  sonolento: ['(－_－) zzZ', '(－.－) zZ'],
  envergonhado: ['(*/ω＼*)', '(⁄•⁄ω⁄•⁄)'],
  contador: ['(•_•)🧮', '(•ᴗ•)🧮'],
  banqueiro: ['(•‿•)🏦', '(•ᴗ•)💳'],
  ferias: ['(˘ᴗ˘)🏖', '(˘‿˘)🍹'],
  simulador: ['(・_・)🛒', '(・ᴗ・)🛒 ?'],
  auditor: ['(¬_¬)✂', '(¬_¬)✂ !'],
  cobrador: ['(¬‿¬)🧾', '(¬ᴗ¬)🧾 ~'],
  confiante: ['(⌐■‿■)', '(⌐■ᴗ■) ✧'],
  vermelho: ['(-_-メ)▮', '(-_-#)▮ !'],
  treinador: ['(ง •̀_•́)ง', '(ง •̀ᴗ•́)ง'],
  gamer: ['(•‿•)🎮', '(•ᴗ•)🎮 ✧'],
  guia: ['(•‿•)ノ🚩', '(•ᴗ•)ノ🧭'],
  curioso: ['(・o・)?', '(•ᴗ•)??'],
  distraido: ['(°▽°)~🦋', '(￣▽￣)🦋'],
  formiga: ['(・_・)🐜', '(¬_¬)🐜🐜'],
  pesquisador: ['(•_•)🔭', '(•ᴗ•)🔎'],
  frentista: ['(•_•)⛽', '(•ᴗ•)⛽ ✓'],
  petlover: ['(ᵔᴥᵔ)🐾', '(◕ᴥ◕) ♡'],
  corretor: ['(•‿•)🏠', '(•ᴗ•)🔑'],
  turista: ['(⌐■‿■)✈️', '(•ᴗ•)📸'],
  chef: ['(•‿•)🍳', '(•ᴗ•)🥄'],
  farmaceutico: ['(•‿•)💊', '(•ᴗ•)✚'], faztudo: ['(•_•)🔧', '(•ᴗ•)🪛'], sacoleiro: ['(°o°)🛍️', '(•_•)🛍️🛍️'],
  sortudo: ['(•‿•)🍀', '(☆ᴗ☆)🍀'], trabalhador: ['(•_•)💼', '(•ᴗ•)💼 ✓'], // 2.3.4.3
  estudante: ['(•_•)📚', '(•ᴗ•)✏️'], cinefilo: ['(•‿•)🍿', '(⌐■‿■)🎬'], ti: ['[•_•]💻', '[•ᴗ•]⌨️'], feirante: ['(•‿•)🧺', '(•ᴗ•)🍅'], salvavidas: ['(•_•)🛟', '(•ᴗ•)🛟 ✓'], // 2.3.4.4
  juiz: ['(￣ー￣)⚖️', '(•_•)⚖️'], crupie: ['(•‿•)🃏', '(•ᴗ<)🃏'], apresentador: ['(•▽•)🎙️', '(＾▽＾)🎙️'], noel: ['(ᵔᴥᵔ)🎅', '(＾ᴥ＾)🎄'], // 2.0 (Perfil)
  campeao: ['(•̀ᴗ•́)🏆', '(＾▽＾)👑'], torcedor: ['(＾▽＾)📣', '(•̀ᴗ•́)و'], anoNovo: ['(＾▽＾)🥂', '(•ᴗ•)🎆'], aniversario: ['(＾▽＾)🎂', '(•ᴗ•)🎉'], carnaval: ['(＾▽＾)🎭', '(•ᴗ•)🎊'], maes: ['(ᵔᴗᵔ)💐', '(•‿•)🌷'], namorados: ['(♥‿♥)', '(♥ᴗ♥)💘'], junina: ['(＾▽＾)🌽', '(•ᴗ•)🔥'], pais: ['(•‿•)👔', '(ᵔᴗᵔ)☕'], criancas: ['(＾▽＾)🎈', '(•ᴗ•)🍭'], halloween: ['(▼▽▼)🎃', '(◣_◢)👻'], // 2.0.3 (Perfil)
  pascoa: ['(＾ᴥ＾)🐣', '(•ᴗ•)🥚'], folclore: ['(¬‿¬)🌙', '(•_•)📜'], independencia: ['(＾▽＾)🇧🇷', '(•̀ᴗ•́)و'], blackfriday: ['($▽$)🏷️', '(◕‿◕)🛍️'], aniversarioCaos: ['(＾▽＾)🤖', '(•ᴗ•)🎂'], // 2.0.4 (Perfil)
  indigenas: ['(ᵔᴗᵔ)🪶', '(•‿•)🌿'], professores: ['(ᵔᴗᵔ)🍎', '(•‿•)📚'], nerd: ['(⌐■_■)🎲', '(＾▽＾)🤓'], consciencia: ['(◕‿◕)', '(•ᴗ•)'], aniversarioJogo: ['(＾▽＾)🃏', '(•ᴗ•)🎉'], // 2.0.5 (Perfil)
  hardcore: ['(▼皿▼)🔥', '(¬‿¬)😈'], varJuiz: ['(¬_•)📺', '(•_•)📺 ?'], vendado: ['(━‿━)🙈', '(━ᴗ━)'], cronometrista: ['(•_•)⏱️', '(•̀ᴗ•́)⏱️'], relampago: ['(•̀ᴗ•́)⚡', '(＞▽＜)⚡'], // 2.0.9.2 (Perfil)
  todoProsa: ['(￣▽￣)✨', '(¬‿¬)👑'], apavorado: ['(⊙_⊙;)', '(°□°;)'], ansioso: ['(•_•;)💭', '(°ー°;)'], entediado: ['(－_－)', '(￣ー￣)…'], estressado: ['(╬ಠ益ಠ)', '(ಠ_ಠ)💢'], // 2.0.9.2 (humores)
  aliviado: ['(´-ω-`)', '(；´∀｀)ﾌｩ'], continencia: ['(•̀ᴗ•́)ゞ', '(￣^￣)ゞ'], sorrisoAmarelo: ['(ᵔᴗᵔ;)', '(˘ᴗ˘)💧'], emocionado: ['(｡•́︿•̀｡)', '(ᵕ﹏ᵕ)♡'], pidao: ['(っ˘̩╭╮˘̩)っ', '(◕︿◕✿)'], // 2.1.0 (pedido do JF, 11/12/2026: "novas ideias de avatares com base nos emojis")
  exausto: ['(>﹏<)', '(×_×)🔋'], congelado: ['(ﾟ∀ﾟ;)❄', '(((ﾟДﾟ;)))'], explodindo: ['(⊙_⊙)💥', '(ﾟοﾟ)💥'], derretendo: ['(ᵔ◡ᵔ)~~', '(◕‿◕)~~'], bocaDeSiri: ['(￣ｘ￣)', '(・ｘ・)'],
  vovo: ['(ᵔ_ᵔ)', '(ᵔᴗᵔ) ~'],
});

/** Forma do avatar pro momento: o assunto (intenção ou evento) manda; senão, o rosto/emoção. */
function formaPara({ rosto = null, assunto = null } = {}) {
  if (assunto && POR_ASSUNTO[assunto]) return POR_ASSUNTO[assunto];
  const r = rosto && (POR_ROSTO[rosto.nome] || POR_ROSTO[rosto.emo]);
  return r || 'calmo';
}

// ---------- As formas (do rascunho, sem as falas de exemplo) ----------
const FORMAS = Object.freeze({
  anjinho:   { nome:'😇 Anjinho', quando:'calmo, carinhoso', cor:'#9fe8ff', modo:'lento',
    acc:['asas','aureola','bochechas'], corpo:'translateY(-6px)',
    olhoE:{ d:'M148 206 Q 161 196, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 196, 252 206', cheio:false },
    sob:'', boca:'M184 244 Q 200 256, 216 244', extra:'' },
  feliz:     { nome:'🥳 Festeiro', quando:'meta batida, mês no verde', cor:'#ffd24a', modo:'festa',
    acc:['chapeu','bochechas'], corpo:'translateY(-10px) scale(1.04)',
    olhoE:{ d:'M148 208 Q 161 186, 174 208', cheio:false }, olhoD:{ d:'M226 208 Q 239 186, 252 208', cheio:false },
    sob:'', boca:'M166 236 Q 200 276, 234 236 Z', extra:'' },
  orgulhoso: { nome:'🎩 Pomposo', quando:'orgulhoso, se achando', cor:'#e9c46a', modo:'anel',
    acc:['coroa','gravata','monoculo'], corpo:'translateY(-12px) rotate(7deg) scale(1.06)',
    olhoE:{ d:'M150 204 h22 v8 a11 6 0 0 1 -22 0 z', cheio:true }, olhoD:{ d:'M228 204 h22 v8 a11 6 0 0 1 -22 0 z', cheio:true },
    sob:'M146 192 L174 192 M226 186 L254 180', boca:'M178 252 Q 206 258, 230 240', extra:'' },
  pensando:  { nome:'🤓 Pensador', quando:'calculando, pesquisando', cor:'#3ef0ff', modo:'lento',
    acc:['lampada','oculos'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M156 186 h16 v18 h-16 z', cheio:true }, olhoD:{ d:'M236 186 h16 v18 h-16 z', cheio:true },
    sob:'', boca:'M180 252 q 10 -6 20 0 t 20 0', extra:'' },
  triste:    { nome:'🌧️ Tristinho', quando:'mês no vermelho, decepcionado', cor:'#6fa8ff', modo:'chuva',
    acc:['nuvem','lagrima'], corpo:'translateY(18px) scale(.95, .88)',
    olhoE:{ d:'M151 198 h20 v18 h-20 z', cheio:true }, olhoD:{ d:'M229 198 h20 v18 h-20 z', cheio:true },
    sob:'M146 184 L172 176 M228 176 L254 184', boca:'M178 260 Q 200 244, 222 260', extra:'' },
  tentado:   { nome:'😈 Capetinha', quando:'tentado, zoeira', cor:'#b06bff', modo:'calmo',
    acc:['chifres','rabo'], corpo:'rotate(-6deg)',
    olhoE:{ d:'M150 202 h22 v12 h-22 z', cheio:true }, olhoD:{ d:'M228 190 h22 v26 h-22 z', cheio:true },
    sob:'M226 176 L254 166', boca:'M170 252 Q 200 262, 230 240', extra:'' },
  perturbado:{ nome:'👿 Capeta bravo', quando:'perturbado, irritado', cor:'#ff3b5c', modo:'agitado',
    acc:['chifres','rabo'], corpo:'scale(1.05)', treme:true,
    olhoE:{ d:'M148 192 L174 202 V216 H148 Z', cheio:true }, olhoD:{ d:'M252 192 L226 202 V216 H252 Z', cheio:true },
    sob:'', boca:'M176 258 Q 200 240, 224 258', extra:'' },
  alerta:    { nome:'🚨 Sirene', quando:'alerta sério', cor:'#ff8a3d', modo:'agitado',
    acc:['sirene'], corpo:'scale(1.04)',
    olhoE:{ d:'M149 202 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', cheio:false }, olhoD:{ d:'M227 202 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', cheio:false },
    sob:'', boca:'M192 252 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0', extra:'' },
  professor: { nome:'👨‍🏫 Professor', quando:'dica, ideia, insight', cor:'#7cc4ff', modo:'lento', grupo:'carteira',
    acc:['capelo','lousa','oculos'], corpo:'rotate(-4deg)',
    olhoE:{ d:'M152 190 h18 v20 h-18 z', cheio:true }, olhoD:{ d:'M232 190 h18 v20 h-18 z', cheio:true },
    sob:'M226 170 L254 164', boca:'M180 248 Q 202 258, 224 244', extra:'' },
  parceiro:  { nome:'🤗 Parceiro', quando:'mês apertado, precisa de apoio', cor:'#ffa883', modo:'abraco', grupo:'carteira',
    acc:['cachecol','coracao','bochechas'], corpo:'translateY(4px) scale(1.02)',
    olhoE:{ d:'M148 206 Q 161 196, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 196, 252 206', cheio:false },
    sob:'M148 186 L172 180 M228 180 L252 186', boca:'M182 244 Q 200 256, 218 244', extra:'' },
  bronca:    { nome:'🟨 Bronca', quando:'passou do limite', cor:'#ffb020', modo:'calmo', grupo:'carteira',
    acc:['cartao'], corpo:'rotate(3deg) scale(1.03)',
    olhoE:{ d:'M150 194 h22 v22 h-22 z', cheio:true }, olhoD:{ d:'M228 194 h22 v22 h-22 z', cheio:true },
    sob:'M146 176 L172 186 M254 176 L228 186', boca:'M180 254 h40', extra:'' },
  lembrete:  { nome:'⏰ Lembrete', quando:'conta perto de vencer', cor:'#4ee6a6', modo:'calmo', grupo:'carteira',
    acc:['despertador'], corpo:'translateY(-4px)',
    olhoE:{ d:'M152 202 a 9 9 0 1 0 18 0 a 9 9 0 1 0 -18 0', cheio:true }, olhoD:{ d:'M230 202 a 9 9 0 1 0 18 0 a 9 9 0 1 0 -18 0', cheio:true },
    sob:'M146 182 Q 161 172, 176 182 M224 182 Q 239 172, 254 182', boca:'M186 248 Q 200 258, 214 248', extra:'' },
  chocado:   { nome:'😶 Sem reação', quando:'chocado, sem palavras', cor:'#b77dff', modo:'parado', grupo:'reacoes',
    acc:[], corpo:'scale(.97)',
    olhoE:{ d:'M155 200 a 7 7 0 1 0 14 0 a 7 7 0 1 0 -14 0', cheio:true }, olhoD:{ d:'M231 200 a 7 7 0 1 0 14 0 a 7 7 0 1 0 -14 0', cheio:true },
    sob:'', boca:'', extra:'' },
  economista:{ nome:'📈 Economista', quando:'controlando melhor as finanças', cor:'#4ade80', modo:'anel', grupo:'reacoes',
    acc:['cofrinho','bochechas'], corpo:'translateY(-6px) rotate(-3deg)',
    olhoE:{ d:'M150 192 h22 v24 h-22 z', cheio:true }, olhoD:{ d:'M228 192 h22 v24 h-22 z', cheio:true },
    sob:'M146 178 Q 161 172, 176 178 M224 178 Q 239 172, 254 178', boca:'M174 242 Q 200 266, 226 242', extra:'' },
  rico:      { nome:'🤑 Rico', quando:'salário caiu', cor:'#ffe27a', modo:'dinheiro', grupo:'reacoes',
    acc:['terno','oculosEscuros'], corpo:'translateY(-10px) rotate(4deg) scale(1.04)',
    olhoE:{ d:'M152 196 h18 v16 h-18 z', cheio:true }, olhoD:{ d:'M230 196 h18 v16 h-18 z', cheio:true },
    sob:'', boca:'M166 240 Q 200 274, 236 236 Z', extra:'' },
  decepcionado:{ nome:'😮‍💨 Decepcionado', quando:'estourou o limite do mês', cor:'#a5b4d0', modo:'lento', grupo:'reacoes',
    acc:['suor'], corpo:'translateY(8px) rotate(-4deg)', anim:'nega',
    olhoE:{ d:'M150 204 h22 v9 h-22 z', cheio:true }, olhoD:{ d:'M228 204 h22 v9 h-22 z', cheio:true },
    sob:'M148 192 L 174 196 M226 196 L 252 192', boca:'M182 254 Q 200 249, 220 257', extra:'' },
  nojinho:   { nome:'🤢 Nojinho', quando:'não curtiu sua atitude', cor:'#c3d44a', modo:'lento', grupo:'reacoes',
    acc:['fedor','lingua'], corpo:'rotate(-8deg) translateX(-6px)',
    olhoE:{ d:'M148 196 L 172 204 L 148 212', cheio:false }, olhoD:{ d:'M230 196 h18 v16 h-18 z', cheio:true },
    sob:'M226 182 L 252 188', boca:'M176 250 q 8 -6 16 0 t 16 0 t 16 0', extra:'' },
  medo:      { nome:'😱 Medo', quando:'gastando mais do que devia', cor:'#c7d2fe', modo:'medo', grupo:'reacoes',
    acc:['suor','pupilas'], corpo:'scale(.9) translateY(6px)', treme:true, bocaTreme:true,
    olhoE:{ d:'M147 202 a 14 14 0 1 0 28 0 a 14 14 0 1 0 -28 0', cheio:false }, olhoD:{ d:'M225 202 a 14 14 0 1 0 28 0 a 14 14 0 1 0 -28 0', cheio:false },
    sob:'M146 178 L 172 172 M228 172 L 254 178', boca:'M174 256 l 9 -7 l 9 7 l 9 -7 l 9 7 l 9 -7 l 9 7', extra:'' },
  desconfiado:{ nome:'🤨 Desconfiado', quando:'finge que economiza', cor:'#f472b6', modo:'lento', grupo:'reacoes',
    acc:['lupa'], corpo:'rotate(6deg) translateX(6px)', anim:'trocaOlho',
    olhoE:{ d:'M150 204 h22 v6 h-22 z', cheio:true }, olhoD:{ d:'M240 194 h14 v18 h-14 z', cheio:true },
    sob:'M146 194 L 174 198 M228 176 L 256 168', boca:'M180 252 h26 q 8 0 12 -6', extra:'' },
  amigao:    { nome:'🤝 Amigão', quando:'toque pra chegar na meta', cor:'#2dd4bf', modo:'calmo', grupo:'reacoes',
    acc:['alvo','bilhete'], corpo:'rotate(-4deg) translateY(-4px)',
    olhoE:{ d:'M148 206 Q 161 192, 174 206', cheio:false }, olhoD:{ d:'M228 190 h22 v24 h-22 z', cheio:true },
    sob:'M224 176 Q 239 168, 254 176', boca:'M172 242 Q 202 266, 230 238', extra:'' },
  humorista: { nome:'🎤 Humorista', quando:'hora da piada', cor:'#ff9f1c', modo:'festa', grupo:'estilos',
    acc:['microfone','nariz'], corpo:'rotate(-5deg)', anim:'ri',
    olhoE:{ d:'M148 196 L 172 204 L 148 212', cheio:false }, olhoD:{ d:'M252 196 L 228 204 L 252 212', cheio:false },
    sob:'', boca:'M168 240 Q 200 280, 232 240 Z', extra:'HA!' },
  gerente:   { nome:'💼 Gerente', quando:'jeito formal, explica a fundo', cor:'#cbd5e1', modo:'anel', grupo:'estilos',
    acc:['terno','maleta','meialua'], corpo:'scale(1.02)',
    olhoE:{ d:'M152 190 h18 v16 h-18 z', cheio:true }, olhoD:{ d:'M230 190 h18 v16 h-18 z', cheio:true },
    sob:'M146 178 h28 M226 178 h28', boca:'M182 250 Q 200 254, 218 250', extra:'' },
  investidor:{ nome:'💡 Investidor', quando:'sugestão leve, sem pressão', cor:'#60a5fa', modo:'calmo', grupo:'estilos',
    acc:['bone','seta'], corpo:'rotate(-6deg) translateY(-4px)',
    olhoE:{ d:'M156 196 h18 v18 h-18 z', cheio:true }, olhoD:{ d:'M234 196 h18 v18 h-18 z', cheio:true },
    sob:'M152 182 Q 165 176, 178 182 M230 180 L 256 174', boca:'M176 246 Q 204 260, 228 242', extra:'' },
  preocupado:{ nome:'😟 Preocupado', quando:'conta chegando no limite', cor:'#fdba74', modo:'calmo', grupo:'reacoes',
    acc:['medidor','suor'], corpo:'translateY(4px) rotate(3deg)',
    olhoE:{ d:'M151 196 h20 v20 h-20 z', cheio:true }, olhoD:{ d:'M229 196 h20 v20 h-20 z', cheio:true },
    sob:'M146 184 L 172 176 M228 176 L 254 184', boca:'M180 254 q 7 -6 14 0 t 14 0 t 14 0', extra:'' },
  vidente:   { nome:'🔮 Vidente', quando:'previsão do mês', cor:'#e879f9', modo:'anel', grupo:'gemini',
    acc:['turbante','bola'], corpo:'translateY(-8px)',
    olhoE:{ d:'M148 202 Q 161 212, 174 202', cheio:false }, olhoD:{ d:'M226 202 Q 239 212, 252 202', cheio:false },
    sob:'M146 186 Q 161 180, 176 186 M224 186 Q 239 180, 254 186', boca:'M192 250 a 8 6 0 1 0 16 0 a 8 6 0 1 0 -16 0', extra:'' },
  zen:       { nome:'🧘 Zen', quando:'orçamentos todos abaixo da metade', cor:'#c4b5fd', modo:'lento', grupo:'gemini',
    acc:['lotus'], corpo:'scale(1)', anim:'levita',
    olhoE:{ d:'M148 204 Q 161 212, 174 204', cheio:false }, olhoD:{ d:'M226 204 Q 239 212, 252 204', cheio:false },
    sob:'', boca:'M186 246 Q 200 254, 214 246', extra:'' },
  detetive:  { nome:'🕵️ Detetive', quando:'"onde mais gastei?"', cor:'#d6a46b', modo:'lento', grupo:'gemini',
    acc:['chapeuDetetive','lupa'], corpo:'rotate(-3deg)', anim:'varre',
    olhoE:{ d:'M150 202 h22 v8 h-22 z', cheio:true }, olhoD:{ d:'M230 194 h18 v18 h-18 z', cheio:true },
    sob:'M146 192 L 174 196 M226 182 L 254 176', boca:'M182 252 h24 q 8 0 12 -4', extra:'' },
  sobrevivente:{ nome:'🧟 Sobrevivente', quando:'fim de mês zerado (só no Ácido)', cor:'#9fb08f', modo:'lento', grupo:'gemini',
    acc:['curto','olheiras'], corpo:'translateY(10px)', anim:'cambaleia',
    olhoE:{ d:'M148 204 a 13 13 0 1 0 26 0 a 13 13 0 1 0 -26 0', cheio:false }, olhoD:{ d:'M234 204 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0', cheio:true },
    sob:'', boca:'M178 256 L 196 250 L 210 258 L 224 250', extra:'' },
  desnorteado:{ gira:true, nome:'😵‍💫 Desnorteado', quando:'sumiu um tempão e voltou com a bomba', cor:'#67e8f9', modo:'bagunca', grupo:'reacoes',
    acc:['tontura','suor'], corpo:'translateY(4px)', anim:'cambaleia',
    olhoE:{ d:'M161 202 a 3 3 0 0 1 6 0 a 6 6 0 0 1 -12 0 a 9 9 0 0 1 18 0 a 12 12 0 0 1 -24 0', cheio:false }, olhoD:{ d:'M239 202 a 3 3 0 0 1 6 0 a 6 6 0 0 1 -12 0 a 9 9 0 0 1 18 0 a 12 12 0 0 1 -24 0', cheio:false },
    sob:'M146 182 Q 160 172, 174 178 M226 176 Q 240 172, 254 184', boca:'M180 256 q 8 -10 16 0 t 16 0 t 16 -4', extra:'?!' },
  recalculando:{ nome:'🧭 Recalculando', quando:'alerta vermelho: refazer a rota', cor:'#ff4d5e', modo:'anel', grupo:'reacoes',
    acc:['gps'], corpo:'scale(1.03)',
    olhoE:{ d:'M150 196 h22 v18 h-22 z', cheio:true }, olhoD:{ d:'M228 196 h22 v18 h-22 z', cheio:true },
    sob:'M146 182 L 174 186 M254 182 L 226 186', boca:'M178 250 h44', extra:'' },
  sonolento: { nome:'😴 Sonolento', quando:'tédio, nada acontecendo', cor:'#818cf8', modo:'dormindo', grupo:'perfil',
    acc:['touca','zzz'], corpo:'rotate(-12deg) translateY(12px)', anim:'respira',
    olhoE:{ d:'M148 206 Q 160 213, 172 206', cheio:false }, olhoD:{ d:'M228 206 Q 240 213, 252 206', cheio:false },
    sob:'', boca:'M194 252 a 6 5 0 1 0 12 0 a 6 5 0 1 0 -12 0', extra:'' },
  envergonhado:{ nome:'😳 Envergonhado', quando:'vergonha, foi zoado', cor:'#fda4af', modo:'abraco', grupo:'perfil',
    acc:['corado','suor'], corpo:'scale(.9) rotate(8deg) translateX(10px)', anim:'encolhe',
    olhoE:{ d:'M164 210 h14 v12 h-14 z', cheio:true }, olhoD:{ d:'M238 210 h14 v12 h-14 z', cheio:true },
    sob:'M150 190 L 174 186 M228 186 L 252 190', boca:'M188 256 q 6 -5 12 0 t 12 0', extra:'' },
  contador:  { nome:'🧮 Contador', quando:'fechamento do mês, relatório', cor:'#86efac', modo:'anel', grupo:'jf2',
    acc:['calculadora','viseira'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M150 200 h20 v14 h-20 z', cheio:true }, olhoD:{ d:'M226 200 h20 v14 h-20 z', cheio:true },
    sob:'M148 186 h24 M226 186 h24', boca:'M184 252 h32', extra:'' },
  banqueiro: { nome:'🏦 Banqueiro', quando:'cartão novo cadastrado', cor:'#e5c07b', modo:'anel', grupo:'jf2',
    acc:['cartola','cartoes','bigode','monoculo'], corpo:'translateY(-6px) rotate(3deg)',
    olhoE:{ d:'M150 198 h20 v14 h-20 z', cheio:true }, olhoD:{ d:'M230 198 h20 v14 h-20 z', cheio:true },
    sob:'M146 184 L 172 180 M226 180 L 254 184', boca:'', extra:'' },
  ferias:    { nome:'🏖️ Férias', quando:'modo férias ligado', cor:'#38bdf8', modo:'lento', grupo:'jf2',
    acc:['chapeuPraia','oculosEscuros','praia'], corpo:'translateY(-4px)', anim:'balanca',
    olhoE:{ d:'M152 196 h18 v16 h-18 z', cheio:true }, olhoD:{ d:'M230 196 h18 v16 h-18 z', cheio:true },
    sob:'', boca:'M170 240 Q 200 268, 230 240', extra:'' },
  // 17/11 (JF: "conseguiu fazer o avatar do C.A.O.S. como guia turístico?"): 5 formas novas, cada uma pra uma coisa
  // que entrou nesta semana e usava avatar emprestado (45 → 50, regra do 0 ou 5)
  guia:      { nome:'🧭 Guia Turístico', quando:'tutorial do app', cor:'#34d399', modo:'calmo', grupo:'jf3',
    acc:['chapeuGuia','bandeira','bochechas'], corpo:'translateY(-4px) rotate(-2deg)', anim:'balanca',
    olhoE:{ d:'M148 206 Q 161 194, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 194, 252 206', cheio:false },
    sob:'', boca:'M174 240 Q 200 264, 226 240', extra:'' },
  curioso:   { nome:'🤔 Curioso', quando:'pergunta de amigo depois do gasto', cor:'#fbbf24', modo:'lento', grupo:'jf3',
    acc:['interrogacao'], corpo:'rotate(4deg)',
    olhoE:{ d:'M151 204 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0', cheio:true }, olhoD:{ d:'M227 200 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0', cheio:true },
    sob:'M226 174 Q 240 164, 256 170', boca:'M192 250 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0', extra:'' },
  distraido: { nome:'🦋 Distraído', quando:'tangente de TDAH: lembrou de outra coisa', cor:'#c084fc', modo:'bagunca', grupo:'jf3',
    acc:['borboleta'], corpo:'rotate(-5deg) translateX(-4px)',
    olhoE:{ d:'M160 188 h14 v14 h-14 z', cheio:true }, olhoD:{ d:'M240 186 h14 v14 h-14 z', cheio:true },
    sob:'', boca:'M180 250 q 10 -6 20 0 t 20 0', extra:'' },
  formiga:   { nome:'🐜 Formiguinha', quando:'gastinhos que somam muito', cor:'#fb923c', modo:'lento', grupo:'jf3',
    acc:['formigas','lupa'], corpo:'translateY(4px)',
    olhoE:{ d:'M150 202 h22 v10 h-22 z', cheio:true }, olhoD:{ d:'M228 202 h22 v10 h-22 z', cheio:true },
    sob:'M148 188 L 174 194 M226 194 L 252 188', boca:'M184 252 h32', extra:'' },
  pesquisador:{ nome:'🔭 Pesquisador', quando:'pesquisa de preço e planos', cor:'#22d3ee', modo:'anel', grupo:'jf3',
    acc:['binoculo','prancheta'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M152 194 h18 v20 h-18 z', cheio:true }, olhoD:{ d:'M230 194 h18 v20 h-18 z', cheio:true },
    sob:'M150 180 L 172 184', boca:'M180 248 Q 202 258, 224 244', extra:'' },
  // 17/11 (JF: "faltou o Frentista; tem que ter o Pet Lover, o Corretor de Imóveis, o Turista e mais um"): cada plano
  // guiado ganha o seu profissional; o Chef entra no aviso de delivery repetido (o empurrão é cozinhar em casa). 50 → 55
  frentista: { nome:'⛽ Frentista', quando:'combustível e transporte', cor:'#ef4444', modo:'calmo', grupo:'jf4',
    acc:['bone','bombaGas'], corpo:'rotate(-2deg)',
    olhoE:{ d:'M152 196 h18 v16 h-18 z', cheio:true }, olhoD:{ d:'M230 196 h18 v16 h-18 z', cheio:true },
    sob:'', boca:'M176 242 Q 200 260, 224 242', extra:'' },
  petlover:  { nome:'🐾 Pet Lover', quando:'plano de pet', cor:'#f9a8d4', modo:'abraco', grupo:'jf4',
    acc:['orelhasPet','osso','bochechas'], corpo:'translateY(-4px) rotate(3deg)', anim:'balanca',
    olhoE:{ d:'M150 202 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', cheio:true }, olhoD:{ d:'M228 202 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', cheio:true },
    sob:'', boca:'M184 240 q 8 10 16 0 q 8 10 16 0', extra:'' },
  corretor:  { nome:'🏠 Corretor de Imóveis', quando:'plano de moradia e aluguel', cor:'#14b8a6', modo:'anel', grupo:'jf4',
    acc:['gravata','casinha','chave'], corpo:'translateY(-4px)',
    olhoE:{ d:'M150 200 Q 161 190, 172 200', cheio:false }, olhoD:{ d:'M228 200 Q 239 190, 250 200', cheio:false },
    sob:'', boca:'M170 238 Q 200 266, 230 238', extra:'' },
  turista:   { nome:'✈️ Turista', quando:'pesquisa de viagem', cor:'#0ea5e9', modo:'festa', grupo:'jf4',
    acc:['oculosEscuros','camera','mala'], corpo:'translateY(-6px) rotate(-3deg)', anim:'balanca',
    olhoE:{ d:'M152 196 h18 v16 h-18 z', cheio:true }, olhoD:{ d:'M230 196 h18 v16 h-18 z', cheio:true },
    sob:'', boca:'M170 240 Q 200 268, 230 240', extra:'' },
  chef:      { nome:'👨‍🍳 Chef', quando:'delivery demais: bora cozinhar', cor:'#fde68a', modo:'lento', grupo:'jf4',
    acc:['chapeuChef','colher'], corpo:'rotate(2deg)',
    olhoE:{ d:'M150 204 Q 161 194, 172 204', cheio:false }, olhoD:{ d:'M228 204 Q 239 194, 250 204', cheio:false },
    sob:'', boca:'M178 242 Q 200 258, 222 242', extra:'' },
  // 2.3.4.3 (JF, 17/11: "Farmacêutico, Faz-Tudo, compras… pensa no que falta pra fechar o 0 ou 5"): 55 → 60
  farmaceutico:{ nome:'💊 Farmacêutico', quando:'remédio e saúde pesando (sua ou do pet)', cor:'#34d399', modo:'abraco', grupo:'jf5',
    acc:['cruzFarmacia','pilula','bochechas'], corpo:'translateY(-3px)',
    olhoE:{ d:'M150 202 Q 161 192, 172 202', cheio:false }, olhoD:{ d:'M228 202 Q 239 192, 250 202', cheio:false },
    sob:'', boca:'M182 242 Q 200 254, 218 242', extra:'' },
  faztudo:   { nome:'🔧 Faz-Tudo', quando:'casa, carro, encanamento, luz, conserto', cor:'#f59e0b', modo:'calmo', grupo:'jf5',
    acc:['capacete','chaveInglesa','furadeira'], corpo:'rotate(-2deg)',
    olhoE:{ d:'M152 196 h18 v16 h-18 z', cheio:true }, olhoD:{ d:'M230 196 h18 v16 h-18 z', cheio:true },
    sob:'', boca:'M178 244 Q 200 256, 222 242', extra:'' },
  sacoleiro: { nome:'🛍️ Sacoleiro', quando:'muita compra no mês', cor:'#e879f9', modo:'agitado', grupo:'jf5',
    acc:['sacolas','suor'], corpo:'rotate(3deg)', anim:'balanca',
    olhoE:{ d:'M150 202 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', cheio:true }, olhoD:{ d:'M228 202 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', cheio:true },
    sob:'', boca:'M186 246 a14 12 0 1 0 28 0 a14 12 0 1 0 -28 0', extra:'' },
  sortudo:   { nome:'🍀 Sortudo', quando:'loteria e fezinha', cor:'#4ade80', modo:'festa', grupo:'jf5',
    acc:['trevo','bochechas'], corpo:'translateY(-6px)', anim:'balanca',
    olhoE:{ d:'M150 200 Q 161 190, 172 200', cheio:false }, olhoD:{ d:'M228 200 Q 239 190, 250 200', cheio:false },
    sob:'', boca:'M170 238 Q 200 266, 230 238', extra:'' },
  trabalhador:{ nome:'💼 Colega de Trabalho', quando:'trabalho, salário, piso e plantão', cor:'#60a5fa', modo:'anel', grupo:'jf5',
    acc:['cracha','maleta'], corpo:'translateY(-2px)',
    olhoE:{ d:'M152 198 h18 v14 h-18 z', cheio:true }, olhoD:{ d:'M230 198 h18 v14 h-18 z', cheio:true },
    sob:'', boca:'M176 242 Q 200 258, 224 242', extra:'' },
  // 2.3.4.4 (JF, 17/11: "o C.A.O.S. estudante, um do lazer (cinéfilo), o cara do TI… e você vê quais outros faltam"): 60 → 65
  estudante: { nome:'🎒 Estudante', quando:'faculdade, curso, escola, bolsa e FIES', cor:'#818cf8', modo:'calmo', grupo:'jf6',
    acc:['oculos','mochila','livro'], corpo:'translateY(-2px)',
    olhoE:{ d:'M154 198 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0', cheio:true }, olhoD:{ d:'M232 198 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0', cheio:true },
    sob:'', boca:'M182 244 Q 200 254, 218 244', extra:'' },
  cinefilo:  { nome:'🍿 Cinéfilo', quando:'lazer: cinema, show, passeio, série', cor:'#f472b6', modo:'festa', grupo:'jf6',
    acc:['oculos3d','pipoca'], corpo:'translateY(-4px) rotate(-2deg)', anim:'balanca',
    olhoE:{ d:'M152 196 h18 v16 h-18 z', cheio:true }, olhoD:{ d:'M230 196 h18 v16 h-18 z', cheio:true },
    sob:'', boca:'M170 238 Q 200 266, 230 238', extra:'' },
  ti:        { nome:'💻 Cara do TI', quando:'computador, celular, peça e programa', cor:'#22d3ee', modo:'anel', grupo:'jf6',
    acc:['oculos','fone','notebook'], corpo:'translateY(-2px)',
    olhoE:{ d:'M154 198 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0', cheio:true }, olhoD:{ d:'M232 198 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0', cheio:true },
    sob:'', boca:'M184 244 h32', extra:'' },
  feirante:  { nome:'🧺 Feirante', quando:'mercado, feira e compras do mês', cor:'#a3e635', modo:'calmo', grupo:'jf6',
    acc:['chapeuPalha','cesta','bochechas'], corpo:'rotate(2deg)',
    olhoE:{ d:'M150 200 Q 161 190, 172 200', cheio:false }, olhoD:{ d:'M228 200 Q 239 190, 250 200', cheio:false },
    sob:'', boca:'M176 240 Q 200 260, 224 240', extra:'' },
  salvavidas:{ nome:'🛟 Salva-Vidas', quando:'aperto e dívida: bora sair dessa', cor:'#fb7185', modo:'abraco', grupo:'jf6',
    acc:['boia','apito'], corpo:'translateY(-3px)',
    olhoE:{ d:'M152 198 h18 v14 h-18 z', cheio:true }, olhoD:{ d:'M230 198 h18 v14 h-18 z', cheio:true },
    sob:'', boca:'M180 240 Q 200 252, 220 240', extra:'' },
  simulador: { nome:'🛒 Simulador', quando:'"vale comprar agora ou esperar?"', cor:'#facc15', modo:'lento', grupo:'jf2',
    acc:['balanca','calculadora','calendario'], corpo:'rotate(-2deg)',
    olhoE:{ d:'M156 190 h16 v18 h-16 z', cheio:true }, olhoD:{ d:'M236 190 h16 v18 h-16 z', cheio:true },
    sob:'M150 178 Q 163 172, 176 178 M226 174 L 252 168', boca:'M182 250 q 9 -6 18 0 t 18 0', extra:'' },
  auditor:   { nome:'✂️ Auditor', quando:'assinaturas comendo o orçamento', cor:'#fb7185', modo:'lento', grupo:'gemini2',
    acc:['tesoura','carimbo','meialua'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M150 200 h22 v8 h-22 z', cheio:true }, olhoD:{ d:'M228 200 h22 v8 h-22 z', cheio:true },
    sob:'M146 186 L 174 190 M226 184 L 254 178', boca:'M184 254 h30', extra:'' },
  cobrador:  { nome:'🧾 Cobrador', quando:'conta rachada, falta receber', cor:'#a3e635', modo:'calmo', grupo:'gemini2',
    acc:['prancheta','boneCobrador','caneta'], corpo:'rotate(3deg)',
    olhoE:{ d:'M150 194 h22 v20 h-22 z', cheio:true }, olhoD:{ d:'M228 194 h22 v20 h-22 z', cheio:true },
    sob:'M146 182 h26 M226 178 L 254 172', boca:'M178 248 Q 204 258, 226 242', extra:'' },
  calmo:     { nome:'😌 Calmo', quando:'tudo tranquilo, mês bom', cor:'#7dd3fc', modo:'lento', grupo:'humor',
    acc:['bochechas'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M151 196 h20 v20 h-20 z', cheio:true }, olhoD:{ d:'M229 196 h20 v20 h-20 z', cheio:true },
    sob:'M148 182 Q 161 178, 174 182 M226 182 Q 239 178, 252 182', boca:'M180 246 Q 200 258, 220 246', extra:'' },
  surpreso:  { nome:'😲 Surpreso', quando:'você evoluiu, seguiu as dicas', cor:'#f0abfc', modo:'festa', grupo:'reacoes',
    acc:['espanto'], corpo:'translateY(-4px)', anim:'pulo',
    olhoE:{ d:'M148 202 a 13 13 0 1 0 26 0 a 13 13 0 1 0 -26 0', cheio:true }, olhoD:{ d:'M226 202 a 13 13 0 1 0 26 0 a 13 13 0 1 0 -26 0', cheio:true },
    sob:'M144 176 Q 161 164, 178 174 M222 174 Q 239 164, 256 176', boca:'M188 252 a 12 14 0 1 0 24 0 a 12 14 0 1 0 -24 0 Z', extra:'!!' },
  confiante: { nome:'😎 Confiante', quando:'mês bem melhor que o passado', cor:'#2ee6a8', modo:'anel', grupo:'reacoes',
    acc:['evolucao','brilhoOlho'], corpo:'translateY(-8px) rotate(4deg) scale(1.03)',
    olhoE:{ d:'M150 200 h22 v14 h-22 z', cheio:true }, olhoD:{ d:'M228 196 h22 v18 h-22 z', cheio:true },
    sob:'M146 186 L 174 188 M226 178 Q 240 170, 254 176', boca:'M174 244 Q 204 262, 230 238', extra:'' },
  vermelho:  { nome:'🟥 Cartão vermelho', quando:'2 cartões ou mais perto do limite', cor:'#ff2d4b', modo:'agitado', grupo:'reacoes',
    acc:['cartaoVermelho','fumaca','apitoVermelho'], corpo:'rotate(-3deg) scale(1.05)', treme:true, anim:'apitando',
    olhoE:{ d:'M148 190 L 176 202 V 216 H 148 Z', cheio:true }, olhoD:{ d:'M252 190 L 224 202 V 216 H 252 Z', cheio:true },
    sob:'M144 178 L 178 192 M256 178 L 222 192', boca:'M172 262 Q 200 238, 228 262', extra:'' },
  treinador: { nome:'🏋️ Treinador', quando:'ofensiva: dias seguidos anotando', cor:'#f97316', modo:'agitado', grupo:'gemini2',
    // 2.0.9.5 (Perfil, print do JF no balão de "desafio": "não sei que diabo é aquele topete dele"): a chama com o "5"
    // é a ofensiva da Carteira (dias seguidos anotando); no Perfil ela parecia um topete sem sentido. Aqui fica só a
    // faixa e o apito (a Carteira continua com a chama).
    acc:['faixa','apito'], corpo:'translateY(-6px) rotate(-4deg)', anim:'ri',
    olhoE:{ d:'M150 190 h22 v20 h-22 z', cheio:true }, olhoD:{ d:'M228 190 h22 v20 h-22 z', cheio:true },
    sob:'', boca:'M176 250 Q 190 256, 204 250', extra:'' },
  // 15/11 (JF): o C.A.O.S. Gamer, pra moedas de jogo e gastos com jogos. Fone com microfone e controle na mão.
  gamer:     { nome:'🎮 Gamer', quando:'moedas de jogo e gastos com jogos', cor:'#a78bfa', modo:'calmo', grupo:'estilos',
    acc:['fone','controle'], corpo:'rotate(-3deg)', anim:'balanca',
    olhoE:{ d:'M150 200 h22 v14 h-22 z', cheio:true }, olhoD:{ d:'M228 200 h22 v14 h-22 z', cheio:true },
    sob:'M148 188 L 174 184 M226 184 L 252 188', boca:'M174 242 Q 202 262, 228 242', extra:'' },
  vovo:      { nome:'👴 Vovô', quando:'inflação, comparar com o ano passado', cor:'#f5d0a9', modo:'lento', grupo:'gemini2',
    acc:['bengala','sobrancelhoes','bigodao','oculos'], corpo:'translateY(8px) rotate(-3deg)', anim:'balanca',
    olhoE:{ d:'M150 204 Q 161 196, 172 204', cheio:false }, olhoD:{ d:'M230 204 Q 241 196, 252 204', cheio:false },
    sob:'', boca:'', extra:'' },
  // 2.0 (pedido do JF, 30/11/2026: "pode fazer todas"): as 4 formas do Perfil. Núcleo único: avisadas ao Wally no mesmo dia.
  juiz:      { nome:'⚖️ Juiz', quando:'tirar teima: julga se a resposta vale', cor:'#f59e0b', modo:'lento', grupo:'casaPerfil',
    acc:['balanca','terno','oculos'], corpo:'translateY(-2px)',
    olhoE:{ d:'M156 194 h16 v14 h-16 z', cheio:true }, olhoD:{ d:'M236 194 h16 v14 h-16 z', cheio:true },
    sob:'M148 182 L 176 182 M224 182 L 252 182', boca:'M184 250 L 216 250', extra:'' },
  crupie:    { nome:'🃏 Crupiê', quando:'embaralhando: carregamento e sorteio de quem começa', cor:'#10b981', modo:'anel', grupo:'casaPerfil',
    acc:['viseira','terno','baralho'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M150 204 Q 161 194, 172 204', cheio:false }, olhoD:{ d:'M230 196 h18 v16 h-18 z', cheio:true },
    sob:'M226 182 L 252 176', boca:'M178 246 Q 202 258, 226 242', extra:'' },
  apresentador:{ nome:'🎙️ Apresentador', quando:'abre e fecha a partida, chama o Mestre', cor:'#e879f9', modo:'festa', grupo:'casaPerfil',
    acc:['microfone','terno','brilhoOlho'], corpo:'translateY(-8px) rotate(4deg)', anim:'pulo',
    olhoE:{ d:'M148 206 Q 161 188, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 188, 252 206', cheio:false },
    sob:'', boca:'M168 238 Q 200 274, 232 238 Z', extra:'' },
  noel:      { nome:'🎅 Papai Noel', quando:'temporada de Natal', cor:'#ef4444', modo:'festa', grupo:'temporada',
    // 2.0.8 (JF, 30/11/2026: "achei meio feinho, o gorro dele é preto, não tem tanto branco além do bigode"): gorro
    // vermelho de verdade com a barra e o pompom brancos, e barba branca embaixo do bigode
    // 2.0.9.6: bigode próprio (emenda na barba) e a boca logo abaixo dele, à vista entre o bigode e a barba
    acc:['gorroNoel','barbaNoel','bigodeNoel','bochechas'], corpo:'translateY(-4px)', anim:'ri',
    olhoE:{ d:'M150 202 Q 161 190, 172 202', cheio:false }, olhoD:{ d:'M228 202 Q 239 190, 250 202', cheio:false },
    sob:'', boca:'M186 264 Q 200 274, 214 264', extra:'' },
  // 2.0.3 (pedido do JF, 30/11/2026: "formas de temporada"): Campeão e Torcedor fecham as 5 da casa Perfil, e as 9 abaixo
  // completam as 10 de temporada com o Papai Noel; o Torcedor também é da casa (regra do 0 ou 5: 64 + 5 + 10 + 1 = 80 formas; 85 com o lote da 2.0.4, 90 com o da 2.0.5). Wally avisado.
  campeao:   { nome:'🏆 Campeão', quando:'quem venceu, Hall da Fama', cor:'#fbbf24', modo:'anel', grupo:'casaPerfil',
    acc:['coroa','brilhoOlho','bochechas'], corpo:'translateY(-10px) scale(1.05)', anim:'pulo',
    olhoE:{ d:'M148 208 Q 161 188, 174 208', cheio:false }, olhoD:{ d:'M226 208 Q 239 188, 252 208', cheio:false },
    sob:'', boca:'M168 238 Q 200 272, 232 238 Z', extra:'' },
  torcedor:  { nome:'📣 Torcedor', quando:'duelo da casa de bônus, final apertada', cor:'#22c55e', modo:'festa', grupo:'casaPerfil',
    acc:['bandeira','cachecol'], corpo:'translateY(-8px) rotate(-5deg)', anim:'pulo',
    olhoE:{ d:'M148 206 Q 161 188, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 188, 252 206', cheio:false },
    sob:'M148 184 L 174 178 M226 178 L 252 184', boca:'M166 236 Q 200 276, 234 236 Z', extra:'' },
  anoNovo:   { nome:'🥂 Ano Novo', quando:'temporada de Ano Novo', cor:'#fde68a', modo:'festa', grupo:'temporada',
    acc:['cartola','oculosEscuros','brilhoOlho'], corpo:'translateY(-8px) rotate(-4deg)', anim:'pulo',
    olhoE:{ d:'M148 206 Q 161 190, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 190, 252 206', cheio:false },
    sob:'', boca:'M170 240 Q 200 270, 230 240 Z', extra:'' },
  aniversario:{ nome:'🎂 Aniversariante', quando:'aniversários (do criador, do Perfil, do C.A.O.S.)', cor:'#f472b6', modo:'festa', grupo:'temporada',
    acc:['chapeu','bochechas','brilhoOlho'], corpo:'translateY(-10px) scale(1.04)', anim:'pulo',
    olhoE:{ d:'M148 208 Q 161 186, 174 208', cheio:false }, olhoD:{ d:'M226 208 Q 239 186, 252 208', cheio:false },
    sob:'', boca:'M166 236 Q 200 276, 234 236 Z', extra:'' },
  carnaval:  { nome:'🎭 Folião', quando:'temporada de Carnaval', cor:'#e879f9', modo:'festa', grupo:'temporada',
    acc:['mascara','bochechas'], corpo:'rotate(5deg)', anim:'ri',
    olhoE:{ d:'M150 206 Q 161 194, 172 206', cheio:false }, olhoD:{ d:'M228 206 Q 239 194, 250 206', cheio:false },
    sob:'', boca:'M168 240 Q 200 274, 232 240 Z', extra:'' },
  maes:      { nome:'💐 Florzinha', quando:'Dia das Mães e Dia da Mulher', cor:'#c084fc', modo:'abraco', grupo:'temporada',
    acc:['flor','bochechas','coracao'], corpo:'translateY(-4px)',
    olhoE:{ d:'M150 206 Q 161 194, 172 206', cheio:false }, olhoD:{ d:'M228 206 Q 239 194, 250 206', cheio:false },
    sob:'', boca:'M182 244 Q 200 258, 218 244', extra:'' },
  namorados: { nome:'💘 Apaixonado', quando:'Dia dos Namorados', cor:'#fb7185', modo:'abraco', grupo:'temporada',
    acc:['coracao','corado'], corpo:'rotate(-4deg)',
    olhoE:{ d:'M161 214 C 144 202, 148 186, 161 195 C 174 186, 178 202, 161 214 Z', cheio:true }, olhoD:{ d:'M239 214 C 222 202, 226 186, 239 195 C 252 186, 256 202, 239 214 Z', cheio:true },
    sob:'', boca:'M182 246 Q 200 260, 218 246', extra:'' },
  junina:    { nome:'🌽 Caipira', quando:'Festa Junina', cor:'#facc15', modo:'festa', grupo:'temporada',
    acc:['chapeuPalha','bochechas','corado'], corpo:'rotate(-5deg)', anim:'ri',
    olhoE:{ d:'M150 206 Q 161 194, 172 206', cheio:false }, olhoD:{ d:'M228 206 Q 239 194, 250 206', cheio:false },
    sob:'', boca:'M172 242 Q 200 268, 228 242 Z', extra:'' },
  pais:      { nome:'👔 Paizão', quando:'Dia dos Pais', cor:'#60a5fa', modo:'calmo', grupo:'temporada',
    acc:['bigode','gravata','oculos'], corpo:'translateY(-4px)',
    olhoE:{ d:'M156 194 h16 v14 h-16 z', cheio:true }, olhoD:{ d:'M236 194 h16 v14 h-16 z', cheio:true },
    sob:'M150 182 L 176 180 M224 180 L 250 182', boca:'M184 252 Q 200 260, 216 252', extra:'' },
  criancas:  { nome:'🎈 Criançona', quando:'Dia das Crianças', cor:'#38bdf8', modo:'festa', grupo:'temporada',
    acc:['bone','bola','bochechas'], corpo:'translateY(-8px) rotate(4deg)', anim:'pulo',
    olhoE:{ d:'M148 206 Q 161 188, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 188, 252 206', cheio:false },
    sob:'', boca:'M166 238 Q 200 274, 234 238 Z', extra:'' },
  halloween: { nome:'🎃 Abóbora', quando:'Halloween', cor:'#fb923c', modo:'agitado', grupo:'temporada',
    acc:['chapeuBruxa'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M150 212 L 161 192 L 172 212 Z', cheio:true }, olhoD:{ d:'M228 212 L 239 192 L 250 212 Z', cheio:true },
    sob:'', boca:'M170 244 L 180 256 L 190 244 L 200 256 L 210 244 L 220 256 L 230 244', extra:'' },
  // 2.0.4 (pedido do JF, 30/11/2026: "Prossiga" no lote extra): as datas do calendário que ainda usavam as formas de sempre
  // (Páscoa, Folclore, Independência, Black Friday) ganham roupa, e o aniversário do C.A.O.S. ganha a dele. Lote de 5
  // (regra do 0 ou 5): 15 de temporada, 85 formas no total. Wally avisado pelo correio.
  pascoa:    { nome:'🐣 Coelhinho', quando:'Páscoa', cor:'#f9a8d4', modo:'festa', grupo:'temporada',
    acc:['orelhasCoelho','ovo','bochechas'], corpo:'translateY(-8px) rotate(-3deg)', anim:'pulo',
    olhoE:{ d:'M148 206 Q 161 190, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 190, 252 206', cheio:false },
    sob:'', boca:'M184 242 Q 192 252, 200 242 Q 208 252, 216 242', extra:'' },
  folclore:  { nome:'🌙 Contador de Causos', quando:'Dia do Folclore', cor:'#34d399', modo:'calmo', grupo:'temporada',
    acc:['livro','brilhoOlho'], corpo:'rotate(3deg)',
    olhoE:{ d:'M150 204 Q 161 210, 172 204', cheio:false }, olhoD:{ d:'M228 200 Q 239 190, 250 200', cheio:false },
    sob:'M226 182 L 252 176', boca:'M180 246 Q 204 256, 224 238', extra:'' },
  independencia:{ nome:'🇧🇷 Patriota', quando:'Independência (7 de setembro)', cor:'#22c55e', modo:'festa', grupo:'temporada',
    acc:['bandeiraBR','brilhoOlho'], corpo:'translateY(-8px) rotate(-4deg)', anim:'pulo',
    olhoE:{ d:'M148 206 Q 161 188, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 188, 252 206', cheio:false },
    sob:'', boca:'M166 238 Q 200 274, 234 238 Z', extra:'' },
  blackfriday:{ nome:'🏷️ Caçador de Ofertas', quando:'Black Friday', cor:'#e2e8f0', modo:'agitado', grupo:'temporada',
    acc:['etiqueta','sacolas'], corpo:'translateY(-6px) rotate(4deg)', anim:'pulo',
    olhoE:{ d:'M150 204 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', cheio:true }, olhoD:{ d:'M228 204 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', cheio:true },
    sob:'M148 180 L 174 186 M226 186 L 252 180', boca:'M172 238 Q 200 272, 228 238 Z', extra:'' },
  aniversarioCaos:{ nome:'🤖 Dia do C.A.O.S.', quando:'aniversário do C.A.O.S. (20 de setembro)', cor:'#3ef0ff', modo:'festa', grupo:'temporada',
    acc:['chapeu','bolo','brilhoOlho'], corpo:'translateY(-10px) scale(1.04)', anim:'pulo',
    olhoE:{ d:'M148 208 Q 161 186, 174 208', cheio:false }, olhoD:{ d:'M226 208 Q 239 186, 252 208', cheio:false },
    sob:'', boca:'M166 236 Q 200 276, 234 236 Z', extra:'' },
  // 2.0.5 (pedido do JF, 30/11/2026: "só algumas datas realmente pontuais"): Dia dos Povos Indígenas (cocar), Dia dos
  // Professores e Dia do Orgulho Nerd ganham forma; o aniversário do Perfil ganha a dele. Consciência Negra NÃO vira
  // fantasia (JF: "evitar polêmicas e deixar normal"): é o Anjinho de sempre com um broche Sankofa discreto.
  // Lote de 5 (regra do 0 ou 5): 20 de temporada, 90 formas. Wally avisado.
  indigenas: { nome:'🪶 Cocar', quando:'Dia dos Povos Indígenas (19 de abril)', cor:'#84cc16', modo:'calmo', grupo:'temporada',
    acc:['cocar','bochechas'], corpo:'translateY(-4px)',
    olhoE:{ d:'M150 206 Q 161 194, 172 206', cheio:false }, olhoD:{ d:'M228 206 Q 239 194, 250 206', cheio:false },
    sob:'', boca:'M180 244 Q 200 260, 220 244', extra:'' },
  professores:{ nome:'🍎 Dia do Professor', quando:'Dia dos Professores (15 de outubro)', cor:'#4ade80', modo:'abraco', grupo:'temporada',
    acc:['maca','oculos','bochechas'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M150 204 Q 161 192, 172 204', cheio:false }, olhoD:{ d:'M230 204 Q 241 192, 252 204', cheio:false },
    sob:'', boca:'M180 244 Q 200 260, 220 244', extra:'' },
  nerd:      { nome:'🤓 Nerd Orgulhoso', quando:'Dia do Orgulho Nerd (25 de maio)', cor:'#818cf8', modo:'festa', grupo:'temporada',
    acc:['oculosNerd','dado'], corpo:'translateY(-8px) rotate(4deg)', anim:'pulo',
    olhoE:{ d:'M150 204 Q 161 192, 172 204', cheio:false }, olhoD:{ d:'M230 204 Q 241 192, 252 204', cheio:false },
    sob:'', boca:'M172 238 Q 200 268, 228 238 Z', extra:'' },
  consciencia:{ nome:'✊🏾 Consciência Negra', quando:'Dia da Consciência Negra (20 de novembro): o calmo de sempre, com o broche', cor:'#9fe8ff', modo:'lento', grupo:'temporada',
    acc:['asas','aureola','bochechas','sankofa'], corpo:'translateY(-6px)',
    olhoE:{ d:'M148 206 Q 161 196, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 196, 252 206', cheio:false },
    sob:'', boca:'M184 244 Q 200 256, 216 244', extra:'' },
  aniversarioJogo:{ nome:'🃏 Aniversário do Perfil', quando:'aniversário do Perfil JF (6 de setembro)', cor:'#fde68a', // 2.0.6: colorido (traço arco-íris no CSS); o vermelho repetia a cor da Pessoa (JF)
    modo:'festa', grupo:'temporada',
    acc:['chapeu','cartasPerfil','brilhoOlho'], corpo:'translateY(-10px) scale(1.04)', anim:'pulo',
    olhoE:{ d:'M148 208 Q 161 186, 174 208', cheio:false }, olhoD:{ d:'M226 208 Q 239 186, 252 208', cheio:false },
    sob:'', boca:'M166 236 Q 200 276, 234 236 Z', extra:'' },
  // 2.0.9.2 (pedido do JF, 01/12/2026: "no Hardcore o cartão vermelho não faz sentido; um diabinho vermelho ou um avatar
  // novo. E um VAR: chama o VAR!"): 5 formas da casa Perfil, uma pra cada coisa que ainda não tinha cara própria.
  // Núcleo único: avisadas ao Wally no mesmo dia.
  hardcore:  { nome:'🔥 Capeta do Hardcore', quando:'modo Hardcore: sem dó, só 10 dicas', cor:'#ff2d4b', modo:'agitado', grupo:'casaPerfil',
    acc:['chifres','rabo','fogo'], corpo:'rotate(-4deg) scale(1.04)',
    olhoE:{ d:'M148 194 L 174 204 V 216 H 148 Z', cheio:true }, olhoD:{ d:'M252 194 L 226 204 V 216 H 252 Z', cheio:true },
    sob:'', boca:'M166 244 Q 204 268, 236 236', extra:'' },
  varJuiz:   { nome:'📺 VAR', quando:'contestaram a resposta: chama o VAR!', cor:'#a3e635', modo:'lento', grupo:'casaPerfil',
    acc:['telaVar','apito'], corpo:'rotate(3deg)',
    olhoE:{ d:'M150 204 h22 v7 h-22 z', cheio:true }, olhoD:{ d:'M228 190 h22 v24 h-22 z', cheio:true },
    sob:'M146 196 L 174 200 M226 178 L 254 170', boca:'M184 250 L 216 250', extra:'' },
  vendado:   { nome:'🙈 Vendado', quando:'Perfil às Cegas: ninguém vê a resposta', cor:'#a5b4fc', modo:'calmo', grupo:'casaPerfil',
    acc:['venda'], corpo:'rotate(-3deg)',
    olhoE:{ d:'M160 200 h2 v2 h-2 z', cheio:true }, olhoD:{ d:'M232 188 h16 v12 h-16 z', cheio:true }, // o olho que espia
    sob:'', boca:'M172 244 Q 200 264, 228 244', extra:'' },
  cronometrista:{ nome:'⏱️ Cronometrista', quando:'Corrida contra o Tempo: o relógio correndo', cor:'#22d3ee', modo:'agitado', grupo:'casaPerfil',
    acc:['cronometro','faixa'], corpo:'translateY(-4px) rotate(-3deg)',
    olhoE:{ d:'M150 196 h22 v16 h-22 z', cheio:true }, olhoD:{ d:'M228 196 h22 v16 h-22 z', cheio:true },
    sob:'M146 184 L 174 190 M226 190 L 254 184', boca:'M180 252 h40', extra:'' },
  relampago: { nome:'⚡ Relâmpago', quando:'Express: rápido e sem tabuleiro', cor:'#f97316', modo:'agitado', grupo:'casaPerfil',
    acc:['raio','vento'], corpo:'rotate(6deg) translateX(6px)',
    olhoE:{ d:'M150 198 h22 v14 h-22 z', cheio:true }, olhoD:{ d:'M228 198 h22 v14 h-22 z', cheio:true },
    sob:'M146 190 L 176 184 M224 184 L 254 190', boca:'M172 242 Q 202 264, 230 240', extra:'' },
  // 2.0.9.2 (pedido do JF, 01/12/2026: "ele precisa de avatares que correspondam aos demais humores, como o orgulho, o
  // medo, a ansiedade, o tédio"): medo e ansiedade usavam a mesma Sirene e o tédio usava o Sonolento. Cada humor ganha
  // a sua cara, na cor da emoção (a mesma do balão), e o Estressado é pra quando mexem demais com ele.
  todoProsa: { nome:'🦚 Todo Prosa', quando:'orgulho: se achando, nariz empinado', cor:'#fbbf24', modo:'anel', grupo:'humores',
    acc:['topete','brilhoOlho'], corpo:'translateY(-8px) rotate(-7deg) scale(1.03)',
    olhoE:{ d:'M148 204 Q 161 196, 174 204', cheio:false }, olhoD:{ d:'M226 204 Q 239 196, 252 204', cheio:false },
    sob:'M146 186 Q 160 178, 174 184 M226 184 Q 240 178, 254 186', boca:'M178 246 Q 206 258, 230 238', extra:'' },
  apavorado: { nome:'😱 Apavorado', quando:'medo: assustado de verdade', cor:'#a855f7', modo:'medo', grupo:'humores',
    acc:['arrepio','suor','pupilas'], corpo:'translateY(6px) scale(.96)', treme:true,
    olhoE:{ d:'M146 186 h30 v32 h-30 z', cheio:false }, olhoD:{ d:'M224 186 h30 v32 h-30 z', cheio:false },
    sob:'M146 174 L 172 166 M228 166 L 254 174', boca:'M186 246 Q 200 234, 214 246 Q 216 272, 200 272 Q 184 272, 186 246 Z', bocaTreme:true, extra:'' },
  ansioso:   { nome:'😬 Ansioso', quando:'ansiedade: a cabeça a mil', cor:'#eab308', modo:'agitado', grupo:'humores',
    acc:['pensamentos','suor'], corpo:'rotate(3deg)',
    olhoE:{ d:'M150 196 h22 v18 h-22 z', cheio:true }, olhoD:{ d:'M228 196 h22 v18 h-22 z', cheio:true },
    sob:'M146 186 L 174 180 M226 180 L 254 186', boca:'M176 244 h48 v14 h-48 Z M188 244 v14 M200 244 v14 M212 244 v14', extra:'' },
  entediado: { nome:'😑 Entediado', quando:'tédio: nada acontece', cor:'#94a3b8', modo:'lento', grupo:'humores',
    acc:['mosca'], corpo:'translateY(10px) rotate(-8deg)',
    olhoE:{ d:'M150 206 h22 v6 h-22 z', cheio:true }, olhoD:{ d:'M228 206 h22 v6 h-22 z', cheio:true },
    sob:'M148 200 h26 M226 200 h26', boca:'M182 256 Q 200 250, 218 256', extra:'' },
  estressado:{ nome:'😤 Estressado', quando:'estressou: mexeram demais com ele', cor:'#f43f5e', modo:'agitado', grupo:'humores',
    acc:['veia','fumaca'], corpo:'scale(1.04)', treme:true,
    olhoE:{ d:'M148 194 L 174 202 V 214 H 148 Z', cheio:true }, olhoD:{ d:'M252 194 L 226 202 V 214 H 252 Z', cheio:true },
    sob:'', boca:'M172 252 l 9 -7 l 9 7 l 9 -7 l 9 7 l 9 -7 l 9 7', extra:'' },
  // 2.1.0 (pedido do JF, 11/12/2026: "novas ideias de avatares com base nos emojis 😥🫡🥲🥹🥺🫢😅🙃🤓☹️😤😫🥶😳🤯😱🫠😓🫣🤐;
  // vê quais se encaixam e quais podem virar novos avatares"). Os que já tinham cara (😅 😳 😤 😱 ☹️ 🤓 🫣) ficaram
  // nas formas que existem; estes 10 nasceram, cada um na cor da emoção que ele mostra (a mesma do balão).
  aliviado:  { nome:'😥 Ufa!', quando:'escapou por pouco: alívio depois do aperto', cor:'#6ee7b7', modo:'calmo', grupo:'emojis',
    acc:['suor'], corpo:'translateY(4px) rotate(-3deg)',
    olhoE:{ d:'M148 204 Q 161 214, 174 204', cheio:false }, olhoD:{ d:'M226 204 Q 239 214, 252 204', cheio:false },
    sob:'M146 186 L 172 180 M228 180 L 254 186', boca:'M184 254 Q 200 262, 216 254', extra:'' },
  continencia: { nome:'🫡 Sim, Senhor!', quando:'missão aceita: topou o desafio', cor:'#22d3ee', modo:'calmo', grupo:'emojis',
    acc:['maoContinencia'], corpo:'translateY(-4px)',
    olhoE:{ d:'M150 198 h22 v14 h-22 z', cheio:true }, olhoD:{ d:'M228 198 h22 v14 h-22 z', cheio:true },
    sob:'M148 188 h26 M226 188 h26', boca:'M186 252 h28', extra:'' },
  sorrisoAmarelo: { nome:'🥲 Sorriso Amarelo', quando:'rindo pra não chorar: perdeu, mas leva na boa', cor:'#5eead4', modo:'calmo', grupo:'emojis',
    acc:['lagrima'], corpo:'rotate(2deg)',
    olhoE:{ d:'M148 206 Q 161 194, 174 206', cheio:false }, olhoD:{ d:'M226 206 Q 239 194, 252 206', cheio:false },
    sob:'M148 186 L 172 182 M228 182 L 252 186', boca:'M174 246 Q 200 264, 226 246', extra:'' },
  emocionado: { nome:'🥹 Emocionado', quando:'segurando o choro: homenagem, vitória suada, abraço', cor:'#f472b6', modo:'abraco', grupo:'emojis',
    acc:['marejados','bochechas'], corpo:'translateY(-2px) scale(1.02)',
    olhoE:{ d:'M148 204 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0', cheio:false }, olhoD:{ d:'M226 204 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0', cheio:false },
    sob:'M146 184 L 172 178 M228 178 L 254 184', boca:'M182 256 q 6 -6 12 0 t 12 0 t 12 0', extra:'' },
  pidao:     { nome:'🥺 Pidão', quando:'pedindo com jeitinho: mais uma rodada, não me silencia', cor:'#f472b6', modo:'abraco', grupo:'emojis',
    acc:['brilhoPidao','maosJuntas'], corpo:'translateY(4px) rotate(-4deg)',
    olhoE:{ d:'M149 204 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', cheio:true }, olhoD:{ d:'M227 204 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', cheio:true },
    sob:'M146 184 L 172 176 M228 176 L 254 184', boca:'M190 250 q 5 -5 10 0 q 5 -5 10 0', extra:'' },
  exausto:   { nome:'😫 Exausto', quando:'acabado: partida longa, madrugada, cartas sem fim', cor:'#94a3b8', modo:'lento', grupo:'emojis',
    acc:['bateriaFraca','suor'], corpo:'translateY(10px) rotate(-5deg) scale(.97)',
    olhoE:{ d:'M150 196 L 172 204 L 150 212', cheio:false }, olhoD:{ d:'M250 196 L 228 204 L 250 212', cheio:false },
    sob:'M146 192 L 172 184 M228 184 L 254 192', boca:'M180 242 Q 200 236, 220 242 Q 224 266, 200 268 Q 176 266, 180 242 Z', extra:'' },
  congelado: { nome:'🥶 Congelado', quando:'deu branco: travou na resposta com o tempo passando', cor:'#38bdf8', modo:'medo', grupo:'emojis',
    acc:['gelo'], corpo:'scale(.97)', treme:true,
    olhoE:{ d:'M150 204 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', cheio:false }, olhoD:{ d:'M228 204 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', cheio:false },
    sob:'M148 184 h26 M226 184 h26', boca:'M176 246 h48 v14 h-48 Z M184 246 v14 M192 246 v14 M200 246 v14 M208 246 v14 M216 246 v14', bocaTreme:true, extra:'' },
  explodindo: { nome:'🤯 Mente Explodida', quando:'não acredito: resposta absurda, virada impossível', cor:'#a3e635', modo:'agitado', grupo:'emojis',
    acc:['explosao'], corpo:'translateY(8px) scale(1.02)',
    olhoE:{ d:'M147 204 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0', cheio:false }, olhoD:{ d:'M225 204 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0', cheio:false },
    sob:'', boca:'M188 252 a12 14 0 1 0 24 0 a12 14 0 1 0 -24 0', extra:'' },
  derretendo: { nome:'🫠 Derretendo', quando:'derreti: vergonha demais, calor ou a paciência indo embora', cor:'#fda4af', modo:'lento', grupo:'emojis',
    acc:['poca'], corpo:'translateY(-4px) scale(1.02, .97)',
    olhoE:{ d:'M148 208 Q 161 198, 174 208', cheio:false }, olhoD:{ d:'M226 208 Q 239 198, 252 208', cheio:false },
    sob:'', boca:'M178 250 q 7 6 14 0 t 14 0 t 14 0', extra:'' },
  bocaDeSiri: { nome:'🤐 Boca de Siri', quando:'nem um pio: silenciado ou guardando a resposta', cor:'#60a5fa', modo:'calmo', grupo:'emojis',
    acc:['ziper'], corpo:'translateY(2px)',
    olhoE:{ d:'M152 196 h14 v16 h-14 z', cheio:true }, olhoD:{ d:'M230 196 h14 v16 h-14 z', cheio:true },
    sob:'M148 186 h26 M226 186 h26', boca:'M174 252 h52', extra:'' },
});

const ANIM_CORPO = ['nega', 'ri', 'levita', 'cambaleia', 'varre', 'respira', 'balanca', 'encolhe', 'trocaOlho', 'apitando', 'pulo'];
// 2.0.9.4 (regra do JF, 01/12/2026: "tecido tem que parecer tecido; o que for objeto sólido a gente mantém sólido;
// roupa tem que parecer que está se mexendo mesmo"): chapéu e o que fica na cabeça ASSENTA (inclina pela base, nunca
// sai do lugar: o chapéu do Detetive "caía"); gravata, crachá e etiqueta são PÊNDULO (presos por cima); bandeira
// TREMULA a partir do mastro; terno e faixa RESPIRAM com o corpo. Placa, apito, cartão e afins seguem sólidos.
const ANIM_ACC = Object.freeze({
  cofrinho:'balanca', cartao:'vaivem', cartaoVermelho:'vaivem', meialua:'sobe', oculos:'sobe', oculosEscuros:'sobe', bengala:'bate',
  maleta:'balanca', lingua:'lingua', prancheta:'balanca', apito:'balanca', seta:'sobe', lousa:'pulsa', lotus:'pulsa', carimbo:'bate',
  alvo:'pulsa', calendario:'balanca', cartola:'assenta', chapeuPraia:'assenta', touca:'assenta', corado:'pulsa', sobrancelhoes:'sobe',
  bigodao:'bigode', bigode:'bigode', chapeu:'assenta', coroa:'assenta', gravata:'pendulo', terno:'respira', tesoura:'balanca',
  boneCobrador:'assenta', faixa:'respira', viseira:'assenta', chapeuDetetive:'assenta', turbante:'assenta', nariz:'pulsa', microfone:'balanca',
  cruzFarmacia:'pulsa', pilula:'vaivem', capacete:'assenta', chaveInglesa:'balanca', sacolas:'balanca', trevo:'pulsa', cracha:'pendulo', // 2.3.4.3
  furadeira:'vaivem', mochila:'sobe', livro:'balanca', oculos3d:'sobe', pipoca:'balanca', notebook:'pulsa', chapeuPalha:'assenta', cesta:'balanca', boia:'balanca', // 2.3.4.4
  bombaGas:'balanca', orelhasPet:'assenta', osso:'vaivem', casinha:'pulsa', chave:'balanca', camera:'balanca', mala:'vaivem', chapeuChef:'assenta', colher:'vaivem', // 17/11
  chapeuGuia:'assenta', bandeira:'tremula', interrogacao:'pulsa', borboleta:'vaivem', formigas:'vaivem', binoculo:'sobe', // 17/11
  baralho:'balanca', cartasPerfil:'balanca', gorroNoel:'assenta', cocar:'assenta', maca:'balanca', oculosNerd:'sobe', dado:'vaivem', sankofa:'pulsa', // 2.0.5 (Perfil)
  telaVar:'balanca', cronometro:'vaivem', raio:'pulsa', topete:'assenta', // 2.0.9.2 (Perfil)
  // 2.0.9.2 (regra do JF, 01/12/2026: "o C.A.O.S. vivo, tudo se mexendo"): os acessórios que ainda ficavam parados
  // 2.0.9.4 (JF: "o cachecol não fica bem alinhado, fica meio travado"): ele não balança mais inteiro; a faixa segue o
  // corpo e só a ponta balança, como tecido (CSS .av-cachecolPonta)
  rabo:'balanca', chifres:'assenta', bone:'assenta', barbaNoel:'bigode', chapeuBruxa:'assenta', mascara:'assenta', flor:'balanca',
  orelhasCoelho:'assenta', ovo:'balanca', bandeiraBR:'tremula', etiqueta:'pendulo', bolo:'pulsa', // 2.0.4 (Perfil)
  medidor:'balanca', evolucao:'sobe', capelo:'assenta', bochechas:'pulsa', monoculo:'balanca', fone:'sobe', controle:'balanca', bilhete:'balanca', olheiras:'pulsa',
  // 2.0.9.6 (Perfil, pedido do JF): o bigode do Papai Noel novo e as roupas de temporada (chapéu assenta, pano respira)
  bigodeNoel:'bigode', tChifreRena:'assenta', tAbobora:'assenta', tPlumas:'assenta', tCachecolNatal:'respira', tLencoXadrez:'respira',
  tTrancas:'respira', tSardas:'pulsa', tOculosEstrela:'sobe', tSerpentina:'balanca',
  tFrank:'pulsa', tVampiro:'respira', tLinguaSogra:'vaivem', tAzevinho:'balanca',
  // 2.0.9.7 (pedido do JF): duende e rena no Natal (gorro e touca assentam; a orelha pontuda pulsa de leve)
  tGorroDuende:'assenta', tGorroRena:'assenta', tOrelhaDuende:'pulsa',
  // 2.1.0 (avatares dos emojis): a mão da continência e a bateria são sólidas; lágrima e brilho pulsam; a poça respira
  maoContinencia:'balanca', marejados:'pulsa', brilhoPidao:'pulsa', maosJuntas:'vaivem', bateriaFraca:'pulsa', gelo:'assenta',
  explosao:'pulsa', poca:'respira', ziper:'balanca',
});

/* 2.0.9.6 · Roupa de temporada em TODAS as formas (pedido do JF, 02/12/2026)
 * "Toda vez que o C.A.O.S. está calmo, ele está com o rosto do Papai Noel. Não era pra ser assim. Durante as temporadas,
 * todos os avatares terão as características daquela temporada: o Diabinho no Natal fica com o gorro de Papai Noel. E
 * com variações: no Halloween, cabeça de abóbora, dentes de vampiro, parafusos de Frankenstein; na Festa Junina, chapéu
 * de palha, trancinhas. Datas temáticas (Dia das Mães, dos Pais…) não precisam de tanta firula."
 *  · cada forma veste UMA roupa da temporada, sempre a mesma pra mesma forma (sorteio fixo pelo nome);
 *  · a roupa ocupa uma vaga (cabeça, rosto, pescoço, boca, lados); se a forma já tem algo naquela vaga (chapéu, óculos,
 *    gravata…), ela veste a próxima roupa da lista que caiba. Chifre e topete não contam: o gorro vai por cima;
 *  · as formas da própria temporada (Papai Noel, Abóbora…) já são a roupa: ficam como estão;
 *  · só nas temporadas de festa (Natal, Ano Novo, aniversários, Carnaval, Páscoa, Festa Junina, Halloween). */
const VESTE_TEMPORADA = {
  // o gorro é a cara do Natal: aparece mais (3 de 5); quem tem chifre usa o gorro (o exemplo do JF: o Diabinho de gorro de
  // Papai Noel) e nunca a galhada de rena por cima do chifre. O nariz de rena saiu: nas formas de boca grande, caía em
  // cima do sorriso.
  natal: [{ acc: ['gorroNoel'], vaga: 'cabeca', prefere: ['chifres'] }, { acc: ['tCachecolNatal'], vaga: 'pescoco' }, { acc: ['gorroNoel'], vaga: 'cabeca' },
    { acc: ['tChifreRena'], vaga: 'cabeca', evita: ['chifres'] }, { acc: ['gorroNoel'], vaga: 'cabeca' },
    // 2.0.9.7 (pedido do JF, 03/12: "duendezinhos de Papai Noel, chapeuzinho de rena, tiarinha de rena"): o gorro de
    // duende leva as orelhas pontudas junto quando os lados estão livres (extra); a touca de rena evita quem tem chifre
    // 2.0.9.9 (JF, 03/12: "o cartão amarelo vai ter que pegar outro modelo; a orelha com o cartão fica conflitante"):
    // duende sem orelha não existe. Quem não pode ter a orelha (Bronca, VAR…) veste outra peça do Natal
    { acc: ['tGorroDuende'], vaga: 'cabeca', extra: { acc: ['tOrelhaDuende'], vaga: 'lados' }, soComExtra: true },
    { acc: ['tGorroRena'], vaga: 'cabeca', evita: ['chifres'] }, { acc: ['gorroNoel'], vaga: 'cabeca' },
    { acc: ['tAzevinho'], vaga: 'livre', reserva: true }], // reserva: quem já tem chapéu E gravata (Pomposo, Crupiê) fica com o raminho
  halloween: [{ acc: ['tAbobora'], vaga: 'cabeca' }, { acc: ['tVampiro'], vaga: 'boca' }, { acc: ['tFrank'], vaga: 'lados' }, { acc: ['chapeuBruxa'], vaga: 'cabeca' }],
  junina: [{ acc: ['chapeuPalha', 'tSardas'], vaga: 'cabeca' }, { acc: ['tTrancas', 'tSardas'], vaga: 'lados' }, { acc: ['tLencoXadrez', 'tSardas'], vaga: 'pescoco' }],
  anoNovo: [{ acc: ['chapeu'], vaga: 'cabeca' }, { acc: ['tOculosEstrela'], vaga: 'rosto' }, { acc: ['tSerpentina'], vaga: 'livre' }],
  aniversario: [{ acc: ['chapeu'], vaga: 'cabeca' }, { acc: ['tLinguaSogra'], vaga: 'boca' }, { acc: ['tSerpentina'], vaga: 'livre' }],
  aniversarioJogo: [{ acc: ['chapeu'], vaga: 'cabeca' }, { acc: ['tLinguaSogra'], vaga: 'boca' }, { acc: ['tSerpentina'], vaga: 'livre' }],
  aniversarioCaos: [{ acc: ['chapeu'], vaga: 'cabeca' }, { acc: ['tLinguaSogra'], vaga: 'boca' }, { acc: ['tSerpentina'], vaga: 'livre' }],
  carnaval: [{ acc: ['tPlumas'], vaga: 'cabeca' }, { acc: ['mascara'], vaga: 'rosto' }, { acc: ['tSerpentina'], vaga: 'livre' }],
  pascoa: [{ acc: ['orelhasCoelho'], vaga: 'cabeca' }, { acc: ['ovo'], vaga: 'livre' }], // (nariz de coelho saiu: caía no sorriso)
};
// a vaga de cada acessório que já existe nas formas (o que não está aqui não ocupa vaga nenhuma)
const VAGA_DO_ACC = {};
['cartola', 'chapeuPraia', 'touca', 'chapeu', 'coroa', 'boneCobrador', 'viseira', 'chapeuDetetive', 'turbante', 'capacete', 'chapeuPalha',
  'chapeuChef', 'chapeuGuia', 'gorroNoel', 'cocar', 'chapeuBruxa', 'bone', 'capelo', 'aureola', 'orelhasCoelho', 'orelhasPet', 'faixa',
  'tChifreRena', 'tGorroDuende', 'tGorroRena', 'gelo', 'explosao', 'bateriaFraca', 'tAbobora', 'tPlumas', 'nuvem', 'lampada', 'interrogacao', 'zzz'].forEach(a => { VAGA_DO_ACC[a] = 'cabeca'; }); // o que flutua em cima da cabeça também ocupa
['oculos', 'oculosEscuros', 'oculos3d', 'oculosNerd', 'monoculo', 'mascara', 'venda', 'nariz', 'lupa', 'binoculo', 'tOculosEstrela'].forEach(a => { VAGA_DO_ACC[a] = 'rosto'; });
['gravata', 'cachecol', 'cracha', 'terno', 'etiqueta', 'barbaNoel', 'tCachecolNatal', 'tLencoXadrez', 'maosJuntas'].forEach(a => { VAGA_DO_ACC[a] = 'pescoco'; });
['lingua', 'bigode', 'bigodao', 'bigodeNoel', 'apito', 'apitoVermelho', 'microfone', 'tVampiro', 'tLinguaSogra', 'ziper'].forEach(a => { VAGA_DO_ACC[a] = 'boca'; });
['asas', 'fone', 'tFrank', 'tTrancas', 'tOrelhaDuende', 'maoContinencia'].forEach(a => { VAGA_DO_ACC[a] = 'lados'; });
// 2.0.9.7: objetos que ficam do lado da cabeça, na altura das orelhas de duende (medido pela caixa de cada desenho)
const NA_ALTURA_DA_ORELHA = new Set(['asas', 'lousa', 'coracao', 'cartao', 'cofrinho', 'fedor', 'alvo', 'bilhete', 'microfone', 'fone',
  'controle', 'maleta', 'seta', 'medidor', 'calculadora', 'baralho', 'cartoes', 'praia', 'tesoura', 'carimbo', 'prancheta', 'chama',
  'bengala', 'calendario', 'cartaoVermelho', 'evolucao', 'fumaca', 'curto', 'gps', 'chapeuGuia', 'bandeira', 'borboleta', 'binoculo',
  'bombaGas', 'orelhasPet', 'casinha', 'cruzFarmacia', 'chaveInglesa', 'trevo', 'pipoca', 'mascara', 'bandeiraBR', 'colher',
  'chapeuPraia', 'faixa', 'venda', 'telaVar', 'cronometro', 'raio', 'vento', 'fogo', 'viseira', 'espanto', 'maoContinencia']);
// a temporada de agora (o app informa em configurarAvatar; no Perfil, lê a temporada do jogo se ninguém informar)
let temporadaDoApp = null;
function temporadaAgora() {
  try {
    if (temporadaDoApp) return temporadaDoApp() || null;
    if (typeof temporadaAtual === 'function') { const t = temporadaAtual(); return t ? t.id : null; }
  } catch (e) {}
  return null;
}
function vesteDaTemporada(nome, f) {
  const lista = VESTE_TEMPORADA[temporadaAgora()];
  if (!lista || !f || f.grupo === 'temporada') return [];
  const ocupadas = new Set(f.acc.map(x => VAGA_DO_ACC[x]).filter(Boolean));
  const quer = lista.find(v => v.prefere && v.prefere.some(x => f.acc.includes(x)) && !ocupadas.has(v.vaga));
  // 2.0.9.7: uma roupa pode levar um "extra" (ex.: orelha de duende) que só entra se a vaga dele estiver livre
  // (e só se nenhum objeto da forma estiver no lugar dela: as orelhas batiam no cartão da Bronca e na tela do VAR)
  const extraCabe = e => e && !ocupadas.has(e.vaga) && !f.acc.some(x => NA_ALTURA_DA_ORELHA.has(x));
  const veste = v => v.acc.concat(extraCabe(v.extra) ? v.extra.acc : []).filter(x => !f.acc.includes(x));
  if (quer) return veste(quer);
  let h = 0;
  for (const c of String(nome)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  for (let k = 0; k < lista.length; k++) {
    const v = lista[(h + k) % lista.length];
    if (v.reserva || (v.evita && v.evita.some(x => f.acc.includes(x)))) continue;
    if (v.soComExtra && !extraCabe(v.extra)) continue; // 2.0.9.9: o duende só vai com as orelhas
    if (v.vaga === 'livre' || !ocupadas.has(v.vaga)) return veste(v);
  }
  const reserva = lista.find(v => v.reserva);
  return reserva ? reserva.acc.filter(x => !f.acc.includes(x)) : [];
}

/* 2.0.9.4 (JF: "a venda está muito curta pra cabeça; quando é puxada, desce como se fosse uma barra. Seria mais natural
   se tivesse desnível, mais parecida com tecido"): a venda passa das bordas da cabeça (dá a volta, com o nó do lado) e
   é desenhada em pedaços. q = o quanto o lado do nó escorregou (0 a 1); w = a fase da ondinha do pano. O lado preso
   (esquerdo) fica quase parado; quanto mais perto do nó, mais o pano cai e ondula. */
const VENDA_X0 = 90, VENDA_X1 = 310, VENDA_PEDACOS = 16;
function vendaBorda(y0, cai, q, w, ondaMax) {
  const pts = [];
  for (let i = 0; i <= VENDA_PEDACOS; i++) {
    const k = i / VENDA_PEDACOS, x = VENDA_X0 + (VENDA_X1 - VENDA_X0) * k;
    const arco = -5 * Math.sin(Math.PI * k); // o pano contorna a cabeça
    const queda = cai * q * Math.pow(k, 1.35);
    const onda = (0.8 + ondaMax * q) * Math.sin(k * 7.5 - w) * k;
    pts.push([x, y0 + arco + queda + onda]);
  }
  return pts;
}
const vendaP = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
function vendaPanoD(q, w) {
  const cima = vendaBorda(178, 62, q, w, 3), baixo = vendaBorda(224, 50, q, w + 0.6, 3.5);
  const fimC = cima[cima.length - 1], fimB = baixo[baixo.length - 1], iniC = cima[0], iniB = baixo[0];
  return `M${vendaP(iniC)} ` + cima.slice(1).map((p) => 'L' + vendaP(p)).join(' ') +
    ` Q ${(fimC[0] + 7).toFixed(1)} ${((fimC[1] + fimB[1]) / 2).toFixed(1)}, ${vendaP(fimB)} ` +
    baixo.slice(0, -1).reverse().map((p) => 'L' + vendaP(p)).join(' ') +
    ` Q ${(iniB[0] - 7).toFixed(1)} ${((iniC[1] + iniB[1]) / 2).toFixed(1)}, ${vendaP(iniC)} Z`;
}
function vendaDobraD(q, w) {
  const m = vendaBorda(197, 56, q, w + 0.3, 3).slice(2, -2);
  return 'M' + vendaP(m[0]) + ' ' + m.slice(1).map((p) => 'L' + vendaP(p)).join(' ');
}
function vendaNo(q) { return [312 + 2 * q, 202 + 56 * q]; }
function vendaPontasD(q, w) {
  const [x, y] = vendaNo(q), b = 4 * Math.sin(w * 0.8) + 10 * q;
  return `M${x + 5} ${y - 3} q ${(22 - b * 0.4).toFixed(1)} ${(6 + b * 0.3).toFixed(1)} ${(30 - b).toFixed(1)} ${(28 + b * 0.5).toFixed(1)} M${x + 5} ${y + 5} q ${(12 - b * 0.2).toFixed(1)} ${(14 + b * 0.2).toFixed(1)} ${(14 - b * 0.6).toFixed(1)} ${(40 + b * 0.3).toFixed(1)}`;
}
// o ciclo do Vendado (7 s): o lado do nó escorrega, balança e assenta; ele olha pra um lado, pro outro, pisca e a venda sobe
const VENDA_CICLO = 7000;
function vendaQueda(fase) {
  const sobe = (a, b) => Math.min(1, Math.max(0, (fase - a) / (b - a)));
  if (fase < 0.52) return 0;
  if (fase < 0.6) { const u = sobe(0.52, 0.6); return 1 - Math.pow(1 - u, 3); }
  if (fase < 0.86) { const u = (fase - 0.6) * VENDA_CICLO / 1000; return 1 + 0.09 * Math.exp(-u * 2.2) * Math.sin(u * 9); } // o pano quica e assenta
  if (fase < 0.93) { const u = sobe(0.86, 0.93); return 1 - (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); }
  return 0;
}
function vendaAnimar(a, agora, q) {
  const pano = q('vendaPano');
  if (!pano) return;
  const fase = (agora % VENDA_CICLO) / VENDA_CICLO, cai = vendaQueda(fase), w = agora / 260;
  pano.setAttribute('d', vendaPanoD(cai, w));
  q('vendaDobra').setAttribute('d', vendaDobraD(cai, w));
  const [nx, ny] = vendaNo(cai);
  q('vendaNo').setAttribute('cx', nx.toFixed(1));
  q('vendaNo').setAttribute('cy', ny.toFixed(1));
  q('vendaPonta').setAttribute('d', vendaPontasD(cai, w));
  // os olhos: espia pra um lado, pro outro e pisca (com a venda caída)
  const olhoE = q('olhoE'), olhoD = q('olhoD');
  const dx = fase > 0.62 && fase < 0.7 ? -10 : fase > 0.72 && fase < 0.8 ? 10 : 0;
  const pisca = fase > 0.82 && fase < 0.845;
  const t = `${dx}px 0px`;
  if (olhoE.style.translate !== t) { olhoE.style.translate = t; olhoD.style.translate = t; }
  const sc = pisca ? '1 0.1' : '';
  if (olhoD.style.scale !== sc) olhoD.style.scale = sc;
}
function vendaSoltar(a) {
  // saiu do Vendado: os olhos voltam pro CSS de sempre
  const e = a.el.querySelector('.av-olhoE'), d = a.el.querySelector('.av-olhoD');
  if (e) e.style.translate = '';
  if (d) { d.style.translate = ''; d.style.scale = ''; }
}

const SVG = `<g class="av-particulas"></g>
<g class="av-flutua"><g class="av-forma">
<!-- 2.0.9.8 (JF: "no cartão amarelo, a orelhinha de elfo ficou na frente do cartão"): a orelha de duende é o
     primeiro acessório desenhado, então fica sempre ATRÁS de qualquer objeto que a forma segure -->
<g class="acc" data-acc="tOrelhaDuende">
<path class="neon" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M104 192 Q 82 176, 58 150 Q 66 196, 102 232 Z"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M296 192 Q 318 176, 342 150 Q 334 196, 298 232 Z"/>
</g>
<g class="acc" data-acc="asas">
<path class="av-asaE asa neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round"
d="M104 196 C 72 160, 34 168, 40 198 C 44 222, 72 232, 104 226 C 86 218, 74 210, 104 210 Z"/>
<path class="av-asaD asa neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round"
d="M296 196 C 328 160, 366 168, 360 198 C 356 222, 328 232, 296 226 C 314 218, 326 210, 296 210 Z"/>
</g>
<g class="acc" data-acc="aureola"><ellipse class="av-aureola neon" cx="200" cy="108" rx="48" ry="10" fill="none" stroke-width="5"/></g>
<g class="acc" data-acc="chifres">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M132 140 L122 96 L158 134 Z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M242 134 L262 104 L276 112 L268 140 Z"/>
<circle class="av-faisca neon" cx="279" cy="100" r="4" stroke-width="2" fill="none"/>
</g>
<g class="acc" data-acc="rabo">
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M262 282 C 300 320, 250 345, 292 362"/>
<path class="neon" fill="#0f1320" stroke-width="3" stroke-linejoin="round" d="M284 352 L306 366 L282 374 Z"/>
</g>
<g class="acc" data-acc="coroa">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" transform="rotate(-9 200 120)"
d="M162 140 L166 100 L184 120 L200 92 L216 120 L234 100 L238 140 Z"/>
<circle class="neon" cx="200" cy="124" r="4" fill="none" stroke-width="2" transform="rotate(-9 200 120)"/>
</g>
<g class="acc" data-acc="gravata">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M200 298 L174 284 L174 312 Z M200 298 L226 284 L226 312 Z"/>
<circle class="neon" cx="200" cy="298" r="5" fill="#0f1320" stroke-width="3"/>
</g>
<g class="acc" data-acc="chapeu">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" transform="rotate(12 200 120)" d="M176 140 L200 78 L224 140 Z"/>
<path class="neon" fill="none" stroke-width="3" transform="rotate(12 200 120)" d="M186 116 L214 116 M193 98 L207 98"/>
<circle class="neon" cx="213" cy="76" r="7" fill="none" stroke-width="3"/>
</g>
<g class="acc" data-acc="lampada">
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M200 136 L200 116"/>
<circle class="av-lampada-luz neon" cx="200" cy="100" r="13" fill="none" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="3" d="M194 113 h12"/>
</g>
<g class="acc" data-acc="nuvem">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round"
d="M150 96 C 136 96, 132 76, 148 72 C 150 56, 174 52, 182 66 C 192 50, 222 54, 222 74 C 240 72, 248 96, 230 96 Z"/>
<path class="gota neon" stroke-width="3" stroke-linecap="round" d="M166 104 v8"/>
<path class="gota neon" stroke-width="3" stroke-linecap="round" d="M190 104 v8" style="animation-delay:.35s"/>
<path class="gota neon" stroke-width="3" stroke-linecap="round" d="M214 104 v8" style="animation-delay:.7s"/>
</g>
<g class="acc" data-acc="sirene">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M178 136 Q 178 104, 200 104 Q 222 104, 222 136 Z"/>
<g class="av-raios"><path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M160 104 l-14 -8 M240 104 l14 -8 M200 92 v-14"/></g>
</g>
<g class="acc" data-acc="lousa">
<rect class="neon" x="312" y="146" width="62" height="50" rx="6" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M320 186 L334 174 L346 180 L364 158 M356 158 h8 v8"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M292 248 L320 200"/>
</g>
<g class="acc" data-acc="coracao"><path class="av-coracao neon" stroke-width="3" d="M318 150 C 292 132, 300 108, 318 120 C 336 108, 344 132, 318 150 Z"/></g>
<g class="acc" data-acc="cartao">
<rect x="308" y="140" width="42" height="58" rx="6" fill="#ffd400" stroke="#ffd400" stroke-width="3" filter="url(#av-brilho)" transform="rotate(14 329 169)"/>
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M292 236 Q 312 220, 318 196"/>
</g>
<g class="acc" data-acc="despertador">
<g class="av-despertador">
<circle class="neon" cx="200" cy="100" r="20" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M176 88 a 12 12 0 0 1 14 -14 M224 88 a 12 12 0 0 0 -14 -14"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M200 100 v-11 M200 100 h8 M186 118 l-6 9 M214 118 l6 9"/>
</g>
</g>
<g class="acc" data-acc="cofrinho">
<circle class="av-moeda neon" cx="338" cy="214" r="8" fill="#0f1320" stroke-width="3"/>
<ellipse class="neon" cx="340" cy="262" rx="30" ry="21" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="#0f1320" stroke-width="3" stroke-linejoin="round" d="M326 246 l4 -12 l10 9"/>
<rect class="neon" x="368" y="255" width="9" height="13" rx="3" fill="#0f1320" stroke-width="3"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M330 242 h16 M326 280 v8 M352 280 v8"/>
<circle cx="356" cy="256" r="2.5" fill="var(--cor)"/>
</g>
<g class="acc" data-acc="fedor">
<path class="fedor neon" fill="none" stroke-width="3" stroke-linecap="round" d="M118 150 q 7 -8 0 -16 t 0 -16"/>
<path class="fedor neon" fill="none" stroke-width="3" stroke-linecap="round" d="M96 166 q 7 -8 0 -16 t 0 -16" style="animation-delay:.5s"/>
<path class="fedor neon" fill="none" stroke-width="3" stroke-linecap="round" d="M140 134 q 7 -8 0 -16 t 0 -16" style="animation-delay:1s"/>
</g>
<g class="acc" data-acc="alvo">
<circle class="neon" cx="344" cy="166" r="26" fill="#0f1320" stroke-width="4"/>
<circle class="neon" cx="344" cy="166" r="15" fill="none" stroke-width="3"/>
<circle cx="344" cy="166" r="5" fill="var(--cor)"/>
<path class="av-flecha neon" fill="none" stroke-width="4" stroke-linecap="round" d="M300 214 L 340 170 M300 214 l -4 -12 M300 214 l 12 -2"/>
</g>
<g class="acc" data-acc="bilhete">
<path class="neon" fill="#0f1320" stroke-width="3" stroke-linejoin="round" transform="rotate(-8 74 232)" d="M44 200 h58 v52 l -12 12 h -46 z M102 252 h -12 v 12"/>
<text x="73" y="222" text-anchor="middle" font-size="11" font-weight="900" fill="var(--cor)" transform="rotate(-8 74 232)">DICA</text>
<text x="73" y="242" text-anchor="middle" font-size="13" font-weight="900" fill="var(--cor)" transform="rotate(-8 74 232)">+R$210</text>
<path class="neon" fill="none" stroke-width="2" stroke-linecap="round" transform="rotate(-8 74 232)" d="M54 252 h30"/>
</g>
<g class="acc" data-acc="microfone"><g class="av-microfone">
<path class="neon" fill="none" stroke-width="7" stroke-linecap="round" d="M80 228 L 100 266"/>
<circle class="neon" cx="72" cy="212" r="16" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="2" d="M60 206 h24 M58 214 h28 M62 222 h20"/>
</g></g>
<g class="acc" data-acc="fone">
<path class="neon" fill="none" stroke-width="7" stroke-linecap="round" d="M94 196 Q 94 92, 200 92 Q 306 92, 306 196"/>
<rect class="neon" x="78" y="172" width="26" height="50" rx="10" fill="#0f1320" stroke-width="4"/>
<rect class="neon" x="296" y="172" width="26" height="50" rx="10" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M90 222 Q 88 288, 132 302"/>
<circle class="neon" cx="138" cy="303" r="7" fill="var(--cor)" stroke-width="2"/>
</g>
<g class="acc" data-acc="controle"><g class="av-controle">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M312 246 Q 314 232, 330 232 h28 Q 374 232, 376 246 l 6 22 Q 384 282, 372 282 Q 364 282, 358 272 h-28 Q 324 282, 316 282 Q 304 282, 306 268 Z"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M328 248 v12 M322 254 h12"/>
<circle cx="360" cy="250" r="3.5" fill="var(--cor)"/><circle cx="368" cy="258" r="3.5" fill="var(--cor)"/>
</g></g>
<g class="acc" data-acc="maleta">
<path class="neon" fill="none" stroke-width="4" stroke-linejoin="round" d="M330 238 v-10 h24 v10"/>
<rect class="neon" x="314" y="238" width="56" height="40" rx="7" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="3" d="M314 254 h56 M338 250 h8 v8 h-8 z"/>
</g>
<g class="acc" data-acc="seta">
<path class="av-seta neon" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M304 262 L 326 230 L 342 242 L 370 196 M356 194 h16 v16"/>
</g>
<g class="acc" data-acc="medidor">
<path class="neon" fill="#0f1320" stroke-width="4" d="M302 200 A 40 40 0 0 1 382 200 Z"/>
<path fill="none" stroke="#ff3b5c" stroke-width="6" stroke-linecap="round" filter="url(#av-brilho)" d="M370 174 A 40 40 0 0 1 378 192"/>
<path class="av-ponteiro neon" fill="none" stroke-width="4" stroke-linecap="round" d="M342 198 L 372 180"/>
<text x="342" y="222" text-anchor="middle" font-size="14" font-weight="800" fill="var(--cor)">94%</text>
</g>
<g class="acc" data-acc="calculadora">
<g class="av-fitaSobe"><rect class="neon" x="56" y="150" width="24" height="64" rx="3" fill="#0f1320" stroke-width="3"/>
<path class="av-fita neon" fill="none" stroke-width="2" stroke-dasharray="10 6" d="M62 160 h12 M62 172 h12 M62 184 h12 M62 196 h12 M62 208 h12"/></g>
<rect class="neon" x="48" y="212" width="40" height="56" rx="7" fill="#0f1320" stroke-width="4"/>
<rect class="neon" x="55" y="219" width="26" height="11" rx="2" fill="none" stroke-width="2"/>
<rect class="tecla" x="54" y="236" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:0.00s"/><rect class="tecla" x="64" y="236" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:0.37s"/><rect class="tecla" x="74" y="236" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:0.74s"/><rect class="tecla" x="54" y="246" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:1.11s"/><rect class="tecla" x="64" y="246" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:1.48s"/><rect class="tecla" x="74" y="246" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:1.85s"/><rect class="tecla" x="54" y="256" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:0.32s"/><rect class="tecla" x="64" y="256" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:0.69s"/><rect class="tecla" x="74" y="256" width="8" height="6" rx="1.5" fill="var(--cor)" style="animation-delay:1.06s"/>
</g>
<!-- 2.0.5.2 (pedido do JF, 30/11/2026: "no dia do Perfil, é só colocar as mesmas cartas da tela de carregamento"):
     as 4 cartas das categorias (Ano, Pessoa, Lugar, Coisa), escuras com a borda e a letra na cor de cada uma.
     O Crupiê continua com o baralho de naipes. -->
<g class="acc" data-acc="cartasPerfil"><g class="av-leque">
<g transform="rotate(-33 338 352)"><rect x="321" y="262" width="34" height="50" rx="6" fill="#10102a" stroke="#3b82f6" stroke-width="3" filter="url(#av-brilho)"/><text x="338" y="295" text-anchor="middle" font-size="22" font-weight="800" font-family="'Baloo 2', sans-serif" fill="#3b82f6">A</text></g><g transform="rotate(-11 338 352)"><rect x="321" y="262" width="34" height="50" rx="6" fill="#10102a" stroke="#ef4444" stroke-width="3" filter="url(#av-brilho)"/><text x="338" y="295" text-anchor="middle" font-size="22" font-weight="800" font-family="'Baloo 2', sans-serif" fill="#ef4444">P</text></g><g transform="rotate(11 338 352)"><rect x="321" y="262" width="34" height="50" rx="6" fill="#10102a" stroke="#10b981" stroke-width="3" filter="url(#av-brilho)"/><text x="338" y="295" text-anchor="middle" font-size="22" font-weight="800" font-family="'Baloo 2', sans-serif" fill="#10b981">L</text></g><g transform="rotate(33 338 352)"><rect x="321" y="262" width="34" height="50" rx="6" fill="#10102a" stroke="#a855f7" stroke-width="3" filter="url(#av-brilho)"/><text x="338" y="295" text-anchor="middle" font-size="22" font-weight="800" font-family="'Baloo 2', sans-serif" fill="#a855f7">C</text></g>
</g></g>
<!-- 2.0.5.1 (pedido do JF, 30/11/2026: "as cartas mais parecem cartões de crédito"): baralho de verdade pras formas do
     Perfil (Crupiê e Aniversário do Perfil): cartas em pé, brancas, com naipe. O "cartoes" fica pros cartões da Carteira. -->
<g class="acc" data-acc="baralho"><g class="av-leque">
<g transform="rotate(-36 331 300)"><rect x="312" y="222" width="38" height="54" rx="5" fill="#f1f5f9" stroke="var(--cor)" stroke-width="3"/><text x="318" y="237" font-size="12" font-weight="900" fill="#0f172a">♠</text></g><g transform="rotate(-12 331 300)"><rect x="312" y="222" width="38" height="54" rx="5" fill="#f1f5f9" stroke="var(--cor)" stroke-width="3"/><text x="318" y="237" font-size="12" font-weight="900" fill="#dc2626">♦</text></g><g transform="rotate(12 331 300)"><rect x="312" y="222" width="38" height="54" rx="5" fill="#f1f5f9" stroke="var(--cor)" stroke-width="3"/><text x="318" y="237" font-size="12" font-weight="900" fill="#0f172a">♣</text></g><g transform="rotate(36 331 300)"><rect x="312" y="222" width="38" height="54" rx="5" fill="#f1f5f9" stroke="var(--cor)" stroke-width="3"/>
<text x="317" y="238" font-size="14" font-weight="900" fill="#dc2626">A</text>
<text x="331" y="262" text-anchor="middle" font-size="22" fill="#dc2626">♥</text></g>
</g></g>
<g class="acc" data-acc="cartoes"><g class="av-leque">
<rect class="neon" x="314" y="200" width="54" height="34" rx="6" fill="#0f1320" stroke-width="3" transform="rotate(-24 330 240)"/>
<rect class="neon" x="314" y="200" width="54" height="34" rx="6" fill="#0f1320" stroke-width="3" transform="rotate(-8 330 240)"/>
<rect class="neon" x="314" y="200" width="54" height="34" rx="6" fill="#0f1320" stroke-width="3" transform="rotate(8 330 240)"/>
<rect class="neon" x="314" y="200" width="54" height="34" rx="6" fill="#0f1320" stroke-width="3" transform="rotate(24 330 240)"/>
<path class="neon" fill="none" stroke-width="3" transform="rotate(24 330 240)" d="M314 210 h54 M322 224 h12"/>
</g></g>
<g class="acc" data-acc="praia">
<g class="av-sol"><circle class="neon" cx="70" cy="96" r="16" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M70 68 v-8 M70 124 v8 M42 96 h-8 M98 96 h8 M50 76 l-6 -6 M90 116 l6 6 M50 116 l-6 6 M90 76 l6 -6"/></g>
<circle class="neon" cx="340" cy="262" r="24" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M322 250 q 18 -8 36 0 M348 244 L 366 202 h 10"/>
<circle cx="332" cy="252" r="3" fill="var(--cor)"/>
</g>
<g class="acc" data-acc="tesoura"><g class="av-tesoura">
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M322 232 L 372 194 M322 198 L 372 236"/>
<circle class="neon" cx="314" cy="240" r="9" fill="#0f1320" stroke-width="4"/>
<circle class="neon" cx="314" cy="190" r="9" fill="#0f1320" stroke-width="4"/>
</g></g>
<g class="acc" data-acc="carimbo">
<circle class="neon" cx="74" cy="196" r="10" fill="#0f1320" stroke-width="4"/>
<rect class="neon" x="68" y="206" width="12" height="22" fill="#0f1320" stroke-width="3"/>
<rect x="52" y="228" width="44" height="14" rx="3" fill="#ff3b5c" stroke="#ff3b5c" filter="url(#av-brilho)"/>
<text x="74" y="270" text-anchor="middle" font-size="13" font-weight="900" fill="#ff3b5c" transform="rotate(-10 74 266)">CORTA</text>
</g>
<g class="acc" data-acc="prancheta">
<rect class="neon" x="46" y="168" width="58" height="80" rx="7" fill="#0f1320" stroke-width="4"/>
<rect class="neon" x="62" y="162" width="26" height="12" rx="3" fill="#0f1320" stroke-width="3"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M56 194 l 6 6 l 10 -12 M78 196 h18 M56 218 l 6 6 l 10 -12 M78 220 h18 M78 238 h18"/>
</g>
<g class="acc" data-acc="chama"><g class="av-chama">
<path fill="#ff8a3d" stroke="#ffb020" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M76 160 C 52 134, 74 112, 74 88 C 96 104, 110 124, 102 160 Z"/>
<text x="89" y="152" text-anchor="middle" font-size="24" font-weight="900" fill="#0f1320">5</text>
</g></g>
<g class="acc" data-acc="bengala">
<path class="neon" fill="none" stroke-width="7" stroke-linecap="round" d="M74 304 V 214 Q 74 190, 96 190 Q 114 190, 114 206"/>
</g>
<g class="acc" data-acc="calendario">
<rect class="neon" x="312" y="196" width="58" height="56" rx="8" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="4" d="M312 212 h58 M326 190 v12 M356 190 v12"/>
<text x="341" y="236" text-anchor="middle" font-size="17" font-weight="900" fill="var(--cor)">27/11</text>
<text x="341" y="248" text-anchor="middle" font-size="8" font-weight="800" fill="var(--cor)">BLACK FRIDAY</text>
</g>
<g class="acc" data-acc="cartaoVermelho">
<rect x="306" y="136" width="44" height="62" rx="6" fill="#ff2d4b" stroke="#ff2d4b" stroke-width="3" filter="url(#av-brilho)" transform="rotate(12 328 167)"/>
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M292 236 Q 312 220, 316 194"/>
</g>
<g class="acc" data-acc="evolucao">
<rect class="neon" x="306" y="200" width="66" height="62" rx="8" fill="#0f1320" stroke-width="3"/>
<rect x="318" y="232" width="14" height="22" rx="2" fill="var(--cor)" opacity=".45"/>
<rect class="cresce" x="344" y="212" width="14" height="42" rx="2" fill="var(--cor)"/>
<text x="339" y="225" text-anchor="middle" font-size="11" font-weight="900" fill="var(--cor)">↑</text>
</g>
<g class="acc" data-acc="fumaca">
<path class="fumo neon" fill="none" stroke-width="4" stroke-linecap="round" d="M118 150 q -8 -7 0 -14 q 8 -7 0 -14" style="animation-delay:0s"/>
<path class="fumo neon" fill="none" stroke-width="4" stroke-linecap="round" d="M282 150 q 8 -7 0 -14 q -8 -7 0 -14" style="animation-delay:0.3s"/>
<path class="fumo neon" fill="none" stroke-width="4" stroke-linecap="round" d="M104 180 q -8 -7 0 -14 q 8 -7 0 -14" style="animation-delay:0.6s"/>
<path class="fumo neon" fill="none" stroke-width="4" stroke-linecap="round" d="M296 180 q 8 -7 0 -14 q -8 -7 0 -14" style="animation-delay:0.9s"/>
<path class="fumo neon" fill="none" stroke-width="4" stroke-linecap="round" d="M150 128 q -8 -7 0 -14 q 8 -7 0 -14" style="animation-delay:0.45s"/>
<path class="fumo neon" fill="none" stroke-width="4" stroke-linecap="round" d="M250 128 q 8 -7 0 -14 q -8 -7 0 -14" style="animation-delay:0.75s"/>
<path class="fumo neon" fill="none" stroke-width="4" stroke-linecap="round" d="M200 120 q 8 -7 0 -14 q -8 -7 0 -14" style="animation-delay:1.05s"/>
</g>
<rect class="neon" x="100" y="135" width="200" height="150" rx="34" fill="#0f1320" stroke-width="5"/>
<rect x="114" y="149" width="172" height="122" rx="24" fill="none" stroke="#ffffff" stroke-opacity=".06" stroke-width="2"/>
<g class="acc" data-acc="capelo">
<g transform="rotate(-6 200 120)">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M172 126 v14 q28 12 56 0 v-14"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M146 120 L200 98 L254 120 L200 142 Z"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M200 120 L246 124 L248 150"/>
<rect class="neon" x="243" y="150" width="10" height="12" rx="2" fill="none" stroke-width="3"/>
</g>
</g>
<g class="acc" data-acc="cachecol">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M112 274 Q 200 300, 288 274 L 290 290 Q 200 318, 110 290 Z"/>
<path class="av-cachecolPonta neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M244 294 L 252 336 L 270 332 L 262 290"/>
<path class="av-cachecolListra neon" fill="none" stroke-width="2" d="M150 286 v10 M180 292 v10 M210 294 v10 M240 290 v10"/>
</g>
<g class="acc" data-acc="terno">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M128 282 L 112 344 H 288 L 272 282 Z"/>
<path class="neon" fill="none" stroke-width="3" stroke-linejoin="round" d="M162 284 L 200 330 L 238 284"/>
<path class="neon" fill="#0f1320" stroke-width="3" stroke-linejoin="round" d="M200 290 l -8 9 l 8 30 l 8 -30 z"/>
<circle class="neon" cx="200" cy="338" r="2.5" fill="var(--cor)" stroke-width="1"/>
</g>
<g class="acc" data-acc="suor"><path class="av-suor" fill="#9fd8ff" stroke="#9fd8ff" stroke-width="2" filter="url(#av-brilho)" d="M276 158 q -9 13 0 18 q 9 -5 0 -18"/></g>
<g class="acc" data-acc="pupilas"><g class="av-pupilas">
<circle cx="161" cy="202" r="3.5" fill="var(--cor)"/><circle cx="239" cy="202" r="3.5" fill="var(--cor)"/>
</g></g>
<g class="acc" data-acc="lingua"><path fill="#ff8fb3" stroke="#ff8fb3" stroke-width="2" d="M208 250 q 2 18 14 12 q 5 -6 -2 -14 z"/></g>
<g class="acc" data-acc="bone">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M140 142 Q 142 102, 200 102 Q 258 102, 260 142 Z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M142 138 L 100 128 Q 94 140, 104 146 L 142 146 Z"/>
<circle class="neon" cx="200" cy="104" r="4" fill="var(--cor)" stroke-width="1"/>
</g>
<g class="acc" data-acc="meialua">
<path class="neon" fill="none" stroke-width="3" stroke-linejoin="round" d="M142 208 h38 v4 q 0 14 -19 14 q -19 0 -19 -14 z M220 208 h38 v4 q 0 14 -19 14 q -19 0 -19 -14 z M180 210 h40"/>
</g>
<g class="acc" data-acc="turbante">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M136 142 Q 128 96, 200 90 Q 272 96, 264 142 Z"/>
<path class="neon" fill="none" stroke-width="3" d="M144 126 Q 200 102, 256 126 M150 110 Q 200 134, 250 110"/>
<circle class="neon" cx="200" cy="114" r="7" fill="var(--cor)" stroke-width="2"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M200 107 Q 208 84, 222 80"/>
</g>
<g class="acc" data-acc="bola">
<circle class="av-bola neon" cx="200" cy="320" r="26" fill="color-mix(in srgb, var(--cor) 18%, #0f1320)" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M188 318 q 12 -12 24 0 M194 326 q 6 6 12 0"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M178 342 h44 l -6 12 h -32 z"/>
</g>
<g class="acc" data-acc="lotus">
<path class="neon" fill="#0f1320" stroke-width="3" stroke-linejoin="round" d="M200 140 Q 168 130, 162 102 Q 190 106, 200 140 Z M200 140 Q 232 130, 238 102 Q 210 106, 200 140 Z"/>
<path class="neon" fill="#0f1320" stroke-width="3" stroke-linejoin="round" d="M200 140 Q 186 112, 200 86 Q 214 112, 200 140 Z"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M166 140 Q 200 150, 234 140"/>
</g>
<g class="acc" data-acc="chapeuDetetive">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M150 140 Q 152 98, 200 102 Q 248 98, 250 140 Z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M120 142 Q 200 126, 280 142 Q 200 154, 120 142 Z"/>
<path class="neon" fill="none" stroke-width="3" d="M152 130 Q 200 120, 248 130"/>
</g>
<g class="acc" data-acc="curto">
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M232 136 L 240 116 L 230 108 L 242 94"/>
<path class="av-curto" fill="none" stroke="#ffe27a" stroke-width="3" stroke-linecap="round" filter="url(#av-brilho)" d="M246 90 l 10 -6 M244 98 l 12 2 M238 88 l 2 -10"/>
<g transform="rotate(32 286 156)">
<rect x="266" y="150" width="40" height="13" rx="6" fill="#f2c9a0" stroke="#f2c9a0"/>
<rect x="280" y="150" width="12" height="13" fill="#e3b48a"/>
</g>
</g>
<g class="acc" data-acc="olheiras">
<path fill="none" stroke="#a855f7" stroke-width="4" stroke-linecap="round" filter="url(#av-brilho)" d="M146 224 Q 161 232, 176 224 M224 224 Q 239 232, 254 224"/>
</g>
<g class="acc" data-acc="tontura">
<path class="tont neon" fill="var(--cor)" stroke-width="1" d="M0 -8 L2.4 -2.4 L8 -2.4 L3.4 1.2 L5 7.4 L0 3.6 L-5 7.4 L-3.4 1.2 L-8 -2.4 L-2.4 -2.4 Z"/>
<path class="tont neon" fill="var(--cor)" stroke-width="1" d="M0 -8 L2.4 -2.4 L8 -2.4 L3.4 1.2 L5 7.4 L0 3.6 L-5 7.4 L-3.4 1.2 L-8 -2.4 L-2.4 -2.4 Z"/>
<path class="tont neon" fill="var(--cor)" stroke-width="1" d="M0 -8 L2.4 -2.4 L8 -2.4 L3.4 1.2 L5 7.4 L0 3.6 L-5 7.4 L-3.4 1.2 L-8 -2.4 L-2.4 -2.4 Z"/>
</g>
<g class="acc" data-acc="gps">
<g class="av-pino">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M200 64 c -14 0 -22 10 -22 22 c 0 16 22 38 22 38 s 22 -22 22 -38 c 0 -12 -8 -22 -22 -22 z"/>
<circle class="neon" cx="200" cy="86" r="7" fill="var(--cor)" stroke-width="2"/>
</g>
<path class="av-rota neon" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 10" d="M56 360 C 110 320, 160 380, 214 346 S 312 318, 344 344"/>
<path class="neon" fill="#0f1320" stroke-width="3" stroke-linejoin="round" d="M344 344 V 312 L 368 320 L 344 328"/>
</g>
<!-- 2.0.9.6 (JF, 02/12: "o gorro tá muito mal desenhado e não parece o gorro do Papai Noel; a barba deveria ser mais pra
     baixo do queixo e o bigode acompanhar melhor a barba"): gorro de Papai Noel de verdade (cone vermelho que tomba pro
     lado, barra de pelo branco grossa e pompom na ponta), barba que desce por baixo do queixo, com cachinhos, e bigode
     que sai do meio e vai até os lados, emendando na barba. -->
<g class="acc" data-acc="gorroNoel">
<path fill="#dc2626" stroke="#ef4444" stroke-width="4" stroke-linejoin="round" filter="url(#av-brilho)" d="M104 140 C 108 86, 156 48, 212 46 C 262 46, 302 72, 322 114 C 326 124, 314 130, 306 122 C 290 98, 270 86, 252 88 C 272 106, 286 122, 294 140 Z"/>
<!-- 2.0.9.8 (JF: "a dobrinha do gorro não ficou tão boa; pode deixar sem aquilo, como se fosse reto"): sem a linha escura da dobra -->
<path fill="#f8fafc" stroke="#e2e8f0" stroke-width="2" stroke-linejoin="round" filter="url(#av-brilho)" d="M96 138 Q 200 114, 304 138 A 12 12 0 0 1 304 162 Q 200 138, 96 162 A 12 12 0 0 1 96 138 Z"/>
<circle cx="322" cy="124" r="15" fill="#f8fafc" stroke="#e2e8f0" stroke-width="2" filter="url(#av-brilho)"/>
</g>
<g class="acc" data-acc="barbaNoel">
<path fill="#f8fafc" stroke="#e2e8f0" stroke-width="2" stroke-linejoin="round" filter="url(#av-brilho)" d="M108 222 C 100 282, 128 322, 158 330 Q 170 346, 186 337 Q 200 352, 214 337 Q 230 346, 242 330 C 272 322, 300 282, 292 222 Q 282 268, 244 278 Q 200 288, 156 278 Q 118 268, 108 222 Z"/>
<path fill="none" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round" d="M146 304 q 8 8 16 0 M184 316 q 8 8 16 0 M222 306 q 8 8 16 0 M128 274 q 6 8 14 2 M258 276 q 8 6 14 -2"/>
</g>
<g class="acc" data-acc="bigodeNoel">
<path fill="#f8fafc" stroke="#e2e8f0" stroke-width="2" stroke-linejoin="round" filter="url(#av-brilho)" d="M200 242 C 188 230, 164 228, 146 240 C 132 250, 122 256, 112 252 C 116 270, 140 274, 160 266 C 178 262, 192 256, 200 252 C 208 256, 222 262, 240 266 C 260 274, 284 270, 288 252 C 278 256, 268 250, 254 240 C 236 228, 212 230, 200 242 Z"/>
</g>
<g class="acc" data-acc="touca">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M142 144 Q 160 98, 214 96 Q 262 98, 300 150 Q 270 128, 246 128 Q 210 126, 176 146 Z"/>
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M140 146 Q 200 128, 262 140"/>
<circle class="neon" cx="302" cy="156" r="9" fill="#0f1320" stroke-width="3"/>
</g>
<g class="acc" data-acc="cartola">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M164 136 V 76 H 236 V 136 Z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M138 140 Q 200 128, 262 140 Q 200 150, 138 140 Z"/>
<path class="neon" fill="none" stroke-width="4" d="M164 122 H 236"/>
</g>
<g class="acc" data-acc="chapeuGuia">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M98 146 Q 200 120, 302 146 Q 200 164, 98 146 Z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M150 140 Q 150 96, 200 92 Q 250 96, 250 140 Z"/>
<path fill="none" stroke="var(--cor)" stroke-width="7" filter="url(#av-brilho)" d="M152 128 Q 200 118, 248 128"/>
</g>
<g class="acc" data-acc="bandeira"><g class="av-bandeira">
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M80 336 L 80 120"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 35%, transparent)" stroke-width="4" stroke-linejoin="round" d="M80 122 L 146 138 L 80 158 Z"/>
<circle class="neon" cx="80" cy="116" r="5" fill="var(--cor)" stroke-width="2"/>
</g></g>
<g class="acc" data-acc="interrogacao"><text class="av-interrogacao" x="296" y="128" text-anchor="middle" font-size="76" font-weight="900" fill="var(--cor)" filter="url(#av-brilho)">?</text></g>
<g class="acc" data-acc="borboleta"><g class="av-borboleta">
<path class="neon" fill="color-mix(in srgb, var(--cor) 30%, transparent)" stroke-width="3" d="M306 108 q -30 -34 -38 -4 q 6 22 38 4 z"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 30%, transparent)" stroke-width="3" d="M306 108 q 30 -34 38 -4 q -6 22 -38 4 z"/>
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M306 92 v 30 M306 92 l -6 -10 M306 92 l 6 -10"/>
<path fill="none" stroke="var(--cor)" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 6" d="M296 132 C 280 160, 300 170, 276 186"/>
</g></g>
<g class="acc" data-acc="formigas"><g class="av-formigas">
<g transform="translate(96 340)"><circle cx="0" cy="0" r="6" fill="var(--cor)"/><circle cx="12" cy="0" r="5" fill="var(--cor)"/><circle cx="22" cy="-2" r="4" fill="var(--cor)"/>
<circle class="neon" cx="12" cy="-16" r="8" fill="#0f1320" stroke-width="2"/><text x="12" y="-12" text-anchor="middle" font-size="10" font-weight="900" fill="var(--cor)">$</text></g>
<g transform="translate(150 350)"><circle cx="0" cy="0" r="6" fill="var(--cor)"/><circle cx="12" cy="0" r="5" fill="var(--cor)"/><circle cx="22" cy="-2" r="4" fill="var(--cor)"/>
<circle class="neon" cx="12" cy="-16" r="8" fill="#0f1320" stroke-width="2"/><text x="12" y="-12" text-anchor="middle" font-size="10" font-weight="900" fill="var(--cor)">$</text></g>
<g transform="translate(204 342)"><circle cx="0" cy="0" r="6" fill="var(--cor)"/><circle cx="12" cy="0" r="5" fill="var(--cor)"/><circle cx="22" cy="-2" r="4" fill="var(--cor)"/>
<circle class="neon" cx="12" cy="-16" r="8" fill="#0f1320" stroke-width="2"/><text x="12" y="-12" text-anchor="middle" font-size="10" font-weight="900" fill="var(--cor)">$</text></g>
</g></g>
<g class="acc" data-acc="binoculo"><g class="av-binoculo">
<circle class="neon" cx="290" cy="196" r="18" fill="color-mix(in srgb, var(--cor) 14%, #0f1320)" stroke-width="5"/>
<circle class="neon" cx="334" cy="196" r="18" fill="color-mix(in srgb, var(--cor) 14%, #0f1320)" stroke-width="5"/>
<path class="neon" fill="none" stroke-width="6" stroke-linecap="round" d="M306 192 h 12"/>
<path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" d="M282 188 q 4 -6 10 -6 M326 188 q 4 -6 10 -6"/>
</g></g>
<g class="acc" data-acc="bombaGas"><g class="av-bombaGas">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M296 214 h44 v96 h-44 z"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 25%, transparent)" stroke-width="3" d="M304 226 h28 v20 h-28 z"/>
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M340 236 q 26 8 18 52 l -10 12"/>
<path class="neon" fill="#0f1320" stroke-width="3" stroke-linejoin="round" d="M340 296 l 14 -6 l 6 14 l -14 6 z"/>
</g></g>
<g class="acc" data-acc="orelhasPet">
<path class="neon" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M122 150 q -46 -8 -58 54 q 14 24 36 4 q 6 -34 26 -46 z"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M278 150 q 46 -8 58 54 q -14 24 -36 4 q -6 -34 -26 -46 z"/>
</g>
<g class="acc" data-acc="osso"><g class="av-osso">
<path class="neon" fill="none" stroke-width="10" stroke-linecap="round" d="M70 330 h44"/>
<circle class="neon" cx="66" cy="323" r="8" fill="#0f1320" stroke-width="3"/><circle class="neon" cx="66" cy="337" r="8" fill="#0f1320" stroke-width="3"/>
<circle class="neon" cx="118" cy="323" r="8" fill="#0f1320" stroke-width="3"/><circle class="neon" cx="118" cy="337" r="8" fill="#0f1320" stroke-width="3"/>
</g></g>
<g class="acc" data-acc="casinha"><g class="av-casinha">
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M284 226 L 320 194 L 356 226"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M294 222 v44 h52 v-44"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 35%, transparent)" stroke-width="3" d="M313 266 v-22 h14 v22"/>
</g></g>
<g class="acc" data-acc="chave"><g class="av-chave">
<circle class="neon" cx="76" cy="268" r="13" fill="none" stroke-width="5"/>
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M89 268 h36 M114 268 v10 M123 268 v7"/>
</g></g>
<g class="acc" data-acc="camera"><g class="av-camera">
<path class="neon" fill="none" stroke-width="3" d="M176 304 L 146 276 M224 304 L 254 276"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M172 302 h56 v34 h-56 z M188 302 v-6 h14 v6"/>
<circle class="neon" cx="200" cy="319" r="10" fill="color-mix(in srgb, var(--cor) 25%, transparent)" stroke-width="3"/>
</g></g>
<g class="acc" data-acc="mala"><g class="av-mala">
<path class="neon" fill="color-mix(in srgb, var(--cor) 18%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M52 282 h58 v48 h-58 z"/>
<path class="neon" fill="none" stroke-width="4" d="M70 282 v-12 h22 v12 M66 282 v48 M96 282 v48"/>
</g></g>
<g class="acc" data-acc="chapeuChef">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M150 142 q -24 -42 18 -52 q 8 -32 40 -20 q 30 -18 46 12 q 38 6 22 60 z"/>
<path class="neon" fill="#0f1320" stroke-width="4" d="M150 128 h104 v16 h-104 z"/>
</g>
<g class="acc" data-acc="cruzFarmacia"><g class="av-cruzFarmacia">
<path class="neon" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M306 196 h20 v20 h20 v20 h-20 v20 h-20 v-20 h-20 v-20 h20 z"/>
</g></g>
<g class="acc" data-acc="pilula"><g class="av-pilula">
<path class="neon" fill="#0f1320" stroke-width="4" d="M62 330 l 30 -30 a12 12 0 0 1 17 17 l -30 30 a12 12 0 0 1 -17 -17 z"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 40%, transparent)" stroke-width="3" d="M77 315 l 15 -15 a12 12 0 0 1 17 17 l -15 15 z"/>
</g></g>
<g class="acc" data-acc="capacete">
<path class="neon" fill="color-mix(in srgb, var(--cor) 25%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M138 146 Q 140 96, 200 96 Q 260 96, 262 146 Z"/>
<path class="neon" fill="none" stroke-width="4" d="M128 146 h144 M200 96 v24 M178 100 v20 M222 100 v20"/>
</g>
<g class="acc" data-acc="chaveInglesa"><g class="av-chaveInglesa">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M302 318 l 36 -46 l 9 7 l -36 46 z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M338 272 l -8 -8 a 22 22 0 0 1 26 -32 l -12 16 l 8 8 l 16 -10 a 22 22 0 0 1 -30 26 z"/>
</g></g>
<g class="acc" data-acc="furadeira"><g class="av-furadeira">
<path class="neon" fill="color-mix(in srgb, var(--cor) 25%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M40 262 h52 a8 8 0 0 1 8 8 v12 a8 8 0 0 1 -8 8 h-26 l -6 30 h-16 l 4 -30 h-8 a6 6 0 0 1 -6 -6 v-16 a6 6 0 0 1 6 -6 z"/>
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M100 276 h18 M118 276 h10"/>
<path class="neon" fill="none" stroke-width="3" d="M52 270 v12 M60 270 v12"/>
</g></g>
<g class="acc" data-acc="sacolas"><g class="av-sacolas">
<path class="neon" fill="color-mix(in srgb, var(--cor) 22%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M300 262 h40 l 4 54 h-48 z"/>
<path class="neon" fill="none" stroke-width="3" d="M310 262 q 10 -22 20 0"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M56 270 h36 l 4 46 h-44 z"/>
<path class="neon" fill="none" stroke-width="3" d="M64 270 q 10 -20 20 0"/>
</g></g>
<g class="acc" data-acc="trevo"><g class="av-trevo">
<circle class="neon" cx="320" cy="200" r="12" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
<circle class="neon" cx="344" cy="200" r="12" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
<circle class="neon" cx="320" cy="224" r="12" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
<circle class="neon" cx="344" cy="224" r="12" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M332 224 q 6 30 -6 54"/>
</g></g>
<g class="acc" data-acc="cracha">
<path class="neon" fill="none" stroke-width="3" d="M182 286 L 200 312 L 218 286"/>
<rect class="neon" x="186" y="312" width="28" height="34" rx="4" fill="#0f1320" stroke-width="3"/>
<path class="neon" fill="none" stroke-width="3" d="M192 334 h16 M192 340 h10"/>
<circle class="neon" cx="200" cy="322" r="5" fill="var(--cor)" stroke-width="1"/>
</g>
<g class="acc" data-acc="mochila">
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M146 270 q -6 30 4 56 M254 270 q 6 30 -4 56"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 22%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M276 236 h40 a10 10 0 0 1 10 10 v54 h-60 v-54 a10 10 0 0 1 10 -10 z"/>
<path class="neon" fill="none" stroke-width="3" d="M276 268 h50 M292 276 h18"/>
</g>
<g class="acc" data-acc="livro"><g class="av-livro">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M52 292 q 24 -10 44 2 q 20 -12 44 -2 v40 q -24 -10 -44 2 q -20 -12 -44 -2 z"/>
<path class="neon" fill="none" stroke-width="3" d="M96 294 v40"/>
</g></g>
<g class="acc" data-acc="oculos3d">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M136 186 h56 v26 h-56 z M208 186 h56 v26 h-56 z"/>
<path fill="#ff4d5e" opacity=".55" d="M140 190 h48 v18 h-48 z"/><path fill="#3ef0ff" opacity=".55" d="M212 190 h48 v18 h-48 z"/>
<path class="neon" fill="none" stroke-width="4" d="M192 196 h16"/>
</g>
<g class="acc" data-acc="pipoca"><g class="av-pipoca">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M296 246 h52 l -8 66 h-36 z"/>
<path fill="none" stroke="#ff4d5e" stroke-width="5" d="M310 250 l 4 58 M324 250 v58 M338 250 l -4 58"/>
<circle class="neon" cx="304" cy="240" r="8" fill="#fff6d8" stroke-width="2"/><circle class="neon" cx="320" cy="234" r="9" fill="#fff6d8" stroke-width="2"/>
<circle class="neon" cx="336" cy="236" r="8" fill="#fff6d8" stroke-width="2"/><circle class="neon" cx="346" cy="244" r="6" fill="#fff6d8" stroke-width="2"/>
</g></g>
<g class="acc" data-acc="notebook"><g class="av-notebook">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M150 296 h100 v40 h-100 z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M136 336 h128 l -8 10 h-112 z"/>
<path class="neon" fill="none" stroke-width="3" d="M166 310 l 8 6 l -8 6 M182 324 h14"/>
</g></g>
<g class="acc" data-acc="chapeuPalha">
<path class="neon" fill="color-mix(in srgb, #f5d77a 30%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M162 134 Q 166 98, 200 98 Q 234 98, 238 134 Z"/>
<path class="neon" fill="color-mix(in srgb, #f5d77a 30%, #0f1320)" stroke-width="4" d="M112 140 Q 200 118, 288 140 Q 200 152, 112 140 Z"/>
<path class="neon" fill="none" stroke-width="3" d="M164 124 h72"/>
</g>
<!-- 2.0.3 (Perfil, pedido do JF em 30/11/2026: formas de temporada): chapéu de bruxa, máscara de carnaval e flor -->
<g class="acc" data-acc="chapeuBruxa">
<path class="neon" fill="color-mix(in srgb, var(--cor) 22%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M150 132 L 206 44 Q 216 34, 226 48 L 232 60 L 222 58 L 250 132 Z"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 22%, #0f1320)" stroke-width="4" d="M108 140 Q 200 118, 292 140 Q 200 154, 108 140 Z"/>
<path class="neon" fill="none" stroke-width="3" d="M156 122 h88"/>
</g>
<g class="acc" data-acc="mascara">
<path class="neon" fill="none" stroke-width="4" stroke-linejoin="round" d="M132 204 Q 138 176, 176 182 Q 200 190, 224 182 Q 262 176, 268 204 Q 260 228, 226 222 Q 200 214, 174 222 Q 140 228, 132 204 Z"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M266 190 q 22 -26 12 -54 M272 196 q 30 -16 32 -44"/>
<circle class="neon" cx="200" cy="196" r="3" fill="none" stroke-width="2"/>
</g>
<g class="acc" data-acc="flor">
<g class="neon" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3">
<circle cx="262" cy="104" r="10"/><circle cx="280" cy="114" r="10"/><circle cx="276" cy="134" r="10"/><circle cx="256" cy="134" r="10"/><circle cx="250" cy="116" r="10"/>
</g>
<circle cx="264" cy="121" r="6" fill="#fde68a" stroke="#fde68a" stroke-width="2"/>
</g>
<!-- 2.0.5 (Perfil, pedido do JF em 30/11/2026: datas pontuais): cocar (penas de arara), maçã, óculos de nerd, dado de 20 lados
     e o broche Sankofa (símbolo adinkra de "voltar às raízes", usado no Dia da Consciência Negra; discreto, sem fantasia) -->
<g class="acc" data-acc="cocar"><g transform="translate(0 -16)">
<path transform="rotate(-60 200 150)" fill="color-mix(in srgb, #ef4444 45%, #0f1320)" stroke="#ef4444" stroke-width="3" d="M200 146 C 188 112, 190 84, 200 64 C 210 84, 212 112, 200 146 Z"/><path transform="rotate(-40 200 150)" fill="color-mix(in srgb, #facc15 45%, #0f1320)" stroke="#facc15" stroke-width="3" d="M200 146 C 188 112, 190 84, 200 64 C 210 84, 212 112, 200 146 Z"/><path transform="rotate(-20 200 150)" fill="color-mix(in srgb, #22c55e 45%, #0f1320)" stroke="#22c55e" stroke-width="3" d="M200 146 C 188 112, 190 84, 200 64 C 210 84, 212 112, 200 146 Z"/><path transform="rotate(0 200 150)" fill="color-mix(in srgb, #3b82f6 45%, #0f1320)" stroke="#3b82f6" stroke-width="3" d="M200 146 C 188 112, 190 84, 200 64 C 210 84, 212 112, 200 146 Z"/><path transform="rotate(20 200 150)" fill="color-mix(in srgb, #22c55e 45%, #0f1320)" stroke="#22c55e" stroke-width="3" d="M200 146 C 188 112, 190 84, 200 64 C 210 84, 212 112, 200 146 Z"/><path transform="rotate(40 200 150)" fill="color-mix(in srgb, #facc15 45%, #0f1320)" stroke="#facc15" stroke-width="3" d="M200 146 C 188 112, 190 84, 200 64 C 210 84, 212 112, 200 146 Z"/><path transform="rotate(60 200 150)" fill="color-mix(in srgb, #ef4444 45%, #0f1320)" stroke="#ef4444" stroke-width="3" d="M200 146 C 188 112, 190 84, 200 64 C 210 84, 212 112, 200 146 Z"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 25%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M128 146 Q 200 128, 272 146 L 272 158 Q 200 140, 128 158 Z"/>
<path fill="none" stroke="#fde68a" stroke-width="2" d="M146 148 l 8 -6 l 8 6 l 8 -6 l 8 6 M222 142 l 8 6 l 8 -6 l 8 6 l 8 -6"/>
</g></g>
<g class="acc" data-acc="maca"><g class="av-maca">
<path class="neon" fill="color-mix(in srgb, #ef4444 40%, #0f1320)" stroke="#ef4444" stroke-width="4" stroke-linejoin="round" d="M84 288 C 66 278, 54 296, 60 312 C 66 330, 80 332, 84 324 C 88 332, 102 330, 108 312 C 114 296, 102 278, 84 288 Z"/>
<path fill="none" stroke="#a16207" stroke-width="4" stroke-linecap="round" d="M84 288 q 2 -10 8 -16"/>
<path fill="#4ade80" d="M90 276 q 12 -10 20 -2 q -10 8 -20 2 z"/>
</g></g>
<g class="acc" data-acc="oculosNerd">
<rect class="neon" x="136" y="178" width="50" height="40" rx="12" fill="none" stroke-width="6"/>
<rect class="neon" x="216" y="178" width="50" height="40" rx="12" fill="none" stroke-width="6"/>
<path class="neon" fill="none" stroke-width="5" d="M186 196 H 216"/>
<rect x="194" y="189" width="14" height="14" rx="2" fill="#f8fafc"/>
</g>
<g class="acc" data-acc="dado"><g class="av-dado">
<path class="neon" fill="color-mix(in srgb, var(--cor) 22%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M324 252 L 348 266 V 294 L 324 308 L 300 294 V 266 Z"/>
<path class="neon" fill="none" stroke-width="2" d="M324 262 L 340 290 H 308 Z M324 252 V 262 M348 266 L 340 290 M300 266 L 308 290 M324 308 L 340 290 M324 308 L 308 290"/>
<text x="324" y="285" text-anchor="middle" font-size="12" font-weight="900" fill="var(--cor)">20</text>
</g></g>
<g class="acc" data-acc="sankofa">
<circle cx="266" cy="248" r="17" fill="#0f1320" stroke="#fde68a" stroke-width="2.5"/>
<path fill="none" stroke="#fde68a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" d="M266 260 C 254 252, 253 240, 259 238 C 264 236, 266 241, 266 245 C 266 241, 268 236, 273 238 C 279 240, 278 252, 266 260 Z M259 243 q 3 1 2 4 M273 243 q -3 1 -2 4"/>
</g>
<!-- 2.0.4 (Perfil, pedido do JF em 30/11/2026: lote extra de temporada): orelhas de coelho, ovo, bandeira do Brasil, etiqueta e bolo -->
<g class="acc" data-acc="orelhasCoelho">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M160 142 Q 138 72, 158 42 Q 184 58, 184 140 Z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M216 140 Q 220 60, 248 46 Q 264 80, 240 144 Z"/>
<path fill="#f9a8d4" opacity=".55" d="M166 132 Q 152 84, 160 60 Q 174 76, 176 132 Z M226 132 Q 230 80, 246 64 Q 254 90, 236 134 Z"/>
</g>
<g class="acc" data-acc="ovo"><g class="av-ovo">
<ellipse class="neon" cx="324" cy="282" rx="22" ry="28" fill="color-mix(in srgb, var(--cor) 25%, #0f1320)" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="3" stroke-linejoin="round" d="M304 276 l 8 -8 l 8 8 l 8 -8 l 8 8 l 8 -8 M304 292 h40"/>
</g></g>
<g class="acc" data-acc="bandeiraBR"><g class="av-bandeira">
<path class="neon" fill="none" stroke-width="5" stroke-linecap="round" d="M80 336 L 80 118"/>
<path fill="#16a34a" stroke="#22c55e" stroke-width="3" stroke-linejoin="round" d="M82 116 h50 v38 h-50 z"/>
<path fill="#facc15" d="M107 120 L 128 135 L 107 150 L 86 135 Z"/>
<circle cx="107" cy="135" r="7" fill="#2563eb"/>
<circle class="neon" cx="80" cy="114" r="5" fill="var(--cor)" stroke-width="2"/>
</g></g>
<g class="acc" data-acc="etiqueta">
<path class="neon" fill="color-mix(in srgb, var(--cor) 14%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M276 88 h56 v42 h-56 l -16 -21 z"/>
<circle class="neon" cx="272" cy="109" r="4" fill="none" stroke-width="2"/>
<text x="306" y="118" text-anchor="middle" font-size="24" font-weight="900" fill="var(--cor)">%</text>
</g>
<g class="acc" data-acc="bolo"><g class="av-bolo">
<path class="neon" fill="color-mix(in srgb, #f472b6 25%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M54 298 h72 v36 h-72 z"/>
<path class="neon" fill="none" stroke-width="3" d="M54 308 q 9 8 18 0 q 9 8 18 0 q 9 8 18 0 q 9 8 18 0"/>
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M90 296 v-20"/>
<ellipse cx="90" cy="266" rx="5" ry="8" fill="#fde68a" filter="url(#av-brilho)"/>
</g></g>
<g class="acc" data-acc="cesta"><g class="av-cesta">
<path class="neon" fill="none" stroke-width="4" d="M302 262 q 24 -40 48 0"/>
<path class="neon" fill="color-mix(in srgb, var(--cor) 20%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M294 262 h64 l -8 44 h-48 z"/>
<path class="neon" fill="none" stroke-width="2" d="M300 276 h52 M302 290 h48"/>
<circle cx="314" cy="256" r="8" fill="#ff4d5e"/><circle cx="332" cy="254" r="7" fill="#7dff8a"/>
</g></g>
<g class="acc" data-acc="boia"><g class="av-boia">
<circle class="neon" cx="324" cy="270" r="30" fill="none" stroke-width="12"/>
<path fill="none" stroke="#ffffff" stroke-width="12" stroke-dasharray="16 31" d="M324 240 a30 30 0 1 1 -0.1 0"/>
<circle class="neon" cx="324" cy="270" r="18" fill="none" stroke-width="2"/>
</g></g>
<g class="acc" data-acc="colher"><g class="av-colher">
<path class="neon" fill="none" stroke-width="6" stroke-linecap="round" d="M300 300 L 318 214"/>
<ellipse class="neon" cx="322" cy="196" rx="11" ry="18" fill="color-mix(in srgb, var(--cor) 20%, #0f1320)" stroke-width="4"/>
</g></g>
<g class="acc" data-acc="chapeuPraia">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M90 146 Q 200 116, 310 146 Q 200 160, 90 146 Z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M156 138 Q 160 100, 200 100 Q 240 100, 244 138 Z"/>
<path fill="none" stroke="#ff8fb3" stroke-width="5" filter="url(#av-brilho)" d="M158 130 Q 200 122, 242 130"/>
</g>
<g class="acc" data-acc="boneCobrador">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M146 142 Q 148 106, 200 104 Q 252 106, 254 142 Z"/>
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M140 140 Q 200 154, 260 140 L 268 150 Q 200 168, 132 150 Z"/>
<circle class="neon" cx="200" cy="124" r="7" fill="var(--cor)" stroke-width="2"/>
</g>
<g class="acc" data-acc="caneta"><g class="av-caneta">
<path class="neon" fill="none" stroke-width="7" stroke-linecap="round" d="M266 118 L 304 86"/>
<path fill="#fff" d="M262 122 l -6 6 l 9 -2 z"/>
</g></g>
<g class="acc" data-acc="faixa">
<path fill="#ff4d5e" stroke="#ff4d5e" stroke-width="2" filter="url(#av-brilho)" d="M104 164 Q 200 146, 296 164 L 296 178 Q 200 160, 104 178 Z"/>
<path fill="#ff4d5e" stroke="#ff4d5e" stroke-width="2" d="M294 166 l 22 -6 l -4 10 l 8 6 l -24 2 z"/>
</g>
<g class="acc" data-acc="sobrancelhoes">
<path fill="#f8fafc" stroke="#f8fafc" stroke-width="2" stroke-linejoin="round" d="M138 176 Q 160 160, 182 172 Q 160 170, 140 184 Z M262 176 Q 240 160, 218 172 Q 240 170, 260 184 Z"/>
</g>
<g class="acc" data-acc="balanca">
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M200 136 V 76"/>
<path class="neon" fill="#0f1320" stroke-width="3" d="M188 136 h24"/>
<path class="av-trave neon" fill="none" stroke-width="4" stroke-linecap="round" d="M146 78 H 254"/>
<g class="av-pratoE"><path class="neon" fill="none" stroke-width="2" d="M0 0 l -12 26 M0 0 l 12 26"/>
<path class="neon" fill="#0f1320" stroke-width="3" d="M-18 26 h36 q -2 12 -18 12 q -16 0 -18 -12 z"/>
<text x="0" y="20" text-anchor="middle" font-size="9" font-weight="900" fill="var(--cor)" class="av-balE">AGORA</text></g>
<g class="av-pratoD"><path class="neon" fill="none" stroke-width="2" d="M0 0 l -12 26 M0 0 l 12 26"/>
<path class="neon" fill="#0f1320" stroke-width="3" d="M-18 26 h36 q -2 12 -18 12 q -16 0 -18 -12 z"/>
<text x="0" y="20" text-anchor="middle" font-size="9" font-weight="900" fill="var(--cor)" class="av-balD">ESPERAR</text></g>
<g class="av-moedasBal"></g>
<circle class="neon" cx="200" cy="76" r="5" fill="var(--cor)" stroke-width="1"/>
</g>
<g class="acc" data-acc="oculos">
<circle class="neon" cx="161" cy="198" r="21" fill="none" stroke-width="3"/>
<circle class="neon" cx="241" cy="198" r="21" fill="none" stroke-width="3"/>
<path class="neon" fill="none" stroke-width="3" d="M182 196 Q 201 188, 220 196"/>
</g>
<g class="acc" data-acc="monoculo">
<circle class="neon" cx="239" cy="206" r="21" fill="none" stroke-width="3"/>
<path class="neon" fill="none" stroke-width="2" d="M258 216 Q 272 248, 262 282"/>
</g>
<g class="acc" data-acc="bochechas">
<ellipse cx="144" cy="236" rx="12" ry="6" fill="#ff8fb3" opacity=".55"/>
<ellipse cx="256" cy="236" rx="12" ry="6" fill="#ff8fb3" opacity=".55"/>
</g>
<g class="acc" data-acc="lagrima"><path class="av-lagrima neon" fill="none" stroke-width="3" d="M156 222 q -6 10 0 13 q 6 -3 0 -13"/></g>
<g class="av-rosto">
<g class="av-olhar"><g class="av-olhos">
<path class="av-olhoE neon" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<path class="av-olhoD neon" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</g></g>
<path class="av-sobrancelhas neon" fill="none" stroke-width="4" stroke-linecap="round"/>
<path class="av-boca neon" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<g class="av-bocaFala"><ellipse class="av-bocaFalaE neon" cx="200" cy="250" rx="16" ry="10" fill="#0f1320" stroke-width="4"/><ellipse class="av-bocaLingua" cx="200" cy="255" rx="9" ry="4" fill="var(--cor)" opacity=".45"/></g>
<text class="av-extra" x="200" y="128" text-anchor="middle" font-size="34" font-weight="800" fill="var(--cor)" filter="url(#av-brilho)"></text>
</g>
<g class="acc" data-acc="oculosEscuros">
<rect class="neon" x="140" y="186" width="44" height="30" rx="9" fill="#05070c" stroke-width="3"/>
<rect class="neon" x="216" y="186" width="44" height="30" rx="9" fill="#05070c" stroke-width="3"/>
<path class="neon" fill="none" stroke-width="3" d="M184 196 Q 200 190, 216 196 M140 194 L 118 186 M260 194 L 282 186"/>
<path fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round" d="M150 194 l 8 -4 M226 194 l 8 -4"/>
</g>
<!-- 2.0.9.2 (Perfil, pedido do JF): acessórios das formas Capeta do Hardcore, VAR, Vendado, Cronometrista e Relâmpago -->
<g class="acc" data-acc="venda"><g class="av-vendaFaixa">
<path class="av-vendaPano neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="${vendaPanoD(0, 0)}"/>
<path class="av-vendaDobra neon" fill="none" stroke-width="2" stroke-opacity=".5" d="${vendaDobraD(0, 0)}"/>
<circle class="av-vendaNo neon" cx="312" cy="202" r="8" fill="#0f1320" stroke-width="3"/>
<path class="av-vendaPonta neon" fill="none" stroke-width="5" stroke-linecap="round" d="${vendaPontasD(0, 0)}"/>
</g></g>
<g class="acc" data-acc="telaVar">
<rect class="neon" x="300" y="170" width="84" height="60" rx="8" fill="#0f1320" stroke-width="4"/>
<text x="342" y="203" text-anchor="middle" font-size="22" font-weight="900" fill="var(--cor)">VAR</text>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M312 218 h60"/>
<circle class="av-varPonto" cx="312" cy="218" r="4" fill="var(--cor)"/>
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M342 230 v14 M326 246 h32"/>
<rect class="av-varQuadro neon" x="34" y="150" width="62" height="46" rx="4" fill="none" stroke-width="4" stroke-dasharray="10 8"/>
</g>
<g class="acc" data-acc="cronometro">
<rect class="neon" x="66" y="170" width="16" height="12" rx="3" fill="#0f1320" stroke-width="3"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M96 184 l 8 -8"/>
<circle class="neon" cx="74" cy="214" r="30" fill="#0f1320" stroke-width="4"/>
<path class="neon" fill="none" stroke-width="2" stroke-opacity=".6" stroke-linecap="round" d="M74 190 v5 M98 214 h-5 M74 238 v-5 M50 214 h5"/>
<path class="av-ponteiro neon" fill="none" stroke-width="4" stroke-linecap="round" d="M74 214 V 194"/>
<circle cx="74" cy="214" r="3.5" fill="var(--cor)"/>
</g>
<g class="acc" data-acc="raio">
<path class="av-raio" fill="#facc15" stroke="#fde68a" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M312 98 L 284 154 H 306 L 292 204 L 340 132 H 314 L 332 98 Z"/>
</g>
<g class="acc" data-acc="vento">
<path class="av-vento neon" fill="none" stroke-width="4" stroke-linecap="round" d="M58 186 h36 M42 212 h50 M58 238 h36"/>
</g>
<g class="acc" data-acc="fogo"><g class="av-chama">
<path fill="#ff5a1f" stroke="#ffb020" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M80 306 C 56 280, 76 258, 74 232 C 96 248, 110 270, 104 306 Z"/>
<path fill="#ffb020" d="M86 304 C 78 292, 84 282, 86 270 C 94 280, 100 292, 96 304 Z"/>
</g><g class="av-chama" style="animation-delay:.35s">
<path fill="#ff5a1f" stroke="#ffb020" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M128 322 C 112 304, 124 290, 122 274 C 138 284, 146 300, 142 322 Z"/>
</g></g>
<!-- 2.0.9.2 (Perfil, pedido do JF): acessórios dos humores (Todo Prosa, Apavorado, Ansioso, Entediado, Estressado) -->
<g class="acc" data-acc="topete">
<path class="neon" fill="#0f1320" stroke-width="4" stroke-linejoin="round" d="M146 144 C 150 104, 214 84, 262 112 C 240 110, 220 116, 210 134 C 196 120, 170 124, 146 144 Z"/>
<path class="brilhinho" fill="#fff" d="M236 100 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 l 5 -2 z"/>
</g>
<g class="acc" data-acc="arrepio">
<path class="av-arrepio neon" fill="none" stroke-width="4" stroke-linecap="round" d="M148 134 l -8 -24 M174 128 l -3 -26 M200 126 v -28 M226 128 l 3 -26 M252 134 l 8 -24"/>
</g>
<g class="acc" data-acc="pensamentos">
<circle class="neon" cx="270" cy="120" r="5" fill="none" stroke-width="3"/>
<circle class="neon" cx="290" cy="100" r="8" fill="none" stroke-width="3"/>
<path class="av-rabisco neon" fill="none" stroke-width="3" stroke-linecap="round" d="M316 76 c 14 -10, 30 4, 18 16 c -12 12, -30 -2, -16 -14 c 10 -8, 22 2, 12 10"/>
</g>
<g class="acc" data-acc="mosca"><g class="av-moscaVoa"><g class="av-mosca">
<circle cx="0" cy="0" r="6" fill="var(--cor)"/>
<ellipse class="av-asaMosca" cx="-6" cy="-8" rx="7" ry="4" fill="none" stroke="var(--cor)" stroke-width="2"/>
<ellipse class="av-asaMosca" cx="6" cy="-8" rx="7" ry="4" fill="none" stroke="var(--cor)" stroke-width="2"/>
</g></g></g>
<g class="acc" data-acc="veia">
<path class="av-veia" fill="none" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round" filter="url(#av-brilho)" d="M240 150 q 8 -6 4 -16 M256 146 q -10 -4 -14 4 M228 140 q 10 2 12 10 M248 128 q 2 10 -6 14"/>
</g>
<g class="acc" data-acc="lupa"><g class="av-lupa">
<circle class="neon" cx="241" cy="202" r="24" fill="color-mix(in srgb, var(--cor) 12%, transparent)" stroke-width="5"/>
<path class="neon" fill="none" stroke-width="7" stroke-linecap="round" d="M258 220 L 284 250"/>
<path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" d="M228 192 q 6 -8 14 -8"/>
</g></g>
<g class="acc" data-acc="nariz"><circle class="av-nariz" cx="200" cy="226" r="10" fill="#ff3b5c" stroke="#ff3b5c" filter="url(#av-brilho)"/></g>
<g class="acc" data-acc="zzz">
<text class="z neon" x="262" y="130" font-size="18" font-weight="800" fill="var(--cor)" stroke-width="0">z</text>
<text class="z neon" x="276" y="110" font-size="24" font-weight="800" fill="var(--cor)" stroke-width="0" style="animation-delay:.7s">Z</text>
<text class="z neon" x="294" y="86" font-size="30" font-weight="800" fill="var(--cor)" stroke-width="0" style="animation-delay:1.4s">Z</text>
</g>
<g class="acc" data-acc="corado">
<ellipse cx="146" cy="234" rx="20" ry="11" fill="#ff4d7d" opacity=".55" filter="url(#av-brilho)"/>
<ellipse cx="254" cy="234" rx="20" ry="11" fill="#ff4d7d" opacity=".55" filter="url(#av-brilho)"/>
<path fill="none" stroke="#ff4d7d" stroke-width="2.5" stroke-linecap="round" d="M136 238 l6 -8 M146 238 l6 -8 M156 238 l6 -8 M244 238 l6 -8 M254 238 l6 -8 M264 238 l6 -8"/>
</g>
<g class="acc" data-acc="viseira">
<path fill="color-mix(in srgb, #4ade80 30%, transparent)" stroke="#4ade80" stroke-width="3" filter="url(#av-brilho)" d="M122 162 Q 200 126, 278 162 L 266 176 Q 200 148, 134 176 Z"/>
<path fill="none" stroke="#facc15" stroke-width="6" stroke-linecap="round" filter="url(#av-brilho)" d="M282 150 L 306 116"/>
<path fill="#ffd7a0" stroke="#ffd7a0" stroke-width="2" d="M282 150 l -2 9 l 7 -5 z"/>
</g>
<g class="acc" data-acc="bigode">
<path class="av-bigodeVivo neon" fill="var(--cor)" stroke-width="2" stroke-linejoin="round" d="M200 236 Q 186 226, 172 234 Q 162 240, 156 232 Q 160 248, 178 244 Q 192 242, 200 238 Q 208 242, 222 244 Q 240 248, 244 232 Q 238 240, 228 234 Q 214 226, 200 236 Z"/>
</g>
<g class="acc" data-acc="apito">
<rect class="neon" x="206" y="242" width="30" height="16" rx="7" fill="#0f1320" stroke-width="3"/>
<circle class="neon" cx="230" cy="250" r="4" fill="none" stroke-width="2"/>
<path class="neon" fill="none" stroke-width="2" d="M236 252 Q 262 268, 256 290"/>
</g>
<g class="acc" data-acc="bigodao">
<path fill="#f8fafc" stroke="#f8fafc" stroke-width="2" stroke-linejoin="round" filter="url(#av-brilho)" d="M200 234 Q 180 220, 160 232 Q 146 242, 140 232 Q 142 258, 168 256 Q 188 254, 200 246 Q 212 254, 232 256 Q 258 258, 260 232 Q 254 242, 240 232 Q 220 220, 200 234 Z"/>
</g>
<g class="acc" data-acc="brilhoOlho"><path class="brilhinho" fill="#fff" d="M250 186 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 l 5 -2 z"/></g>
<g class="acc" data-acc="apitoVermelho"><g class="av-apitoVai">
<rect class="neon" x="204" y="240" width="32" height="18" rx="8" fill="#0f1320" stroke-width="3"/>
<circle class="neon" cx="229" cy="249" r="4.5" fill="none" stroke-width="2"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" d="M242 240 l 12 -8 M244 249 h 14 M242 258 l 12 8"/>
<text x="282" y="262" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" transform="rotate(-10 282 262)">PRIII!</text>
</g></g>
<g class="acc" data-acc="espanto">
<path class="espanto neon" fill="none" stroke-width="4" stroke-linecap="round" d="M120 128 l -14 -12 M280 128 l 14 -12 M200 110 v -18 M150 112 l -6 -16 M250 112 l 6 -16 M98 170 h -16 M302 170 h 16"/>
<path fill="#fff" d="M196 228 a 3 3 0 1 0 0.1 0 Z"/>
<circle class="brilhinho" cx="168" cy="196" r="3" fill="#fff"/><circle class="brilhinho" cx="246" cy="196" r="3" fill="#fff" style="animation-delay:.4s"/>
</g>
<!-- 2.0.9.6 (pedido do JF, 02/12/2026: "durante as temporadas, todos os avatares terão as características daquela
     temporada: Diabinho no Natal com gorro de Papai Noel; no Halloween cabeça de abóbora, dentes de vampiro, parafusos de
     Frankenstein; na Festa Junina chapéu de palha, trancinhas"). Roupas que vestem QUALQUER forma (ver VESTE_TEMPORADA). -->
<g class="acc" data-acc="tChifreRena">
<path fill="none" stroke="#b07a4a" stroke-width="7" stroke-linecap="round" filter="url(#av-brilho)" d="M112 148 Q 200 122, 288 148"/>
<path fill="none" stroke="#b07a4a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" filter="url(#av-brilho)" d="M140 138 C 132 112, 120 96, 112 72 M127 106 C 114 102, 104 94, 98 84 M119 88 C 127 78, 129 68, 127 60 M260 138 C 268 112, 280 96, 288 72 M273 106 C 286 102, 296 94, 302 84 M281 88 C 273 78, 271 68, 273 60"/>
</g>
<!-- 2.0.9.7 (pedido do JF, 03/12/2026: "pro Natal eu pensei também em duende, os duendezinhos de Papai Noel,
     chapeuzinho de rena, tiarinha de rena"): gorro de duende (verde, ponta caída com guizo, barra listrada) com as
     orelhas pontudas (só quando os lados estão livres), e a touca de rena (marrom, galhinhos e orelhinhas). A tiara
     de rena é a tChifreRena aí de cima. -->
<g class="acc" data-acc="tGorroDuende">
<path fill="#15803d" stroke="#22c55e" stroke-width="4" stroke-linejoin="round" filter="url(#av-brilho)" d="M108 146 C 116 98, 160 62, 214 46 C 252 36, 290 42, 312 70 C 316 80, 306 86, 300 78 C 288 64, 272 62, 262 68 C 278 92, 288 120, 292 146 Z"/>
<path fill="#dc2626" stroke="#ef4444" stroke-width="2" stroke-linejoin="round" filter="url(#av-brilho)" d="M98 138 Q 200 116, 302 138 L 302 156 Q 200 134, 98 156 Z"/>
<path fill="none" stroke="#f8fafc" stroke-width="5" d="M124 150 l 8 -16 M156 143 l 8 -16 M188 139 l 8 -16 M220 138 l 8 -16 M252 141 l 8 -16 M284 146 l 8 -16"/>
<path fill="#15803d" stroke="#22c55e" stroke-width="2.5" stroke-linejoin="round" d="M98 156 L 112 170 L 126 152 L 142 166 L 156 148 L 172 162 L 186 146 L 200 160 L 214 146 L 228 162 L 244 148 L 258 166 L 274 152 L 288 170 L 302 156 Q 200 134, 98 156 Z"/>
<circle cx="306" cy="90" r="11" fill="#facc15" stroke="#fde68a" stroke-width="2" filter="url(#av-brilho)"/>
<path fill="none" stroke="#a16207" stroke-width="2.5" stroke-linecap="round" d="M300 92 h 12 M306 94 v 5"/>
</g>
<g class="acc" data-acc="tGorroRena">
<path fill="#b07a4a" stroke="#d6a575" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#av-brilho)" d="M174 102 C 164 74, 156 58, 146 46 M160 70 C 150 68, 142 62, 138 54 M226 102 C 236 74, 244 58, 254 46 M240 70 C 250 68, 258 62, 262 54" style="stroke-width:7"/>
<path fill="#92400e" stroke="#c2410c" stroke-width="2" stroke-linejoin="round" d="M128 108 Q 108 96, 100 112 Q 112 124, 132 120 Z M272 108 Q 292 96, 300 112 Q 288 124, 268 120 Z"/>
<path fill="#7c4a24" stroke="#b07a4a" stroke-width="4" stroke-linejoin="round" filter="url(#av-brilho)" d="M112 146 C 114 102, 154 80, 200 80 C 246 80, 286 102, 288 146 Z"/>
<path fill="#f5e6d3" stroke="#e7d3bb" stroke-width="2" stroke-linejoin="round" d="M104 138 Q 200 118, 296 138 L 296 158 Q 200 138, 104 158 Z"/>
<path fill="none" stroke="#d6bfa3" stroke-width="2" d="M128 146 v 10 M152 140 v 12 M176 137 v 12 M200 136 v 12 M224 137 v 12 M248 140 v 12 M272 146 v 10"/>
</g>
<!-- 2.1.0 (pedido do JF, 11/12/2026: avatares novos a partir dos emojis) -->
<g class="acc" data-acc="maoContinencia">
<!-- 2.1.0 (JF, 18/12: "a mão ficou esquisita; é a primeira vez que ele tem mãos"): mão de verdade, de luva, com 4 dedos
     juntos, o polegar por baixo e o braço saindo do lado, encostada na sobrancelha como na continência -->
<path class="neon" fill="none" stroke-width="9" stroke-linecap="round" d="M294 152 Q 332 172, 322 262"/>
<g transform="translate(214 150) rotate(-12)">
<rect class="neon" x="30" y="0" width="56" height="36" rx="10" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="4"/>
<rect class="neon" x="6" y="0" width="40" height="9" rx="4.5" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
<rect class="neon" x="0" y="9" width="46" height="9" rx="4.5" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
<rect class="neon" x="2" y="18" width="44" height="9" rx="4.5" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
<rect class="neon" x="10" y="27" width="36" height="9" rx="4.5" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
<rect class="neon" x="44" y="30" width="26" height="10" rx="5" transform="rotate(-25 57 35)" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3"/>
</g>
</g>
<g class="acc" data-acc="marejados">
<path fill="#9fd8ff" opacity=".75" d="M149 207 Q 161 222, 173 207 Z M227 207 Q 239 222, 251 207 Z"/>
<circle cx="156" cy="199" r="3" fill="#fff"/><circle cx="234" cy="199" r="3" fill="#fff"/>
</g>
<g class="acc" data-acc="brilhoPidao">
<circle cx="166" cy="199" r="4.5" fill="#fff"/><circle cx="244" cy="199" r="4.5" fill="#fff"/>
<circle cx="156" cy="210" r="2" fill="#fff"/><circle cx="234" cy="210" r="2" fill="#fff"/>
</g>
<g class="acc" data-acc="maosJuntas">
<path class="neon" fill="color-mix(in srgb, var(--cor) 30%, #0f1320)" stroke-width="3.5" stroke-linejoin="round" d="M200 272 Q 188 266, 176 272 Q 166 282, 172 294 Q 180 304, 200 300 Q 220 304, 228 294 Q 234 282, 224 272 Q 212 266, 200 272 Z"/>
<path class="neon" fill="none" stroke-width="2.5" stroke-linecap="round" d="M200 274 V 298 M184 276 v 8 M216 276 v 8"/>
</g>
<g class="acc" data-acc="bateriaFraca">
<rect class="neon" x="102" y="96" width="44" height="22" rx="4" fill="#0f1320" stroke-width="3"/>
<rect class="neon" x="146" y="102" width="5" height="10" rx="1.5" fill="none" stroke-width="2.5"/>
<rect x="106" y="100" width="9" height="14" rx="2" fill="#ef4444"/>
</g>
<g class="acc" data-acc="gelo">
<path fill="#e0f2fe" stroke="#bae6fd" stroke-width="2" stroke-linejoin="round" d="M104 144 Q 140 128, 200 134 Q 260 128, 296 144 Q 268 152, 200 146 Q 132 152, 104 144 Z"/>
<path fill="#bae6fd" stroke="#e0f2fe" stroke-width="1.5" stroke-linejoin="round" d="M120 148 l 6 16 l 6 -17 Z M158 147 l 5 13 l 5 -13 Z M196 146 l 5 18 l 5 -18 Z M236 147 l 5 12 l 5 -12 Z M270 148 l 7 15 l 6 -16 Z"/>
<path fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" d="M80 186 v 16 M72 194 h 16 M74 188 l 12 12 M86 188 l -12 12 M322 214 v 12 M316 220 h 12"/>
</g>
<g class="acc" data-acc="explosao">
<path class="neon" fill="color-mix(in srgb, var(--cor) 25%, #0f1320)" stroke-width="4" stroke-linejoin="round" d="M150 138 C 136 112, 158 92, 178 102 C 180 78, 220 78, 222 102 C 242 92, 264 112, 250 138 Z"/>
<path class="neon" fill="none" stroke-width="3.5" stroke-linecap="round" d="M200 72 v -14 M166 78 l -9 -10 M234 78 l 9 -10 M138 100 l -13 -4 M262 100 l 13 -4"/>
<path class="neon" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M186 138 l 8 8 l -6 6 l 9 6"/>
</g>
<g class="acc" data-acc="poca">
<!-- 2.1.0 (JF, 18/12: "é pra ele realmente parecer que está derretendo, não só pingando; a borda já meio derretida"):
     a parte de baixo da tela escorre: esconde a borda reta e desenha uma borda mole, com 3 pingos de tamanhos diferentes
     e uma poça embaixo do maior. Começa abaixo da boca, então o rosto continua inteiro. -->
<path fill="#0f1320" d="M100 256 L 100 262 C 100 280, 96 292, 108 300 C 118 306, 120 318, 124 330 C 127 338, 136 338, 136 328 C 136 314, 142 304, 156 304 L 182 304 C 192 304, 194 316, 196 330 C 198 346, 210 346, 210 332 C 210 316, 214 306, 226 306 L 246 305 C 256 305, 258 312, 260 318 C 262 324, 270 324, 270 316 C 270 306, 284 302, 292 296 C 300 290, 300 280, 300 262 L 300 256 Z"/>
<path class="neon" fill="none" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" d="M100 244 L 100 262 C 100 280, 96 292, 108 300 C 118 306, 120 318, 124 330 C 127 338, 136 338, 136 328 C 136 314, 142 304, 156 304 L 182 304 C 192 304, 194 316, 196 330 C 198 346, 210 346, 210 332 C 210 316, 214 306, 226 306 L 246 305 C 256 305, 258 312, 260 318 C 262 324, 270 324, 270 316 C 270 306, 284 302, 292 296 C 300 290, 300 280, 300 262 L 300 244"/>
<ellipse class="neon" cx="203" cy="358" rx="34" ry="5" fill="color-mix(in srgb, var(--cor) 25%, #0f1320)" stroke-width="3"/>
</g>
<g class="acc" data-acc="ziper">
<path class="neon" fill="none" stroke-width="4" stroke-linecap="round" d="M170 252 h 60"/>
<path class="neon" fill="none" stroke-width="2.5" stroke-linecap="round" d="M176 246 v 12 M184 246 v 12 M192 246 v 12 M200 246 v 12 M208 246 v 12 M216 246 v 12 M224 246 v 12"/>
<rect class="neon" x="230" y="246" width="11" height="15" rx="3" fill="#0f1320" stroke-width="3"/>
<circle class="neon" cx="235.5" cy="267" r="4" fill="none" stroke-width="2.5"/>
</g>
<g class="acc" data-acc="tAzevinho">
<path fill="#16a34a" stroke="#4ade80" stroke-width="2" stroke-linejoin="round" filter="url(#av-brilho)" d="M282 150 Q 270 140, 256 146 Q 264 152, 260 162 Q 272 156, 282 150 Z M282 150 Q 292 138, 306 140 Q 300 148, 306 158 Q 292 156, 282 150 Z"/>
<circle cx="278" cy="152" r="5" fill="#ef4444" stroke="#fca5a5" stroke-width="1.5"/><circle cx="287" cy="155" r="5" fill="#ef4444" stroke="#fca5a5" stroke-width="1.5"/><circle cx="282" cy="144" r="5" fill="#ef4444" stroke="#fca5a5" stroke-width="1.5"/>
</g>
<g class="acc" data-acc="tCachecolNatal">
<path fill="#dc2626" stroke="#ef4444" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M102 278 Q 200 304, 298 278 L 300 298 Q 200 326, 100 298 Z"/>
<path fill="none" stroke="#f8fafc" stroke-width="4" d="M132 286 l -4 18 M166 292 l -3 19 M200 294 v 20 M234 292 l 3 19 M268 286 l 4 18"/>
<path fill="#dc2626" stroke="#ef4444" stroke-width="3" stroke-linejoin="round" d="M258 296 L 266 352 L 290 348 L 280 290 Z"/>
<path fill="none" stroke="#f8fafc" stroke-width="4" d="M262 318 L 284 314 M264 334 L 287 330"/>
<path fill="none" stroke="#f8fafc" stroke-width="2.5" stroke-linecap="round" d="M270 353 l -2 9 M278 352 l 0 9 M286 350 l 2 9"/>
</g>
<g class="acc" data-acc="tAbobora">
<path fill="#f97316" stroke="#fb923c" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M146 142 C 134 104, 168 90, 200 96 C 232 90, 266 104, 254 142 Z"/>
<path fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" d="M200 98 Q 192 120, 200 142 M176 100 Q 166 120, 176 142 M224 100 Q 234 120, 224 142"/>
<path fill="#65a30d" stroke="#84cc16" stroke-width="2" stroke-linejoin="round" d="M195 97 Q 192 84, 202 76 L 208 80 Q 201 88, 204 97 Z M206 86 Q 222 72, 234 82 Q 220 92, 206 86 Z"/>
</g>
<g class="acc" data-acc="tVampiro">
<path fill="#1f0a2e" stroke="#c026d3" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M104 258 L 76 318 L 140 292 Z M296 258 L 324 318 L 260 292 Z"/>
<g class="av-ancoraBoca" data-ancora="baixo"><path fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5" stroke-linejoin="round" d="M186 248 L 192 264 L 197 248 Z M203 248 L 208 264 L 214 248 Z"/></g>
</g>
<g class="acc" data-acc="tFrank">
<rect x="82" y="214" width="18" height="16" rx="3" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>
<rect x="72" y="217" width="10" height="10" rx="2" fill="#94a3b8" stroke="#cbd5e1" stroke-width="2"/>
<rect x="300" y="214" width="18" height="16" rx="3" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>
<rect x="318" y="217" width="10" height="10" rx="2" fill="#94a3b8" stroke="#cbd5e1" stroke-width="2"/>
<path fill="none" stroke="#a3e635" stroke-width="3" stroke-linecap="round" filter="url(#av-brilho)" d="M116 270 L 156 260 M124 262 l 3 12 M136 259 l 3 12 M148 256 l 3 12"/>
</g>
<g class="acc" data-acc="tTrancas">
<g fill="#a16207" stroke="#facc15" stroke-width="2.5">
<ellipse cx="94" cy="172" rx="10" ry="13"/><ellipse cx="94" cy="196" rx="10" ry="13"/><ellipse cx="94" cy="220" rx="10" ry="13"/><ellipse cx="94" cy="244" rx="9" ry="12"/>
<ellipse cx="306" cy="172" rx="10" ry="13"/><ellipse cx="306" cy="196" rx="10" ry="13"/><ellipse cx="306" cy="220" rx="10" ry="13"/><ellipse cx="306" cy="244" rx="9" ry="12"/>
</g>
<path fill="#ef4444" stroke="#fca5a5" stroke-width="2" stroke-linejoin="round" d="M94 262 l -16 -8 v 16 Z M94 262 l 16 -8 v 16 Z M306 262 l -16 -8 v 16 Z M306 262 l 16 -8 v 16 Z"/>
</g>
<g class="acc" data-acc="tLencoXadrez">
<path fill="#dc2626" stroke="#f87171" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M124 280 Q 200 300, 276 280 L 200 338 Z"/>
<path fill="none" stroke="#fecaca" stroke-width="2" d="M160 290 L 184 320 M200 296 V 330 M240 290 L 216 320 M150 292 Q 200 306, 250 292 M172 312 Q 200 320, 228 312"/>
</g>
<g class="acc" data-acc="tSardas">
<g fill="#c2410c" opacity=".8"><circle cx="136" cy="232" r="2.6"/><circle cx="146" cy="240" r="2.6"/><circle cx="128" cy="242" r="2.6"/><circle cx="264" cy="232" r="2.6"/><circle cx="254" cy="240" r="2.6"/><circle cx="272" cy="242" r="2.6"/></g>
</g>
<g class="acc" data-acc="tOculosEstrela">
<path fill="#fde04755" stroke="#facc15" stroke-width="3" stroke-linejoin="round" filter="url(#av-brilho)" d="M161.0 168.0 L169.2 186.7 L189.5 188.7 L174.3 202.3 L178.6 222.3 L161.0 212.0 L143.4 222.3 L147.7 202.3 L132.5 188.7 L152.8 186.7 Z M241.0 168.0 L249.2 186.7 L269.5 188.7 L254.3 202.3 L258.6 222.3 L241.0 212.0 L223.4 222.3 L227.7 202.3 L212.5 188.7 L232.8 186.7 Z"/>
<path fill="none" stroke="#facc15" stroke-width="3" d="M186 194 Q 201 186, 216 194"/>
</g>
<g class="acc" data-acc="tSerpentina">
<path fill="none" stroke="#f472b6" stroke-width="4" stroke-linecap="round" d="M64 128 C 84 106, 104 146, 124 122 S 160 98, 178 114"/>
<path fill="none" stroke="#22d3ee" stroke-width="4" stroke-linecap="round" d="M226 108 C 246 92, 266 124, 286 104 S 318 96, 336 118"/>
<g stroke="none"><rect x="86" y="168" width="9" height="5" fill="#facc15" transform="rotate(30 90 170)"/><rect x="312" y="178" width="9" height="5" fill="#4ade80" transform="rotate(-25 316 180)"/><rect x="76" y="240" width="9" height="5" fill="#a78bfa" transform="rotate(60 80 242)"/><rect x="320" y="248" width="9" height="5" fill="#fb923c" transform="rotate(15 324 250)"/><rect x="128" y="86" width="9" height="5" fill="#22d3ee" transform="rotate(-40 132 88)"/><rect x="268" y="70" width="9" height="5" fill="#f472b6" transform="rotate(20 272 72)"/></g>
</g>
<g class="acc" data-acc="tLinguaSogra">
<g class="av-ancoraBoca" data-ancora="direita"><path fill="#f472b6" stroke="#fbcfe8" stroke-width="2" stroke-linejoin="round" d="M0 -5 h 12 v 10 h -12 Z"/>
<path fill="#22d3ee" stroke="#a5f3fc" stroke-width="2" stroke-linejoin="round" d="M12 -6 h 48 a 6 6 0 0 1 0 12 h -48 Z"/>
<path fill="none" stroke="#fde047" stroke-width="2.5" d="M24 -6 v 12 M38 -6 v 12 M52 -6 v 12"/></g>
</g>
<g class="acc" data-acc="tPlumas">
<g stroke-width="2.5" filter="url(#av-brilho)">
<ellipse cx="200" cy="96" rx="10" ry="34" fill="#a855f7" stroke="#d8b4fe" transform="rotate(-50 200 138)"/>
<ellipse cx="200" cy="96" rx="10" ry="34" fill="#22d3ee" stroke="#a5f3fc" transform="rotate(-25 200 138)"/>
<ellipse cx="200" cy="92" rx="11" ry="38" fill="#facc15" stroke="#fef08a"/>
<ellipse cx="200" cy="96" rx="10" ry="34" fill="#4ade80" stroke="#bbf7d0" transform="rotate(25 200 138)"/>
<ellipse cx="200" cy="96" rx="10" ry="34" fill="#f472b6" stroke="#fbcfe8" transform="rotate(50 200 138)"/>
</g>
<path fill="#f59e0b" stroke="#fde68a" stroke-width="3" stroke-linejoin="round" d="M134 144 Q 200 124, 266 144 L 264 154 Q 200 136, 136 154 Z"/>
</g>
</g></g>`;

const NS = 'http://www.w3.org/2000/svg';
const CONFETE = ['#ffd24a', '#ff5fa2', '#3ef0ff', '#7dff8a', '#b06bff'];
const VEL = { calmo: 1, lento: 0.35, agitado: 2.6, festa: 1.8, anel: 0.6, chuva: 1, abraco: 0.25, bagunca: 3, dormindo: 0.08, parado: 0, dinheiro: 1, medo: 1.2 };
const vivos = new Set();
let laco = null;
let parar = () => false; // "menos movimento" (o app informa)

// 2.0.9 (pedido do JF, 30/11/2026: "do azul ele não vai direto pro vermelho: passa rapidinho pelo roxo"): a cor troca
// em ~0,45 s andando pelo círculo das cores pelo caminho mais curto (azul → roxo → vermelho; azul → verde → amarelo).
// Faz só no traço (uma variável CSS), num avatar pequeno: leve. Menos movimento: troca na hora.
function hexHsl(hex) {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let hh = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh *= 60;
  }
  return [hh, s * 100, l * 100];
}
function trocarCor(el, prop, para, ms = 450) {
  if (!el) return;
  const atual = el.style.getPropertyValue(prop).trim();
  // no meio de uma troca a cor está em hsl(): continua de onde parou
  const de = el._corHsl || hexHsl(atual), ate = hexHsl(para);
  if (el._corAnim) cancelAnimationFrame(el._corAnim);
  if (!de || !ate || parar() || typeof requestAnimationFrame !== 'function') { el.style.setProperty(prop, para); el._corHsl = ate; return; }
  let dh = ate[0] - de[0];
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  const t0 = performance.now();
  const passo = agora => {
    const k = Math.min(1, (agora - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    if (k >= 1) { el.style.setProperty(prop, para); el._corAnim = null; el._corHsl = ate; return; }
    const h = (de[0] + dh * e + 360) % 360, s = de[1] + (ate[1] - de[1]) * e, l = de[2] + (ate[2] - de[2]) * e;
    el._corHsl = [h, s, l];
    el.style.setProperty(prop, `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`);
    el._corAnim = requestAnimationFrame(passo);
  };
  el._corAnim = requestAnimationFrame(passo);
}

/** O app diz como saber se a pessoa quer menos movimento. */
function configurarAvatar({ menosMovimento, temporada } = {}) {
  if (typeof menosMovimento === 'function') parar = menosMovimento;
  if (typeof temporada === 'function') temporadaDoApp = temporada; // 2.0.9.6: o id da temporada de agora (ou null)
}

function garantirFiltro() {
  if (document.getElementById('av-brilho')) return;
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.setAttribute('aria-hidden', 'true');
  s.style.position = 'absolute';
  s.innerHTML = '<defs><filter id="av-brilho" filterUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="520"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    // 2.0.6 (pedido do JF, 30/11/2026: "deixar ele colorido, já que o Perfil é bem colorido"): arco-íris com as cores das
    // categorias (Ano, Coisa, Pessoa, Animal, Lugar), usado no traço do Aniversário do Perfil (12-avatar.css)
    + '<linearGradient id="av-arcoiris" gradientUnits="userSpaceOnUse" x1="110" y1="90" x2="300" y2="290">'
    + '<stop offset="0" stop-color="#3b82f6"/><stop offset=".25" stop-color="#a855f7"/><stop offset=".5" stop-color="#ef4444"/>'
    + '<stop offset=".75" stop-color="#f59e0b"/><stop offset="1" stop-color="#10b981"/></linearGradient></defs>';
  document.body.appendChild(s);
}

// 2.0.9.2 (regra do JF, 01/12/2026: a boca acompanha a fala, milimetricamente): os trechos da fala, como a voz diz.
// Devolve [[ms falando, ms de respiração depois], ...]. Teto de 9 s no total (fala longa fica proporcional).
// 2.0.9.4 (pedido do JF): "não precisa falar C-A-O-S, pode ler como caos mesmo, não trava a fala". Os pontos do nome
// viravam 4 pausas da boca no meio da frase; a boca e a voz leem "Caos"
function nomeFalado(t) {
  return String(t || '').replace(/^\s*\[C\.A\.O\.S\.\]\s*/, '').replace(/C\.\s?A\.\s?O\.\s?S\.?/g, 'Caos');
}
function linhaDaFala(texto) {
  const t = nomeFalado(texto).replace(/\s+/g, ' ').trim();
  const pedacos = t.match(/[^,;:.!?…]+[,;:.!?…]*/g) || [];
  let trechos = pedacos.map(p => {
    const letras = p.replace(/[^\p{L}\p{N}]/gu, '').length;
    if (!letras) return null;
    const fim = p.trim().slice(-1);
    const pausa = /[.!?…]/.test(fim) ? 460 : /[;:]/.test(fim) ? 320 : fim === ',' ? 230 : 120;
    return [Math.max(220, letras * 58), pausa, p];
  }).filter(Boolean);
  if (!trechos.length) return []; // sem letra nenhuma ("💭 ···"): não tem o que falar
  const total = trechos.reduce((n, [f, p]) => n + f + p, 0);
  if (total > 9000) trechos = trechos.map(([f, p, x]) => [Math.round(f * 9000 / total), Math.round(p * 9000 / total), x]);
  return trechos;
}
// 2.0.9.2 (JF, 01/12/2026: "não basta a boca abrir e fechar, isso não é falar; a boca tem que estar sincronizada com
// as palavras, como se estivesse realmente falando"): cada som vira um formato de boca (visema), na ordem das letras.
// [largura, abertura] da boca de fala: A bem aberta, E aberta e larga, I esticada, O redonda, U biquinho, M/B/P lábios
// fechados, F/V quase fechada, S/Z/X dentes, L/N/D/T meio aberta, R, as outras consoantes; "_" é boca fechada (espaço
// curto entre palavras, respiração na vírgula, pausa maior no ponto).
const VISEMA = { a: [1, 1], e: [1.15, 0.62], i: [1.25, 0.3], o: [0.72, 0.95], u: [0.55, 0.6], m: [1.02, 0.07], f: [1.05, 0.22],
  s: [1.12, 0.26], l: [0.95, 0.52], r: [0.9, 0.46], c: [0.88, 0.42], _: [0.92, 0.08] };
function visemaDaLetra(ch) {
  const c = ch.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if ('aeiou'.includes(c)) return c;
  if ('mbp'.includes(c)) return 'm';
  if ('fv'.includes(c)) return 'f';
  if ('szxç'.includes(c) || ch === 'ç') return 's';
  if ('lndt'.includes(c)) return 'l';
  if (c === 'r') return 'r';
  if (/[a-z0-9]/.test(c)) return 'c';
  return null;
}
// texto → [{v: visema, w: peso}] (vogal pesa mais que consoante; vírgula e ponto viram boca fechada mais longa)
function visemasDe(texto) {
  const seq = [];
  const por = (v, w) => { const u = seq[seq.length - 1]; if (u && u.v === v) u.w += w; else seq.push({ v, w }); };
  for (const ch of nomeFalado(texto)) {
    if (/[.!?…]/.test(ch)) por('_', 5);
    else if (/[,;:]/.test(ch)) por('_', 3);
    else if (/\s/.test(ch)) por('_', 0.35);
    else { const v = visemaDaLetra(ch); if (v) por(v, 'aeiou'.includes(v) ? 1.3 : 0.8); }
  }
  while (seq.length && seq[0].v === '_') seq.shift();
  while (seq.length && seq[seq.length - 1].v === '_') seq.pop();
  const total = seq.reduce((n, x) => n + x.w, 0);
  return total ? { seq, total } : null;
}
// o formato da boca agora: tempo desde o começo / duração → visema da vez
function visemaAgora(vis, agora) {
  if (!vis || !vis.seq) return null;
  const alvo = Math.max(0, Math.min(1, (agora - vis.t0) / vis.dur)) * vis.seq.total;
  if (agora - vis.t0 >= vis.dur) return '_';
  let n = 0;
  for (const x of vis.seq.seq) { n += x.w; if (alvo < n) return x.v; }
  return '_';
}
// quem está seguindo a voz agora (o avatar que mostra a fala que está sendo dita)
const vozOuvintes = new Set();
const vozPendentes = new Map(); // avatar → quando começou a mostrar uma fala (a voz pode pedir logo em seguida)
let vozUltimoPedido = 0;
function vozSeguir(a) {
  a._pararLinha();
  a._boca(false); // boca fechada até o som começar
  a._voz = { nivel: false, silencioDesde: 0, soou: false };
  vozOuvintes.add(a);
  // a voz não começou em 4,5 s (sem som, sem internet): fala pelo texto, pra não ficar de boca fechada
  clearTimeout(a._vozEspera);
  a._vozEspera = setTimeout(() => { if (vozOuvintes.has(a)) { vozLargar(a); a._falarEstimado(a._falaTexto); } }, 4500);
}
function vozLargar(a) {
  clearTimeout(a._vozEspera);
  clearTimeout(a._vozRespira);
  vozOuvintes.delete(a);
  vozPendentes.delete(a);
  a._voz = null;
}
if (typeof window !== 'undefined') window.addEventListener('caos-voz', ev => {
  const d = ev.detail || {};
  if (d.fase === 'pedido') {
    vozUltimoPedido = d.t;
    for (const a of [...vozOuvintes]) { vozLargar(a); a._boca(false); }
    for (const [a, quando] of [...vozPendentes]) {
      vozPendentes.delete(a);
      if (d.t - quando < 900 && a.el.isConnected) vozSeguir(a);
    }
    return;
  }
  for (const a of [...vozOuvintes]) {
    if (!a.el.isConnected) { vozLargar(a); continue; }
    const v = a._voz;
    if (d.fase === 'inicio') { v.soou = true; clearTimeout(a._vozEspera); a._boca(true, d.texto != null ? d.texto : a._falaTexto, d.dur); }
    else if (d.fase === 'palavra') {
      // voz do aparelho: cada palavra reabre a boca; palavra com vírgula fecha logo depois dela (respiração)
      clearTimeout(a._vozRespira);
      a._boca(true, d.palavra, d.dur); // a boca diz ESTA palavra, no tempo dela
      if (d.fecharEm) a._vozRespira = setTimeout(() => a._voz && a._boca(false), d.fecharEm);
    }
    else if (d.fase === 'pausa') { clearTimeout(a._vozRespira); a._boca(false); }
    else if (d.fase === 'fim') {
      a._boca(false);
      vozLargar(a);
      // a voz acabou sem ter soado (erro, aparelho sem voz): o texto continua no balão, então a boca fala pelo texto
      if (!v.soou && d.t - vozUltimoPedido < 6000) a._falarEstimado(a._falaTexto);
    }
    else if (d.fase === 'nivel') {
      v.soou = true;
      // voz natural: o volume manda. Silêncio por 90 ms (fim de frase, respiração) fecha a boca; o som volta, abre.
      v.nivel = true;
      // voz natural: o volume abre a boca na medida do som; silêncio por 90 ms (respiração) fecha só a abertura,
      // e os formatos seguem andando no tempo do áudio
      if (d.n > 0.07) { v.silencioDesde = 0; a._volume = Math.min(1, d.n * 1.6); }
      else if (!v.silencioDesde) v.silencioDesde = d.t;
      else if (d.t - v.silencioDesde > 90) a._volume = 0;
    }
  }
});

/**
 * Cria um avatar dentro de `el`. Devolve { mostrar(nome), falando(sim), forma, destruir() }.
 * tamanho: 'grande' (abertura), 'medio' (painel) ou 'pequeno' (Início, conversa): o pequeno usa menos pedacinhos
 * e um brilho só no conjunto, que pesa menos no celular.
 */
function criarAvatar(el, { tamanho = 'pequeno', forma = 'calmo' } = {}) {
  garantirFiltro();
  el.classList.add('caos-avatar', `caos-avatar-${tamanho}`);
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="20 40 360 340" focusable="false">${SVG}</svg>`;
  const q = nome => el.querySelector(`.av-${nome}`);
  const corpo = q('forma');
  // acessórios que se mexem sozinhos ganham um embrulho com a animação
  el.querySelectorAll('.acc').forEach((g, i) => {
    const tipo = ANIM_ACC[g.dataset.acc];
    if (!tipo) return;
    const w = document.createElementNS(NS, 'g');
    w.setAttribute('class', `mexe mexe-${tipo}`);
    w.style.animationDelay = `${(i * 0.29) % 1.3}s`;
    while (g.firstChild) w.appendChild(g.firstChild);
    g.appendChild(w);
  });
  const qtd = tamanho === 'pequeno' ? 9 : 15;
  const pedacos = Array.from({ length: qtd }, (_, i) => {
    const r = document.createElementNS(NS, 'rect');
    const t = 5 + (i % 3) * 3;
    r.setAttribute('width', t); r.setAttribute('height', t); r.setAttribute('rx', 1.5);
    r.setAttribute('fill', 'none'); r.setAttribute('stroke-width', tamanho === 'pequeno' ? 3 : 2);
    r.style.opacity = 0.35 + (i % 4) * 0.15;
    q('particulas').appendChild(r);
    return { el: r, t, ang: i * (Math.PI * 2 / qtd), raio: 140 + (i % 5) * 12, vel: 0.003 + (i % 4) * 0.0015, giro: i * 37, x: 60 + (i * 53) % 280, y: (i * 41) % 400 };
  });
  const moedas = [];
  const a = { el, atual: null, pedacos, moedas, proximaMoeda: 0, piscaEm: 0, olhaEm: 0, lado: 1 };

  function desenharRosto(f) {
    // 1.9.8 (pedido do JF, 29/11/2026: trazer o avatar da Carteira pra cá): a mesma correção da Carteira 2.3.6.7. A troca
    // espera 150 ms; se a tela trocou o avatar nesse meio-tempo, os pedaços do rosto não existem mais. Sem rosto, não desenha.
    if (!q('olhoE') || !q('boca')) return;
    for (const lado of ['olhoE', 'olhoD']) {
      q(lado).setAttribute('d', f[lado].d);
      q(lado).style.fill = f[lado].cheio ? f.cor : 'none';
      q(lado).classList.toggle('gira', !!f.gira && !parar());
    }
    q('sobrancelhas').setAttribute('d', f.sob || 'M0 0');
    q('sobrancelhas').style.display = f.sob ? '' : 'none';
    q('boca').setAttribute('d', f.boca || 'M0 0');
    q('boca').style.display = f.boca ? '' : 'none';
    q('boca').style.fill = f.boca.endsWith('Z') ? '#0f1320' : 'none';
    q('boca').classList.toggle('oscila', !parar() && !f.bocaTreme);
    q('boca').classList.toggle('tremula', !parar() && !!f.bocaTreme);
    q('extra').textContent = f.extra;
    // 2.0.9.6: o que vai na boca (dente de vampiro, língua de sogra) acompanha a boca desta forma
    el.querySelectorAll('.av-ancoraBoca').forEach(g => {
      let x = 200, y = 250;
      try {
        const bb = q('boca').getBBox();
        if (bb && bb.width > 2) { x = g.dataset.ancora === 'direita' ? bb.x + bb.width : bb.x + bb.width / 2; y = g.dataset.ancora === 'direita' ? bb.y + bb.height / 2 : bb.y + bb.height; }
      } catch (e) {}
      g.setAttribute('transform', g.dataset.ancora === 'direita' ? `translate(${x.toFixed(1)} ${y.toFixed(1)})` : `translate(${(x - 200).toFixed(1)} ${(y - 250).toFixed(1)})`);
    });
    // 2.0.9.2: trocou o rosto no meio da fala: a boca de fala vai pro lugar da boca nova
    if (a._bocaPos && q('rosto').classList.contains('fala')) a._bocaPos();
  }

  a.mostrar = (nome, { imediato = false } = {}) => {
    const f = FORMAS[nome] || FORMAS.calmo;
    if (a.atual === nome) return;
    a.atual = FORMAS[nome] ? nome : 'calmo';
    trocarCor(el, '--cor', f.cor); // 2.0.9: suave, pelo círculo das cores
    el.dataset.forma = a.atual;
    // 2.0.9.6 (pedido do JF): na temporada, a forma veste também a roupa da temporada
    const veste = vesteDaTemporada(a.atual, f);
    el.dataset.veste = veste.join(' ');
    el.querySelectorAll('.acc').forEach(g => g.classList.toggle('on', f.acc.includes(g.dataset.acc) || veste.includes(g.dataset.acc)));
    corpo.style.transform = f.corpo;
    corpo.classList.toggle('treme', !!f.treme);
    for (const x of ANIM_CORPO) corpo.classList.toggle(x, f.anim === x);
    // 2.0 (Perfil): os pratos da balança só eram postos pelo laço de animação; parado (Menos movimento) ficavam sem prato
    if (f.acc.includes('balanca')) balanca(a, 0, q, true);
    // o Juiz pesa "VALE" e "NÃO VALE"; o Simulador (Carteira) continua com "AGORA" e "ESPERAR"
    if (q('balE')) { q('balE').textContent = a.atual === 'juiz' ? 'VALE' : 'AGORA'; q('balD').textContent = a.atual === 'juiz' ? 'NÃO VALE' : 'ESPERAR'; }
    if (imediato || parar()) desenharRosto(f);
    // 2.0.9.9.1 (achado do macaco da Carteira): se o avatar sai da tela nesses 150 ms, o rosto some; aí não faz nada
    else { q('rosto').classList.add('troca'); setTimeout(() => { if (!q('rosto')) return; desenharRosto(f); q('rosto').classList.remove('troca'); }, 150); }
  };
  // 2.0.8 (pedido do JF, 30/11/2026: "vários rostinhos diferentes para a mesma emoção"): troca só o ROSTO (olhos,
  // sobrancelha e boca) pelo de outra forma, mantendo corpo, cor e acessórios. O balão usa pra variar a cara enquanto fala.
  a.rosto = nome => {
    const f = FORMAS[nome];
    if (!f || !q('olhoE')) return;
    const base = FORMAS[a.atual] || FORMAS.calmo;
    if (parar()) return desenharRosto({ ...base, ...f, cor: base.cor });
    q('rosto').classList.add('troca');
    setTimeout(() => { if (!q('rosto')) return; desenharRosto({ ...base, olhoE: f.olhoE, olhoD: f.olhoD, sob: f.sob, boca: f.boca, gira: f.gira, bocaTreme: f.bocaTreme, extra: base.extra, cor: base.cor }); q('rosto').classList.remove('troca'); }, 300); // 2.0.9: troca no fundo do esmaecer (mais orgânico)
  };
  // 2.0.9.2 (regra do JF, 01/12/2026: "as bocas têm que abrir, mexer, acompanhar toda a fala"): falando, a boca vira
  // uma boca aberta (no lugar e na largura da boca da forma) que abre e fecha sem ritmo de metrônomo. Antes ela só
  // achatava, e nas bocas retas (VAR, Juiz) nem dava pra ver.
  const bocaFalaPosicionar = () => {
    const b = q('boca'), e = q('bocaFala');
    if (!b || !e) return;
    let cx = 200, cy = 250, w = 32;
    try {
      const bb = b.getBBox();
      if (bb && bb.width > 2) { cx = bb.x + bb.width / 2; cy = bb.y + bb.height / 2; w = bb.width; }
    } catch (err) {}
    // 2.0.9.2: boca de fala do tamanho de uma boca de verdade no rosto, com a língua no fundo (aparece quando abre bem)
    const rx = Math.max(14, Math.min(30, w * 0.5)), ry = rx * 0.85;
    const oval = e.querySelector('.av-bocaFalaE'), lingua = e.querySelector('.av-bocaLingua');
    oval.setAttribute('cx', cx.toFixed(1)); oval.setAttribute('cy', cy.toFixed(1));
    oval.setAttribute('rx', rx.toFixed(1)); oval.setAttribute('ry', ry.toFixed(1));
    lingua.setAttribute('cx', cx.toFixed(1)); lingua.setAttribute('cy', (cy + ry * 0.5).toFixed(1));
    lingua.setAttribute('rx', (rx * 0.55).toFixed(1)); lingua.setAttribute('ry', (ry * 0.32).toFixed(1));
  };
  a._bocaPos = bocaFalaPosicionar;
  // a boca aberta agora? (só a boca; quem decide QUANDO é a fala abaixo)
  // boca(sim, texto, ms): abre falando ESTE texto em ms (os formatos de boca seguem as letras); sem texto, mexe solta
  const boca = (sim, texto, ms) => {
    const fala = !!sim && !parar();
    if (fala && !q('rosto')?.classList.contains('fala')) bocaFalaPosicionar();
    q('rosto')?.classList.toggle('fala', fala);
    q('bigodeVivo')?.classList.toggle('falando', fala);
    const seq = fala && texto != null ? visemasDe(texto) : null;
    a._vis = seq ? { seq, t0: performance.now(), dur: Math.max(120, ms || seq.total * 70) } : null;
    q('rosto')?.classList.toggle('fala-livre', fala && !seq);
    if (!fala) { a._volume = null; const e = q('bocaFala'); if (e) e.style.scale = ''; }
  };
  const pararLinha = () => { (a._linha || []).forEach(clearTimeout); a._linha = []; clearTimeout(a._falaAte); a._falaAte = null; };
  // falando(true/false) de fora: liga ou desliga na hora (e larga a voz que estava seguindo)
  a.falando = sim => {
    pararLinha();
    if (!sim) vozLargar(a);
    boca(sim);
  };
  // 2.0.9.2 (regra do JF, 01/12/2026: "parou de falar ou foi respirar, a boca para junto; tudo milimetricamente
  // sincronizado"): a fala é dita em pedaços, como a voz faz. Cada trecho até a vírgula ou o ponto mexe a boca pelo
  // tamanho dele (≈ 58 ms por letra) e, entre os trechos, a boca fecha pra respirar (vírgula 0,23 s; ponto-e-vírgula e
  // dois-pontos 0,32 s; ponto, exclamação e pergunta 0,46 s). Passa um número pra falar direto por esse tempo.
  const falarEstimado = t => {
    pararLinha();
    const trechos = typeof t === 'number' ? [[t, 0]] : linhaDaFala(t);
    let em = 0;
    trechos.forEach(([fala, pausa, texto], k) => {
      a._linha.push(setTimeout(() => boca(true, texto, fala), em));
      em += fala;
      a._linha.push(setTimeout(() => boca(false), em));
      if (k < trechos.length - 1) em += pausa;
    });
    a._falaAte = setTimeout(() => { a._falaAte = null; }, em);
  };
  a.falarPor = t => {
    a._falaTexto = t;
    // com a voz ligada, quem manda é a voz: a boca espera o som começar (o "pedido" chega logo depois, no mesmo
    // instante; se já chegou há pouco, segue a voz direto)
    if (Date.now() - vozUltimoPedido < 900) return vozSeguir(a);
    vozPendentes.set(a, Date.now());
    falarEstimado(t);
  };
  a._falarEstimado = falarEstimado;
  a._boca = boca;
  a._pararLinha = pararLinha;
  // 2.1.7 (JF, 17/11) / 2.0.9.2: com a voz natural, a boca abre na medida do volume do som (0 a 1); null fecha
  a.nivel = x => {
    if (x == null || parar()) return boca(false);
    a._volume = x; // a abertura do formato da vez acompanha o volume do som (o laço do avatar aplica)
    if (!q('rosto')?.classList.contains('fala')) boca(true, a._falaTexto, 2500);
  };
  a.destruir = () => { vivos.delete(a); vozLargar(a); pararLinha(); el.innerHTML = ''; };
  a.mostrar(forma, { imediato: true });
  vivos.add(a);
  if (!laco) laco = requestAnimationFrame(quadro);
  return a;
}

// ---------- Um laço só pra todos os avatares na tela ----------
function quadro(agora) {
  laco = requestAnimationFrame(quadro);
  if (document.hidden) return;
  const quieto = parar();
  for (const a of vivos) {
    if (!a.el.isConnected) { vivos.delete(a); continue; }
    // 2.0.9.9.1 (regra do JF, 08/12: "nem todo celular tem um Snapdragon"; achado do Wally na Carteira): ler offsetParent
    // e getComputedStyle a cada quadro obriga o navegador a recalcular a página inteira. A resposta vale meio segundo.
    if (!(a._vistoAte > agora)) { a._visto = !(a.el.offsetParent === null && getComputedStyle(a.el).position !== 'fixed'); a._vistoAte = agora + 500; }
    if (!a._visto) continue; // não aparece: não gasta
    const f = FORMAS[a.atual] || FORMAS.calmo, modo = f.modo;
    a.el.classList.toggle('parado', quieto);
    const v = VEL[modo] ?? 1;
    const tremor = modo === 'agitado' ? 7 : modo === 'medo' ? 4 : 0;
    a.pedacos.forEach((p, i) => {
      const cor = modo === 'festa' ? CONFETE[i % CONFETE.length] : modo === 'dinheiro' ? '#4ade80' : f.cor;
      if (p.cor !== cor) { p.cor = cor; p.el.style.stroke = cor; }
      const nota = modo === 'dinheiro';
      if (p.nota !== nota) { p.nota = nota; p.el.setAttribute('width', nota ? 16 : p.t); p.el.setAttribute('height', nota ? 9 : p.t); }
      if (quieto && p.feito) return;
      p.feito = true;
      p.ang += p.vel * v; p.giro += v * 1.5;
      let x, y;
      if (modo === 'chuva' || modo === 'dinheiro') {
        p.y += 0.6 + (i % 3) * 0.3; if (p.y > 400) p.y = 20;
        x = p.x; y = p.y;
      } else {
        const raio = modo === 'medo' ? 112 + (i % 3) * 5 : modo === 'festa' ? 150 : modo === 'anel' ? 165 : modo === 'abraco' ? 118 + (i % 3) * 6 : p.raio;
        const ang = modo === 'anel' ? (i * Math.PI * 2 / a.pedacos.length) + agora / 4000 : p.ang;
        x = 200 + Math.cos(ang) * raio + (Math.random() - 0.5) * tremor;
        y = 212 + Math.sin(ang) * raio * (modo === 'anel' ? 0.35 : 0.8) + (Math.random() - 0.5) * tremor;
        p.x = x; p.y = y;
      }
      if (modo === 'bagunca') {
        if (Math.random() < 0.03) { p.bx = 40 + Math.random() * 320; p.by = 40 + Math.random() * 330; }
        if (p.bx !== undefined) { x = p.bx + (Math.random() - 0.5) * 3; y = p.by + (Math.random() - 0.5) * 3; }
      }
      p.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${modo === 'anel' ? 45 : Math.round(p.giro)})`);
    });
    if (quieto) continue;
    const q = n => a.el.querySelector(`.av-${n}`);
    // 2.0.9.4: a venda do Vendado é pano (desenhada a cada quadro)
    if (a.atual === 'vendado') { vendaAnimar(a, agora, q); a._vendaOn = true; }
    else if (a._vendaOn) { a._vendaOn = false; vendaSoltar(a); }
    // 2.0.9.2: a boca de fala no formato do som da vez (e, com a voz natural, aberta na medida do volume)
    if (a._vis) {
      const vz = visemaAgora(a._vis, agora);
      const [lx, ly] = VISEMA[vz] || VISEMA._;
      const vol = a._volume == null ? 1 : Math.max(0.12, Math.min(1, a._volume));
      const e = q('bocaFala');
      const sc = `${lx.toFixed(2)} ${(vz === '_' || vz === 'm' ? ly : ly * vol).toFixed(2)}`;
      if (e && e.style.scale !== sc) e.style.scale = sc;
    }
    // piscar e olhar em volta (com a sobrancelha acompanhando)
    if (agora > a.piscaEm) {
      a.piscaEm = agora + 2500 + Math.random() * 2500;
      if (!/Q/.test(f.olhoE.d) && !f.gira) { q('olhos').classList.add('pisca'); setTimeout(() => q('olhos')?.classList.remove('pisca'), 130); }
    }
    if (agora > a.olhaEm) {
      a.olhaEm = agora + 1400 + Math.random() * 2200;
      if (!f.gira) {
        const centro = Math.random() < 0.35;
        q('olhar').style.transform = centro ? '' : `translate(${Math.round((Math.random() - 0.5) * 10)}px,${Math.round((Math.random() - 0.5) * 5)}px)`;
        a.lado = -a.lado;
        q('sobrancelhas').style.transform = centro ? '' : `rotate(${a.lado * 5}deg) translateY(${Math.random() < 0.5 ? -2 : 0}px)`;
      }
    }
    if (a.atual === 'desnorteado') {
      const t = agora / 600;
      a.el.querySelectorAll('.tont').forEach((e, i) => {
        const ang = t + i * 2.09;
        e.setAttribute('transform', `translate(${200 + Math.cos(ang) * 62} ${112 + Math.sin(ang) * 14}) scale(${0.8 + (Math.sin(ang) + 1) * 0.25})`);
      });
    }
    // 2.0 (Perfil, 30/11/2026): o Juiz também balança a trave, mas sem moedas (ele julga, não compara preço)
    if (a.atual === 'simulador' || a.atual === 'juiz') balanca(a, agora, q, a.atual === 'juiz');
    const faisca = q('faisca');
    if (faisca) faisca.style.opacity = Math.random() < (modo === 'agitado' ? 0.5 : 0.15) ? 1 : 0.2;
  }
  if (!vivos.size) { cancelAnimationFrame(laco); laco = null; }
}

// balança do Simulador: a trave sobe e desce e a moeda cai no prato mais baixo
function balanca(a, agora, q, semMoeda) {
  const ang = Math.sin(agora / 900) * 0.16;
  const dx = 54 * Math.cos(ang), dy = 54 * Math.sin(ang);
  q('trave').setAttribute('transform', `rotate(${(ang * 180 / Math.PI).toFixed(2)} 200 78)`);
  const pE = { x: 200 - dx, y: 78 - dy }, pD = { x: 200 + dx, y: 78 + dy };
  q('pratoE').setAttribute('transform', `translate(${pE.x} ${pE.y})`);
  q('pratoD').setAttribute('transform', `translate(${pD.x} ${pD.y})`);
  if (!semMoeda && agora > a.proximaMoeda) {
    a.proximaMoeda = agora + 700 + Math.random() * 500;
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', '5.5'); c.setAttribute('fill', '#ffd400'); c.setAttribute('stroke', '#b8860b'); c.setAttribute('stroke-width', '1');
    q('moedasBal').appendChild(c);
    a.moedas.push({ el: c, lado: pD.y > pE.y ? 'D' : 'E', dxo: (Math.random() - 0.5) * 16, y: 20, vy: 0, parada: 0 });
  }
  for (let k = a.moedas.length - 1; k >= 0; k--) {
    const m = a.moedas[k], prato = m.lado === 'D' ? pD : pE, fundo = prato.y + 30;
    if (!m.parada) { m.vy += 0.35; m.y += m.vy; if (m.y >= fundo) { m.y = fundo; m.vy *= -0.35; if (Math.abs(m.vy) < 0.6) m.parada = agora; } }
    else m.y = fundo;
    m.el.setAttribute('cx', prato.x + m.dxo); m.el.setAttribute('cy', m.y);
    if (m.parada && agora - m.parada > 1200) { m.el.remove(); a.moedas.splice(k, 1); }
    else if (m.parada) m.el.setAttribute('opacity', String(1 - (agora - m.parada) / 1200));
  }
}

  // 2.0.9.2: os trechos e os sons da fala (pro teste); 2.0.9.4: a venda de pano e o jeito de mexer de cada acessório
  return { criarAvatar, configurarAvatar, formaPara, FORMAS, trocarCor, linhaDaFala, visemasDe, ANIM_ACC, venda: { queda: vendaQueda, pano: vendaPanoD }, VESTE_TEMPORADA, vesteDaTemporada };
})();
