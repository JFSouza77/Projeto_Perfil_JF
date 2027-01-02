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
| 641 | showToastMessage | - |

## js/04-turno-e-rodada.js (47)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 163 | showToastMessage, getRandomReaction | ultimaRodada |
| 173 | showToastMessage, getRandomReaction | joiasTrava |
| 438 | showToastMessage | - |
| 488 | showToastMessage, getRandomReaction | previsaoCartaCategoriaErrada |
| 517 | showToastMessage | - |
| 628 | caosFalaAgendar, getRandomReaction | - |
| 638 | caosFalaAgendar, getRandomReaction | - |
| 703 | showToastMessage, getRandomReaction | bolaCristalErro |
| 706 | showToastMessage, getRandomReaction | previsaoCartaPassouPerto |
| 712 | showToastMessage, getRandomReaction | mesaDormindo |
| 721 | showToastMessage, getRandomReaction | mesa.geracao |
| 723 | showToastMessage | - |
| 725 | showToastMessage | - |
| 727 | showToastMessage, getRandomReaction | esgotouComResposta |
| 932 | caosFalarDepois | - |
| 933 | getRandomReaction | - |
| 1142 | caosFalaAgendar | - |
| 1265 | showToastMessage | - |
| 1276 | showToastMessage | - |
| 1287 | getRandomReaction | verbosidade |
| 1299 | getRandomReaction | iniciante.erroLeve |
| 1310 | getRandomReaction | surpresaErroFacil |
| 1343 | getRandomReaction | reacaoCurta |
| 1383 | showToastMessage | - |
| 1411 | getRandomReaction | bonusCancelado |
| 1415 | showToastMessage | - |
| 1539 | showToastMessage | - |
| 1843 | caosGerarFala | gerador jfFim |
| 1846 | showToastMessage, getRandomReaction | jfFim |
| 1848 | showToastMessage | - |
| 1849 | getRandomReaction | caosVoltouDaPartida, partidaLonga |
| 1854 | showToastMessage, getRandomReaction | partidaLonga |
| 1949 | showToastMessage | - |
| 1950 | caosGerarFala | gerador revanche |
| 1951 | getRandomReaction | revanche |
| 2054 | showToastMessage, getRandomReaction | trocaDeModo |
| 2209 | showToastMessage, getRandomReaction | sorteioMestreJf |
| 2244 | showToastMessage | - |
| 2245 | getRandomReaction | - |
| 2385 | caosFalaAgendar, getRandomReaction | desistiuBonus |
| 2398 | caosFalaAgendar, getRandomReaction | desistiu |
| 2498 | getRandomReaction | caosCofrinhoUso |
| 2510 | showToastMessage, getRandomReaction | mercyPontos |
| 2514 | showToastMessage, getRandomReaction | mercyBonus |
| 2545 | showToastMessage | - |
| 2680 | admFala, getRandomReaction | admSaida |
| 2681 | admFala, getRandomReaction | caosCofrinho |

