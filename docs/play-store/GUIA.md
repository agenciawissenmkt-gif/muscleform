# Mega Beauty na Google Play: passo a passo

Tudo o que o app precisava já está pronto e publicado no site. Este guia mostra o que **você** preenche na
Play Console e o que responder em cada pergunta. É só copiar.

## O que já está pronto

| Item | Onde está |
| --- | --- |
| "Li e aceito" na primeira entrada (já inclui a autorização de uso da imagem) | App, tela "Antes de começar" |
| Botão "Denunciar imagem" (exigência da Google para apps com IA) | App, tela do resultado |
| Denúncias e pedidos chegam no painel | Painel, aba **Denúncias** |
| Termos de Uso | https://megabeauty.com.br/termos/ |
| Política de Privacidade | https://megabeauty.com.br/privacidade/ |
| Página de exclusão de conta e dados | https://megabeauty.com.br/excluir-conta/ |
| Formulário de contato | https://megabeauty.com.br/contato/ |
| Pacote Android (`.aab`), alvo Android 16 (exigência atual) | Enviado a você no chat (`mega-beauty-1.0.0.aab`) |
| Ícone 512×512, imagem de destaque e 6 telas | `docs/play-store/imagens/` |

## E-mail de contato

O e-mail público do app é **agenciawissenmkt@gmail.com**. Ele já está nas páginas de Termos, Privacidade,
Excluir conta e Contato. Use o mesmo na ficha da Play Store. Pedidos sobre dados (LGPD) podem chegar por
ele: a resposta tem que sair em até 15 dias.

## Passo 1: conta de desenvolvedor

1. Acesse https://play.google.com/console e entre com a conta Google da empresa.
2. Escolha **Organização** (recomendado), não "Pessoal".
   - Precisa do **número D-U-N-S** da Zyla Promoções e Vendas (CNPJ 43.777.681/0001-01). É grátis; se a
     empresa ainda não tem, a própria Play Console mostra onde pedir. Pode levar alguns dias.
   - Por que organização: conta **pessoal** nova só pode publicar depois de um teste fechado com **12
     pessoas por 14 dias seguidos**. Conta de organização não tem essa exigência, e a ficha mostra o nome
     da empresa.
3. Taxa única de **US$ 25**.
4. A Google confere os documentos (alguns dias).

## Passo 2: criar o app

Na Play Console: **Criar app**.

- Nome do app: **Mega Beauty: Corte e Cor**
- Idioma padrão: **Português (Brasil)**
- App ou jogo: **App**
- Gratuito ou pago: **Gratuito**
- Marque as declarações e clique em **Criar app**.

## Passo 3: ficha da loja (Crescimento → Presença na loja → Versão principal da página)

| Campo | O que colocar |
| --- | --- |
| Nome do app (até 30) | `Mega Beauty: Corte e Cor` (opção: `Mega Beauty: Simule seu Cabelo`) |
| Descrição breve (até 80) | `Tire uma foto e veja como fica com outro corte ou cor de cabelo antes de fazer.` |
| Descrição completa | Copie o arquivo `docs/play-store/descricao-completa.txt` |
| Ícone do app | `imagens/icone-512.png` |
| Gráfico de recursos | `imagens/destaque-1024x500.jpg` |
| Capturas de tela do telefone | As 6 imagens `imagens/tela-1…6.jpg`, nessa ordem |
| Categoria | **Beleza** |
| E-mail | `agenciawissenmkt@gmail.com` |
| Site | `https://megabeauty.com.br` |

As telas são do app de verdade. O resultado que aparece nelas é uma imagem real gerada pela IA do app a
partir da foto de exemplo do catálogo.

## Passo 4: conteúdo do app (Política → Conteúdo do app)

**Política de Privacidade:** `https://megabeauty.com.br/privacidade/`

**Anúncios:** Não, o app não tem anúncios.

**Acesso ao app:** escolha "Toda ou parte da funcionalidade é restrita" e escreva:

> Não precisa de senha. Na primeira tela, toque em "Veja a demonstração", marque "Li e aceito" e toque em
> "Aceitar e continuar". Depois tire uma foto ou escolha uma da galeria, escolha um corte ou uma cor e toque
> em "Veja sua beleza". A demonstração permite 10 imagens por mês. As contas dos salões entram com login
> Google e têm as mesmas funções.

**Classificação de conteúdo:** categoria "Todos os outros tipos de app". Responda **Não** para violência,
sexo, linguagem, drogas, jogos de azar e compras digitais. Os usuários **não** conversam nem trocam
conteúdo entre si dentro do app. Se perguntar sobre conteúdo gerado por IA, responda **Sim**. O resultado
esperado é **Livre**.

