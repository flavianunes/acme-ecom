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

<!-- TODO: estratégia de renderização e de dados por página. -->

- **A URL é a fonte de verdade** de filtros, ordenação, busca e página: todo estado da vitrine é compartilhável e sobrevive a um recarregamento.
- **Dados no servidor com cache**: React Server Components buscam na DummyJSON com `'use cache'` + `cacheLife`/`cacheTag`; não há biblioteca de cache no cliente.
- **Moeda**: os preços da API estão em dólar e são exibidos como vêm (`US$ 9,99`), sem conversão.

## Acessibilidade

Meta: WCAG 2.2 nível AA, resolvida no HTML e nos componentes.

<!-- TODO: detalhar o que foi feito e como foi validado. -->

- Skip link, landmarks, um `h1` por página e foco gerenciado na navegação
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

- Avaliar o **VLibras** (tradução para Libras) carregado sob demanda, como complemento e nunca como substituto da acessibilidade no código.
- Avaliar **recursos de conforto** (tamanho de fonte, alto contraste) respeitando as preferências do sistema.

## Uso de IA

<!-- TODO: descrever como a IA foi usada no desenvolvimento. -->