## js/05-tela.js (25)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 166 | showToastMessage | - |
| 467 | showToastMessage, getRandomReaction | memoria.apagada |
| 517 | showToastMessage, getRandomReaction | especialExpressSemAlvo |
| 1332 | showToastMessage | - |
| 1333 | getRandomReaction | conferirResposta |
| 1704 | getRandomReaction | nomeRepetido |
| 1705 | showToastMessage | - |
| 1718 | getRandomReaction | escolhaExclusiva |
| 1722 | getRandomReaction | escolhaTomada |
| 1724 | showToastMessage | - |
| 2003 | getRandomReaction | nickDemora |
| 2004 | showToastMessage | - |
| 2325 | showToastMessage | - |
| 2821 | showToastMessage, getRandomReaction | - |
| 3343 | showToastMessage | - |
| 3453 | admFala, getRandomReaction | admHumorMudou |
| 3475 | admFala | - |
| 3476 | getRandomReaction | admHumorMudou |
| 3552 | admFala, getRandomReaction | caosVoltouDaPartida |
| 3688 | showToastMessage, getRandomReaction | pausaExpirada.continuou |
| 3699 | showToastMessage, getRandomReaction | pausaExpirada.recomecou |
| 3850 | showToastMessage | - |
| 3941 | getRandomReaction | vozCalada |
| 4145 | getRandomReaction | - |
| 4146 | showToastMessage | - |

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
| 2049 | showToastMessage | - |
| 2193 | showToastMessage | - |
| 2241 | showToastMessage | - |
| 2242 | showToastMessage | - |
| 2624 | getRandomReaction | vozCalada |
| 3546 | showToastMessage | - |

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
| 927 | showToastMessage, getRandomReaction | iniciante.cortado |
| 946 | getRandomReaction | - |
| 947 | getRandomReaction | - |
| 948 | getRandomReaction | - |
| 949 | getRandomReaction | - |
| 951 | showToastMessage | - |
| 959 | getRandomReaction | caosCortado.vinganca |
| 1055 | getRandomReaction | estadoDoJogo.jogoArrastado |
| 1057 | getRandomReaction | estadoDoJogo.liderIsolado |
| 1059 | getRandomReaction | estadoDoJogo.lanternaReagindo |
| 1067 | getRandomReaction | estadoDoJogo.torcidaLanterna |
| 1070 | getRandomReaction | estadoDoJogo.jogoAcirrado |
| 1074 | getRandomReaction | metadeDaCarta.geral |
| 1080 | getRandomReaction | metadeDaCarta.ataqueLider |
| 1083 | getRandomReaction | metadeDaCarta.ataqueLanterna |
| 1085 | getRandomReaction | metadeDaCarta.geral |
| 1102 | showToastMessage, getRandomReaction | agonia15Dicas |
| 1109 | showToastMessage | - |
| 1123 | getRandomReaction | - |
| 1130 | showToastMessage | - |
| 1149 | showToastMessage, getRandomReaction | caosCansado |
| 1152 | showToastMessage, getRandomReaction | caosExausto |
| 1160 | showToastMessage, getRandomReaction | caosSaiuDaPartida |
| 1177 | showToastMessage, getRandomReaction | caosSaiuTemporario |
| 1192 | showToastMessage, getRandomReaction | - |
| 1289 | getRandomReaction | familias |
| 1308 | getRandomReaction | - |
| 1313 | getRandomReaction | - |
| 1319 | getRandomReaction | - |
| 1321 | getRandomReaction | - |
| 1323 | getRandomReaction | - |
| 1324 | getRandomReaction | - |
| 1326 | getRandomReaction | - |
| 1328 | getRandomReaction | - |
| 1332 | getRandomReaction | - |
| 1333 | getRandomReaction | - |
| 1334 | getRandomReaction | - |
| 1351 | getRandomReaction | erroEscalada |
| 1353 | getRandomReaction | - |
| 1354 | getRandomReaction | erroSarcasmo |
| 1376 | getRandomReaction | - |
| 1379 | showToastMessage | - |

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
| 675 | getRandomReaction | especialEscolhaJogador |
| 677 | showToastMessage | - |
| 684 | getRandomReaction | - |
| 686 | showToastMessage | - |
| 692 | getRandomReaction | especialAvancou |
| 693 | getRandomReaction | especialVoltou |
| 694 | showToastMessage | - |
| 706 | getRandomReaction | especialPalpite |
| 707 | getRandomReaction | especialPercaVez |
| 708 | showToastMessage | - |
| 712 | getRandomReaction | especialExpressSkip |
| 713 | getRandomReaction | especialExpressReverse |
| 714 | getRandomReaction | especialExpressBlock |
| 715 | getRandomReaction | especialExpressSteal |
| 730 | showToastMessage | - |
| 771 | getRandomReaction | - |
| 772 | getRandomReaction | iniciante.fimDasDicas |
| 782 | showToastMessage | - |
| 787 | showToastMessage, getRandomReaction | iniciante.acerto |
| 817 | showToastMessage, getRandomReaction | iniciante.formatura |

## js/07-caos/08-hall-janelas-e-pausa.js (10)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 232 | showToastMessage | - |
| 630 | caosGerarFala | gerador pausaHumor |
| 631 | getRandomReaction | pausaHumor |
| 660 | caosFalaAgendar | - |
| 662 | caosGerarFala | gerador pausaVolta |
| 663 | getRandomReaction | pausaVolta |
| 687 | caosFalaAgendar | - |
| 688 | getRandomReaction | retaFinal |
| 707 | getRandomReaction | - |
| 709 | showToastMessage | - |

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
| 445 | showToastMessage | - |
| 477 | caosGerarFala | gerador religado |
| 502 | caosFalaAgendar, getRandomReaction | silenciaramVoltaZero |
| 506 | caosFalaAgendar, getRandomReaction | silenciaramVoltaSuave |
| 509 | caosFalaAgendar, getRandomReaction | silenciaramVolta |
| 553 | caosFalarDepois, getRandomReaction | - |
| 588 | caosGerarFala | gerador chute |
| 662 | showToastMessage | - |
| 740 | showToastMessage | - |

## js/07-caos/11-espinha.js (1)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 279 | showToastMessage | - |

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
| 306 | showToastMessage | - |
| 313 | showToastMessage | - |
| 319 | showToastMessage | - |

## js/07-caos/17d-pensar-alto.js (1)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 325 | showToastMessage | - |

## js/07-caos/18-reativo.js (3)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 208 | showToastMessage | - |
| 273 | showToastMessage | - |
| 337 | showToastMessage | - |

## js/08-salvamento.js (1)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 1339 | showToastMessage | - |

## js/11-iniciar.js (6)

| Linha | Chamada | Banco ou gerador |
|---|---|---|
| 467 | showToastMessage | - |
| 469 | getRandomReaction | nickRepertorio |
| 470 | getRandomReaction | nickSugestaoAceita |
| 514 | getRandomReaction | botaoEncerrar |
| 777 | showToastMessage | - |
| 778 | getRandomReaction | inicioInvalido |
