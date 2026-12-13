import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Suspense } from "react";

import { RouteFocus } from "@/components/layout/route-focus";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MAIN_CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { BagSync } from "@/features/bag/components/bag-sync";
import { DevPopoverBench } from "@/features/bag/dev/popover-bench";
import { cn } from "@/lib/utils";

import "./globals.css";

const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Acme | Moda para o dia a dia",
    template: "%s | Acme",
  },
  description: "Loja online da Acme: roupas, calçados e acessórios.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={cn(sans.variable, "h-full antialiased")}>
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <SiteHeader />
        <main
          id={MAIN_CONTENT_ID}
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none md:py-8"
        >
          {children}
        </main>
        <SiteFooter />
        <BagSync />
        {/* Development only: `?popover=<case>` stress-tests the "added to bag" popover. */}
        {process.env.NODE_ENV === "development" ? (
          <Suspense fallback={null}>
            <DevPopoverBench />
          </Suspense>
        ) : null}
        <Suspense fallback={null}>
          <RouteFocus />
        </Suspense>
      </body>
    </html>
  );
}
