import Link from "next/link";

/** Acme wordmark: the logo is the name itself, spaced out in capitals. */
export function Logo() {
  return (
    <Link
      href="/"
      aria-label="Acme, página inicial"
      className="inline-flex min-h-11 items-center rounded-md px-2 text-2xl font-extrabold tracking-[0.35em] uppercase md:text-3xl"
    >
      {/* Trailing tracking would push the word off-center; pull it back. */}
      <span aria-hidden="true" className="-mr-[0.35em]">
        Acme
      </span>
    </Link>
  );
}
