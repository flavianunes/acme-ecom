# Acme — loja de moda

E-commerce de moda com o fluxo **Vitrine → Página de produto → Sacola**, feito com Next.js (App Router), React e TypeScript, consumindo a [DummyJSON](https://dummyjson.com/docs/products).

> Acme é uma marca fictícia.

## Como rodar

Pré-requisitos: Node na versão de [`.nvmrc`](.nvmrc) e pnpm na versão fixada em `packageManager` do `package.json`.

```bash
nvm install   # usa a versão do .nvmrc
npm install -g pnpm@12.28.0
pnpm install
pnpm dev
```

> O Node 25+ não traz mais o Corepack, por isso o pnpm é instalado com `npm install -g`.

A aplicação sobe em <http://localhost:3000>.

Variáveis de ambiente (todas opcionais):

| Variável               | Para que serve                                                                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Endereço público da loja, usado nas URLs absolutas do JSON-LD e no link canônico. Sem ela, vale o domínio de produção da Vercel ou `http://localhost:3000`. |
| `DUMMYJSON_BASE_URL`   | Troca o host da DummyJSON (por exemplo, por um host inválido, para ver as telas de erro).                                                                   |

### Scripts

| Script                          | O que faz                                           |
| ------------------------------- | --------------------------------------------------- |
| `pnpm dev`                      | Servidor de desenvolvimento                         |
| `pnpm build` / `pnpm start`     | Build e servidor de produção                        |
| `pnpm lint`                     | ESLint (Next, TypeScript, `jsx-a11y` estrito)       |
| `pnpm format:check`             | Prettier (com ordenação de classes do Tailwind)     |
| `pnpm typecheck`                | Gera os tipos de rota do Next e roda `tsc --noEmit` |
| `pnpm test` / `pnpm test:watch` | Vitest + Testing Library + axe                      |
| `pnpm test:coverage`            | Testes com cobertura (v8)                           |

## Stack

- **Next.js** (App Router, Cache Components) + **React** + **TypeScript** estrito
- **shadcn/ui** (tema neutral) + **Tailwind CSS** + ícones `lucide-react`
- **Zod** na fronteira com a API
- **Zustand** (+ `persist`) para a sacola
- **Vitest**, **Testing Library**, **vitest-axe** e **MSW** nos testes
- **GitHub Actions**: format, lint, typecheck e testes em todo PR

## Arquitetura

<!-- TODO: preencher ao longo das entregas. -->

Organização por feature em `src/features/{catalog,product,bag}`, cada uma com `api/`, `model/`, `lib/` e `components/`, testes ao lado do código. `src/app` fica fino (rotas, metadata e boundaries); `src/components/ui` contém só componentes do shadcn e `src/components/layout`, o shell da aplicação.

## Decisões e trade-offs

- **A URL é a fonte de verdade** de filtros, ordenação, busca e página: todo estado da vitrine é compartilhável e sobrevive a um recarregamento.
- **Dados no servidor com cache**: React Server Components buscam na DummyJSON com `'use cache'` + `cacheLife`/`cacheTag`; não há biblioteca de cache no cliente.
- **Moeda**: os preços da API estão em dólar e são exibidos como vêm (`US$ 9,99`), sem conversão.

### Vitrine

- **Renderização**: a página lê `searchParams`, então é renderizada por requisição dentro de `<Suspense>`, mas os produtos vêm do catálogo cacheado (`'use cache'`, revalidado a cada hora): nenhuma chamada à API por visita. O skeleton faz parte do shell estático, junto com header e footer.
- **Dados em memória**: a DummyJSON não filtra por várias categorias nem combina busca com categoria. Com 49 produtos de moda, uma chamada cacheada traz tudo e `queryCatalog` (função pura) filtra, busca, ordena e pagina. Em produção isso seria trabalho de um serviço de busca ou BFF; a interface `listProducts(query) → CatalogPage` isola essa troca da UI.
- **"Novidades"**: sem categoria, a vitrine ordena por `meta.createdAt` (datas reais e estáveis da API). Com busca, a ordem padrão passa a ser relevância (título pesa mais que marca e tags, sem diferenciar acento ou caixa).
- **"Ver mais" em vez de páginas numeradas, com a URL como fonte de verdade**: `?pagina=n` é cumulativo e o botão é um link real, então funciona sem JS, pode ser compartilhado e sobrevive ao recarregar. Com JS, a posição de rolagem é mantida, o foco vai para o primeiro produto novo e "Mostrando 41 de 49 produtos" é anunciado. Os lotes são de 21 + 20 para as linhas fecharem com o produto em destaque.
- **Ordenação num `<select>` nativo**: funciona sem JS (com o botão "Aplicar" do `<noscript>`) e usa o seletor do sistema no celular. Com JS, a troca navega numa transição (resultados com `aria-busy`) e o foco fica no select.
- **Movimento**: a entrada escalonada (200ms, ease-out, 30ms entre itens, no máximo 8) só roda depois de navegações no cliente. Nunca roda na primeira pintura, para não atrasar o LCP, e é desligada por `prefers-reduced-motion`.

### Página de produto

- **URL `/produto/[slug]-[id]-[sku]`**: a busca é só pelo `id`; slug e sku deixam a URL legível. Um slug antigo, um sku errado ou outra caixa redirecionam (`permanentRedirect`) para a URL canônica, que também vai no `<link rel="canonical">`. Segmento inválido, produto inexistente ou fora das categorias de moda mostram "Produto não encontrado".
- **SSG dos 49 produtos + revalidação**: `generateStaticParams` gera as URLs canônicas a partir do catálogo cacheado e `getProduct(id)` usa `'use cache'` (revalidado a cada hora). Quem chega por uma URL canônica recebe HTML pronto, sem chamada à API.
- **Status HTTP das URLs fora da lista**: a URL é lida dentro de `<Suspense>`, então um endereço fora da lista recebe o skeleton na hora e o produto chega por streaming. O custo, com Cache Components, é que o redirect e o "não encontrado" dessas URLs saem com status 200 (com meta refresh ou `noindex`), e não 308 ou 404: o status já foi enviado quando a página decide. Os buscadores só conhecem as URLs canônicas (link canônico + JSON-LD), e um 308 de verdade exigiria consultar a API no `proxy` a cada requisição.
- **Galeria**: as fotos ficam num trilho com `scroll-snap`, então o swipe no celular é nativo. As miniaturas são botões com `aria-current`, as setas (e Home/End) trocam de foto e "Foto 2 de 4" é anunciado. Só a primeira foto tem `preload` (LCP).
- **Movimento da PDP**: clicar numa miniatura desliza o trilho até a foto em 250ms, na curva `--ease-in-out` do projeto, para mostrar para que lado ela foi. A rolagem suave nativa foi descartada: o navegador escolhe a curva e leva de 450ms (uma foto) a 780ms (três fotos). Pelo teclado (setas, Home/End) e com `prefers-reduced-motion`, a troca é instantânea. Durante o deslize, as fotos do meio não viram a "atual", então o leitor de tela anuncia só a foto de destino. A página não tem animação de entrada: o cliente abre muitas PDPs por sessão e lê preço e botão na hora, e um fade na primeira foto atrasaria o LCP.
- **Pior caso de dados**: em desenvolvimento, `?data=worst|empty|one` na PDP troca o produto por conjuntos de estresse (nome de 120 caracteres com marcação, preço de seis dígitos, 99% de desconto, 6 fotos com uma quebrada, 50 avaliações, produto sem nada opcional e esgotado, uma unidade de cada coisa), com seletor. Os conjuntos também rodam como teste de regressão. As avaliações mostram as 5 primeiras e um botão "Mostrar todas"; com mais de 4 fotos, as miniaturas rolam numa fileira.
- **Adicionar à sacola**: a lógica de adicionar e de avisar fica no hook `useAddToBag`, usado pelo "+" do card e pelo botão grande da PDP. Esgotado, o botão fica desabilitado e diz "Esgotado".
- **Dados**: `minimumOrderQuantity` (18 no produto 83) é ignorado, porque a loja é varejo e o mínimo é 1 unidade. O e-mail dos avaliadores não entra no schema e nunca chega à página nem ao JSON-LD.
- **SEO**: title com o nome do produto, description com nome, preço e descrição em até 160 caracteres, JSON-LD de `Product` (oferta em USD, disponibilidade, nota e reviews) e de `BreadcrumbList`, a mesma trilha visível na página. O JSON-LD escapa `<` para que um texto da API não feche o `<script>`.
- **Nota média**: é a nota que a API dá ao produto (3,6 no produto 83), não a média das 3 reviews que ela devolve. A página e o JSON-LD mostram o mesmo número.

### Sacola

- **Regras em funções puras** (`features/bag/model/bag.ts`): `addItem` junta linhas do mesmo produto, nunca passa do estoque e diz por que não adicionou (esgotado ou limite); `updateQuantity` limita entre 1 e o estoque; `removeItem`, `clearBag`, as somas e a reconciliação também são funções puras. São testadas sem React.
- **Zustand + `persist`** no `localStorage` (chave `acme-bag`). O que vem do `localStorage` é tratado como não confiável: cada linha passa pelo schema Zod e o que for inválido é descartado. Mudanças feitas em outra aba chegam pelo `BagSync`, montado uma vez no layout, e atualizam header e página juntos.
- **Migração para a v2**: a linha ganhou o preço "de" (para a economia) e o status da reconciliação. O `migrate` converte a sacola v1 (com `originalPrice: null`, que a reconciliação preenche) em vez de zerar a sacola de quem já tinha itens.
- **Contador só depois da hidratação**: o servidor não enxerga o `localStorage`, então o selo do header aparece depois de hidratar (`useSyncExternalStore`), sem mismatch.
- **Adicionar rápido** no card: o "+" vira um check por um instante e o popover da sacola confirma. Produtos esgotados têm o botão desabilitado.
- **Popover ao adicionar**: ao adicionar pelo card ou pela PDP, um popover abre preso ao ícone da sacola, com o item, a contagem e o subtotal da sacola, "Ver sacola" e "Continuar comprando". No limite de estoque, ele avisa "Você já tem todas as unidades disponíveis". Ele substitui o toast, para que a confirmação fique ao lado da sacola, onde o item acabou de entrar, e um só padrão de aviso cubra o sucesso e o limite.
  - **Não rouba o foco.** O anúncio sai numa região `aria-live="polite"` que fica sempre no DOM, fora do popover ("Adicionado à sacola: X. Sacola com 3 itens, subtotal US$ Y."). O popover fica logo depois do link da sacola no DOM, sem portal, então quem usa teclado chega a ele pelo Tab seguinte.
  - **Fecha sozinho em 5s**, com pausa enquanto o mouse ou o foco estão nele. Esc e clique fora também fecham; mover o foco pela página não fecha. Se o foco estava dentro, ele volta para o link da sacola.
  - **Adicionar de novo com ele aberto** troca o conteúdo e reinicia o tempo, sem fechar e reabrir.
- **Página `/sacola`**: linhas compactas com foto, nome (link para a PDP), preço com o preço "de" riscado, botões − / + e total da linha; resumo num painel ao lado da lista a partir do `lg` (fixo ao rolar) e depois dela no celular. Remover um item e esvaziar a sacola pedem confirmação.
- **Renderização: shell estático + lista no cliente.** A sacola só existe no `localStorage`, então o servidor não tem o que renderizar na lista. A página entra inteira no shell estático: o retrato do catálogo (preço, preço "de" e estoque dos 49 produtos) e a fileira de Novidades vêm do catálogo cacheado (`'use cache'`), e a lista aparece no cliente depois de hidratar. Até lá fica o skeleton, para quem tem itens nunca ver "Sua sacola está vazia" piscar. A página tem `noindex`, porque não há nada nela para buscadores.
- **Reconciliação com o catálogo**: o preço e o estoque salvos podem ter mudado desde que o item entrou. Depois de hidratar, `reconcileBag(items, catálogo)` atualiza a sacola uma vez e devolve o que mudou: preço novo, quantidade reduzida ao estoque, produto esgotado ou fora do catálogo. Um aviso (`role="status"`) no topo da lista explica cada mudança ("O preço de X mudou de US$ A para US$ B."). Itens esgotados ou fora do catálogo continuam na lista, marcados, com a quantidade desabilitada e fora do subtotal, até a pessoa remover.
- **Dinheiro em centavos inteiros**: subtotal, total da linha e "Você economiza" são somados em centavos (`Math.round(preço × 100)`) e só viram dólares na exibição, então uma sacola longa não acumula erro de ponto flutuante (`0.1 + 0.2`).
- **Sem botão de finalizar compra**: checkout (endereço, frete, pagamento) está fora do escopo deste projeto, e um botão que não leva a lugar nenhum seria pior do que nenhum. O resumo diz que frete e pagamento são calculados no checkout e oferece "Continuar comprando".
- **Estados de erro**: se o catálogo falhar, a sacola aparece com os preços salvos e o aviso "Não foi possível confirmar preços e estoque agora". Se o `localStorage` estiver indisponível (modo privado, cota cheia), a sacola funciona só na memória e um aviso discreto diz que ela não fica guardada depois de fechar a página. Erros inesperados caem em `app/sacola/error.tsx`, que lembra que os produtos continuam salvos.
- **Acessibilidade da sacola**: o `h1` leva a contagem ("Sacola, 3 itens"), a lista é um `<ul>` com o nome de cada item num `<h2>`, e os botões têm nomes completos ("Aumentar quantidade de X", "Remover X"). Os limites do − / + usam `aria-disabled` em vez de `disabled`, para o foco não se perder no botão que acabou de chegar ao limite. A nova quantidade, a remoção e a reconciliação são anunciadas. A confirmação é um `AlertDialog` com foco inicial em "Cancelar"; depois de remover, o foco vai para o nome do próximo item, ou para o `h1` se a sacola esvaziar.

### Por que não usei TanStack Query

Nenhum dado desta loja precisa ser buscado ou cacheado no navegador, então uma biblioteca de cache no cliente seria uma segunda camada duplicando a do servidor:

- **Catálogo e categorias são só leitura** e chegam prontos no HTML: Server Components chamam funções com `'use cache'` + `cacheLife`. Isso é melhor para LCP e SEO e não chama a API a cada visita.
- **Filtros, ordenação, busca e "Ver mais" vivem na URL.** Cada mudança é uma navegação que o servidor responde a partir do cache; o cache de navegação e o prefetch do Next já fazem no cliente o papel de reaproveitar e pré-carregar.
- **A sacola é estado local** (Zustand + `localStorage`): os endpoints de carrinho da DummyJSON não persistem nada, então não há mutação para invalidar nem update otimista.

Colocar TanStack Query significaria duplicar o cache (prefetch no servidor + `HydrationBoundary` + uma cópia no cliente que precisa ficar coerente com o `cacheLife`) ou levar a busca para o navegador (perdendo o HTML pronto e a URL como fonte de verdade), com ~13 kB de JS a mais. Ele entraria, restrito à parte que precisa dele, se surgisse dado buscado fora de uma navegação: autocomplete da busca, estoque em tempo real na PDP ou um carrinho de verdade no servidor.

### Header e footer

- **Header "Marca"**: o nome ACME centralizado é o logo, a sacola fica à direita e a busca abre sob demanda num painel que flutua sob o header, sem empurrar a página. As categorias ficam numa linha de links logo abaixo, com "Novidades" primeiro. É a única navegação por categoria: a vitrine não repete abas.
- **Busca com `<details>` nativo**: abre e funciona antes da hidratação e sem JavaScript. Com JS, o campo recebe foco, Esc fecha e devolve o foco ao botão, clicar fora fecha e a navegação também fecha. O envio usa `next/form` (navegação no cliente, com fallback de formulário GET).
- **Footer "Assinatura"**: fundo invertido, todas as categorias, "Voltar ao topo" (que também leva o foco ao conteúdo) e o nome Acme gigante, que sobe ao entrar na tela. Sem JS ou com `prefers-reduced-motion`, ele fica estático.
- **Categorias resilientes**: header e footer leem as categorias cacheadas da API. Se a API falhar, usam a allowlist local com os mesmos nomes, porque o shell aparece em todas as páginas e não pode cair junto.
- **Direção visual escolhida em protótipos**: três variantes de vitrine, header, footer, página de produto e sacola foram comparadas lado a lado antes de implementar. Os protótipos não entram no repositório.

## Acessibilidade

Meta: WCAG 2.2 nível AA, resolvida no HTML e nos componentes.

<!-- TODO: detalhar o que foi feito e como foi validado. -->

- Skip link, landmarks, um `h1` por página e foco gerenciado na navegação (o foco vai para o `h1` ao trocar de rota ou de filtro; alvos de foco programático, com `tabindex="-1"`, não mostram anel porque não são controles)
- Tudo operável por teclado, foco sempre visível
- Anúncios de mudanças com `aria-live`
- Respeito a `prefers-reduced-motion` e zoom de 200%
- `eslint-plugin-jsx-a11y` no lint e axe em todos os testes de componente
- Validação manual com leitor de tela

### Por que não usei um overlay de acessibilidade

Overlays (widgets que prometem "tornar o site acessível" com um script) não foram usados porque:

- **Não corrigem a árvore de acessibilidade.** Problemas de semântica, ordem de foco e nomes acessíveis precisam ser resolvidos no HTML; o overlay só adiciona uma camada por cima.
- **Podem conflitar com tecnologias assistivas reais**, como leitores de tela e ampliadores que a pessoa já usa e configurou.
- **Não dão garantia jurídica** de conformidade.
- **Custam performance**: script de terceiro, carregado em toda página, competindo com o conteúdo.

## Com mais tempo / próximos passos

### Acessibilidade

- Avaliar o **VLibras** (tradução para Libras) carregado sob demanda, como complemento e nunca como substituto da acessibilidade no código.
- Avaliar **recursos de conforto** (tamanho de fonte, alto contraste) respeitando as preferências do sistema.

### SEO para agentes de IA

Assistentes e agentes de compra leem a loja de um jeito diferente de um buscador tradicional: querem fatos estruturados (preço, estoque, avaliações) e texto que dê para citar.

- **Dados estruturados mais completos**: além de `Product` e `BreadcrumbList`, publicar `Organization` e `WebSite` com `SearchAction`, e manter preço, moeda e disponibilidade do JSON-LD sempre iguais ao que a página mostra.
- **`llms.txt`** com o mapa da loja (categorias, como ler uma PDP, políticas de entrega e troca) e versões em Markdown das PDPs, mais fáceis de consumir que HTML.
- **`robots.txt` com política explícita por crawler de IA** (permitir ou bloquear GPTBot, ClaudeBot, PerplexityBot, Google-Extended etc.), decidida com o time de negócio.
- **Feed de produtos** (formato Google Merchant) gerado do catálogo cacheado, que serve tanto para Shopping quanto para assistentes que consultam feeds.
- **Protocolos de comércio por agentes**: avaliar expor catálogo, preço e estoque para agentes (por exemplo, um servidor MCP de leitura), sem abrir checkout antes de ter autenticação e antifraude.
- Medir o resultado: tráfego vindo de assistentes (referrer e user-agent) e se as respostas citam a loja com preço correto.

### Analytics (GA4)

- **Eventos de e-commerce recomendados**: `view_item_list` e `select_item` na vitrine, `view_item` na PDP, `add_to_cart`, `remove_from_cart` e `view_cart` na sacola, com `currency: "USD"` e `items[]` no formato do GA4.
- **Uma função `track()` tipada** como única porta de saída: os componentes não conhecem o GA, a troca de ferramenta não mexe na UI, e os testes verificam os eventos sem rede.
- **Consentimento (LGPD)**: banner com recusa tão fácil quanto aceitar e Consent Mode v2. Nada é enviado antes da escolha, e nenhum dado pessoal vai nos eventos.
- **Sem custo de performance**: script carregado depois da interação ou via `next/script` com `lazyOnload`, medindo o impacto no INP antes e depois.

### Monitoramento

- **Web Vitals de usuários reais** (`useReportWebVitals` enviando para o analytics, ou Vercel Speed Insights), segmentados por página e dispositivo, com metas para LCP, INP e CLS.
- **Erros de cliente e servidor** com Sentry (ou equivalente), com source maps e ligados aos `error.tsx`, separando os `ApiError` por `kind` (`http`, `network`, `contract`). Um erro de contrato indica que a API mudou e deve gerar alerta.
- **Saúde da API externa**: taxa de erro e latência da DummyJSON, para saber quando o cache está segurando a loja e quando ela está caindo.
- **Checks sintéticos**: os testes Playwright do fluxo Vitrine → PDP → Sacola rodando em produção a cada poucos minutos, com alerta.

### Testes A/B

- **Variante decidida no servidor** (feature flags com Vercel Flags SDK, GrowthBook ou Statsig), para não haver flicker nem layout shift. A variante entra na chave do cache, para que o cache de dados e o HTML pré-renderizado continuem funcionando.
- **Hipóteses candidatas**: adicionar rápido no card vs. só na PDP, "Novidades" vs. "Mais bem avaliados" como ordem padrão, galeria com miniaturas vs. fotos empilhadas.
- **Métricas**: taxa de adição à sacola e cliques na vitrine (dos eventos do GA4), com uma métrica de proteção (LCP, taxa de erro) para não ganhar conversão às custas de performance.
- **Cuidados de SEO**: mesma URL canônica e mesmo conteúdo essencial para todas as variantes, sem servir algo diferente para robôs.

## Uso de IA

<!-- TODO: descrever como a IA foi usada no desenvolvimento. -->
