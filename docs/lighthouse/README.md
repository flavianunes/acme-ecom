# Lighthouse na produção

Medição do passo 5 do plano de entrega, em https://acme-ecom-ashen.vercel.app/, no commit `b86c178` (13/12/2026).

## Método

- Lighthouse 12.8.2, pela API do Node, com o Chromium do Playwright em modo headless e um perfil novo a cada execução.
- **Celular:** configuração padrão do Lighthouse (Moto G Power emulado, 4G lento simulado, CPU 4x mais lenta). **Desktop:** `desktop-config` do Lighthouse.
- **Páginas:** vitrine (`/`), PDP do produto 83 e `/sacola` com 2 itens (83 e 180). A sacola vive no `localStorage`, então ele é preenchido antes de medir, com os preços atuais da API, e o reset de storage do Lighthouse fica desligado nessa página.
- **3 execuções** por página e dispositivo. A tabela do README principal usa a **mediana do LCP**; os relatórios desta pasta são essas execuções.

## Relatórios

Os JSON abrem no [Lighthouse Viewer](https://googlechrome.github.io/lighthouse/viewer/) (arraste o arquivo). As capturas de tela foram tiradas para reduzir o tamanho; o resto do relatório está completo.

| Página           | Celular                                      | Desktop                                      |
| ---------------- | -------------------------------------------- | -------------------------------------------- |
| Vitrine          | [vitrine-celular.json](vitrine-celular.json) | [vitrine-desktop.json](vitrine-desktop.json) |
| PDP (83)         | [pdp-83-celular.json](pdp-83-celular.json)   | [pdp-83-desktop.json](pdp-83-desktop.json)   |
| Sacola (2 itens) | [sacola-celular.json](sacola-celular.json)   | [sacola-desktop.json](sacola-desktop.json)   |

## Todas as execuções

| Página           | Dispositivo | Execução | Desempenho | Acessibilidade | Boas práticas | SEO | LCP   | CLS   | TBT    | FCP   |
| ---------------- | ----------- | -------- | ---------- | -------------- | ------------- | --- | ----- | ----- | ------ | ----- |
| Vitrine          | celular     | 1        | 95         | 100            | 100           | 91  | 2,6 s | 0     | 110 ms | 1,0 s |
| Vitrine          | celular     | 2        | 96         | 100            | 100           | 91  | 2,8 s | 0     | 10 ms  | 0,9 s |
| Vitrine          | celular     | 3        | 96         | 100            | 100           | 91  | 2,8 s | 0     | 0 ms   | 0,9 s |
| Vitrine          | desktop     | 1        | 100        | 100            | 100           | 91  | 0,5 s | 0     | 0 ms   | 0,3 s |
| Vitrine          | desktop     | 2        | 100        | 100            | 100           | 91  | 0,6 s | 0     | 0 ms   | 0,3 s |
| Vitrine          | desktop     | 3        | 100        | 100            | 100           | 91  | 0,5 s | 0     | 0 ms   | 0,3 s |
| PDP (83)         | celular     | 1        | 99         | 100            | 100           | 100 | 2,1 s | 0     | 10 ms  | 1,0 s |
| PDP (83)         | celular     | 2        | 98         | 100            | 100           | 100 | 2,4 s | 0     | 10 ms  | 0,9 s |
| PDP (83)         | celular     | 3        | 98         | 100            | 100           | 100 | 2,3 s | 0     | 0 ms   | 0,9 s |
| PDP (83)         | desktop     | 1        | 100        | 100            | 100           | 100 | 0,6 s | 0     | 0 ms   | 0,3 s |
| PDP (83)         | desktop     | 2        | 100        | 100            | 100           | 100 | 0,5 s | 0     | 0 ms   | 0,3 s |
| PDP (83)         | desktop     | 3        | 100        | 100            | 100           | 100 | 0,5 s | 0     | 0 ms   | 0,3 s |
| Sacola (2 itens) | celular     | 1        | 100        | 100            | 100           | 60  | 0,8 s | 0     | 30 ms  | 0,8 s |
| Sacola (2 itens) | celular     | 2        | 100        | 100            | 100           | 60  | 0,8 s | 0     | 10 ms  | 0,8 s |
| Sacola (2 itens) | celular     | 3        | 100        | 100            | 100           | 60  | 0,8 s | 0     | 0 ms   | 0,8 s |
| Sacola (2 itens) | desktop     | 1        | 100        | 100            | 100           | 60  | 0,3 s | 0,012 | 0 ms   | 0,2 s |
| Sacola (2 itens) | desktop     | 2        | 100        | 100            | 100           | 60  | 0,3 s | 0,012 | 0 ms   | 0,2 s |
| Sacola (2 itens) | desktop     | 3        | 100        | 100            | 100           | 60  | 0,3 s | 0,012 | 0 ms   | 0,2 s |

## Antes das melhorias

A primeira medição (commit `b2f0ba7`) deu LCP de 2,7 s no celular na vitrine e na PDP, os dois com desempenho 96; o resto, igual ao de agora. Duas mudanças vieram dela:

- **[PR 24](https://github.com/flavianunes/acme-ecom/pull/24):** a foto do LCP passou a ser pedida com `fetchPriority="high"` e no tamanho exibido (`sizes` medido). Na vitrine, a foto ficou com 31 KB em vez de 41 KB; na PDP, com 45 KB em vez de 57 KB.
- **[PR 25](https://github.com/flavianunes/acme-ecom/pull/25):** a PDP saiu do `<Suspense>` em volta da página. O produto passou a ir no HTML estático, em vez de escondido no fim do documento e revelado por script.

Na PDP, no celular, o LCP foi de **2,7 s para 2,3 s** e o desempenho de 96 para 98.
