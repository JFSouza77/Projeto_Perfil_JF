# Inventário dos pontos de fala do C.A.O.S.

Gerado por `node ferramentas/caos_inventario.js` (não edite à mão). Base do cérebro em modo sombra
(`docs/Roteiro_Cerebro_Sombra_2026-10-25.md`). Toda fala que aparece passa pelo funil `showToastMessage`,
e o funil anota tudo em `caosEmit` (`src/js/07-caos/15-cerebro-sombra.js`).

| Chamada | Linhas |
|---|---|
| `showToastMessage` | 147 |
| `caosFalaAgendar` | 39 |
| `caosFalarDepois` | 16 |
| `admFala` | 5 |
| `getRandomReaction` | 317 |
| `caosGerarFala` | 18 |
| **Total de linhas com fala** | **452** |

## js/03-regras.js (1)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 596 | showToastMessage | - |

## js/04-turno-e-rodada.js (47)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 163 | showToastMessage, getRandomReaction | ultimaRodada |
| 173 | showToastMessage, getRandomReaction | joiasTrava |
| 437 | showToastMessage | - |
| 484 | showToastMessage, getRandomReaction | previsaoCartaCategoriaErrada |
| 513 | showToastMessage | - |
| 624 | caosFalaAgendar, getRandomReaction | - |
| 634 | caosFalaAgendar, getRandomReaction | - |
| 699 | showToastMessage, getRandomReaction | bolaCristalErro |
| 702 | showToastMessage, getRandomReaction | previsaoCartaPassouPerto |
| 708 | showToastMessage, getRandomReaction | mesaDormindo |
| 717 | showToastMessage, getRandomReaction | mesa.geracao |
| 719 | showToastMessage | - |
| 721 | showToastMessage | - |
| 723 | showToastMessage, getRandomReaction | esgotouComResposta |
| 928 | caosFalarDepois | - |
| 929 | getRandomReaction | - |
| 1138 | caosFalaAgendar | - |
| 1261 | showToastMessage | - |
| 1272 | showToastMessage | - |
| 1283 | getRandomReaction | verbosidade |
| 1295 | getRandomReaction | iniciante.erroLeve |
| 1306 | getRandomReaction | surpresaErroFacil |
| 1339 | getRandomReaction | reacaoCurta |
| 1379 | showToastMessage | - |
| 1407 | getRandomReaction | bonusCancelado |
| 1411 | showToastMessage | - |
| 1535 | showToastMessage | - |
| 1839 | caosGerarFala | gerador jfFim |
| 1842 | showToastMessage, getRandomReaction | jfFim |
| 1844 | showToastMessage | - |
| 1845 | getRandomReaction | caosVoltouDaPartida, partidaLonga |
| 1850 | showToastMessage, getRandomReaction | partidaLonga |
| 1945 | showToastMessage | - |
| 1946 | caosGerarFala | gerador revanche |
| 1947 | getRandomReaction | revanche |
| 2050 | showToastMessage, getRandomReaction | trocaDeModo |
| 2205 | showToastMessage, getRandomReaction | sorteioMestreJf |
| 2240 | showToastMessage | - |
| 2241 | getRandomReaction | - |
| 2381 | caosFalaAgendar, getRandomReaction | desistiuBonus |
| 2394 | caosFalaAgendar, getRandomReaction | desistiu |
| 2493 | getRandomReaction | caosCofrinhoUso |
| 2505 | showToastMessage, getRandomReaction | mercyPontos |
| 2509 | showToastMessage, getRandomReaction | mercyBonus |
| 2540 | showToastMessage | - |
| 2675 | admFala, getRandomReaction | admSaida |
| 2676 | admFala, getRandomReaction | caosCofrinho |

