# Um presentinho para Ana Maria ♡

Uma página estática em HTML, CSS e JavaScript, pensada para celular e pronta para GitHub Pages.

## Arquivos
- `index.html` — conteúdo da página em português brasileiro.
- `style.css` — cores, layout responsivo e animações.
- `script.js` — carta, música, contador, mini jogo e surpresa.
- `music.mp3` — opcional; adicione uma música que você tenha direito de usar.

## Personalizar antes de publicar

1. Abra `index.html` e ajuste a cartinha para ficar com a sua cara.
2. Abra `script.js` e encontre `const conhecemosEm = "";`.
3. Se quiser o contador, coloque a data em que vocês se conheceram no formato `AAAA-MM-DD`, por exemplo `2026-10-20`. Se preferir não contar os dias, deixe vazio.
4. Para a música, coloque um arquivo chamado `music.mp3` na mesma pasta. A música só começa depois que a pessoa tocar no botão, porque os navegadores normalmente bloqueiam áudio automático.
5. Teste abrindo `index.html` no navegador.

## Publicar grátis no GitHub Pages

1. Entre em https://github.com e crie um repositório novo, por exemplo `presentinho-ana`.
2. Deixe-o como **Public** e crie o repositório.
3. Clique em **Add file → Upload files** e envie `index.html`, `style.css`, `script.js` e, se usar, `music.mp3`. Você também pode enviar os arquivos pelo Git.
4. Clique em **Commit changes**.
5. No repositório, abra **Settings → Pages**.
6. Em **Build and deployment**, selecione **Deploy from a branch**.
7. Escolha a branch `main` e a pasta `/(root)`, depois clique em **Save**.
8. Aguarde a publicação. O endereço costuma ficar no formato `https://SEU-USUARIO.github.io/presentinho-ana/`, e aparecerá na área de Pages.

## Observações
- Não inclua dados pessoais, conversas privadas ou fotos sem consentimento. Um repositório público e o site podem ser vistos por outras pessoas.
- Não suba músicas protegidas por direitos autorais sem autorização. Você pode usar uma música própria ou uma faixa com licença adequada.
- Se alterar arquivos depois, faça um novo commit; o Pages atualiza o site após alguns instantes.
