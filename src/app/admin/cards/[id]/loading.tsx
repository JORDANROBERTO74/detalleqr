export default function CardEditorLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Cargando la carta">
      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      <div className="h-9 w-48 animate-pulse rounded bg-muted" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index}>
              <div className="h-4 w-40 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-11 w-full animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
          <div className="aspect-[4/5] w-full animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="h-48 animate-pulse rounded-xl bg-muted" />
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  )
}