## js/05-tela.js (25)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 166 | showToastMessage | - |
| 467 | showToastMessage, getRandomReaction | memoria.apagada |
| 517 | showToastMessage, getRandomReaction | especialExpressSemAlvo |
| 1331 | showToastMessage | - |
| 1332 | getRandomReaction | conferirResposta |
| 1703 | getRandomReaction | nomeRepetido |
| 1704 | showToastMessage | - |
| 1717 | getRandomReaction | escolhaExclusiva |
| 1721 | getRandomReaction | escolhaTomada |
| 1723 | showToastMessage | - |
| 2002 | getRandomReaction | nickDemora |
| 2003 | showToastMessage | - |
| 2324 | showToastMessage | - |
| 2820 | showToastMessage, getRandomReaction | - |
| 3342 | showToastMessage | - |
| 3452 | admFala, getRandomReaction | admHumorMudou |
| 3474 | admFala | - |
| 3475 | getRandomReaction | admHumorMudou |
| 3551 | admFala, getRandomReaction | caosVoltouDaPartida |
| 3687 | showToastMessage, getRandomReaction | pausaExpirada.continuou |
| 3698 | showToastMessage, getRandomReaction | pausaExpirada.recomecou |
| 3849 | showToastMessage | - |
| 3940 | getRandomReaction | vozCalada |
| 4144 | getRandomReaction | - |
| 4145 | showToastMessage | - |

## js/05d-ajuda-do-mestre.js (2)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 272 | caosFalaAgendar | - |
| 319 | showToastMessage | - |

## js/05g-acoes.js (2)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 685 | showToastMessage | - |
| 695 | getRandomReaction | - |

## js/05i-tabuleiro.js (8)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 620 | getRandomReaction | tabuleiro.pular |
| 621 | caosFalaAgendar | - |
| 681 | getRandomReaction | - |
| 682 | caosFalaAgendar | - |
| 691 | getRandomReaction | - |
| 692 | caosFalaAgendar | - |
| 694 | getRandomReaction | - |
| 695 | caosFalaAgendar | - |

## js/05k-rede.js (9)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 90 | showToastMessage | - |
| 890 | caosGerarFala | gerador hostCaiu |
| 891 | showToastMessage | - |
| 2044 | showToastMessage | - |
| 2185 | showToastMessage | - |
| 2233 | showToastMessage | - |
| 2234 | showToastMessage | - |
| 2616 | getRandomReaction | vozCalada |
| 3538 | showToastMessage | - |

## js/05o-corrida.js (6)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 80 | showToastMessage | - |
| 216 | getRandomReaction | - |
| 217 | caosFalaAgendar | - |
| 230 | getRandomReaction | - |
| 231 | caosFalaAgendar | - |
| 391 | getRandomReaction | - |

## js/05p-corrida-eventos.js (11)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 178 | getRandomReaction | - |
| 218 | getRandomReaction | - |
| 219 | caosFalaAgendar | - |
| 241 | getRandomReaction | - |
| 336 | getRandomReaction | - |
| 374 | getRandomReaction | - |
| 376 | getRandomReaction | - |
| 379 | getRandomReaction | - |
| 386 | caosFalaAgendar | - |
| 498 | getRandomReaction | - |
| 499 | caosFalaAgendar | - |

## js/05q-modo-caos.js (2)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 385 | getRandomReaction | - |
| 1416 | showToastMessage | - |

## js/05q2-as-cegas.js (7)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 145 | showToastMessage | - |
| 374 | showToastMessage | - |
| 383 | showToastMessage | - |
| 399 | showToastMessage | - |
| 417 | showToastMessage | - |
| 420 | showToastMessage | - |
| 801 | showToastMessage | - |

## js/05y-temporadas.js (10)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 223 | getRandomReaction | - |
| 224 | showToastMessage | - |
| 323 | getRandomReaction | - |
| 324 | showToastMessage | - |
| 622 | caosFalarDepois | - |
| 623 | showToastMessage | - |
| 644 | getRandomReaction | - |
| 650 | getRandomReaction | - |
| 664 | getRandomReaction | - |
| 741 | getRandomReaction | - |

## js/05y2-medalhas.js (2)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 98 | getRandomReaction | - |
| 99 | showToastMessage | - |

## js/05z-ia-online.js (2)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 239 | showToastMessage | - |
| 241 | showToastMessage | - |

## js/05z3-curiosidades.js (2)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 83 | showToastMessage | - |
| 84 | showToastMessage | - |

## js/06-voz-som-vibracao.js (3)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 481 | caosFalaAgendar, getRandomReaction | vozCalada |
| 661 | getRandomReaction | vozRecusada |
| 663 | showToastMessage | - |

