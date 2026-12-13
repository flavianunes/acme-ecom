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

Testes de ponta a ponta (Playwright), que fazem o build e sobem o servidor de produção na porta 3200:

```bash
pnpm exec playwright install chromium   # só na primeira vez
pnpm test:e2e
pnpm exec playwright show-report         # relatório da última execução
```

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
| `pnpm test:e2e`                 | Playwright + axe, desktop e celular                 |

## Stack

- **Next.js** (App Router, Cache Components) + **React** + **TypeScript** estrito
- **shadcn/ui** (tema neutral) + **Tailwind CSS** + ícones `lucide-react`
- **Zod** na fronteira com a API
- **Zustand** (+ `persist`) para a sacola
- **Radix** (pelo shadcn) para diálogo e popover
- **Vitest**, **Testing Library**, **vitest-axe** e **MSW** nos testes de unidade e componente
- **Playwright** + **@axe-core/playwright** nos testes de ponta a ponta
- **GitHub Actions**: format, lint, typecheck, testes de unidade e e2e em todo PR

## Arquitetura

Organização por feature em `src/features/{catalog,product,bag}`, com os testes ao lado do código:

| Pasta         | O que mora nela                                                                                            |
| ------------- | ---------------------------------------------------------------------------------------------------------- |
| `api/`        | Chamadas à DummyJSON, cacheadas no servidor (`'use cache'`), validadas com Zod e convertidas pelos mappers |
| `model/`      | Tipos do domínio, schemas, mappers e regras puras (sem React): consulta do catálogo, regras da sacola      |
| `lib/`        | Funções de apoio da feature (URL canônica, SEO, textos em pt-BR, retrato do catálogo para a sacola)        |
| `store/`      | Estado do cliente (só na sacola): Zustand com `persist` para os itens e um store em memória para o popover |
| `hooks/`      | Comportamento compartilhado entre componentes (adicionar à sacola, animação de saída de linha)             |
| `components/` | UI da feature                                                                                              |
| `dev/`        | Conjuntos de pior caso e o seletor "Demo data / Worst case", carregados só em desenvolvimento              |

`src/app` fica fino: rotas, metadata e boundaries de erro. `src/components/ui` tem só componentes do shadcn e `src/components/layout`, o shell (header, footer, skip link, foco entre rotas).

**Fluxo de dados.** O servidor busca e cacheia o catálogo e os produtos, valida na fronteira com Zod e entrega HTML pronto (vitrine e PDP). O cliente só guarda o que é dele: a sacola, no `localStorage`. Na `/sacola` os dois se encontram: o servidor manda um retrato mínimo de preço e estoque, tirado do catálogo cacheado, e o cliente reconcilia a sacola salva com ele.

**Onde fica cada regra.** Filtrar, buscar, ordenar e paginar: `features/catalog/lib/query-catalog.ts`. URL canônica e redirects da PDP: `features/product/lib/`. Adicionar, alterar quantidade, remover, somar em centavos, reconciliar e migrar a sacola: `features/bag/model/bag.ts` e `features/bag/store/bag-store.ts`. Todas são funções puras ou stores testados sem a UI.

### Estratégia de renderização por página

| Página  | Estratégia                                                                                  | Por quê                                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vitrine | Dinâmica dentro de `<Suspense>` (lê `searchParams`), com o catálogo vindo do cache de dados | Filtros, busca e página vivem na URL. O cache (revalidado a cada hora) evita chamar a API a cada visita, e o skeleton faz parte do shell estático. |
| PDP     | SSG dos 49 produtos (`generateStaticParams`) + revalidação a cada hora                      | HTML pronto para LCP e SEO; preço e estoque se atualizam sem novo deploy.                                                                          |
| Sacola  | Shell estático + lista no cliente; retrato do catálogo e Novidades vindos do cache          | A sacola só existe no navegador, então o servidor não tem o que renderizar na lista. `noindex`, porque não há nada para buscadores.                |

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

- **Header**: o nome ACME centralizado é o logo, a sacola fica à direita e a busca abre sob demanda num painel que flutua sob o header, sem empurrar a página. As categorias ficam numa linha de links logo abaixo, com "Novidades" primeiro. É a única navegação por categoria: a vitrine não repete abas.
- **Busca com `<details>` nativo**: abre e funciona antes da hidratação e sem JavaScript. Com JS, o campo recebe foco, Esc fecha e devolve o foco ao botão, clicar fora fecha e a navegação também fecha. O envio usa `next/form` (navegação no cliente, com fallback de formulário GET).
- **Footer**: fundo invertido, todas as categorias, "Voltar ao topo" (que também leva o foco ao conteúdo) e o nome Acme gigante, que sobe ao entrar na tela. Sem JS ou com `prefers-reduced-motion`, ele fica estático.
- **Categorias resilientes**: header e footer leem as categorias cacheadas da API. Se a API falhar, usam a allowlist local com os mesmos nomes, porque o shell aparece em todas as páginas e não pode cair junto.
- **Direção visual escolhida em protótipos**: três variantes de vitrine, header, footer, página de produto e sacola foram comparadas lado a lado antes de implementar. Os protótipos não entram no repositório.