**Público-alvo:** marque só **18 anos ou mais**. O app é feito para salões e os Termos pedem que menores
usem com o responsável. Marcar faixas de menores obriga a seguir as regras de apps para famílias.

**App de notícias / governamental / recursos financeiros / saúde:** Não.

**Exclusão de conta:** `https://megabeauty.com.br/excluir-conta/`

### Segurança dos dados (o formulário mais importante)

Perguntas gerais:

| Pergunta | Resposta |
| --- | --- |
| O app coleta ou compartilha dados do usuário? | **Sim** |
| Os dados são criptografados em trânsito? | **Sim** (tudo passa por HTTPS) |
| O usuário pode pedir a exclusão dos dados? | **Sim**, link `https://megabeauty.com.br/excluir-conta/` |

Tipos de dados (marque só estes):

| Tipo de dado | Coletado | Compartilhado | Processamento temporário? | Obrigatório? | Finalidade |
| --- | --- | --- | --- | --- | --- |
| Informações pessoais → **Nome** (vem da conta Google) | Sim | Não | Não | Opcional (só quem entra com Google; a demonstração não pede) | Funcionalidade do app; Gerenciamento da conta |
| Informações pessoais → **Endereço de e-mail** | Sim | Não | Não | Opcional (só quem entra com Google; a demonstração não pede) | Funcionalidade do app; Gerenciamento da conta |
| Fotos e vídeos → **Fotos** | Sim | Não | Não | Obrigatório | Funcionalidade do app |
| Atividade no app → **Interações com o app** (cortes e cores escolhidos, quantas imagens) | Sim | Não | Não | Obrigatório | Funcionalidade do app; Análise |
| Atividade no app → **Outro conteúdo gerado pelo usuário** (comentário da denúncia) | Sim | Não | Não | Opcional | Prevenção de fraudes, segurança e conformidade |
| Informações e desempenho do app → **Diagnóstico** | Sim | Não | Não | Obrigatório | Funcionalidade do app; Análise |
| IDs do dispositivo ou outros → **IDs do dispositivo ou outros IDs** (código aleatório da demonstração) | Sim | Não | Não | Obrigatório | Funcionalidade do app; Prevenção de fraudes, segurança e conformidade |

Por que essas respostas:

- **"Compartilhado: Não"** está certo mesmo com a foto indo para a empresa de IA (fal.ai) e o banco
  (Supabase). Para a Google, fornecedor que processa os dados em nosso nome não conta como
  compartilhamento.
- **Fotos: "Processamento temporário: Não".** A foto não fica no Mega Beauty, mas o arquivo pode ficar até
  1 hora no fornecedor de IA antes de ser apagado. Pela regra da Google isso não é "só em memória", então
  "Não" é a resposta segura. Declarar a mais nunca dá problema; declarar a menos dá.
- O app **não** usa anúncios, rastreamento nem ferramentas de análise de terceiros.

## Passo 5: enviar o app

1. **Teste e lançamento → Testes → Teste interno → Criar versão.**
2. Aceite a **Assinatura de apps do Google Play** (recomendado).
3. Envie o arquivo `mega-beauty-1.0.0.aab`.
4. Nome da versão: `1.0.0`. Notas: `Primeira versão do Mega Beauty.`
5. Em **Testadores**, adicione o seu e-mail, salve e publique o teste interno.
6. **Importante:** vá em **Teste e lançamento → Configuração → Integridade do app → Assinatura de apps** e
   copie a **impressão digital do certificado SHA-256** da "Chave de assinatura do app". Ela não é
   segredo. **Me mande esse código**: eu coloco no site (`assetlinks.json`). Sem isso o app abre com uma
   barra de endereço no topo, como se fosse um navegador.
7. Instale pelo link do teste interno no seu celular e confira se abre em tela cheia, sem barra de
   endereço.
8. Tudo certo: **Produção → Criar versão** → use a mesma versão → Enviar para revisão.

A primeira revisão da Google costuma levar de alguns dias a uma semana.

## Cuidados

- **Guarde a chave de envio** (`upload.keystore`) e a senha (`upload.pass`) que mandei no chat, em lugar
  seguro (ex.: pen drive e um cofre de senhas). Elas são necessárias para enviar versões novas. Não mande
  para ninguém e não coloque no GitHub. Se perder, dá para pedir uma chave nova à Google pela Play Console.
- **Não coloque preço nem botão de compra dentro do app.** Hoje os planos são vendidos fora do app e o app
  só diz "fale com a nossa equipe". Assim a Google não exige o sistema de pagamento dela, que cobra
  comissão de 15% a 30%.
- Mudanças no site aparecem no app sozinhas, sem nova versão na loja. Só é preciso nova versão para mudar
  ícone, nome ou a parte Android.
- Os Termos e a Política foram escritos com cuidado, mas vale uma revisão de advogado antes de crescer.
