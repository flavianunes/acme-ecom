"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { MAIN_CONTENT_ID } from "./skip-link";

/**
 * Navegações no cliente não movem o foco como um carregamento completo, então
 * quem usa teclado ou leitor de tela ficaria parado no link/controle que acabou
 * de acionar. Ao mudar a rota ou a query (filtro, ordem, busca, página), o foco
 * vai para o `h1` da página (ou para o `main`), que passa a ser lido do topo.
 * O título do documento já é anunciado pelo route announcer do Next.js.
 */
export function RouteFocus() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const location = search ? `${pathname}?${search}` : pathname;
  const previousLocation = useRef(location);

  useEffect(() => {
    if (previousLocation.current === location) return;
    previousLocation.current = location;

    const main = document.getElementById(MAIN_CONTENT_ID);
    const heading = main?.querySelector<HTMLElement>("h1");
    const target = heading ?? main;
    if (!target) return;

    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }, [location]);

  return null;
}
