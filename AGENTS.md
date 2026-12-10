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

- **Idioma dos arquivos: tudo dentro dos arquivos do repositório é em inglês (identificadores, comentários, nomes de testes, mensagens de erro para devs), exceto o texto que aparece na UI e os arquivos `.md`, que são em pt-BR.** Mensagens de commit e descrições de PR também são em pt-BR.
  Por quê (inferido): o código fica legível para qualquer dev, e a loja fala com clientes brasileiros.
  Check: `no-restricted-syntax` em `eslint.config.mjs` barra títulos acentuados em `it`/`describe`/`test` (pega português com acento; o resto depende de revisão).
  <!-- 2026-12-10: "padronize todos pra inglês"; "eu quero tudo nos arquivos, a nao ser oq aparece na ui, em ingles"; "tudo em ingles exceto arquivos .md, eles podem ser em ptbr" -->
- **Antes de implementar uma tela nova ou uma peça do shell (ex.: PDP, página `/sacola`), prototipe 3 variantes com `/emil:prototype` e deixe a escolha com a pessoa responsável. Ajustes pequenos não precisam de protótipo.**
  Por quê (inferido): a direção visual é escolhida vendo as opções lado a lado, antes do código.
  <!-- 2026-12-10: "crie protótipo da vitrine antes de seguir para as proximas PRs"; "tbm faça sugestoes pra navbar e footer" -->
