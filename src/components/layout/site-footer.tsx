export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-muted">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-extrabold text-foreground">Acme</span> · Moda para o dia a
          dia
        </p>
        <p>Loja demonstrativa: produtos e preços fornecidos pela DummyJSON.</p>
      </div>
    </footer>
  );
}
