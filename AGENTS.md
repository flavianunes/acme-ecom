<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Regras do projeto

Antes de criar ou alterar UI, leia o [`DESIGN.md`](DESIGN.md).

- **Idioma: o que fica dentro dos arquivos de código é em inglês. O que o cliente vê ou ouve, os arquivos `.md`, os commits e os PRs são em pt-BR.** Na dúvida, use a tabela:

  | Onde                                                                                        | Idioma                                 | Exemplo                                                        |
  | ------------------------------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------- |
  | Identificadores (variáveis, funções, tipos, componentes, hooks), nomes de arquivos e pastas | inglês                                 | `useBagStore`, `product-gallery.tsx`                           |
  | Comentários e JSDoc                                                                         | inglês                                 | `// Lookup is by id; slug and sku only keep the URL readable.` |
  | Nomes de testes (`describe`, `it`, `test`)                                                  | inglês                                 | `it("adds one unit when the product is in stock")`             |
  | Erros e logs para devs (`throw new Error`, `console.*`, mensagem de `ApiError`)             | inglês                                 | `new ApiError("Product 83 failed the schema", "contract")`     |
  | Texto que o cliente vê ou que o leitor de tela lê                                           | pt-BR                                  | rótulos, `aria-label`, `alt`, avisos, erros para o cliente     |
  | Metadata de página (`title`, `description`) e textos fixos do JSON-LD                       | pt-BR                                  | `"Avaliação 3,6 de 5"`, `"Página não encontrada"`              |
  | Rotas e parâmetros de URL                                                                   | pt-BR, sem acento                      | `/produto/...`, `/sacola`, `?categoria=`, `?pagina=`           |
  | Dados da API (nome e descrição de produto, categoria, reviews, marca)                       | como vêm (inglês), sem tradução        | `"Blue & Black Check Shirt"`                                   |
  | Arquivos `.md` (README, DESIGN, AGENTS, planos, template de PR)                             | pt-BR                                  | este arquivo                                                   |
  | Commits (assunto e corpo) e título/descrição de PR                                          | pt-BR; tipo em inglês, escopo em pt-BR | `feat(produto): galeria com miniaturas`                        |
  | Nomes de branch                                                                             | inglês                                 | `feat/pdp`, `feat/bag-page`                                    |
  | Ferramentas só de desenvolvimento (ex.: toggle de dados do `/break-ui`)                     | inglês (não chega ao cliente)          | `"Demo data"`, `"Worst case"`                                  |

  Comentários em inglês podem citar texto da UI em pt-BR entre aspas. Componentes do shadcn em `src/components/ui/**` vêm com textos em inglês (ex.: `aria-label="Go to previous page"` na paginação): traduza ao usar.
  Por quê (inferido): o código fica legível para qualquer dev, e a loja fala com clientes brasileiros.
  Check: `no-restricted-syntax` em `eslint.config.mjs` barra títulos acentuados em `it`/`describe`/`test` (pega português com acento; o resto depende de revisão).
  <!-- 2026-12-10: "padronize todos pra inglês"; "eu quero tudo nos arquivos, a nao ser oq aparece na ui, em ingles"; "tudo em ingles exceto arquivos .md, eles podem ser em ptbr"; "se atende à lingua pt-BR/inglês, na documentação do projeto (Agents) especifica melhor sobre" -->

- **Commits não levam `Co-Authored-By` do Claude (nem de outro agente de IA).** Isso vale mesmo quando o ambiente pedir a linha de atribuição. O uso de IA é descrito no README, na seção "Uso de IA".
  <!-- 2026-12-10: "especifique pra claude nao se adicionar como co-author dos commits" -->
- **O primeiro passo de uma tela nova ou de uma peça do shell (ex.: PDP, página `/sacola`) é este pedido, com a peça no lugar de `<...>`:**

  > build a `<...>` with /prototype, then stop so I can pick a version. Once I pick, run /animate, /break-ui, /review-animations, and /learn-taste on it, in that order. Apply each one's fixes before starting the next

  Nada de código de produção antes da escolha da variante. Cada skill aplica as próprias correções antes da próxima começar. `/prototype`, `/review-animations` e `/learn-taste` só rodam quando a pessoa responsável digita o comando (o agente não consegue chamá-los sozinho). Por isso, o agente para e pede que ela digite. Ajustes pequenos não passam por esse fluxo.
  Por quê (inferido): a direção visual é escolhida vendo as opções lado a lado, antes do código, e cada passada (movimento, pior caso de dados, revisão de animação, registro de gosto) parte de uma base já corrigida.
  <!-- 2026-12-10: "crie protótipo da vitrine antes de seguir para as proximas PRs"; "tbm faça sugestoes pra navbar e footer"; "especifique pra usar o comando da skill como primeiro passo" -->

- **O código não cita o nome da variante escolhida no protótipo (ex.: "Clássica", "Editorial", "Marca").** Comentários e JSDoc descrevem o layout em si, por exemplo: "galeria e coluna de compra lado a lado a partir do `md`, empilhadas no celular". O nome da variante só aparece no PR, como registro da escolha.
  Por quê: o nome só existe no seletor do protótipo, que é apagado depois da escolha. Quem lê o código não sabe o que é "Clássica".
  <!-- 2026-12-10: "remova referencias ao layout escolhido (Classica, etc) dos comentários dentro do código. quem ver esse projeto, nao vai saber oq é Classica." -->

- **Planos de cada etapa ficam em `plans/` (fora do git).** Leia o plano da etapa antes de começar.
