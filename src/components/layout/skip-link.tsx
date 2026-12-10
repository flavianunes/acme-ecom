export const MAIN_CONTENT_ID = "conteudo";

/**
 * Primeiro elemento focável de toda página: permite pular o cabeçalho e ir
 * direto ao conteúdo (WCAG 2.4.1 Bypass Blocks).
 */
export function SkipLink() {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only z-50 rounded-md bg-primary font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-3"
    >
      Pular para o conteúdo
    </a>
  );
}
