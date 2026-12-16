# Mega Beauty — regras do projeto

O repositório se chama `muscleform`, mas o produto é o **Mega Beauty** (antes "Beauty and self"): um app em que a
cliente do salão tira uma foto e vê como ficaria com outro corte ou outra cor de cabelo, mais um painel de
administração. O app é feito para **salões de beleza femininos**.

O dono fala português e não é programador. Responda em português simples, explique o que mudou e por quê, sem
jargão.

## Regras fixas (não quebrar sem pedido explícito do dono)

1. **Não trocar o modelo de IA de imagem.** O app usa o **Meta Muse** do fal.ai (`meta/muse-image/edit`,
   em `server/ai.js`). Não troque o modelo nem mexa nos parâmetros da chamada (`sync_mode`, `output_format: 'jpeg'`,
   `aspect_ratio`). Isso vale mesmo para ganhar velocidade ou baixar custo: o dono considera o resultado atual
   perfeito.
2. **Toda mudança que encosta na geração de imagem precisa provar que o resultado não muda.** Antes de publicar,
   compare: mesma foto enviada (mesmo hash), mesmos parâmetros, mesmo tamanho de saída e qualidade equivalente.
   Na dúvida, não mude.
3. **Só público feminino.** Não adicione cortes masculinos ao catálogo.
4. **Busca: o item básico vem primeiro.** "loiro" mostra primeiro o loiro simples e depois as variações;
   "cacheado" mostra primeiro o cacheado simples. Ao adicionar itens ao catálogo, mantenha os apelidos dos itens
   básicos (`src/lib/search.ts`).
5. **Identidade visual.** Roxo `#99128a` e bege `#dab791` predominam, com azul-marinho `#151858`. As cores estão
   em `tailwind.config.js` e o logo em `src/assets/brand/`. Não mude sem pedido.
6. **Não apague dados de teste nem dados reais** do banco sem o dono dizer "pode limpar".
7. **Nunca mostre segredos** (chaves, senhas, `BS_SECRET`, tokens) em respostas, commits ou logs.

## Como trabalhar

- O dono autorizou fazer o trabalho combinado sem pedir permissão a cada passo. Confirme antes de qualquer coisa
  difícil de desfazer: apagar dados, trocar o modelo de IA, mudar preço ou plano.
- Não abra pull request sem pedido.
- Confira na fonte antes de afirmar algo: o código, o banco (Supabase) e os logs (Vercel). Não confie só na
  memória da conversa.
- Depois de publicar, teste ao vivo e diga o resultado com franqueza, inclusive o que falhou.
- Antes de enviar código, rode: `npm run build` (inclui a checagem de tipos), `npm run lint` e `npm run check`
  (catálogo).

## Onde as coisas ficam

- **App e painel:** React + Vite (`src/`). O painel fica em `src/admin/`. O mesmo código vira app ou painel por
  `VITE_APP_ROLE` / `APP_ROLE`.
- **Servidor:** Express em `server/app.js`, que roda como função da Vercel por `api/index.js`.
- **Catálogo:** dados em `src/catalog/data/{cuts,colors}`, prompts da IA em `server/prompts/{cuts,colors}`,
  fotos de exemplo em `src/assets/model/`.
- **Vercel:** projetos `beauty-and-self` (app, domínio megabeauty.com.br) e `beauty-and-self-painel` (painel).
  - Região das funções: `gru1` (São Paulo).
  - Cabeçalhos de segurança (CSP) ficam em `vercel.json`. Um domínio novo que o navegador precise acessar tem
    que entrar ali.
  - Enviar código para o GitHub cria só uma prévia. A produção é publicada manualmente.
- **Supabase:** projeto `hqqopljmropedapuzgsy` (São Paulo), schema `app`.
  - O servidor só fala com o banco pelas funções `bs_*`.
  - Mudança no banco vai como nova migração em `supabase/migrations/`.
  - Os limites de uso e da demonstração ficam no banco (`app.config`), não no código. Hoje: demonstração com 10
    imagens por aparelho por mês, 30 por IP por dia e 200 por dia no total; contas com 60 por hora, 400 por dia
    e 3 ao mesmo tempo.
  - O plano grátis do Supabase pausa o projeto se ficar parado. O despertador diário (`/api/keepalive`, nos
    `crons` do `vercel.json`) evita isso. Não remova.
- **Envio antecipado da foto:** ligado pela variável `PHOTO_PREUPLOAD=1`. Se falhar, o app volta sozinho a mandar
  a foto junto com o pedido (`src/lib/preupload.ts`).
- **Termos e privacidade (Play Store):**
  - O "Li e aceito" aparece **uma vez** na primeira entrada (`src/screens/Terms.tsx`) e já inclui a autorização de
    uso da imagem. O dono não quer confirmação a cada foto: não adicione.
  - Sem aceite, o servidor recusa gerar e enviar foto (código `terms`). O aceite fica em `app.consents`.
  - Mudou os Termos ou a Política de forma importante? Troque a versão em `server/app.js` (`TERMS_VERSION`),
    `src/lib/terms.ts` e no texto das páginas: todos aceitam de novo.
  - Páginas: `public/termos`, `public/privacidade`, `public/excluir-conta`, `public/contato` (formulário em
    `public/legal/form.js`). Empresa: Zyla Promoções e Vendas, CNPJ 43.777.681/0001-01.
    E-mail público de contato (páginas e Play Store): agenciawissenmkt@gmail.com.
  - "Denunciar imagem" na tela de resultado é exigência da Google Play para apps de IA: não remova. Denúncias e
    pedidos do site aparecem no painel, aba Denúncias.