## js/07-caos/01-nucleo-e-falas.js (62)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 180 | getRandomReaction | matrizHumor |
| 207 | getRandomReaction | - |
| 208 | getRandomReaction | - |
| 211 | showToastMessage | - |
| 218 | getRandomReaction | jogadorArtificial.palpiteAntecipado |
| 242 | getRandomReaction | - |
| 245 | getRandomReaction | - |
| 284 | getRandomReaction | familias |
| 325 | getRandomReaction | marcadoRevelacao |
| 338 | getRandomReaction | continuidadeMesmoJogador |
| 374 | getRandomReaction | transicaoPiorando |
| 378 | getRandomReaction | transicaoMelhorando |
| 462 | caosGerarFala | gerador escolherDica |
| 463 | showToastMessage, getRandomReaction | avisoEscolha |
| 472 | showToastMessage | - |
| 473 | getRandomReaction | - |
| 491 | showToastMessage, getRandomReaction | avisoCarta |
| 579 | getRandomReaction | familia.zoeiraLeve |
| 581 | getRandomReaction | familia.apoio |
| 775 | showToastMessage | - |
| 925 | showToastMessage, getRandomReaction | iniciante.cortado |
| 944 | getRandomReaction | - |
| 945 | getRandomReaction | - |
| 946 | getRandomReaction | - |
| 947 | getRandomReaction | - |
| 949 | showToastMessage | - |
| 957 | getRandomReaction | caosCortado.vinganca |
| 1053 | getRandomReaction | estadoDoJogo.jogoArrastado |
| 1055 | getRandomReaction | estadoDoJogo.liderIsolado |
| 1057 | getRandomReaction | estadoDoJogo.lanternaReagindo |
| 1065 | getRandomReaction | estadoDoJogo.torcidaLanterna |
| 1068 | getRandomReaction | estadoDoJogo.jogoAcirrado |
| 1072 | getRandomReaction | metadeDaCarta.geral |
| 1078 | getRandomReaction | metadeDaCarta.ataqueLider |
| 1081 | getRandomReaction | metadeDaCarta.ataqueLanterna |
| 1083 | getRandomReaction | metadeDaCarta.geral |
| 1100 | showToastMessage, getRandomReaction | agonia15Dicas |
| 1107 | showToastMessage | - |
| 1121 | getRandomReaction | - |
| 1128 | showToastMessage | - |
| 1147 | showToastMessage, getRandomReaction | caosCansado |
| 1150 | showToastMessage, getRandomReaction | caosExausto |
| 1158 | showToastMessage, getRandomReaction | caosSaiuDaPartida |
| 1175 | showToastMessage, getRandomReaction | caosSaiuTemporario |
| 1190 | showToastMessage, getRandomReaction | - |
| 1287 | getRandomReaction | familias |
| 1306 | getRandomReaction | - |
| 1311 | getRandomReaction | - |
| 1317 | getRandomReaction | - |
| 1319 | getRandomReaction | - |
| 1321 | getRandomReaction | - |
| 1322 | getRandomReaction | - |
| 1324 | getRandomReaction | - |
| 1326 | getRandomReaction | - |
| 1330 | getRandomReaction | - |
| 1331 | getRandomReaction | - |
| 1332 | getRandomReaction | - |
| 1349 | getRandomReaction | erroEscalada |
| 1351 | getRandomReaction | - |
| 1352 | getRandomReaction | erroSarcasmo |
| 1374 | getRandomReaction | - |
| 1377 | showToastMessage | - |

## js/07-caos/02-cerebro-adm.js (5)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 151 | getRandomReaction | - |
| 161 | getRandomReaction | - |
| 162 | getRandomReaction | - |
| 167 | getRandomReaction | intruso.travado |
| 176 | getRandomReaction | intruso.abrir |

