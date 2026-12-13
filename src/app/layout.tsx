import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Suspense } from "react";

import { RouteFocus } from "@/components/layout/route-focus";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MAIN_CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { BagSync } from "@/features/bag/components/bag-sync";
import { DevPopoverBench } from "@/features/bag/dev/popover-bench";
import { OPEN_GRAPH_DEFAULTS, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

import "./globals.css";

const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const SITE_DESCRIPTION = "Loja online da Acme: roupas, calçados e acessórios.";

export const metadata: Metadata = {
  // Resolves relative URLs in metadata, such as the generated share image.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Acme | Moda para o dia a dia",
    template: "%s | Acme",
  },
  description: SITE_DESCRIPTION,
  // The share image comes from app/opengraph-image.tsx; the PDP uses its photo.
  openGraph: { ...OPEN_GRAPH_DEFAULTS, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image" },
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
