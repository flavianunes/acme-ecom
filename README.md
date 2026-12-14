# Acme

E-commerce de moda fictício com o fluxo **Vitrine → Produto → Sacola**, feito com Next.js (App Router), React e TypeScript, consumindo a [DummyJSON](https://dummyjson.com/docs/products).

Demo em produção: [acme-ecom-ashen.vercel.app](https://acme-ecom-ashen.vercel.app/)

## Sumário

- [Como rodar](#como-rodar)
- [Arquitetura e renderização](#arquitetura-e-renderização)
- [Integração com API e estado](#integração-com-api-e-estado)
- [Experiência e interface](#experiência-e-interface)
- [SEO](#seo)
- [Acessibilidade](#acessibilidade)
- [Performance](#performance)
- [Testes](#testes)
- [Fluxo de desenvolvimento com IA](#fluxo-de-desenvolvimento-com-ia)
- [Próximos passos](#próximos-passos)

---

## Como rodar

Pré-requisitos: Node na versão do [`.nvmrc`](.nvmrc) e `pnpm@12.28.0`.

```bash
nvm install
npm install -g pnpm@12.28.0   # Node 25+ não traz mais Corepack
pnpm install
pnpm dev
```

A aplicação sobe em <http://localhost:3000>.

| Script                                               | O que faz                                         |
| ---------------------------------------------------- | ------------------------------------------------- |
| `pnpm dev` / `pnpm build` / `pnpm start`             | Dev, build e servidor de produção                 |
| `pnpm lint` / `pnpm format:check` / `pnpm typecheck` | ESLint (`jsx-a11y` estrito), Prettier e `tsc`     |
| `pnpm test` / `pnpm test:coverage`                   | Vitest + Testing Library + axe                    |
| `pnpm test:e2e`                                      | Playwright + axe (desktop e mobile, porta `3200`) |

> Primeira vez rodando E2E: `pnpm exec playwright install chromium`.

Variáveis opcionais: `NEXT_PUBLIC_SITE_URL` (base do `metadataBase`, JSON-LD, canonical, `sitemap.xml`, `robots.txt` e Open Graph; padrão: Vercel ou `localhost:3000`) e `DUMMYJSON_BASE_URL` (troca o host da API para testar erros ou apontar para um mock local).

---

## Arquitetura e renderização

**Stack:** Next.js (App Router + Cache Components), React, TypeScript estrito, Tailwind CSS, shadcn/ui + Radix, Zod e Zustand (`persist`).

Organização por feature em `src/features/{catalog,product,bag}` conforme a necessidade (`api/`, `model/`, `lib/`, `components/`, `dev/` e, na sacola, `store/` e `hooks/`), com testes ao lado do código. Em `src/app` ficam apenas as rotas, metadata, arquivos de SEO (`sitemap.ts`, `robots.ts`, `opengraph-image.tsx`) e telas de erro/404; toda a regra de negócio e a UI vivem em `src/features/`. `src/components/layout` concentra o shell e `src/components/ui`, apenas os componentes base do shadcn.

### Estratégia de renderização por página

| Página                          | Estratégia                                                    | Motivo                                                                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Vitrine (`/`)**               | **SSR** + shell estático (`<Suspense>`) + cache de dados (1h) | Filtros, busca, ordenação e página vivem na URL (`searchParams`). O cache (`'use cache'`) evita chamar a API a cada visita e o skeleton sai no shell estático.                             |
| **Produto (`/produto/[slug]`)** | **SSG + ISR** (1h)                                            | Os 49 produtos são pré-renderizados no build (`generateStaticParams`) diretamente no HTML estático (fora de `<Suspense>`) para LCP e SEO, com preço e estoque revalidados sem novo deploy. |
| **Sacola (`/sacola`)**          | **CSR** sobre shell estático (**SSG**)                        | A sacola existe só no `localStorage`. O shell, o snapshot de preços/estoque e "Novidades" vêm pré-renderizados do cache do servidor.                                                       |

---

## Integração com API e estado

- **Cache no servidor + Zod na fronteira:** Server Components consomem a DummyJSON com `'use cache'` (`cacheLife`/`cacheTag`). Todo payload passa por Zod e mappers, descartando campos irrelevantes ou sensíveis (como e-mail de avaliadores).
- **Por que não usei TanStack Query:** catálogo e categorias são somente leitura e já chegam cacheados via RSC; filtros vivem na URL; a sacola é local (a API de carrinho da DummyJSON não persiste). Evitei duplicar cache e adicionar JS no cliente. Ele entraria só para dados fora de navegação (autocomplete, estoque em tempo real ou carrinho no servidor).
- **Filtragem em memória no servidor:** a DummyJSON não combina busca com múltiplas categorias. Com 49 itens de moda, uma chamada cacheada traz o catálogo e `queryCatalog` (função pura) filtra, busca, ordena e pagina. A interface `listProducts(query) → CatalogPage` isola a UI de uma futura migração para BFF/serviço de busca.
- **URL como fonte de verdade:** categoria, busca, ordenação e "Ver mais" (`?pagina=n`) ficam na URL. Assim o estado é compartilhável, resiste a reload e funciona sem JS (`<details>` + `next/form`, `<select>` nativo com `<noscript>`, `<Link>`).
- **Sacola (`Zustand` + `localStorage`):** regras puras de domínio testadas sem React, validação Zod na leitura do storage, somas em **centavos inteiros** (preços mantidos em `US$` como vêm da API), sync entre abas (`BagSync`), fallback em memória se o storage estiver bloqueado e reconciliação contra o snapshot do catálogo ao abrir `/sacola`.

---

## Experiência e interface

- **Popover no lugar de toast:** ao adicionar um item, um popover abre ancorado no ícone da sacola com resumo, subtotal e "Ver sacola", unificando confirmação e limite de estoque (fecha em 5s, pausa em hover/foco e atualiza no lugar em cliques repetidos).
- **Sem botão de finalizar compra:** checkout está fora do escopo; o resumo explica que frete e pagamento entram na etapa seguinte e oferece "Continuar comprando".
- **Movimento intencional:** vitrine anima só em navegações no cliente (protegendo o LCP); galeria da PDP combina `scroll-snap` nativo com slide de 250ms; tudo respeita `prefers-reduced-motion`.
- **Estados tratados nas três telas:** skeletons na vitrine e na sacola (a PDP já chega no HTML estático), estados vazios (busca, categoria, avaliações, sacola com "Novidades"), `error.tsx`, `not-found.tsx`, fallback de foto quebrada e categorias estáticas de reserva no shell.

---

## SEO

- **URL canônica e status HTTP na PDP (`/produto/[slug]-[id]-[sku]`):** busca feita só pelo `id`; slug antigo, SKU divergente ou outra caixa redirecionam (`permanentRedirect`) para a URL canônica (`<link rel="canonical">`). Com `ensureStatic = "navigation"` e `instant = false` (fora de `<Suspense>`), slugs antigos respondem `308` e IDs inexistentes respondem `404` reais já no primeiro acesso.
- **Canônico da vitrine e busca:** a URL canônica da vitrine mantém apenas a categoria (`?categoria=`), fazendo ordenação e paginação apontarem para a versão limpa; resultados de busca (`?q=`) recebem `noindex`.
- **Metadata, Open Graph e JSON-LD:** `title`, `description` (até 160 caracteres na PDP), Open Graph e Twitter/X Card (imagem da marca gerada no build em `app/opengraph-image.tsx`; na PDP, foto do produto e tags `product:price:amount`/`currency`) e JSON-LD de `Product` e `BreadcrumbList` com escape de `<`.
- **`sitemap.xml` e `robots.txt`:** `sitemap.ts` lista a vitrine, as 10 categorias e as 49 PDPs canônicas com suas fotos; `robots.ts` libera o catálogo, bloqueia `/sacola` e buscas (`?q=`) e aponta para o sitemap.
- **Sacola:** marcada com `noindex`.

---

## Acessibilidade

Meta: **WCAG 2.2 AA**, estruturada diretamente no HTML e nos componentes.

- **Implementado:** skip link, landmarks, `h1` único, gerenciamento de foco entre rotas (`RouteFocus` compatível com `<Activity>` e `<Suspense>`), navegação 100% por teclado, alvos mínimos de `44px`, anel de foco de alto contraste (amarelo com moldura escura), regiões `aria-live`, stepper com `aria-disabled` nos limites, diálogos abrindo em "Cancelar", `prefers-reduced-motion` e layout sem scroll horizontal de `320px` a `200%` de zoom.
- **Validado com:** `eslint-plugin-jsx-a11y` estrito, `vitest-axe` nos testes de componente, `@axe-core/playwright` (WCAG 2.0 A a 2.2 AA) nas três telas em desktop e mobile, teste E2E só por teclado e revisão manual com VoiceOver.

---

## Performance

Lighthouse 12.8.2 em produção ([acme-ecom-ashen.vercel.app](https://acme-ecom-ashen.vercel.app/)), em 14/12/2026 (commit `d05259c`). Mediana de 3 execuções por página e dispositivo; a sacola foi medida com 2 itens. Método, as 18 execuções e os relatórios JSON completos estão em [`docs/lighthouse/`](docs/lighthouse/).

| Página           | Dispositivo | Desempenho | Acessibilidade | Boas práticas | SEO |  LCP  |  CLS  |  TBT  |
| ---------------- | ----------- | :--------: | :------------: | :-----------: | :-: | :---: | :---: | :---: |
| Vitrine          | celular     |     97     |      100       |      100      | 92  | 2,7 s |   0   | 30 ms |
| Vitrine          | desktop     |    100     |      100       |      100      | 92  | 0,5 s |   0   | 0 ms  |
| PDP (83)         | celular     |     96     |      100       |      100      | 100 | 2,7 s |   0   | 30 ms |
| PDP (83)         | desktop     |    100     |      100       |      100      | 100 | 0,5 s |   0   | 0 ms  |
| Sacola (2 itens) | celular     |    100     |      100       |      100      | 63  | 0,8 s |   0   | 0 ms  |
| Sacola (2 itens) | desktop     |    100     |      100       |      100      | 63  | 0,2 s | 0,012 | 0 ms  |

| Celular                                                            | Desktop                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| ![Lighthouse Vitrine celular](docs/lighthouse/vitrine-celular.png) | ![Lighthouse Vitrine desktop](docs/lighthouse/vitrine-desktop.png) |
| ![Lighthouse PDP celular](docs/lighthouse/pdp-83-celular.png)      | ![Lighthouse PDP desktop](docs/lighthouse/pdp-83-desktop.png)      |
| ![Lighthouse Sacola celular](docs/lighthouse/sacola-celular.png)   | ![Lighthouse Sacola desktop](docs/lighthouse/sacola-desktop.png)   |

**O que mudou com a medição:** a foto do LCP passou a ser pedida com prioridade alta (`fetchPriority="high"`) e no tamanho exibido (`sizes` medido, reduzindo o peso de 41 KB para 31 KB na vitrine e de 57 KB para 45 KB na PDP), a PDP saiu do `<Suspense>` para vir direto no HTML estático, e a adição de `robots.txt` e canônico elevou o SEO da vitrine (91 para 92) e da sacola (60 para 63).

**O que ficou fora do ideal, e o que eu acredito que pode ser o motivo:**

- **LCP no celular na vitrine e na PDP (2,7 s):** na vitrine, a grade depende da URL (`?categoria=`, `?q=`, `?ordem=`), então chega por streaming depois da casca estática e a foto de destaque só é descoberta quando ela chega; melhorar isso exigiria mover os filtros para rotas próprias (pré-renderizáveis) em vez de query params. Na PDP, mesmo com a imagem no HTML estático e prioridade alta, a simulação de 4G lento (1,6 Mbps) do Lighthouse pesa no download da foto externa (no desktop, o LCP é 0,5 s).
- **SEO 92 na vitrine:** por causa do streaming, o Next.js envia a meta description no `<body>`, e o Lighthouse procura a descrição só no `<head>`. Robôs que não executam JS recebem tudo no `<head>` (validado com o user agent do `facebookexternalhit`). Desligar o streaming atrasaria o TTFB.
- **SEO 63 na sacola:** `noindex` intencional; uma sacola pessoal não deve ser indexada.
- **CLS 0,012 na sacola (desktop):** o footer desloca levemente quando a lista substitui o skeleton, pois a altura depende da quantidade de itens salvos no navegador.

---

## Testes

| Camada         | Ferramentas                                   | Escopo                                                                                                                                                                                       |
| -------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Unidade**    | Vitest                                        | Consulta do catálogo, URL canônica, metadata/sitemap/robots, schemas/mappers, regras da sacola, centavos, reconciliação e falha de storage.                                                  |
| **Componente** | Vitest + Testing Library + `vitest-axe` + MSW | Comportamento por papéis acessíveis, foco, anúncios, pior caso de dados e axe.                                                                                                               |
| **E2E**        | Playwright + `@axe-core/playwright`           | Build de produção em desktop e mobile (`375px`): vitrine (filtros, ordenação, "Ver mais", busca), PDP (`308`/`404` no primeiro acesso, galeria), popover, sacola, teclado e axe WCAG 2.2 AA. |

O GitHub Actions executa format, lint, typecheck, testes de unidade com cobertura e E2E em todo PR.

- **Por que o E2E usa a API real:** no App Router, o `fetch` para a DummyJSON roda no servidor Next.js (Server Components), fora do interceptador de rede do Playwright (`page.route()`), que atua apenas no navegador. Como o catálogo de moda da DummyJSON é pequeno e estável, testar contra a API real evita manter um servidor mock extra só para o E2E e ainda valida a integração real ponta a ponta, com 1 retry no CI para oscilações de rede. Caso fosse necessário isolar completamente de rede externa, a variável `DUMMYJSON_BASE_URL` já permite apontar o build e o servidor para um mock local ou ambiente de staging.

---

## Fluxo de desenvolvimento com IA

Quebrei o projeto em três entregas (Vitrine, PDP e Sacola) seguindo o mesmo ciclo com o Claude Code em cada etapa:

1. **Planejamento:** estruturei cada etapa com o Claude Code definindo previamente decisões técnicas, de experiência e de design (registradas em [`DESIGN.md`](DESIGN.md) e [`AGENTS.md`](AGENTS.md)).
2. **Execução em paralelo:** o Claude Code executou o plano em paralelo usando subagentes em branches separadas.
3. **Revisão e QA:** revisei o código, a interface e a experiência, e fiz QA manual, especificando erros e ajustes para a IA corrigir.

---

## Próximos passos

- **Experiência:** zoom na foto da galeria da PDP, em tela cheia ou no próprio lugar e opção do usuário "desfazer" após remover um ou mais itens da sacola, de forma discreta, disponível por alguns segundos, para permitir que o usuário corrija caso se arrependa rápido da ação.
- **Cálculo de frete:** consulta por CEP com prazos e modalidades na PDP e no resumo da sacola, atualizando o total antes do checkout, fazendo a integração de acordo com o sistema de transporte utilizado.
- **Design system e branding:** evoluir a base do shadcn para componentes próprios da marca, com tokens dedicados (paleta, tipografia, espaçamento e modo escuro) e documentação visual (ex.: Storybook).
- **Monitoramento e analytics:** GA4 via `track()` tipado com Consent Mode v2 (LGPD), Web Vitals reais (`useReportWebVitals`), Sentry separando erros de contrato da API e checks sintéticos em produção.
- **SEO para agentes de IA:** `Organization` e `WebSite` (`SearchAction`) no JSON-LD, `llms.txt`, política de crawlers de IA no `robots.txt` e feed de produtos.
- **Testes A/B:** variantes no servidor via feature flags (na chave do cache, sem flicker/CLS) com guardrails de LCP e taxa de erro.
- **Acessibilidade complementar:** avaliar se faz sentido adicionar VLibras e/ou controles de conforto visual. Realizar testes com pessoas usuárias que possuem alguma deficiência.