## js/07-caos/03-memoria-e-mesa.js (70)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 66 | getRandomReaction | - |
| 67 | getRandomReaction | - |
| 73 | getRandomReaction | - |
| 75 | getRandomReaction | - |
| 77 | getRandomReaction | - |
| 104 | getRandomReaction | - |
| 190 | getRandomReaction | recorde.rapido |
| 196 | getRandomReaction | - |
| 205 | caosFalarDepois | - |
| 223 | showToastMessage | - |
| 227 | showToastMessage | - |
| 275 | getRandomReaction | - |
| 276 | getRandomReaction | - |
| 296 | showToastMessage, getRandomReaction | mesa.cartaAbsurdo |
| 303 | showToastMessage | - |
| 314 | getRandomReaction | - |
| 315 | getRandomReaction | - |
| 318 | showToastMessage | - |
| 330 | getRandomReaction | - |
| 339 | showToastMessage | - |
| 358 | getRandomReaction | - |
| 379 | getRandomReaction | - |
| 383 | getRandomReaction | - |
| 388 | getRandomReaction | - |
| 401 | getRandomReaction | - |
| 468 | getRandomReaction | - |
| 490 | showToastMessage | - |
| 588 | caosFalaAgendar | - |
| 589 | getRandomReaction | absurdoTresMestre |
| 621 | getRandomReaction | juizMestre.ditador |
| 624 | getRandomReaction | - |
| 625 | getRandomReaction | - |
| 626 | getRandomReaction | - |
| 627 | getRandomReaction | - |
| 631 | getRandomReaction | - |
| 634 | getRandomReaction | - |
| 658 | getRandomReaction | juizMestre.mae |
| 663 | getRandomReaction | - |
| 672 | getRandomReaction | - |
| 679 | getRandomReaction | - |
| 682 | getRandomReaction | - |
| 689 | caosFalarDepois, getRandomReaction | mesa.mimica |
| 694 | getRandomReaction | mesa.culpaMestre |
| 705 | caosFalarDepois | - |
| 710 | caosFalarDepois, getRandomReaction | mesa.rivalEspecial |
| 730 | showToastMessage, getRandomReaction | - |
| 744 | showToastMessage, getRandomReaction | - |
| 757 | getRandomReaction | mesa.apostaAcertou |
| 758 | getRandomReaction | mesa.apostaErrou |
| 760 | showToastMessage | - |
| 828 | getRandomReaction | - |
| 829 | getRandomReaction | - |
| 836 | getRandomReaction | cerebro.premonicao |
| 857 | getRandomReaction | - |
| 860 | getRandomReaction | - |
| 865 | getRandomReaction | - |
| 867 | getRandomReaction | - |
| 875 | getRandomReaction | - |
| 877 | getRandomReaction | - |
| 893 | getRandomReaction | - |
| 904 | getRandomReaction | - |
| 905 | getRandomReaction | - |
| 909 | getRandomReaction | - |
| 912 | getRandomReaction | - |
| 916 | getRandomReaction | - |
| 984 | getRandomReaction | - |
| 986 | getRandomReaction | - |
| 988 | getRandomReaction | - |
| 989 | getRandomReaction | - |
| 990 | getRandomReaction | - |

## js/07-caos/04-lexico-e-relogio.js (8)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 227 | getRandomReaction | - |
| 229 | getRandomReaction | - |
| 230 | getRandomReaction | - |
| 238 | showToastMessage, getRandomReaction | - |
| 245 | showToastMessage, getRandomReaction | - |
| 254 | getRandomReaction | - |
| 255 | getRandomReaction | - |
| 262 | getRandomReaction | cartaTema |

## js/07-caos/05-emocoes-e-rede-neural.js (1)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 772 | caosFalarDepois, getRandomReaction | duploPadrao |

## js/07-caos/06-humanizacao.js (11)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 85 | caosFalarDepois, getRandomReaction | naoCurti |
| 174 | caosFalarDepois, getRandomReaction | - |
| 204 | caosFalarDepois, getRandomReaction | implicancia.anuncio |
| 215 | caosFalarDepois, getRandomReaction | implicancia.carta |
| 223 | caosFalarDepois, getRandomReaction | implicancia.avisei |
| 231 | caosFalarDepois, getRandomReaction | implicancia.larguei |
| 252 | getRandomReaction | silencio |
| 331 | showToastMessage, getRandomReaction | - |
| 477 | caosFalarDepois, getRandomReaction | - |
| 496 | getRandomReaction | iniciante.bilheteMestre |
| 498 | getRandomReaction | iniciante.ajuda |

