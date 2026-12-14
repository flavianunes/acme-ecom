# Design da Acme

Regras de gosto registradas a partir de correções e escolhas feitas durante o desenvolvimento. Valem para qualquer tela nova ou alterada. Quando uma regra tem um check automático, ele está indicado; o lint falha se a regra for quebrada.

## Typography

- **Títulos de página são editoriais: `h1` em `font-extrabold tracking-tight`, `text-4xl md:text-6xl`, com sobretítulo em caixa alta (`text-sm font-medium tracking-widest uppercase text-muted-foreground`).** Textos longos vindos de dados (ex.: termo buscado) descem para `text-2xl md:text-4xl` em vez de ocupar a tela.
  Por quê (inferido): nas três escolhas de direção (vitrine, header e footer), a preferida foi sempre a variante editorial e de marca, não a densa de marketplace nem a minimalista.
  <!-- 2026-12-10: escolheu "Editorial" (vitrine), "Marca" (header) e "Assinatura" (footer) nos protótipos -->
  Exceção: na PDP, o `h1` fica na coluna de compra, ao lado da galeria, e usa um degrau abaixo: `text-3xl md:text-5xl` (nomes longos, `text-2xl md:text-4xl`). Com `md:text-6xl`, um nome médio ("Blue & Black Check Shirt") quebra em duas linhas e empurra o botão "Adicionar à sacola" para baixo. As páginas de estado (erro e "não encontrado") usam um título simples, `text-2xl font-bold`, sem sobretítulo.
  <!-- 2026-12-13: decidido vendo a PDP em 1280px nos dois tamanhos (passo 4 do plano de entrega) -->

## Surfaces

- **Fotos de produto ficam grandes, em blocos `rounded-3xl bg-muted` com `object-contain` e `mix-blend-multiply`; cards de listagem mostram só nome, preço (com o preço "de") e nota. Nunca marca, fileira de estrelas ou texto de estoque na listagem** (esgotado é a exceção: imagem a 50% e "Esgotado"). Superfícies de marca, como o footer, podem inverter para `bg-primary text-primary-foreground`.
  Por quê (inferido): mesma escolha consistente pela direção editorial; a variante densa ("Prateleira", com marca, estrelas e estoque no card) foi descartada.
  Vale para todas as telas de cliente, incluindo PDP e sacola.
  <!-- 2026-12-10: escolheu "Editorial" em vez de "Galeria" e "Prateleira" -->

## Interaction

- **Todo controle clicável (`button`, `[role="button"]`, `select`, `summary`) mostra `cursor: pointer`; controles desabilitados mantêm o cursor padrão.** A regra global está em `src/app/globals.css`. Nunca use `cursor-default` ou `cursor-auto` em controles clicáveis.
  Por quê (inferido): a mãozinha sinaliza que dá para clicar, e o Tailwind v4 tira isso dos botões por padrão.
  Check: `no-restricted-syntax` em `eslint.config.mjs` barra `cursor-default`/`cursor-auto` em `className` fora de `src/components/ui/**`.
  <!-- 2026-12-10: "muda o ponteiro quando passa o mouse em cima do botao pra clique" -->

- **O foco pelo teclado é um anel amarelo com moldura quase preta, igual em todo o site, sobre fundo claro ou escuro.** Os tokens são `--focus-ring` (amarelo) e `--focus-ring-frame` (moldura), aplicados na regra global `:focus-visible` de `src/app/globals.css`. Não troque a cor por componente nem use só o amarelo: sobre o branco ele tem contraste de cerca de 1,1:1, e a moldura é que garante os 3:1 da WCAG 1.4.11.
  Por quê: o anel preto chamava pouca atenção; o amarelo destaca onde está o foco.
  <!-- 2026-12-13: "podemos mudar aquela bordinha quando passa o teclado de preto pra uma cor q chama mais atençao? tipo amarelo"; escolheu "Amarelo com contorno escuro" em vez de amarelo puro -->

## Copy

- **Todo texto que aparece na UI é em pt-BR: rótulos, `aria-label`, avisos, mensagens de erro para o cliente e metadata.** Dados da API (nomes de produto e de categoria) aparecem como vêm, em inglês. O idioma do restante dos arquivos está no `AGENTS.md`.
  Por quê (inferido): a loja fala com clientes brasileiros.
  <!-- 2026-12-10: "eu quero tudo nos arquivos, a nao ser oq aparece na ui, em ingles" -->
