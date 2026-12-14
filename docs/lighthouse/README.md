# Lighthouse na produção

Medição em https://acme-ecom-ashen.vercel.app/, no commit `d05259c` (14/12/2026, após os PRs de SEO, E2E e revisão final).

## Método

- Lighthouse 12.8.2, pela API do Node, com o Chromium do Playwright em modo headless e um perfil novo a cada execução.
- **Celular:** configuração padrão do Lighthouse (Moto G Power emulado, 4G lento simulado, CPU 4x mais lenta). **Desktop:** `desktop-config` do Lighthouse.
- **Páginas:** vitrine (`/`), PDP do produto 83 e `/sacola` com 2 itens (83 e 180). A sacola vive no `localStorage`, então ele é preenchido antes de medir, com os preços atuais da API, e o reset de storage do Lighthouse fica desligado nessa página.
- **3 execuções** por página e dispositivo. A tabela do README principal usa a **mediana do LCP**; os relatórios JSON e os prints desta pasta correspondem a essas execuções medianas.

## Relatórios e prints

Os JSON abrem no [Lighthouse Viewer](https://googlechrome.github.io/lighthouse/viewer/) (arraste o arquivo). As capturas internas foram removidas do JSON para reduzir o tamanho; o resto do relatório está completo.

| Página           | Celular (JSON / print)                                      | Desktop (JSON / print)                                      |
| ---------------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| Vitrine          | [JSON](vitrine-celular.json) · [Print](vitrine-celular.png) | [JSON](vitrine-desktop.json) · [Print](vitrine-desktop.png) |
| PDP (83)         | [JSON](pdp-83-celular.json) · [Print](pdp-83-celular.png)   | [JSON](pdp-83-desktop.json) · [Print](pdp-83-desktop.png)   |
| Sacola (2 itens) | [JSON](sacola-celular.json) · [Print](sacola-celular.png)   | [JSON](sacola-desktop.json) · [Print](sacola-desktop.png)   |

## Todas as execuções

| Página           | Dispositivo | Execução | Desempenho | Acessibilidade | Boas práticas | SEO | LCP   | CLS   | TBT   | FCP   |
| ---------------- | ----------- | -------- | ---------- | -------------- | ------------- | --- | ----- | ----- | ----- | ----- |
| Vitrine          | celular     | 1        | 96         | 100            | 100           | 92  | 2,6 s | 0     | 60 ms | 1,0 s |
| Vitrine          | celular     | 2        | 97         | 100            | 100           | 92  | 2,7 s | 0     | 30 ms | 0,9 s |
| Vitrine          | celular     | 3        | 96         | 100            | 100           | 92  | 2,7 s | 0     | 20 ms | 0,9 s |
| Vitrine          | desktop     | 1        | 100        | 100            | 100           | 92  | 0,7 s | 0     | 0 ms  | 0,3 s |
| Vitrine          | desktop     | 2        | 100        | 100            | 100           | 92  | 0,5 s | 0     | 0 ms  | 0,3 s |
| Vitrine          | desktop     | 3        | 100        | 100            | 100           | 92  | 0,5 s | 0     | 0 ms  | 0,3 s |
| PDP (83)         | celular     | 1        | 96         | 100            | 100           | 100 | 2,8 s | 0     | 50 ms | 1,0 s |
| PDP (83)         | celular     | 2        | 96         | 100            | 100           | 100 | 2,7 s | 0     | 30 ms | 1,0 s |
| PDP (83)         | celular     | 3        | 97         | 100            | 100           | 100 | 2,6 s | 0     | 10 ms | 0,9 s |
| PDP (83)         | desktop     | 1        | 100        | 100            | 100           | 100 | 0,5 s | 0     | 0 ms  | 0,3 s |
| PDP (83)         | desktop     | 2        | 100        | 100            | 100           | 100 | 0,5 s | 0     | 0 ms  | 0,3 s |
| PDP (83)         | desktop     | 3        | 100        | 100            | 100           | 100 | 0,5 s | 0     | 0 ms  | 0,3 s |
| Sacola (2 itens) | celular     | 1        | 100        | 100            | 100           | 63  | 0,8 s | 0     | 0 ms  | 0,8 s |
| Sacola (2 itens) | celular     | 2        | 100        | 100            | 100           | 63  | 0,8 s | 0     | 0 ms  | 0,8 s |
| Sacola (2 itens) | celular     | 3        | 100        | 100            | 100           | 63  | 0,8 s | 0     | 0 ms  | 0,8 s |
| Sacola (2 itens) | desktop     | 1        | 100        | 100            | 100           | 63  | 0,2 s | 0,012 | 0 ms  | 0,2 s |
| Sacola (2 itens) | desktop     | 2        | 100        | 100            | 100           | 63  | 0,2 s | 0,012 | 0 ms  | 0,2 s |
| Sacola (2 itens) | desktop     | 3        | 100        | 100            | 100           | 63  | 0,2 s | 0,012 | 0 ms  | 0,2 s |

## Histórico de melhorias

- **[PR 24](https://github.com/flavianunes/acme-ecom/pull/24):** foto do LCP pedida com `fetchPriority="high"` e `sizes` medido (vitrine: 41 KB para 31 KB; PDP: 57 KB para 45 KB).
- **[PR 25](https://github.com/flavianunes/acme-ecom/pull/25):** PDP fora do `<Suspense>`, indo direto no HTML estático.
- **[PR 27](https://github.com/flavianunes/acme-ecom/pull/27):** adição de `robots.txt`, `sitemap.xml`, Open Graph e canônico da vitrine, elevando o SEO da vitrine (91 para 92) e da sacola (60 para 63).