## js/07-caos/07-momentos-da-partida.js (95)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 18 | showToastMessage, getRandomReaction | iniciante.boasVindas |
| 42 | showToastMessage | - |
| 44 | caosGerarFala | gerador anneChegou |
| 45 | showToastMessage | - |
| 48 | caosGerarFala | gerador jfChegou |
| 49 | showToastMessage | - |
| 63 | showToastMessage | - |
| 72 | caosGerarFala | gerador boasVindas |
| 73 | showToastMessage | - |
| 98 | getRandomReaction | - |
| 99 | showToastMessage | - |
| 124 | getRandomReaction, caosGerarFala | jfInicio, gerador jfInicio |
| 131 | getRandomReaction | nickNumerado |
| 138 | getRandomReaction | corRgb |
| 139 | getRandomReaction | corEscolhida |
| 145 | caosGerarFala | gerador inicioJogadores |
| 146 | getRandomReaction | inicioJogadores |
| 151 | getRandomReaction, caosGerarFala | inicioMestre, gerador inicioMestre |
| 155 | getRandomReaction, caosGerarFala | inicioPrimeiro, gerador inicioPrimeiro |
| 165 | getRandomReaction | - |
| 166 | getRandomReaction | - |
| 173 | caosGerarFala | gerador inicioModo |
| 174 | getRandomReaction | inicioModo |
| 206 | getRandomReaction | - |
| 207 | getRandomReaction | - |
| 243 | showToastMessage | - |
| 247 | showToastMessage, getRandomReaction | cartaIA |
| 258 | getRandomReaction | - |
| 260 | getRandomReaction | acido |
| 271 | getRandomReaction | acido |
| 277 | showToastMessage, getRandomReaction | apresentacaoInicial |
| 283 | showToastMessage, getRandomReaction | lembreteNome |
| 290 | showToastMessage, getRandomReaction | marco100 |
| 292 | showToastMessage, getRandomReaction | marco77 |
| 294 | showToastMessage, getRandomReaction | marco67 |
| 296 | showToastMessage, getRandomReaction | marcosExatos |
| 317 | showToastMessage, getRandomReaction | bolaCristalAnuncio |
| 339 | getRandomReaction | previsaoCartaComResposta |
| 340 | getRandomReaction | previsaoCartaSoCategoria |
| 351 | showToastMessage | - |
| 388 | caosGerarFala | gerador pensamento |
| 400 | getRandomReaction | meta |
| 401 | getRandomReaction | espontaneo |
| 427 | getRandomReaction | - |
| 429 | showToastMessage | - |
| 452 | getRandomReaction | - |
| 453 | showToastMessage | - |
| 461 | showToastMessage | - |
| 462 | getRandomReaction | oldSchool.nostalgia |
| 469 | showToastMessage | - |
| 495 | getRandomReaction | aviao |
| 525 | getRandomReaction | bolaCristalAcerto |
| 526 | getRandomReaction | bolaCristalErro |
| 533 | getRandomReaction | previsaoCartaAcertou |
| 534 | getRandomReaction | previsaoCartaPassouPerto |
| 547 | getRandomReaction | surpresaAcertoDificil |
| 570 | getRandomReaction | acertoVirada |
| 572 | getRandomReaction | acertoRecuperacao |
| 574 | getRandomReaction | acertoAposErro |
| 576 | getRandomReaction | acertoComResposta |
| 582 | getRandomReaction | acertoUmaDica |
| 588 | getRandomReaction | acertoRidiculamenteRapido |
| 593 | getRandomReaction | acertoCategoriaRapido |
| 602 | getRandomReaction | acertoRidiculamenteRapido |
| 603 | getRandomReaction | tempoPessoalRapido |
| 605 | getRandomReaction | - |
| 615 | getRandomReaction | acertoPorDicas |
| 618 | getRandomReaction | sequenciaAcertos |
| 621 | getRandomReaction | jogadorLento |
| 627 | getRandomReaction | carinho |
| 630 | getRandomReaction, caosGerarFala | jfAcerto, gerador jfAcerto |
| 640 | getRandomReaction | cantada |
| 643 | getRandomReaction | nivelZero.acerto |
| 648 | getRandomReaction | reacaoCurta |
| 666 | showToastMessage | - |
| 673 | getRandomReaction | especialEscolhaJogador |
| 675 | showToastMessage | - |
| 682 | getRandomReaction | - |
| 684 | showToastMessage | - |
| 690 | getRandomReaction | especialAvancou |
| 691 | getRandomReaction | especialVoltou |
| 692 | showToastMessage | - |
| 704 | getRandomReaction | especialPalpite |
| 705 | getRandomReaction | especialPercaVez |
| 706 | showToastMessage | - |
| 710 | getRandomReaction | especialExpressSkip |
| 711 | getRandomReaction | especialExpressReverse |
| 712 | getRandomReaction | especialExpressBlock |
| 713 | getRandomReaction | especialExpressSteal |
| 728 | showToastMessage | - |
| 769 | getRandomReaction | - |
| 770 | getRandomReaction | iniciante.fimDasDicas |
| 780 | showToastMessage | - |
| 785 | showToastMessage, getRandomReaction | iniciante.acerto |
| 815 | showToastMessage, getRandomReaction | iniciante.formatura |