## Acessibilidade

Meta: WCAG 2.2 nível AA, resolvida no HTML e nos componentes.

**O que foi feito**

- Skip link, landmarks, um `h1` por página e foco gerenciado na navegação: o foco vai para o `h1` ao trocar de rota ou de filtro. Alvos de foco programático, com `tabindex="-1"`, não mostram anel porque não são controles.
- Tudo operável por teclado, com foco sempre visível e alvos de toque de pelo menos 44px.
- Mudanças anunciadas com `aria-live`: produtos carregados no "Ver mais", foto atual da galeria, item adicionado (com contagem e subtotal da sacola), quantidade alterada, item removido e reconciliação da sacola.
- Foco previsível nos pontos críticos: o popover ao adicionar não rouba o foco; depois de remover um item, o foco vai para o próximo; diálogos de confirmação abrem em "Cancelar".
- Respeito a `prefers-reduced-motion` em toda animação, e layout sem rolagem horizontal de 320px até zoom de 200%.

**Como foi validado**

- `eslint-plugin-jsx-a11y` em modo estrito no lint.
- axe em todos os testes de componente (Vitest + vitest-axe). No jsdom, contraste e tamanho de alvo ficam desligados, porque dependem de layout.
- axe no navegador real (Playwright + `@axe-core/playwright`), com as regras de WCAG 2.2 AA (do 2.0 A ao 2.2 AA), na vitrine, na PDP e na sacola cheia e vazia, com e sem o popover aberto, em desktop e celular. Foi assim que apareceu o trilho de fotos da PDP sem foco pelo teclado (`scrollable-region-focusable`), corrigido.
- Fluxo inteiro só com teclado (Tab, Enter, Espaço, Esc) num teste de ponta a ponta.
- Conferência manual com VoiceOver do que a automação não cobre: anúncio do popover ao adicionar, anúncio de quantidade e remoção, diálogo de confirmação, aviso de reconciliação e resumo da sacola.

### Por que não usei um overlay de acessibilidade

Overlays (widgets que prometem "tornar o site acessível" com um script) não foram usados porque:

- **Não corrigem a árvore de acessibilidade.** Problemas de semântica, ordem de foco e nomes acessíveis precisam ser resolvidos no HTML; o overlay só adiciona uma camada por cima.
- **Podem conflitar com tecnologias assistivas reais**, como leitores de tela e ampliadores que a pessoa já usa e configurou.
- **Não dão garantia jurídica** de conformidade.
- **Custam performance**: script de terceiro, carregado em toda página, competindo com o conteúdo.

## Desempenho

