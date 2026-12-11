---
name: tropecos-do-code
description: Lista de conferência dos erros que o Code (Perfil JF) já repetiu sem querer. Use antes de publicar qualquer versão, antes de abrir PR e ao fechar uma resposta pro JF. Pedido do JF (10/12/2026) pra gastar menos com retrabalho; o Wally revisa esta e eu reviso a dele.
---

# Tropeços do Code (Perfil JF)

O `docs/Diario_do_Code.md` conta o que aconteceu. Aqui fica só o que conferir, curto, com a data e o caso que gerou.

## 1. Montagem e versão
- [ ] `node montar.js` antes do `node build.js --testar --publicar`; nunca editar o Mestre à mão.
- [ ] O `montar.js` regrava o Mestre da versão anterior: antes do commit, `git checkout -- Perfil_JF_Mestre_<antiga>.html`
      (02/12, o 2.0.9.5 apareceu modificado no meio da 2.0.9.6).
- [ ] Versão nova sobe em todos os lugares: HISTÓRICO e `<title>` (01-cabeca), splash (02-corpo), `JOGO_BUILD`, as três
      "Beta X · C.A.O.S. Y" (salvamento, cérebro ADM, hall), `ate` das novidades, `09_Versao`, Diário. Conferir com
      `grep -rn "<versão antiga>" src` depois (sobrar = esqueceu).
- [ ] Inserir linha no HISTÓRICO muda o número da linha do `<title>`: editar o título antes ou procurar de novo.
- [ ] Subir a versão ANTES de montar: o `montar.js` escreve no Mestre da versão do `<title>`; restaurar esse Mestre
      depois apaga a montagem nova (11/12, caras extras).

## 2. Regras da casa que têm teste
- [ ] Quantidades em 0 ou 5, contadas de verdade (falas, trocadilhos, checagens do teste também: o `teste_avatar` está
      em 80; ao criar checagem, juntar numa existente ou criar 5).
- [ ] Comentário com o porquê em todo trecho novo ("// 2.0.9.x (pedido do JF): ...").
- [ ] Forma nova ou roupa nova: rodar o `teste_avatar` e olhar o desenho de verdade (grade de formas) nas temporadas.
      Medir a caixa do desenho antes de pôr coisa do lado da cabeça (03/12: orelha de duende em cima do cartão da Bronca).
- [ ] Peça que precisa de outra pra fazer sentido (duende sem orelha) não entra sozinha (`soComExtra`, 03/12).
- [ ] Celular fraco: nada de `filter:url()` por peça, nada de animação em acessório escondido, nada de ler layout a
      cada quadro (regra do JF, 08/12).

## 3. Testes e verificação
- [ ] Bateria antes de publicar: inventário, avatar, tela inicial, botões, cegas, temporadas, ações, cadastro, curiosidades,
      conferir, relógio, rede, corrida, macaco e online (o online leva ~20 min: rodar em segundo plano, sem argumento).
- [ ] Falha que some na repetição não é "flake": anotar em Pendências com o caso (rede TURN do novo host; contraste do
      nome sorteado no placar).
- [ ] Não dizer "pronto" antes de ver a linha final do teste (`... OK`).

## 4. Git e segurança
- [ ] Nunca `git reset --hard`, reescrever histórico, force-push, `pkill -f`/`pgrep -f` (matar por PID ou TaskStop).
- [ ] `git add` com a lista de arquivos (ou pastas certas), não `-A`: o build e os testes deixam arquivo solto (ideia
      da lista do Wally, 10/12).
- [ ] Branch nova a partir do `main` atualizado (`git pull`) antes de mexer; nunca commitar direto no `main`.
- [ ] PR: só `gh api` (REST); rascunho → pronto → merge; o bot de deploy não pede nada.
- [ ] Carteira: só correio e documento; código da Carteira é do Wally. Recado nunca leva senha, chave, PIN nem nome de criança.
- [ ] Nada de identificador de modelo em commit ou PR.

## 5. Conversa com o JF
- [ ] Português simples, sem jargão; dizer o que mudou na tela dele, não no código.
- [ ] Fim da resposta a mensagem dele: lembrar as perguntas abertas, de leve. Relatório automático não leva lembrete.
- [ ] Quando não achei a causa de um bug, dizer isso claro e o que fiz pra blindar (03/12, orelha no cartão).
- [ ] Respeitar a agenda (só anotar quando ele pediu "só anotando"); pedido "pra agora" vem primeiro.