## js/07-caos/08-hall-janelas-e-pausa.js (10)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 232 | showToastMessage | - |
| 627 | caosGerarFala | gerador pausaHumor |
| 628 | getRandomReaction | pausaHumor |
| 657 | caosFalaAgendar | - |
| 659 | caosGerarFala | gerador pausaVolta |
| 660 | getRandomReaction | pausaVolta |
| 684 | caosFalaAgendar | - |
| 685 | getRandomReaction | retaFinal |
| 704 | getRandomReaction | - |
| 706 | showToastMessage | - |

## js/07-caos/09-vinculos-silencio-e-balao.js (25)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 68 | caosFalaAgendar, getRandomReaction | vinculo.naoEVoce |
| 98 | caosFalaAgendar, getRandomReaction | vinculo.decepcao |
| 104 | caosFalaAgendar, getRandomReaction | vinculo.castigo |
| 111 | caosFalaAgendar, getRandomReaction | vinculo.defesaFav |
| 120 | caosFalaAgendar, getRandomReaction | vinculo.elogioCutucador |
| 123 | caosFalaAgendar, getRandomReaction | vinculo.elogioContrariado |
| 165 | caosFalaAgendar, getRandomReaction | vinculo.marcou |
| 184 | caosFalaAgendar, getRandomReaction | vinculo.acusa |
| 190 | showToastMessage, getRandomReaction | vinculo.voltaAtras |
| 259 | caosFalarDepois | - |
| 260 | getRandomReaction | satisfacao |
| 281 | showToastMessage, getRandomReaction | pausaCalmou |
| 303 | caosFalaAgendar, getRandomReaction | marcadoRedencao |
| 336 | showToastMessage, getRandomReaction | descanso.exige |
| 374 | caosFalaAgendar, getRandomReaction | - |
| 401 | caosFalaAgendar, getRandomReaction | memoria.magoado |
| 441 | showToastMessage | - |
| 473 | caosGerarFala | gerador religado |
| 498 | caosFalaAgendar, getRandomReaction | silenciaramVoltaZero |
| 502 | caosFalaAgendar, getRandomReaction | silenciaramVoltaSuave |
| 505 | caosFalaAgendar, getRandomReaction | silenciaramVolta |
| 549 | caosFalarDepois, getRandomReaction | - |
| 584 | caosGerarFala | gerador chute |
| 658 | showToastMessage | - |
| 736 | showToastMessage | - |

## js/07-caos/11-espinha.js (1)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 277 | showToastMessage | - |

## js/07-caos/12-ouvintes.js (4)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 62 | caosFalaAgendar, getRandomReaction | - |
| 67 | caosFalaAgendar, getRandomReaction | - |
| 77 | caosFalaAgendar, getRandomReaction | - |
| 88 | caosFalaAgendar, getRandomReaction | caosOuvintes.carinhoFiel |

## js/07-caos/13-amigos.js (5)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 56 | getRandomReaction | - |
| 73 | caosFalaAgendar | - |
| 98 | getRandomReaction | - |
| 99 | getRandomReaction | - |
| 104 | caosFalaAgendar | - |

## js/07-caos/16-guia-da-mesa.js (2)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 110 | getRandomReaction | - |
| 202 | getRandomReaction | guia |

## js/07-caos/17b-avatar-mesa.js (3)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 299 | showToastMessage | - |
| 306 | showToastMessage | - |
| 312 | showToastMessage | - |

## js/07-caos/17d-pensar-alto.js (1)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 188 | showToastMessage | - |

## js/07-caos/18-reativo.js (3)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 208 | showToastMessage | - |
| 273 | showToastMessage | - |
| 337 | showToastMessage | - |

## js/08-salvamento.js (1)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 1337 | showToastMessage | - |

## js/11-iniciar.js (6)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 467 | showToastMessage | - |
| 469 | getRandomReaction | nickRepertorio |
| 470 | getRandomReaction | nickSugestaoAceita |
| 514 | getRandomReaction | botaoEncerrar |
| 777 | showToastMessage | - |
| 778 | getRandomReaction | inicioInvalido |