Lighthouse 12.8.2 na produção ([acme-ecom-ashen.vercel.app](https://acme-ecom-ashen.vercel.app/)), em 13/12/2026. Mediana de 3 execuções por página e dispositivo; a sacola foi medida com 2 itens. Método, as 18 execuções e os relatórios completos estão em [`docs/lighthouse/`](docs/lighthouse/).

| Página           | Dispositivo | Desempenho | Acessibilidade | Boas práticas | SEO | LCP   | CLS   | TBT  |
| ---------------- | ----------- | ---------- | -------------- | ------------- | --- | ----- | ----- | ---- |
| Vitrine          | celular     | 96         | 100            | 100           | 91  | 2,8 s | 0     | 0 ms |
| Vitrine          | desktop     | 100        | 100            | 100           | 91  | 0,5 s | 0     | 0 ms |
| PDP (83)         | celular     | 98         | 100            | 100           | 100 | 2,3 s | 0     | 0 ms |
| PDP (83)         | desktop     | 100        | 100            | 100           | 100 | 0,5 s | 0     | 0 ms |
| Sacola (2 itens) | celular     | 100        | 100            | 100           | 60  | 0,8 s | 0     | 0 ms |
| Sacola (2 itens) | desktop     | 100        | 100            | 100           | 60  | 0,3 s | 0,012 | 0 ms |

**O que mudou por causa da medição**: a primeira rodada deu LCP de 2,7 s no celular na vitrine e na PDP. A foto do LCP passou a ser pedida com prioridade alta e no tamanho exibido, e a PDP saiu do `<Suspense>` que escondia o produto até o JavaScript revelá-lo. Na PDP, o LCP no celular caiu para 2,3 s.

**O que ficou fora do ideal, e por quê**

- **LCP da vitrine no celular (2,8 s)**: a grade depende da URL (`?categoria=`, `?q=`, `?ordem=`), então vem por streaming depois da casca estática, e a foto do card de destaque só é descoberta quando ela chega. É a medida simulada do Lighthouse (4G lento, CPU 4x mais lenta); nas mesmas condições de CPU, a foto foi pintada em cerca de 0,7 s. Melhorar isso de verdade pede filtros em rotas próprias (pré-renderizáveis), em vez de parâmetros de busca.
- **SEO 91 na vitrine**: pela mesma razão, o Next.js manda o título e a descrição no `<body>` por streaming, e o Lighthouse só procura a descrição no `<head>`. Robôs que não rodam JavaScript recebem tudo no `<head>` (conferido com o user agent do `facebookexternalhit`). Desligar o streaming para todos atrasaria o TTFB só para passar na auditoria.
- **SEO 60 na sacola**: `noindex` de propósito; uma sacola pessoal não deve aparecer em buscadores.
- **CLS 0,012 na sacola (desktop)**: o footer desce um pouco quando a lista substitui o esqueleto, porque a altura depende de quantos itens estão salvos no navegador. Fica bem abaixo do limite de 0,1.

## Testes

| Camada        | Ferramentas                                 | O que cobre                                                                                                                                                                    |
| ------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unidade       | Vitest                                      | Regras puras sem React: consulta do catálogo, URL canônica, mappers e schemas da API, regras da sacola (limites, centavos, reconciliação), migração e persistência da sacola.  |
| Componente    | Vitest + Testing Library + vitest-axe + MSW | Comportamento de cada componente pelo que a pessoa vê e faz (papéis e nomes acessíveis), foco, anúncios e axe. MSW simula a API nos testes da camada de dados.                 |
| Ponta a ponta | Playwright + @axe-core/playwright           | Fluxos reais no build de produção, em Chromium desktop e celular (375px): adicionar pela vitrine e pela PDP, popover, sacola (quantidade, remover, recarregar), teclado e axe. |

Como rodar: `pnpm test` (unidade e componente), `pnpm test:coverage` (com cobertura) e `pnpm test:e2e` (ponta a ponta). Os conjuntos de pior caso de dados das telas também rodam como testes de regressão.

**Trade-off do e2e**: ele usa a DummyJSON real, porque a busca acontece no servidor e o Playwright só intercepta o navegador. O produto 83 e o catálogo de moda são estáveis, e no CI cada teste tem uma nova tentativa para cobrir instabilidade de rede.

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

O desenvolvimento foi feito com o Claude Code como par de programação, com as decisões e a revisão feitas por pessoa.

- **Planejamento**: cada etapa (vitrine, PDP, sacola) começou por um plano escrito, revisado e ajustado antes de qualquer código, com as decisões de produto e os trade-offs registrados.
- **Direção visual por protótipos**: para cada tela ou peça do shell, a IA montou três variantes funcionando lado a lado, com dados reais, e a escolha foi feita olhando as opções no navegador. As regras de gosto que surgiram dessas escolhas estão no [`DESIGN.md`](DESIGN.md).
- **Passadas de acabamento**: depois de escolhida a variante, passadas guiadas de movimento (o que anima, curvas e durações, movimento reduzido), de pior caso de dados (nomes enormes, preços extremos, listas vazias e longas, fotos quebradas), de revisão de animação e de registro de gosto. Cada uma aplicou as próprias correções antes da próxima.
- **Testes primeiro**: regras de domínio e componentes foram escritos em ciclos de teste que falha → código → refatoração, com axe em todos os testes de componente.
- **Trabalho em paralelo**: partes independentes (por exemplo, a página da sacola e a base dos testes de ponta a ponta) rodaram em agentes separados, cada um na sua branch, e voltaram para revisão antes de virar PR.
- **O que ficou com a pessoa**: escolha das variantes, aprovação dos planos, decisões de trade-off (por exemplo, manter o trilho de fotos da PDP no Tab para corrigir o que o axe apontou), revisão de cada PR e as regras do projeto em [`AGENTS.md`](AGENTS.md) (idioma, commits sem coautoria de IA, código sem nomes de variante).
