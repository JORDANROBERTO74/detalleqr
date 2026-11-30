import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
  headingLevel: Heading = 'h2',
}: {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
  /** Keep the page outline sane: a view's only heading should be an h1. */
  headingLevel?: 'h1' | 'h2'
}) {
  return (
    <section className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
      {icon ? (
        <div className="mx-auto flex size-10 items-center justify-center text-muted-foreground" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <Heading className="mt-3 font-serif text-xl tracking-tight">{title}</Heading>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </section>
  )
}
